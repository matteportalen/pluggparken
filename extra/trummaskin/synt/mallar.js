/* Proffsiga stilmallar (kompletta startskisser med tempo, tonart, ackord, trummor, bas, lead och 16-takters låtform).
   Läggs in i ⋯ MER-panelen så eleven kan börja remixa direkt. */
(function(){
  const STILAR = [
    {
      id: 'lofi',
      namn: '☕ Lo-fi',
      besk: '78 BPM · D-moll · mjukt gung',
      bpm: 78, swing: 28, key: 2, scale: 1, ackP: 5, ackV: 0, ackK: 0,
      kit: [2, 2, 2, 2, 2, 2, 2, 2],
      // A = lugn vers (glesa trummor), B = full refräng
      patA: [
        'x.........x.....',
        '....x.......x...',
        '................',
        'x.x.x.x.x.x.x.x.',
        '................',
        '................',
        '..............x.',
        '................'
      ],
      patB: [
        'x......x..x.....',
        '....x.......x...',
        '............x...',
        'x.x.x.x.x.x.x.x.',
        '................',
        '................',
        '........x.....x.',
        '................'
      ],
      basA: '0_______2_______',
      basB: '0___0_.23___4___',
      leadA: '4_______2_______',
      leadB: '4_2_4_7___6_4_2_'
    },
    {
      id: 'pop',
      namn: '✨ Pop',
      besk: '118 BPM · C-dur · pigg refräng',
      bpm: 118, swing: 0, key: 0, scale: 0, ackP: 0, ackV: 0, ackK: 1,
      kit: [0, 0, 0, 0, 0, 0, 0, 0],
      patA: [
        'x...x...x...x...',
        '....x.......x...',
        '................',
        '..x...x...x...x.',
        '................',
        '................',
        '................',
        '................'
      ],
      patB: [
        'x...x...x...x...',
        '....x.......x...',
        '....x.......x...',
        'x.x.x.x.x.x.x.x.',
        '..............x.',
        '................',
        '................',
        'x...............'
      ],
      basA: '0___0___4___4___',
      basB: '0_0_4_4_5_5_3_3_',
      leadA: '4_..2_..4_______',
      leadB: '4.4.5.4.2___4_7_'
    },
    {
      id: 'hiphop',
      namn: '🎧 Hip-hop',
      besk: '92 BPM · A-moll · tungt komp',
      bpm: 92, swing: 18, key: 9, scale: 1, ackP: 6, ackV: 1, ackK: 0,
      kit: [0, 0, 0, 0, 0, 0, 0, 0],
      patA: [
        'x.........x.....',
        '....x.......x...',
        '................',
        'x.x.x.x.x.x.x.x.',
        '................',
        '................',
        '................',
        '................'
      ],
      patB: [
        'x..x....x.x.....',
        '....x.......x...',
        '....x.......x...',
        'x.x.x.x.x.x.x.x.',
        '..............x.',
        '................',
        '................',
        '................'
      ],
      basA: '0_______0_.2____',
      basB: '0__0__2_3___4_2_',
      leadA: '4_..2_..........',
      leadB: '4_2_0_..4_2_4_7_'
    },
    {
      id: 'synthwave',
      namn: '🌆 Synthwave',
      besk: '112 BPM · A-moll · 80-talsdriv',
      bpm: 112, swing: 0, key: 9, scale: 1, ackP: 5, ackV: 4, ackK: 2,
      kit: [1, 1, 1, 1, 1, 1, 1, 1],
      patA: [
        'x...x...x...x...',
        '....x.......x...',
        '................',
        'x.x.x.x.x.x.x.x.',
        '................',
        '................',
        '................',
        '................'
      ],
      patB: [
        'x...x...x...x...',
        '....x.......x...',
        '....x.......x...',
        'x.x.x.x.x.x.x.x.',
        '..............x.',
        '................',
        '................',
        'x...............'
      ],
      basA: '0.0.0.0.0.0.0.0.',
      basB: '0.0.0.0.3.3.4.4.',
      leadA: '7_______4_______',
      leadB: '7_6_4_2_4_6_7___'
    },
    {
      id: 'spelmusik',
      namn: '👾 Spelmusik',
      besk: '132 BPM · C-dur · 8-bitarsäventyr',
      bpm: 132, swing: 0, key: 0, scale: 0, ackP: 1, ackV: 5, ackK: 1,
      kit: [1, 1, 1, 1, 1, 1, 1, 1],
      patA: [
        'x.......x.......',
        '....x.......x...',
        '................',
        'x.x.x.x.x.x.x.x.',
        '................',
        '................',
        '................',
        '................'
      ],
      patB: [
        'x..x..x.x..x....',
        '....x.......x...',
        '................',
        'x.x.x.x.x.x.x.x.',
        '..............x.',
        '................',
        '................',
        'x...............'
      ],
      basA: '0___4___0___4___',
      basB: '0_4_0_4_5_3_4_2_',
      leadA: '0_2_4_7_4_______',
      leadB: '4.5.7.9.7_4_2_4_'
    }
  ];

  function mount(api){
    const scroll = document.querySelector('#merpan .rkscroll');
    if (!scroll || document.getElementById('ldStilmallar')) return;
    const sek = document.createElement('div');
    sek.className = 'ldsek';
    sek.id = 'ldStilmallar';
    sek.innerHTML = `<h3>✨ STILMALLAR (SNABBSTART)</h3><div class="ldknapp">${STILAR.map(s =>
      `<button class="lilla" type="button" data-stilmall="${s.id}" title="${s.besk}">${s.namn}</button>`
    ).join('')}</div><small style="display:block;margin-top:6px;opacity:.75;font-size:.78rem">Laddar färdig grund med mönster A (vers) + B (refräng), ackord, bas och melodi. Ångra med ↶.</small>`;
    scroll.prepend(sek);
    sek.addEventListener('click', e => {
      const b = e.target.closest('[data-stilmall]');
      if (!b) return;
      const st = STILAR.find(x => x.id === b.dataset.stilmall);
      if (st) api.laddaStil(st);
    });
  }

  window.PPStilmallar = { STILAR, mount };
})();
