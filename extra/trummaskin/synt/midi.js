/* USB-MIDI-klaviatur (Web MIDI API) för Musiklabbet.
   Spelar aktivt spår i INSTRUMENT, triggar pads i PADS och trummor i TRUMMASKIN.
   Faller tillbaka tyst om webbläsaren saknar Web MIDI. */
(function(){
  let api = null;
  let statusEl = null;
  let access = null;

  function updateStatus(){
    if (!statusEl) return;
    if (!access) { statusEl.textContent = 'Web MIDI stöds inte i den här webbläsaren.'; return; }
    const names = [];
    for (const inp of access.inputs.values()) {
      if (inp.state === 'connected') names.push(inp.name || 'USB-keyboard');
    }
    statusEl.textContent = names.length
      ? 'Ansluten: ' + names.join(', ')
      : 'Inget USB-keyboard inkopplat just nu. Koppla in så kan du spela direkt!';
  }

  function onMidi(e){
    const d = e.data;
    if (!d || d.length < 3 || !api) return;
    const status = d[0] & 0xf0;
    const note = d[1];
    const vel = d[2];
    const isOn = status === 0x90 && vel > 0;
    const isOff = status === 0x80 || (status === 0x90 && vel === 0);
    const vy = api.vy();

    if (vy === 'trummor') {
      if (isOn) {
        const idx = note >= 36 && note < 44 ? note - 36 : (note >= 48 && note < 56 ? note - 48 : (note % 8));
        api.slag(idx);
      }
      return;
    }
    if (vy === 'pads') {
      const idx = note >= 36 && note < 52 ? note - 36 : (note >= 48 && note < 64 ? note - 48 : ((note % 16 + 16) % 16));
      if (isOn) api.padOn(idx, 'm' + note);
      else if (isOff) api.padOff('m' + note);
      return;
    }
    if (vy === 'synt') {
      const clamped = Math.max(36, Math.min(84, note));
      if (isOn) api.noteOn(clamped, 'm' + note);
      else if (isOff) api.noteOff('m' + note);
    }
  }

  function bindInputs(){
    if (!access) return;
    for (const inp of access.inputs.values()) inp.onmidimessage = onMidi;
    updateStatus();
  }

  function mount(hostApi){
    api = hostApi;
    const scroll = document.querySelector('#merpan .rkscroll');
    if (scroll && !document.getElementById('ldMidi')) {
      const sek = document.createElement('div');
      sek.className = 'ldsek';
      sek.id = 'ldMidi';
      sek.innerHTML = '<h3>🎹 USB-MIDI</h3><small id="midiStat" style="display:block;opacity:.8;font-size:.82rem">Söker efter USB-keyboard…</small>';
      scroll.appendChild(sek);
      statusEl = sek.querySelector('#midiStat');
    }
    if (!navigator.requestMIDIAccess) { updateStatus(); return; }
    navigator.requestMIDIAccess().then(ma => {
      access = ma;
      bindInputs();
      access.onstatechange = bindInputs;
    }).catch(() => {
      if (statusEl) statusEl.textContent = 'MIDI-åtkomst nekad eller otillgänglig.';
    });
  }

  window.PPMidi = { mount };
})();
