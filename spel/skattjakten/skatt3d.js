/* Isometrisk 3D-dungeon-motor för Skattjakten (three.js).
   Tre sammanhängande biomer i samma labyrint: Skogsruinen, Frostborgen och Fackelgrottan.
   Använder InstancedMesh för hög prestanda på skol-iPads och Chromebooks. */
import * as THREE from 'three';

const BIOME_CFG = {
  skog: {
    name: '🌲 Skogsruinen',
    bg: new THREE.Color(0x274538),
    fog: new THREE.Color(0x274538),
    amb: new THREE.Color(0xdcf5dc),
    ambI: 1.25,
    dir: new THREE.Color(0xfff4d6),
    dirI: 1.2,
    torchI: 2.2,
    torchCol: 0xffd27d,
    floorCols: [0x6fa65f, 0x7cb369, 0x649956, 0x85ba6e],
    wallCols: [0x5e8264, 0x6b9170, 0x527558]
  },
  is: {
    name: '❄️ Frostborgen',
    bg: new THREE.Color(0x213a57),
    fog: new THREE.Color(0x213a57),
    amb: new THREE.Color(0xd4ecff),
    ambI: 1.15,
    dir: new THREE.Color(0xf0f8ff),
    dirI: 1.1,
    torchI: 2.4,
    torchCol: 0xffe099,
    floorCols: [0xadd4ea, 0xb8dff4, 0x9ec7df, 0xc4e8fa],
    wallCols: [0x5e89b0, 0x6a98c2, 0x507aa0]
  },
  grotta: {
    name: '🔥 Fackelgrottan',
    bg: new THREE.Color(0x181e33),
    fog: new THREE.Color(0x181e33),
    amb: new THREE.Color(0x9aa8d6),
    ambI: 0.78,
    dir: new THREE.Color(0xb5c6f2),
    dirI: 0.65,
    torchI: 5.2,
    torchCol: 0xffa84c,
    floorCols: [0x525b78, 0x5a6482, 0x49516b, 0x636d8c],
    wallCols: [0x394159, 0x424b66, 0x31384d]
  }
};

function makeTileTexture(baseHex, accentHex, style) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = baseHex;
  x.fillRect(0, 0, 64, 64);
  // Sömlös, mjuk marktextur utan fyrkantiga rutramar!
  if (style === 'skog') {
    for (let i = 0; i < 24; i++) {
      x.fillStyle = i % 3 === 0 ? '#97c97c' : accentHex;
      x.globalAlpha = 0.16 + (i % 3) * 0.06;
      x.beginPath();
      x.arc((i * 19 + 7) % 60 + 2, (i * 29 + 11) % 60 + 2, 2 + (i % 3) * 1.4, 0, Math.PI * 2);
      x.fill();
    }
  } else if (style === 'is') {
    for (let i = 0; i < 16; i++) {
      x.fillStyle = i % 2 === 0 ? '#ffffff' : '#8ab9d6';
      x.globalAlpha = 0.18;
      x.beginPath();
      x.ellipse((i * 23 + 9) % 58 + 3, (i * 17 + 5) % 58 + 3, 6, 2.5, (i % 4) * 0.5, 0, Math.PI * 2);
      x.fill();
    }
  } else {
    for (let i = 0; i < 18; i++) {
      x.fillStyle = i % 4 === 0 ? '#687396' : accentHex;
      x.globalAlpha = 0.16;
      x.beginPath();
      x.arc((i * 21 + 5) % 58 + 3, (i * 31 + 7) % 58 + 3, 3 + (i % 3) * 1.8, 0, Math.PI * 2);
      x.fill();
    }
    x.strokeStyle = 'rgba(255,130,45,0.22)';
    x.lineWidth = 1.6;
    x.beginPath(); x.moveTo(10, 48); x.lineTo(28, 34); x.lineTo(44, 39); x.stroke();
  }
  x.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createChestMesh() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x8e5630, roughness: 0.7 });
  const lidM = new THREE.MeshStandardMaterial({ color: 0xb6723e, roughness: 0.65 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xf6c945, roughness: 0.3, metalness: 0.45, emissive: 0x553800, emissiveIntensity: 0.35 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.32, 0.44), wood);
  base.position.y = 0.16;
  // Lock på gångjärn baktill så det kan fällas upp vid öppning!
  const lidHinge = new THREE.Group();
  lidHinge.position.set(0, 0.32, -0.22);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.16, 0.48), lidM);
  lid.position.set(0, 0.08, 0.22);
  const band1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.50), gold);
  band1.position.set(-0.18, 0.08, 0.22);
  const band2 = band1.clone(); band2.position.x = 0.18;
  lidHinge.add(lid, band1, band2);
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.06), gold);
  lock.position.set(0, 0.28, 0.24);
  const innerGlow = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.06, 0.32), new THREE.MeshBasicMaterial({ color: 0xffe478, transparent: true, opacity: 0.0 }));
  innerGlow.position.set(0, 0.31, 0);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), new THREE.MeshBasicMaterial({ color: 0xffe07a, transparent: true, opacity: 0.28 }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.015;
  g.add(base, lidHinge, lock, innerGlow, glow);
  g.userData = { bob: Math.random() * 6.28, lidHinge, innerGlow, kind: 'chest' };
  return g;
}

function createShopMesh() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x7c4d2b, roughness: 0.8 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.36, 0.56), wood);
  counter.position.y = 0.18;
  g.add(counter);
  for (const sx of [-0.36, 0.36]) for (const sz of [-0.22, 0.22]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 6), wood);
    p.position.set(sx, 0.48, sz); g.add(p);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.14, 0.72), new THREE.MeshStandardMaterial({ color: 0xd94848, roughness: 0.6 }));
  roof.position.y = 0.98; roof.rotation.x = 0.12; g.add(roof);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.15, 0.73), new THREE.MeshStandardMaterial({ color: 0xfff3d4, roughness: 0.6 }));
  stripe.position.y = 0.985; stripe.rotation.x = 0.12; g.add(stripe);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe484 }));
  lamp.position.set(0, 0.78, 0.28); g.add(lamp);
  const light = new THREE.PointLight(0xffd778, 2.2, 5.5, 1.5);
  light.position.set(0, 0.9, 0.35); g.add(light);
  return g;
}

function createExitMesh() {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0x3b455e, roughness: 0.8 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe6be53, roughness: 0.35, metalness: 0.5 });
  const pL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.25, 0.34), stone); pL.position.set(-0.36, 0.62, 0);
  const pR = pL.clone(); pR.position.x = 0.36;
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.26, 0.40), stone); top.position.set(0, 1.28, 0);
  const portalMat = new THREE.MeshBasicMaterial({ color: 0x314568, transparent: true, opacity: 0.82 });
  const portal = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 1.05), portalMat);
  portal.position.set(0, 0.58, 0.04);
  const jewels = [];
  for (let i = 0; i < 3; i++) {
    const jm = new THREE.MeshStandardMaterial({ color: 0x50607a, emissive: 0x000000 });
    const j = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), jm);
    j.position.set((i - 1) * 0.26, 1.32, 0.22);
    g.add(j); jewels.push(j);
  }
  const archTrim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.42), gold); archTrim.position.set(0, 1.16, 0);
  const light = new THREE.PointLight(0x6fd8ff, 1.6, 5, 1.6); light.position.set(0, 0.8, 0.45);
  g.add(pL, pR, top, portal, archTrim, light);
  g.userData = { portalMat, jewels, light };
  return g;
}

function createQuestMesh(index) {
  const g = new THREE.Group();
  if (index === 0) {
    // Del 1: 🌲 Skogsbron – en riktig 3D-vindbrygga som börjar uppfälld och fälls ner!
    const water = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.96), new THREE.MeshBasicMaterial({ color: 0x3b8ea5, transparent: true, opacity: 0.85 }));
    water.rotation.x = -Math.PI / 2; water.position.y = 0.012;
    const postM = new THREE.MeshStandardMaterial({ color: 0x6b7785, roughness: 0.8 });
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.16), postM); p1.position.set(-0.4, 0.36, -0.38);
    const p2 = p1.clone(); p2.position.x = 0.4;
    const hinge = new THREE.Group();
    hinge.position.set(0, 0.08, -0.40);
    const plankM = new THREE.MeshStandardMaterial({ color: 0x9b6637, roughness: 0.75 });
    const railM = new THREE.MeshStandardMaterial({ color: 0xc99a4b, roughness: 0.5 });
    for (let i = 0; i < 4; i++) {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.17), plankM);
      pl.position.set(0, 0, 0.12 + i * 0.21);
      hinge.add(pl);
    }
    const rL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.82), railM); rL.position.set(-0.36, 0.06, 0.42);
    const rR = rL.clone(); rR.position.x = 0.36;
    hinge.add(rL, rR);
    hinge.rotation.x = -1.26; // Uppfälld från start!
    const crystalMat = new THREE.MeshStandardMaterial({ color: 0x36c77a, emissive: 0x36c77a, emissiveIntensity: 0.55, roughness: 0.2 });
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), crystalMat);
    crystal.position.set(0, 0.92, -0.38);
    const light = new THREE.PointLight(0x36c77a, 1.5, 4.5, 1.6); light.position.set(0, 0.95, -0.2);
    g.add(water, p1, p2, hinge, crystal, light);
    g.userData = { qType: 'bridge', hinge, bridgeRot: -1.26, crystal, crystalMat, light, bob: 0.4 };
    return g;
  }
  if (index === 1) {
    // Del 2: ❄️ Frostportalen – två ispelare + svävande runring som tänds och snurrar!
    const iceM = new THREE.MeshStandardMaterial({ color: 0x7bc8eb, roughness: 0.25, metalness: 0.15 });
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.96, 0.20), iceM); p1.position.set(-0.38, 0.48, 0);
    const p2 = p1.clone(); p2.position.x = 0.38;
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x62d4ff, emissive: 0x1d7eb8, emissiveIntensity: 0.5, roughness: 0.2 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 8, 20), ringMat);
    ring.position.set(0, 0.72, 0);
    const crystalMat = new THREE.MeshStandardMaterial({ color: 0x8be6ff, emissive: 0x62d4ff, emissiveIntensity: 0.6, roughness: 0.15 });
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), crystalMat);
    crystal.position.set(0, 0.72, 0);
    const light = new THREE.PointLight(0x62d4ff, 1.5, 4.8, 1.6); light.position.set(0, 0.85, 0);
    g.add(p1, p2, ring, crystal, light);
    g.userData = { qType: 'portal', ring, ringMat, crystal, crystalMat, light, bob: 2.1 };
    return g;
  }
  // Del 3: 🔥 Fackelaltaret – två eldfat som flammar upp när altaret löses!
  const stone = new THREE.MeshStandardMaterial({ color: 0x525c73, roughness: 0.8 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.26, 0.42), stone); base.position.y = 0.13;
  const bowlM = new THREE.MeshStandardMaterial({ color: 0x3b4254, roughness: 0.65, metalness: 0.3 });
  const bL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.22, 8), bowlM); bL.position.set(-0.30, 0.36, 0);
  const bR = bL.clone(); bR.position.x = 0.30;
  const flameM = new THREE.MeshBasicMaterial({ color: 0xffb340 });
  const fL = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), flameM); fL.position.set(-0.30, 0.58, 0); fL.scale.setScalar(0.01);
  const fR = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), flameM); fR.position.set(0.30, 0.58, 0); fR.scale.setScalar(0.01);
  const crystalMat = new THREE.MeshStandardMaterial({ color: 0xff9f43, emissive: 0xff7b1c, emissiveIntensity: 0.55, roughness: 0.2 });
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), crystalMat); crystal.position.set(0, 0.62, 0);
  const light = new THREE.PointLight(0xffa03a, 1.2, 5.5, 1.5); light.position.set(0, 0.85, 0);
  g.add(base, bL, bR, fL, fR, crystal, light);
  g.userData = { qType: 'altar', flames: [fL, fR], flamePower: 0, crystal, crystalMat, light, bob: 4.2 };
  return g;
}

function createFoeMesh(biome, worldObs) {
  const g = new THREE.Group();
  const bodyGrp = new THREE.Group();
  g.add(bodyGrp);
  let animKind = worldObs ? 'world' : biome;
  let parts = {};
  if (worldObs) {
    const col = biome === 'skog' ? 0x7c5334 : biome === 'is' ? 0xcce8ff : 0x5c687a;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.88, 7), new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 }));
    bar.rotation.z = Math.PI / 2 - 0.15; bar.position.y = 0.26;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 }));
    rock.position.set(0.22, 0.2, 0.12);
    bodyGrp.add(bar, rock);
  } else if (biome === 'skog') {
    // Svamp-golem med guppande hatt och viftande armar
    const woodM = new THREE.MeshStandardMaterial({ color: 0x8b5a34, roughness: 0.8 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 0.52, 8), woodM);
    body.position.y = 0.26;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.37, 0.34, 8), new THREE.MeshStandardMaterial({ color: 0xd94848, roughness: 0.6 }));
    cap.position.y = 0.65;
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.24, 0.10), woodM); armL.position.set(-0.30, 0.34, 0);
    const armR = armL.clone(); armR.position.x = 0.30;
    const eyeM = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), eyeM); e1.position.set(-0.09, 0.36, 0.24);
    const e2 = e1.clone(); e2.position.x = 0.09;
    bodyGrp.add(body, cap, armL, armR, e1, e2);
    parts = { cap, armL, armR };
  } else if (biome === 'is') {
    // Isgolem / snögubbe med gungande armar
    const snow = new THREE.MeshStandardMaterial({ color: 0xe6f3ff, roughness: 0.55 });
    const twig = new THREE.MeshStandardMaterial({ color: 0x6b4a32, roughness: 0.85 });
    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), snow); b1.position.y = 0.26;
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), snow); b2.position.y = 0.64;
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 5), twig); armL.position.set(-0.30, 0.44, 0); armL.rotation.z = 0.7;
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 5), twig); armR.position.set(0.30, 0.44, 0); armR.rotation.z = -0.7;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 6), new THREE.MeshStandardMaterial({ color: 0xff8c2b }));
    nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.64, 0.22);
    const eyeM = new THREE.MeshBasicMaterial({ color: 0x1d2b53 });
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), eyeM); e1.position.set(-0.07, 0.69, 0.17);
    const e2 = e1.clone(); e2.position.x = 0.07;
    bodyGrp.add(b1, b2, armL, armR, nose, e1, e2);
    parts = { head: b2, armL, armR };
  } else {
    // Svävande grottspöke med glödande ögon och svajande mantel
    const ghostM = new THREE.MeshStandardMaterial({ color: 0x7a65cc, emissive: 0x3a2678, emissiveIntensity: 0.5, roughness: 0.45 });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.62, 10), ghostM); body.position.y = 0.46;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), ghostM); head.position.y = 0.66;
    const eyeM = new THREE.MeshBasicMaterial({ color: 0xffe478 });
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), eyeM); e1.position.set(-0.08, 0.68, 0.18);
    const e2 = e1.clone(); e2.position.x = 0.08;
    bodyGrp.add(body, head, e1, e2);
    parts = { ghostM };
  }
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.34, 16), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02;
  g.add(ring);
  g.userData = { bob: Math.random() * 6.28, bodyGrp, ring, animKind, parts, worldObs: !!worldObs };
  return g;
}

function createTrapMesh(tr) {
  const g = new THREE.Group();
  const warnMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.14, side: THREE.DoubleSide });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), warnMat);
  plate.rotation.x = -Math.PI / 2; plate.position.y = 0.018;
  g.add(plate);

  if (tr.kind === 'pendel') {
    // 🌲 Skogsruinen: svängande träpendel i en ställning över stigen
    const wood = new THREE.MeshStandardMaterial({ color: 0x6f472a, roughness: 0.8 });
    const band = new THREE.MeshStandardMaterial({ color: 0x3b4454, roughness: 0.5, metalness: 0.4 });
    const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.55, 6), wood); pL.position.set(-0.44, 0.77, 0);
    const pR = pL.clone(); pR.position.x = 0.44;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.10, 0.12), wood); beam.position.set(0, 1.54, 0);
    const pivot = new THREE.Group(); pivot.position.set(0, 1.52, 0);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.05, 5), band); rope.position.y = -0.52;
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.52, 8), wood); log.rotation.x = Math.PI / 2; log.position.y = -1.08;
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.10, 8), band); ring.rotation.x = Math.PI / 2; ring.position.y = -1.08;
    pivot.add(rope, log, ring);
    pivot.rotation.z = 0.95;
    g.add(pL, pR, beam, pivot);
    g.userData = { tr, warnMat, pivot };
  } else if (tr.kind === 'spikar') {
    // ❄️ Frostborgen: fyra iskristall-spikar som skjuter upp ur golvplattan
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 0.82), new THREE.MeshStandardMaterial({ color: 0x6e9bc2, roughness: 0.45 }));
    base.position.y = 0.02;
    const spikesGrp = new THREE.Group();
    const spikeM = new THREE.MeshStandardMaterial({ color: 0x9cecff, emissive: 0x2a88c4, emissiveIntensity: 0.55, roughness: 0.15 });
    for (const [sx, sz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 5), spikeM);
      sp.position.set(sx, 0.31, sz);
      spikesGrp.add(sp);
    }
    spikesGrp.position.y = -0.58;
    g.add(base, spikesGrp);
    g.userData = { tr, warnMat, spikesGrp };
  } else {
    // 🔥 Fackelgrottan: pilfälla i angränsande vägg + glödande eldpil
    const [dx, dy] = tr.dir || [1, 0];
    const ang = Math.atan2(dx, dy);
    const holder = new THREE.Group();
    holder.rotation.y = ang;
    const stone = new THREE.MeshStandardMaterial({ color: 0x454e66, roughness: 0.8 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.18), stone);
    box.position.set(0, 0.48, -0.46);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xff9f43 });
    const eye = new THREE.Mesh(new THREE.CircleGeometry(0.08, 10), glowMat);
    eye.position.set(0, 0.48, -0.36);
    const arrow = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.52, 6), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
    shaft.rotation.x = Math.PI / 2;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 6), new THREE.MeshBasicMaterial({ color: 0xff6b35 }));
    tip.rotation.x = Math.PI / 2; tip.position.z = 0.30;
    arrow.add(shaft, tip);
    arrow.position.set(0, 0.48, -0.40);
    arrow.visible = false;
    holder.add(box, eye, arrow);
    g.add(holder);
    g.userData = { tr, warnMat, glowMat, arrow };
  }
  g.position.set(tr.x, 0, tr.y);
  return g;
}

function createPropMesh(biome) {
  const g = new THREE.Group();
  if (biome === 'skog') {
    // Trätunna med två järnband
    const wood = new THREE.MeshStandardMaterial({ color: 0x8e5630, roughness: 0.78 });
    const band = new THREE.MeshStandardMaterial({ color: 0x3b4454, metalness: 0.45, roughness: 0.5 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.36, 9), wood); body.position.y = 0.18;
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.045, 9), band); b1.position.y = 0.10;
    const b2 = b1.clone(); b2.position.y = 0.27;
    g.add(body, b1, b2);
  } else if (biome === 'is') {
    // Frostig is-urna
    const ice = new THREE.MeshStandardMaterial({ color: 0x9ce2ff, emissive: 0x1b6696, emissiveIntensity: 0.35, roughness: 0.2 });
    const trim = new THREE.MeshStandardMaterial({ color: 0xe6f6ff, roughness: 0.3 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 7), ice); body.scale.set(1, 1.15, 1); body.position.y = 0.19;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.10, 8), trim); neck.position.y = 0.37;
    g.add(body, neck);
  } else {
    // Lerkruka med guldrand
    const clay = new THREE.MeshStandardMaterial({ color: 0xb85c38, roughness: 0.72 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xf2c230, metalness: 0.4, roughness: 0.4 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 7), clay); body.scale.set(1, 1.1, 1); body.position.y = 0.18;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.025, 6, 10), gold); rim.rotation.x = Math.PI / 2; rim.position.y = 0.36;
    g.add(body, rim);
  }
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.20, 10), new THREE.MeshBasicMaterial({ color: 0x0b1220, transparent: true, opacity: 0.28 }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.015;
  g.add(sh);
  return g;
}

function createLandmarkMesh(type) {
  const g = new THREE.Group();
  const anim = {};
  if (type === 'cottage') {
    // 🌲 Skogskoja med sadeltak, varmt lysande fönster och skorsten
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 0.84), new THREE.MeshStandardMaterial({ color: 0x9c6b43, roughness: 0.82 }));
    wall.position.y = 0.36;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.56, 4), new THREE.MeshStandardMaterial({ color: 0xb8463a, roughness: 0.72 }));
    roof.rotation.y = Math.PI / 4; roof.position.y = 0.98;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.40, 0.06), new THREE.MeshStandardMaterial({ color: 0x5c361d, roughness: 0.85 }));
    door.position.set(0, 0.20, 0.42);
    const winM = new THREE.MeshBasicMaterial({ color: 0xffe484 });
    const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.06), winM); w1.position.set(-0.26, 0.42, 0.42);
    const w2 = w1.clone(); w2.position.x = 0.26;
    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.38, 0.16), new THREE.MeshStandardMaterial({ color: 0x6b727d, roughness: 0.9 }));
    chim.position.set(0.24, 1.05, -0.18);
    const pl = new THREE.PointLight(0xffcf70, 1.5, 4.5, 1.6); pl.position.set(0, 0.55, 0.65);
    g.add(wall, roof, door, w1, w2, chim, pl);
    anim.smokePos = [0.24, 1.28, -0.18];
  } else if (type === 'watchtower') {
    // 🌲 Högt utkikstorn i trä med plattform, spetstak och fladdrande vimpel
    const wood = new THREE.MeshStandardMaterial({ color: 0x7c4e2c, roughness: 0.85 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 0.88), new THREE.MeshStandardMaterial({ color: 0x9e6a3e, roughness: 0.8 }));
    deck.position.y = 1.12;
    for (const sx of [-0.32, 0.32]) for (const sz of [-0.32, 0.32]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 1.78, 6), wood);
      leg.position.set(sx, 0.89, sz); g.add(leg);
    }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.52, 4), new THREE.MeshStandardMaterial({ color: 0x3b7a47, roughness: 0.78 }));
    roof.rotation.y = Math.PI / 4; roof.position.y = 2.02;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 5), wood); pole.position.y = 2.46;
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.03), new THREE.MeshStandardMaterial({ color: 0xe5484d, roughness: 0.6 }));
    flag.position.set(0.18, 2.58, 0);
    g.add(deck, roof, pole, flag);
    anim.flag = flag;
  } else if (type === 'waterwheel') {
    // 🌲 Snurrande vattenhjul vid kanten av skogsön
    const wood = new THREE.MeshStandardMaterial({ color: 0x784a28, roughness: 0.82 });
    const hub = new THREE.Group(); hub.position.set(0, -0.18, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 6, 14), wood);
    hub.add(rim);
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.07, 0.16), wood);
      sp.rotation.z = (i / 6) * Math.PI;
      hub.add(sp);
    }
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.9, 0.22), new THREE.MeshStandardMaterial({ color: 0x5c665c, roughness: 0.9 }));
    post.position.set(0, 0.15, -0.22);
    g.add(post, hub);
    anim.wheel = hub;
  } else if (type === 'icetower') {
    // ❄️ Borgtorn i is och sten med tinnar och blå vimpel
    const stone = new THREE.MeshStandardMaterial({ color: 0x6b9ac2, roughness: 0.35, metalness: 0.1 });
    const ice = new THREE.MeshStandardMaterial({ color: 0xb6eaff, roughness: 0.2, metalness: 0.15 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 1.85, 8), stone); body.position.y = 0.92;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.46, 0.24, 8), ice); top.position.y = 1.92;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.72, 8), ice); spire.position.y = 2.38;
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.08), new THREE.MeshBasicMaterial({ color: 0xffe999 })); win.position.set(0, 1.25, 0.42);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.15, 0.03), new THREE.MeshStandardMaterial({ color: 0x3d8bfd, roughness: 0.5 }));
    flag.position.set(0.18, 2.74, 0);
    g.add(body, top, spire, win, flag);
    anim.flag = flag;
  } else if (type === 'igloo') {
    // ❄️ Mysig igloo / vinterstuga med varmt ljus
    const snow = new THREE.MeshStandardMaterial({ color: 0xe6f4ff, roughness: 0.45 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), snow);
    const ent = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.34), snow); ent.position.set(0, 0.14, 0.42);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.20, 0.05), new THREE.MeshBasicMaterial({ color: 0xffdf80 })); glow.position.set(0, 0.12, 0.58);
    g.add(dome, ent, glow);
  } else {
    // 🔥 Dvärgsmedja / grottorn med glödande smedjefönster
    const dark = new THREE.MeshStandardMaterial({ color: 0x343b52, roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.55, 0.88), dark); body.position.y = 0.78;
    const rim = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.18, 1.02), new THREE.MeshStandardMaterial({ color: 0x4b5470, roughness: 0.8 })); rim.position.y = 1.62;
    const forge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.06), new THREE.MeshBasicMaterial({ color: 0xff7b1c })); forge.position.set(0, 0.52, 0.44);
    const fl = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial({ color: 0xff9e3d })); fl.position.y = 1.92;
    const pl = new THREE.PointLight(0xff7b1c, 2.0, 5.2, 1.6); pl.position.set(0, 2.0, 0.2);
    g.add(body, rim, forge, fl, pl);
    anim.flame = fl; anim.light = pl;
  }
  g.userData.lm = anim;
  return g;
}

class Skatt3D {
  constructor(stageEl, onTileClick) {
    this.stageEl = stageEl;
    this.onTileClick = onTileClick;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.domElement.className = 'cv3d';
    this.renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;';
    stageEl.prepend(this.renderer.domElement);

    // 2D overlay för affärspil, kartmarkörer och flytande gnistor
    this.hudCv = document.createElement('canvas');
    this.hudCv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;';
    stageEl.appendChild(this.hudCv);
    this.hudCtx = this.hudCv.getContext('2d');

    this.scene = new THREE.Scene();
    this.scene.background = BIOME_CFG.skog.bg.clone();
    this.scene.fog = new THREE.FogExp2(BIOME_CFG.skog.fog.getHex(), 0.048);

    this.camera = new THREE.PerspectiveCamera(34, 1, 0.5, 80);
    this.ambLight = new THREE.AmbientLight(0xc8ebd0, 0.72);
    this.hemiLight = new THREE.HemisphereLight(0xe4f7e8, 0x3a5244, 0.65);
    this.dirLight = new THREE.DirectionalLight(0xfff1cc, 1.05);
    this.dirLight.position.set(9, 18, 11);
    this.scene.add(this.ambLight, this.hemiLight, this.dirLight);

    this.textures = {
      skog: makeTileTexture('#6c9a5e', '#46703d', 'skog'),
      is: makeTileTexture('#a8cde2', '#ffffff', 'is'),
      grotta: makeTileTexture('#404862', '#282e42', 'grotta')
    };

    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);
    this.objMeshes = new Map();
    this.propMeshes = new Map();
    this.trapMeshes = [];
    this.dying = [];
    this.torches = [];
    this.particles = [];
    this.ambParts = [];
    this.butterflies = [];
    this.lavaBubbles = [];
    this.landmarks = [];
    this.smokePuffs = [];
    this.walkMeshes = [];
    this.lavaMat = null;
    this.waterMat = null;
    this.lastStepT0 = 0;
    this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.playerGroup = null;
    this.playerLight = null;
    this.targetRing = null;
    this.raycaster = new THREE.Raycaster();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.pointer = new THREE.Vector2();
    this.G = null;
    this.lastBiome = 'skog';
    this.camAngle = 0.28;
    this.targetAngle = 0.28;
    this.camStick = { x: 0, y: 0 };
    this.curCam = new THREE.Vector3(4, 13.5, 11);
    this.curLook = new THREE.Vector3(1, 0.2, 1);

    // Klicka/tryck på 3D-golvet för att gå dit
    let downPos = null;
    this.renderer.domElement.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      downPos = { x: e.clientX, y: e.clientY };
    });
    this.renderer.domElement.addEventListener('pointerup', e => {
      if (!downPos || !this.G) return;
      const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (moved > 14) return;
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      let tx = null, ty = null;
      if (this.walkMeshes.length) {
        const hits = this.raycaster.intersectObjects(this.walkMeshes, false);
        if (hits.length) {
          tx = Math.round(hits[0].point.x);
          ty = Math.round(hits[0].point.z);
        }
      }
      if (tx === null) {
        const hit = new THREE.Vector3();
        const curEv = this.elevAt(this.G.px, this.G.py);
        this.groundPlane.constant = -curEv;
        if (this.raycaster.ray.intersectPlane(this.groundPlane, hit)) {
          tx = Math.round(hit.x); ty = Math.round(hit.z);
        }
      }
      if (tx !== null && tx >= 0 && ty >= 0 && tx < this.G.n && ty < this.G.n) {
        this.onTileClick?.(tx, ty);
      }
    });

    this.resize();
  }

  resize() {
    const r = this.stageEl.getBoundingClientRect();
    const w = Math.max(1, r.width), h = Math.max(1, r.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.W = w; this.H = h; this.dpr = dpr;
    this.renderer.setSize(w, h, false);
    this.hudCv.width = Math.round(w * dpr);
    this.hudCv.height = Math.round(h * dpr);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  rotate(dir) {
    this.targetAngle += (dir >= 0 ? 1 : -1) * (Math.PI / 2);
  }

  setCamStick(x, y) {
    this.camStick.x = x || 0;
    this.camStick.y = y || 0;
  }

  screenDir(dx, dy) {
    // Kontinuerlig 360°-riktning i XZ-planet efter kamerans nuvarande vinkel
    const s = Math.sin(this.camAngle), c = Math.cos(this.camAngle);
    return [dx * c + dy * s, -dx * s + dy * c];
  }

  screenToGrid(dx, dy) {
    // Mappa skärm-upp/höger/ner/vänster till närmaste rutnätsriktning efter kameravinkeln
    const s = Math.sin(this.targetAngle), c = Math.cos(this.targetAngle);
    // Skärmens höger-vektor i XZ är (cos, -sin); skärmens nedåt-vektor i XZ är (sin, cos)
    const wx = dx * c + dy * s;
    const wz = -dx * s + dy * c;
    return Math.abs(wx) >= Math.abs(wz) ? [Math.sign(wx), 0] : [0, Math.sign(wz)];
  }

  openChest(x, y) {
    const key = x + ',' + y;
    const m = this.objMeshes.get(key);
    if (!m) return;
    this.objMeshes.delete(key);
    this.dying.push({ m, kind: 'chest', t: 0, dur: 0.85 });
  }

  smashProp(x, y, bm) {
    const key = x + ',' + y;
    const m = this.propMeshes.get(key);
    if (m) {
      this.propMeshes.delete(key);
      this.dying.push({ m, kind: 'prop', t: 0, dur: 0.38 });
    }
    this.burst(x, y, bm === 'is' ? 0x9cecff : bm === 'grotta' ? 0xffb347 : 0xd49b54);
  }

  stepPuff(x, y, bm) {
    if (this.reducedMotion) return;
    const ev = this.elevAt(x, y);
    const col = bm === 'is' ? 0xeaf6ff : bm === 'grotta' ? 0x7b8299 : 0x9ac77d;
    const geo = new THREE.SphereGeometry(0.055, 5, 5);
    const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.65 });
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(geo, mat);
      const a = Math.random() * Math.PI * 2;
      m.position.set(x + Math.cos(a) * 0.16, ev + 0.06, y + Math.sin(a) * 0.16);
      this.worldGroup.add(m);
      this.particles.push({ m, vx: Math.cos(a) * 0.018, vy: 0.028 + Math.random() * 0.015, vz: Math.sin(a) * 0.018, life: 0.65 });
    }
  }

  elevAt(x, y) {
    const G = this.G;
    if (!G || !G.elev) return 0;
    const x0 = Math.max(0, Math.min(G.n - 1, Math.floor(x)));
    const y0 = Math.max(0, Math.min(G.n - 1, Math.floor(y)));
    const x1 = Math.max(0, Math.min(G.n - 1, Math.ceil(x)));
    const y1 = Math.max(0, Math.min(G.n - 1, Math.ceil(y)));
    const fx = x - x0, fy = y - y0;
    const e00 = G.elev[y0][x0] || 0, e10 = G.elev[y0][x1] || 0;
    const e01 = G.elev[y1][x0] || 0, e11 = G.elev[y1][x1] || 0;
    return (e00 * (1 - fx) + e10 * fx) * (1 - fy) + (e01 * (1 - fx) + e11 * fx) * fy;
  }

  build(G, petImg) {
    this.G = G;
    // Rensa gammal värld
    while (this.worldGroup.children.length) this.worldGroup.remove(this.worldGroup.children[0]);
    this.objMeshes.clear();
    this.propMeshes.clear();
    this.trapMeshes = [];
    this.dying = [];
    this.torches = [];
    this.particles = [];
    this.ambParts = [];
    this.butterflies = [];
    this.lavaBubbles = [];
    this.landmarks = [];
    this.smokePuffs = [];
    this.walkMeshes = [];
    this.lavaMat = null;
    this.waterMat = null;
    this.camAngle = 0.28;
    this.targetAngle = 0.28;

    const n = G.n;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const ABYSS_Y = -2.25;

    // Avgrundsplan under öarna: vatten i Skogsruinen, djup isravin i Frostborgen, glödande lava i Fackelgrottan!
    const qBridgeY = G.questSpots?.[0]?.[1] ?? Math.floor(n / 3);
    const qPortalY = G.questSpots?.[1]?.[1] ?? Math.floor((2 * n) / 3);
    const mkAbyss = (zStart, zEnd, mat, yPos) => {
      const w = n + 26, h = Math.max(2, zEnd - zStart);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(n / 2, yPos, (zStart + zEnd) / 2);
      this.worldGroup.add(m);
    };
    this.waterMat = new THREE.MeshStandardMaterial({ color: 0x1d6878, emissive: 0x0c3442, emissiveIntensity: 0.45, roughness: 0.22, metalness: 0.15 });
    const iceAbyssMat = new THREE.MeshStandardMaterial({ color: 0x183452, emissive: 0x102a46, emissiveIntensity: 0.5, roughness: 0.35 });
    this.lavaMat = new THREE.MeshStandardMaterial({ color: 0xd94b16, emissive: 0xff5a1f, emissiveIntensity: 0.85, roughness: 0.35 });
    mkAbyss(-12, qBridgeY, this.waterMat, ABYSS_Y);
    mkAbyss(qBridgeY, qPortalY, iceAbyssMat, ABYSS_Y - 0.15);
    mkAbyss(qPortalY, n + 12, this.lavaMat, ABYSS_Y - 0.05);

    // Dela upp platåer ('floor'), broar ('bridge') och enstaka klippor ('cliff') per biom
    const floors = { skog: [], is: [], grotta: [] };
    const bridges = { skog: [], is: [], grotta: [] };
    const cliffs = { skog: [], is: [], grotta: [] };
    const trees = [], crystals = [], wallTorches = [];

    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const b = G.biome[y][x];
        const lk = G.look[y][x];
        const ev = G.elev ? (G.elev[y][x] || 0) : 0;
        const kind = G.tileKind ? G.tileKind[y][x] : (G.g[y][x] === 0 ? 'floor' : 'cliff');
        if (G.g[y][x] === 0) {
          if (kind === 'bridge') bridges[b].push({ x, y, lk, ev });
          else floors[b].push({ x, y, lk, ev });
        } else if (kind === 'cliff') {
          cliffs[b].push({ x, y, lk, ev });
          const adj = (G.g[y - 1]?.[x] === 0) || (G.g[y + 1]?.[x] === 0) || (G.g[y]?.[x - 1] === 0) || (G.g[y]?.[x + 1] === 0);
          if (adj) {
            if (b === 'skog' && lk > 0.38) trees.push({ x, y, lk, ev });
            else if (b === 'is' && lk > 0.45) crystals.push({ x, y, lk, ev });
            else if (b === 'grotta' && lk > 0.62 && wallTorches.length < 18) wallTorches.push({ x, y, lk, ev });
          }
        }
      }
    }

    const floorGeo = new THREE.BoxGeometry(1.01, 0.24, 1.01);
    const pillarGeo = new THREE.BoxGeometry(0.99, 1, 0.99);
    const cliffGeo = new THREE.BoxGeometry(1.01, 1, 1.01);
    const bridgeGeo = new THREE.BoxGeometry(0.94, 0.14, 0.94);
    const bPostGeo = new THREE.CylinderGeometry(0.06, 0.08, 1, 6);
    const railGeo = new THREE.BoxGeometry(0.92, 0.14, 0.07);
    const underCols = { skog: 0x5c4632, is: 0x456c91, grotta: 0x262b3d };
    const bridgeCols = { skog: 0x9b6538, is: 0x7cb7dc, grotta: 0x525a70 };

    for (const b of ['skog', 'is', 'grotta']) {
      const cfg = BIOME_CFG[b];
      if (floors[b].length) {
        const mat = new THREE.MeshStandardMaterial({ map: this.textures[b], roughness: b === 'is' ? 0.35 : 0.85, metalness: b === 'is' ? 0.15 : 0.05 });
        const im = new THREE.InstancedMesh(floorGeo, mat, floors[b].length);
        const underMat = new THREE.MeshStandardMaterial({ color: underCols[b], roughness: 0.92 });
        const underIm = new THREE.InstancedMesh(pillarGeo, underMat, floors[b].length);
        floors[b].forEach((c, i) => {
          const topY = c.ev + (c.lk - 0.5) * 0.025;
          dummy.position.set(c.x, topY - 0.11, c.y);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          im.setMatrixAt(i, dummy.matrix);
          col.setHex(cfg.floorCols[i % cfg.floorCols.length]);
          im.setColorAt(i, col);

          // Klipp-pelare ner i avgrunden under platån
          const ph = Math.max(0.4, (topY - 0.21) - (ABYSS_Y - 0.2));
          dummy.position.set(c.x, (ABYSS_Y - 0.2) + ph * 0.5, c.y);
          dummy.scale.set(1, ph, 1);
          dummy.updateMatrix();
          underIm.setMatrixAt(i, dummy.matrix);
        });
        im.instanceMatrix.needsUpdate = true;
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
        underIm.instanceMatrix.needsUpdate = true;
        this.worldGroup.add(im, underIm);
        this.walkMeshes.push(im);
      }

      if (bridges[b].length) {
        const bMat = new THREE.MeshStandardMaterial({ color: bridgeCols[b], roughness: 0.78 });
        const bIm = new THREE.InstancedMesh(bridgeGeo, bMat, bridges[b].length);
        const postMat = new THREE.MeshStandardMaterial({ color: b === 'skog' ? 0x613e22 : b === 'is' ? 0x4b7ca1 : 0x343a4d, roughness: 0.85 });
        const postIm = new THREE.InstancedMesh(bPostGeo, postMat, bridges[b].length);
        bridges[b].forEach((c, i) => {
          dummy.position.set(c.x, c.ev - 0.07, c.y);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          bIm.setMatrixAt(i, dummy.matrix);

          const ph = Math.max(0.4, (c.ev - 0.12) - (ABYSS_Y - 0.2));
          dummy.position.set(c.x, (ABYSS_Y - 0.2) + ph * 0.5, c.y);
          dummy.scale.set(1, ph, 1);
          dummy.updateMatrix();
          postIm.setMatrixAt(i, dummy.matrix);

          // Låga broräcken mot stupkanter
          const addRail = (rx, rz, rotY) => {
            const rm = new THREE.Mesh(railGeo, postMat);
            rm.position.set(c.x + rx, c.ev + 0.14, c.y + rz);
            rm.rotation.y = rotY;
            this.worldGroup.add(rm);
          };
          if (G.g[c.y - 1]?.[c.x] === 1 && G.tileKind?.[c.y - 1]?.[c.x] === 'chasm') addRail(0, -0.44, 0);
          if (G.g[c.y + 1]?.[c.x] === 1 && G.tileKind?.[c.y + 1]?.[c.x] === 'chasm') addRail(0, 0.44, 0);
          if (G.g[c.y]?.[c.x - 1] === 1 && G.tileKind?.[c.y]?.[c.x - 1] === 'chasm') addRail(-0.44, 0, Math.PI / 2);
          if (G.g[c.y]?.[c.x + 1] === 1 && G.tileKind?.[c.y]?.[c.x + 1] === 'chasm') addRail(0.44, 0, Math.PI / 2);
        });
        bIm.instanceMatrix.needsUpdate = true;
        postIm.instanceMatrix.needsUpdate = true;
        this.worldGroup.add(bIm, postIm);
        this.walkMeshes.push(bIm);
      }

      if (cliffs[b].length) {
        const mat = new THREE.MeshStandardMaterial({ map: this.textures[b], roughness: b === 'is' ? 0.3 : 0.9, metalness: b === 'is' ? 0.12 : 0.05 });
        const im = new THREE.InstancedMesh(cliffGeo, mat, cliffs[b].length);
        cliffs[b].forEach((c, i) => {
          const topH = c.ev + 0.82 + c.lk * 0.58;
          const totalH = topH - (ABYSS_Y - 0.2);
          dummy.position.set(c.x, (ABYSS_Y - 0.2) + totalH * 0.5, c.y);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, totalH, 1);
          dummy.updateMatrix();
          im.setMatrixAt(i, dummy.matrix);
          col.setHex(cfg.wallCols[i % cfg.wallCols.length]);
          im.setColorAt(i, col);
        });
        im.instanceMatrix.needsUpdate = true;
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
        this.worldGroup.add(im);
      }
    }

    // Riktiga 3D-trappsteg mellan rutor med olika höjdnivå (matchar bro- eller biomfärg!)
    const stepMats = {
      bridge: new THREE.MeshStandardMaterial({ color: 0x87562e, roughness: 0.8 }),
      skog: new THREE.MeshStandardMaterial({ color: 0x8c7b65, roughness: 0.88 }),
      is: new THREE.MeshStandardMaterial({ color: 0x9bcbe8, roughness: 0.4 }),
      grotta: new THREE.MeshStandardMaterial({ color: 0x5c647d, roughness: 0.85 })
    };
    const stepGeo = new THREE.BoxGeometry(0.92, 0.14, 0.32);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (G.g[y][x] !== 0) continue;
        const e1 = G.elev ? (G.elev[y][x] || 0) : 0;
        for (const [dx, dy] of [[1, 0], [0, 1]]) {
          const nx = x + dx, ny = y + dy;
          if (G.g[ny]?.[nx] !== 0) continue;
          const e2 = G.elev ? (G.elev[ny][nx] || 0) : 0;
          if (Math.abs(e1 - e2) > 0.08) {
            const lo = Math.min(e1, e2), hi = Math.max(e1, e2);
            const towardHi = e2 > e1 ? 1 : -1;
            const b = G.biome[y][x];
            const onWoodBridge = b === 'skog' && (G.tileKind?.[y]?.[x] === 'bridge' || G.tileKind?.[ny]?.[nx] === 'bridge');
            const sMat = onWoodBridge ? stepMats.bridge : (stepMats[b] || stepMats.skog);
            for (let s = 0; s < 3; s++) {
              const t = (s + 0.5) / 3;
              const sm = new THREE.Mesh(stepGeo, sMat);
              const off = (t - 0.5) * 0.55 * towardHi;
              sm.position.set(x + dx * 0.5 + dx * off, lo + (hi - lo) * t - 0.07, y + dy * 0.5 + dy * off);
              if (dx !== 0) sm.rotation.y = Math.PI / 2;
              this.worldGroup.add(sm);
            }
          }
        }
      }
    }

    // Flerstegs-granar med stam på klipptoppar i Skogsruinen (och snötäckta granar i Frostborgen!)
    const snowTrees = [];
    cliffs.is.forEach(c => { if (c.lk < 0.34) snowTrees.push(c); });
    const buildTreeSet = (list, trunkCol, leaf1Col, leaf2Col, snowCap) => {
      if (!list.length) return;
      const trGeo = new THREE.CylinderGeometry(0.08, 0.13, 0.52, 6);
      const c1Geo = new THREE.ConeGeometry(0.46, 0.72, 7);
      const c2Geo = new THREE.ConeGeometry(0.35, 0.66, 7);
      const c3Geo = new THREE.ConeGeometry(0.22, 0.48, 7);
      const trIm = new THREE.InstancedMesh(trGeo, new THREE.MeshStandardMaterial({ color: trunkCol, roughness: 0.9 }), list.length);
      const l1Im = new THREE.InstancedMesh(c1Geo, new THREE.MeshStandardMaterial({ color: leaf1Col, roughness: 0.82 }), list.length);
      const l2Im = new THREE.InstancedMesh(c2Geo, new THREE.MeshStandardMaterial({ color: leaf2Col, roughness: 0.8 }), list.length);
      const l3Im = new THREE.InstancedMesh(c3Geo, new THREE.MeshStandardMaterial({ color: snowCap ? 0xeaf6ff : leaf2Col, roughness: snowCap ? 0.45 : 0.78 }), list.length);
      list.forEach((t, i) => {
        const sc = 0.78 + (t.lk - 0.3) * 0.65;
        const baseY = t.ev + 0.82 + t.lk * 0.58;
        const ry = t.lk * 6.28;
        dummy.position.set(t.x, baseY + 0.24 * sc, t.y);
        dummy.scale.set(sc, sc, sc);
        dummy.rotation.set(0, ry, 0);
        dummy.updateMatrix(); trIm.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, baseY + 0.74 * sc, t.y);
        dummy.updateMatrix(); l1Im.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, baseY + 1.14 * sc, t.y);
        dummy.rotation.set(0, ry + 0.5, 0);
        dummy.updateMatrix(); l2Im.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, baseY + 1.48 * sc, t.y);
        dummy.rotation.set(0, ry + 1.0, 0);
        dummy.updateMatrix(); l3Im.setMatrixAt(i, dummy.matrix);
      });
      [trIm, l1Im, l2Im, l3Im].forEach(im => { im.instanceMatrix.needsUpdate = true; this.worldGroup.add(im); });
    };
    // Lövträd (rundade kronor i 2–3 klot) på ungefär en tredjedel av skogsklipporna för rikare variation!
    const leafyTrees = trees.filter((_, i) => i % 3 === 0);
    const pineTrees = trees.filter((_, i) => i % 3 !== 0);
    buildTreeSet(pineTrees, 0x6b4428, 0x2e6b3e, 0x428a4f, false);
    if (leafyTrees.length) {
      const trGeo = new THREE.CylinderGeometry(0.08, 0.12, 0.62, 6);
      const lfGeo = new THREE.DodecahedronGeometry(0.36, 0);
      const trM = new THREE.MeshStandardMaterial({ color: 0x70482b, roughness: 0.9 });
      const lfM1 = new THREE.MeshStandardMaterial({ color: 0x4ca34c, roughness: 0.82 });
      const lfM2 = new THREE.MeshStandardMaterial({ color: 0x68bf54, roughness: 0.8 });
      leafyTrees.forEach(t => {
        const sc = 0.8 + (t.lk - 0.3) * 0.55;
        const baseY = t.ev + 0.82 + t.lk * 0.58;
        const g = new THREE.Group();
        const tr = new THREE.Mesh(trGeo, trM); tr.position.y = 0.31;
        const c1 = new THREE.Mesh(lfGeo, lfM1); c1.position.set(0, 0.78, 0); c1.scale.set(1.15, 0.92, 1.15);
        const c2 = new THREE.Mesh(lfGeo, lfM2); c2.position.set(0.22, 0.96, 0.14); c2.scale.set(0.75, 0.72, 0.75);
        const c3 = new THREE.Mesh(lfGeo, lfM1); c3.position.set(-0.20, 0.88, -0.14); c3.scale.set(0.7, 0.68, 0.7);
        g.add(tr, c1, c2, c3);
        g.position.set(t.x, baseY, t.y);
        g.scale.setScalar(sc);
        g.rotation.y = t.lk * 6.28;
        this.worldGroup.add(g);
      });
    }
    buildTreeSet(snowTrees, 0x543c2e, 0x3b6e78, 0x5c96a6, true);

    // Iskristall-kluster (3 vinklade kristaller per klippa) i Frostborgen
    if (crystals.length) {
      const cryGeo = new THREE.OctahedronGeometry(0.22, 0);
      const cryMat = new THREE.MeshStandardMaterial({ color: 0xa4ecff, emissive: 0x2a88c4, emissiveIntensity: 0.48, roughness: 0.14, metalness: 0.1 });
      const im = new THREE.InstancedMesh(cryGeo, cryMat, crystals.length * 3);
      let idx = 0;
      crystals.forEach(c => {
        const sc = 0.65 + c.lk * 0.55;
        const baseY = c.ev + 0.82 + c.lk * 0.58;
        const specs = [
          [0, 0.28, 0, sc * 0.72, sc * 1.55, sc * 0.72, 0.08, c.lk * 5, 0.06],
          [-0.18, 0.18, 0.12, sc * 0.48, sc * 1.0, sc * 0.48, 0.35, c.lk * 5 + 1, 0.32],
          [0.18, 0.16, -0.10, sc * 0.44, sc * 0.9, sc * 0.44, -0.28, c.lk * 5 + 2.2, -0.3]
        ];
        for (const [ox, oy, oz, sx, sy, sz, rx, ry, rz] of specs) {
          dummy.position.set(c.x + ox, baseY + oy * sc, c.y + oz);
          dummy.scale.set(sx, sy, sz);
          dummy.rotation.set(rx, ry, rz);
          dummy.updateMatrix();
          im.setMatrixAt(idx++, dummy.matrix);
        }
      });
      im.instanceMatrix.needsUpdate = true;
      this.worldGroup.add(im);
    }

    // Vulkaniska bergspetsar (stalagmiter) på klippor i Fackelgrottan
    const stalagmites = cliffs.grotta.filter(c => c.lk < 0.52);
    if (stalagmites.length) {
      const stGeo = new THREE.ConeGeometry(0.32, 0.95, 5);
      const stMat = new THREE.MeshStandardMaterial({ color: 0x31384d, roughness: 0.88 });
      const stIm = new THREE.InstancedMesh(stGeo, stMat, stalagmites.length);
      stalagmites.forEach((c, i) => {
        const sc = 0.7 + c.lk * 0.8;
        const baseY = c.ev + 0.82 + c.lk * 0.58;
        dummy.position.set(c.x, baseY + 0.42 * sc, c.y);
        dummy.scale.set(sc, sc * 1.15, sc);
        dummy.rotation.set(0, c.lk * 6, 0);
        dummy.updateMatrix();
        stIm.setMatrixAt(i, dummy.matrix);
      });
      stIm.instanceMatrix.needsUpdate = true;
      this.worldGroup.add(stIm);
    }

    // Små detaljer på ö-kanter: röda flugsvampar & buskar i skogen, snödrivor i is, glödstenar i grottan!
    const edgeProps = { skog: [], is: [], grotta: [] };
    for (const b of ['skog', 'is', 'grotta']) {
      for (const c of floors[b]) {
        const key = c.x + ',' + c.y;
        if (G.objs[key] || (c.x === G.start[0] && c.y === G.start[1])) continue;
        // Bara på rutor intill stupkant/klippa så stigen i mitten förblir ren
        const nearEdge = [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy]) => G.g[c.y+dy]?.[c.x+dx] === 1);
        if (nearEdge && c.lk > 0.74 && edgeProps[b].length < 22) edgeProps[b].push(c);
      }
    }
    if (edgeProps.skog.length) {
      const stemM = new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.8 });
      const capM = new THREE.MeshStandardMaterial({ color: 0xd94444, roughness: 0.55 });
      const bushM = new THREE.MeshStandardMaterial({ color: 0x3c8449, roughness: 0.85 });
      edgeProps.skog.forEach((c, i) => {
        const ox = (c.lk - 0.85) * 2.2, oz = ((i % 2) ? 0.34 : -0.34);
        if (i % 2 === 0) {
          // Liten röd svamp i hörnet av rutan
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.14, 6), stemM);
          st.position.set(c.x + ox, c.ev + 0.07, c.y + oz);
          const cp = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), capM);
          cp.position.set(c.x + ox, c.ev + 0.13, c.y + oz);
          this.worldGroup.add(st, cp);
        } else {
          // Liten rundad buske
          const bu = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), bushM);
          bu.scale.set(1.1, 0.78, 1.1);
          bu.position.set(c.x + ox, c.ev + 0.10, c.y + oz);
          this.worldGroup.add(bu);
        }
      });
    }
    if (edgeProps.is.length) {
      const snowM = new THREE.MeshStandardMaterial({ color: 0xeaf6ff, roughness: 0.45 });
      edgeProps.is.forEach((c, i) => {
        const dr = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 6), snowM);
        dr.scale.set(1.3, 0.42, 0.9);
        dr.position.set(c.x + ((i % 2) ? 0.32 : -0.32), c.ev + 0.04, c.y - 0.32);
        this.worldGroup.add(dr);
      });
    }
    if (edgeProps.grotta.length) {
      const emberM = new THREE.MeshStandardMaterial({ color: 0xff6b2b, emissive: 0xff4d00, emissiveIntensity: 0.75, roughness: 0.4 });
      edgeProps.grotta.forEach((c, i) => {
        const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), emberM);
        st.position.set(c.x + ((i % 2) ? 0.34 : -0.34), c.ev + 0.07, c.y - 0.32);
        this.worldGroup.add(st);
      });
    }

    // Stenbågar / Ruinvalv man går UNDER (vid bro-entréer i varje biom!)
    const archCoords = [];
    for (const b of ['skog', 'is', 'grotta']) {
      for (const c of bridges[b]) {
        // Hitta bro-rutor som har en gångbar bro-granne längs ena axeln och klyfta på sidorna
        const hBridge = G.g[c.y]?.[c.x - 1] === 0 && G.g[c.y]?.[c.x + 1] === 0 && G.g[c.y - 1]?.[c.x] === 1 && G.g[c.y + 1]?.[c.x] === 1;
        const vBridge = G.g[c.y - 1]?.[c.x] === 0 && G.g[c.y + 1]?.[c.x] === 0 && G.g[c.y]?.[c.x - 1] === 1 && G.g[c.y]?.[c.x + 1] === 1;
        const key = c.x + ',' + c.y;
        if ((hBridge || vBridge) && !G.objs[key] && !archCoords.some(a => Math.hypot(a.x - c.x, a.y - c.y) < 5)) {
          archCoords.push({ x: c.x, y: c.y, ev: c.ev, b, rotY: hBridge ? Math.PI / 2 : 0 });
        }
      }
    }
    archCoords.slice(0, 6).forEach(a => {
      const ag = new THREE.Group();
      const sCol = a.b === 'skog' ? 0x7b8878 : a.b === 'is' ? 0x7ec2e6 : 0x454d66;
      const trimCol = a.b === 'skog' ? 0x487d4b : a.b === 'is' ? 0xdbf4ff : 0xff8c33;
      const stoneM = new THREE.MeshStandardMaterial({ color: sCol, roughness: a.b === 'is' ? 0.3 : 0.85 });
      const trimM = new THREE.MeshStandardMaterial({ color: trimCol, emissive: a.b === 'grotta' ? 0xff5a1a : 0x000000, emissiveIntensity: a.b === 'grotta' ? 0.55 : 0, roughness: 0.6 });
      const pL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.38, 0.22), stoneM); pL.position.set(-0.46, 0.69, 0);
      const pR = pL.clone(); pR.position.x = 0.46;
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.22, 0.26), stoneM); top.position.set(0, 1.44, 0);
      const keyStone = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.30), trimM); keyStone.position.set(0, 1.48, 0);
      ag.add(pL, pR, top, keyStone);
      ag.position.set(a.x, a.ev, a.y);
      ag.rotation.y = a.rotY;
      this.worldGroup.add(ag);
    });

    // Fladdrande facklor i två lager på klippor i Fackelgrottan + lyktstolpe nära start!
    const flameGeo = new THREE.OctahedronGeometry(0.14, 0);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xff942e });
    const innerFlGeo = new THREE.OctahedronGeometry(0.08, 0);
    const innerFlMat = new THREE.MeshBasicMaterial({ color: 0xfff0a0 });
    const stickGeo = new THREE.CylinderGeometry(0.04, 0.03, 0.38, 5);
    const stickMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21 });
    const ringGeo = new THREE.TorusGeometry(0.075, 0.018, 5, 8);
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x2c3342, metalness: 0.5, roughness: 0.5 });
    wallTorches.forEach((t, idx) => {
      const tg = new THREE.Group();
      const baseY = t.ev + 0.82 + t.lk * 0.58;
      const st = new THREE.Mesh(stickGeo, stickMat); st.position.y = 0.19;
      const rn = new THREE.Mesh(ringGeo, ironMat); rn.rotation.x = Math.PI / 2; rn.position.y = 0.34;
      const fl = new THREE.Mesh(flameGeo, flameMat); fl.position.y = 0.46;
      const inFl = new THREE.Mesh(innerFlGeo, innerFlMat); inFl.position.y = 0.45;
      tg.add(st, rn, fl, inFl);
      tg.position.set(t.x, baseY, t.y);
      if (idx < 6) {
        const pl = new THREE.PointLight(0xff8c33, 2.0, 5.8, 1.8);
        pl.position.y = 0.62;
        tg.add(pl);
        this.torches.push({ fl, pl, phase: idx * 1.7 });
      } else {
        this.torches.push({ fl, pl: null, phase: idx * 1.7 });
      }
      this.worldGroup.add(tg);
    });

    // Svävande atmosfärpartiklar (eldflugor i skog, snöflingor i Frostborgen, glödgnistor i grottan)
    if (!this.reducedMotion) {
      const pGeo = new THREE.OctahedronGeometry(0.055, 0);
      for (let i = 0; i < 42; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xffe87a, transparent: true, opacity: 0.78 });
        const m = new THREE.Mesh(pGeo, mat);
        const p = {
          m, mat,
          ox: (Math.random() - 0.5) * 14,
          oy: 0.3 + Math.random() * 4.2,
          oz: (Math.random() - 0.5) * 14,
          phase: Math.random() * 6.28,
          sp: 0.5 + Math.random() * 0.9
        };
        this.worldGroup.add(m);
        this.ambParts.push(p);
      }
    }

    // Del B: Rikt liv i varje biom!
    // 1. 🌲 Skogsruinen: sprakande lägereld nära startön, vildblommor och fladdrande fjärilar!
    const campSpot = floors.skog.find(c => Math.hypot(c.x - G.start[0], c.y - G.start[1]) >= 1.5 && Math.hypot(c.x - G.start[0], c.y - G.start[1]) <= 3.2 && !G.objs[c.x + ',' + c.y] && !G.props?.[c.x + ',' + c.y]);
    if (campSpot) {
      const cg = new THREE.Group();
      const stM = new THREE.MeshStandardMaterial({ color: 0x6f7782, roughness: 0.9 });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), stM);
        st.position.set(Math.cos(a) * 0.24, 0.05, Math.sin(a) * 0.24);
        cg.add(st);
      }
      const logM = new THREE.MeshStandardMaterial({ color: 0x5c381f, roughness: 0.85 });
      const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 6), logM); l1.rotation.z = Math.PI / 2; l1.rotation.y = 0.5; l1.position.y = 0.06;
      const l2 = l1.clone(); l2.rotation.y = -0.7;
      const fl = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 6), new THREE.MeshBasicMaterial({ color: 0xff8c2b })); fl.position.y = 0.20;
      const flIn = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 6), new THREE.MeshBasicMaterial({ color: 0xfff08a })); flIn.position.y = 0.16;
      const pl = new THREE.PointLight(0xff9e3d, 2.3, 6.2, 1.5); pl.position.y = 0.55;
      cg.add(l1, l2, fl, flIn, pl);
      cg.position.set(campSpot.x + 0.25, campSpot.ev, campSpot.y - 0.25);
      this.worldGroup.add(cg);
      this.torches.push({ fl, pl, phase: 0.5 });
    }
    // Färgglada vildblommor på skogsöarna
    const flCols = [0xffe066, 0xff8fab, 0x7cc6fe, 0xffffff];
    floors.skog.filter((_, i) => i % 4 === 0).slice(0, 26).forEach((c, i) => {
      const fm = new THREE.Mesh(new THREE.SphereGeometry(0.05, 5, 5), new THREE.MeshBasicMaterial({ color: flCols[i % flCols.length] }));
      fm.position.set(c.x + ((c.lk - 0.5) * 0.65), c.ev + 0.05, c.y + (((i * 0.37) % 1) - 0.5) * 0.65);
      this.worldGroup.add(fm);
    });
    // Fladdrande fjärilar över Skogsruinen
    if (!this.reducedMotion && floors.skog.length) {
      const bCols = [0xffe066, 0xff85b3, 0x70d6ff];
      const wGeo = new THREE.PlaneGeometry(0.11, 0.08);
      for (let i = 0; i < 6; i++) {
        const home = floors.skog[(i * 7) % floors.skog.length];
        const bg = new THREE.Group();
        const wm = new THREE.MeshBasicMaterial({ color: bCols[i % bCols.length], side: THREE.DoubleSide });
        const wL = new THREE.Mesh(wGeo, wm); wL.position.x = -0.055;
        const wR = new THREE.Mesh(wGeo, wm); wR.position.x = 0.055;
        bg.add(wL, wR);
        this.worldGroup.add(bg);
        this.butterflies.push({ g: bg, wL, wR, hx: home.x, hy: home.ev + 0.65, hz: home.y, ph: i * 1.4, rad: 0.9 + (i % 3) * 0.4 });
      }
    }

    // 2. ❄️ Frostborgen: blankblå hala isfläckar + glödande islyktor!
    if (G.icePatches && G.icePatches.length) {
      const slipMat = new THREE.MeshStandardMaterial({ color: 0xb8eeff, emissive: 0x3ba8e0, emissiveIntensity: 0.38, roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.85 });
      for (const [ix, iy] of G.icePatches) {
        const disc = new THREE.Mesh(new THREE.CircleGeometry(0.66, 16), slipMat);
        disc.rotation.x = -Math.PI / 2;
        disc.position.set(ix, this.elevAt(ix, iy) + 0.016, iy);
        this.worldGroup.add(disc);
      }
    }
    floors.is.filter(c => c.lk > 0.78 && !G.objs[c.x + ',' + c.y]).slice(0, 5).forEach((c, idx) => {
      const lg = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.65, 6), new THREE.MeshStandardMaterial({ color: 0x5c8ab0, roughness: 0.4 }));
      post.position.y = 0.32;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), new THREE.MeshBasicMaterial({ color: 0xbef2ff }));
      orb.position.y = 0.72;
      lg.add(post, orb);
      if (idx < 3) { const pl = new THREE.PointLight(0x7cd8ff, 1.5, 4.8, 1.6); pl.position.y = 0.75; lg.add(pl); }
      lg.position.set(c.x + 0.34, c.ev, c.y - 0.34);
      this.worldGroup.add(lg);
    });

    // 3. 🔥 Fackelgrottan: brinnande eldkorgar på platåhörnen + bubblande lavabubblor nere i avgrunden!
    floors.grotta.filter(c => c.lk > 0.78 && !G.objs[c.x + ',' + c.y]).slice(0, 5).forEach((c, idx) => {
      const bg = new THREE.Group();
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.09, 0.26, 7), ironMat); bowl.position.y = 0.13;
      const fl = new THREE.Mesh(flameGeo, flameMat); fl.position.y = 0.34;
      const inFl = new THREE.Mesh(innerFlGeo, innerFlMat); inFl.position.y = 0.32;
      bg.add(bowl, fl, inFl);
      if (idx < 3) { const pl = new THREE.PointLight(0xff8c2b, 1.8, 5.2, 1.6); pl.position.y = 0.5; bg.add(pl); this.torches.push({ fl, pl, phase: idx * 2.1 }); }
      else this.torches.push({ fl, pl: null, phase: idx * 2.1 });
      bg.position.set(c.x - 0.34, c.ev, c.y - 0.34);
      this.worldGroup.add(bg);
    });
    if (!this.reducedMotion) {
      const bubGeo = new THREE.SphereGeometry(0.22, 8, 6);
      const bubMat = new THREE.MeshBasicMaterial({ color: 0xffb340, transparent: true, opacity: 0.85 });
      for (let i = 0; i < 12; i++) {
        const m = new THREE.Mesh(bubGeo, bubMat);
        const bx = 2 + Math.random() * (n - 4), bz = qPortalY + 1 + Math.random() * Math.max(2, n - qPortalY - 2);
        m.position.set(bx, ABYSS_Y - 0.04, bz);
        this.worldGroup.add(m);
        this.lavaBubbles.push({ m, ph: Math.random() * 6.28, sp: 0.9 + Math.random() * 0.8 });
      }
    }

    // 4. Stora landmärken (skogskoja, utkikstorn, vattenhjul, borgtorn, igloo, grottsmedja) på bakre klippor!
    const usedLm = [];
    const pickCliff = (list, minD = 5) => list.find(c => !usedLm.some(u => Math.hypot(u.x - c.x, u.y - c.y) < minD) && !trees.includes(c) && !snowTrees.includes(c)) || list.find(c => !usedLm.some(u => Math.hypot(u.x - c.x, u.y - c.y) < minD));
    const placeLm = (c, type) => {
      if (!c) return;
      usedLm.push(c);
      const lm = createLandmarkMesh(type);
      const baseY = c.ev + 0.82 + c.lk * 0.58;
      lm.position.set(c.x, baseY, c.y);
      this.worldGroup.add(lm);
      this.landmarks.push(lm);
      if (lm.userData.lm.smokePos && !this.reducedMotion) {
        const sp = lm.userData.lm.smokePos;
        const smGeo = new THREE.SphereGeometry(0.09, 6, 5);
        for (let i = 0; i < 4; i++) {
          const sm = new THREE.Mesh(smGeo, new THREE.MeshBasicMaterial({ color: 0xeef2f7, transparent: true, opacity: 0.55 }));
          this.worldGroup.add(sm);
          this.smokePuffs.push({ m: sm, bx: c.x + sp[0], by: baseY + sp[1], bz: c.y + sp[2], ph: i * 0.75 });
        }
      }
    };
    placeLm(pickCliff(cliffs.skog, 4), 'cottage');
    placeLm(pickCliff(cliffs.skog, 5), 'watchtower');
    placeLm(pickCliff(cliffs.is, 4), 'icetower');
    placeLm(pickCliff(cliffs.is, 5), 'igloo');
    placeLm(pickCliff(cliffs.grotta, 4), 'forge');
    placeLm(pickCliff(cliffs.grotta, 6), 'forge');

    // Snurrande vattenhjul vid kanten av en skogsö ner mot vattnet
    const wheelSpot = floors.skog.find(c => G.g[c.y + 1]?.[c.x] === 1 && G.tileKind?.[c.y + 1]?.[c.x] === 'chasm' && !G.objs[c.x + ',' + c.y]);
    if (wheelSpot) {
      const wh = createLandmarkMesh('waterwheel');
      wh.position.set(wheelSpot.x, wheelSpot.ev - 0.1, wheelSpot.y + 0.65);
      this.worldGroup.add(wh);
      this.landmarks.push(wh);
    }

    // 5. Små utsikts-holmar ute i sjön, isravinen och lavahavet (så världen fortsätter ut i horisonten!)
    const isletCands = [];
    for (let y = 2; y < n - 2; y += 3) {
      for (let x = 2; x < n - 2; x += 3) {
        if (G.g[y][x] !== 1 || G.tileKind?.[y]?.[x] !== 'chasm') continue;
        // Minst 2 rutor bort från gångbar mark så det tydligt är ren utsikt
        let far = true;
        for (let dy = -2; dy <= 2 && far; dy++) for (let dx = -2; dx <= 2 && far; dx++) {
          if (G.g[y + dy]?.[x + dx] === 0) far = false;
        }
        if (far) isletCands.push({ x, y, b: G.biome[y][x] });
      }
    }
    const isletTopCols = { skog: 0x5c9652, is: 0x9ecae3, grotta: 0x3b4259 };
    const isletRockCols = { skog: 0x52402f, is: 0x3c5f80, grotta: 0x222738 };
    isletCands.slice(0, 10).forEach((isl, i) => {
      const ig = new THREE.Group();
      const rad = 0.65 + (i % 3) * 0.25;
      const rock = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.15, 2.2, 7), new THREE.MeshStandardMaterial({ color: isletRockCols[isl.b], roughness: 0.9 }));
      rock.position.y = ABYSS_Y + 0.95;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.02, rad, 0.22, 7), new THREE.MeshStandardMaterial({ color: isletTopCols[isl.b], roughness: 0.8 }));
      cap.position.y = ABYSS_Y + 2.08;
      ig.add(rock, cap);
      if (isl.b === 'skog') {
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.45, 5), new THREE.MeshStandardMaterial({ color: 0x6b4428 }));
        tr.position.y = ABYSS_Y + 2.38;
        const lf = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.85, 7), new THREE.MeshStandardMaterial({ color: 0x337541 }));
        lf.position.y = ABYSS_Y + 2.85;
        ig.add(tr, lf);
      } else if (isl.b === 'is') {
        const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshStandardMaterial({ color: 0x9cecff, emissive: 0x2478b0, emissiveIntensity: 0.45, roughness: 0.15 }));
        cr.scale.set(0.75, 1.6, 0.75); cr.position.y = ABYSS_Y + 2.55;
        ig.add(cr);
      } else {
        const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: 0xff7b29, emissive: 0xff4d00, emissiveIntensity: 0.75, roughness: 0.3 }));
        cr.scale.set(0.75, 1.5, 0.75); cr.position.y = ABYSS_Y + 2.52;
        ig.add(cr);
      }
      ig.position.set(isl.x, 0, isl.y);
      this.worldGroup.add(ig);
    });

    // Målring när man klickar på en golvruta
    this.targetRing = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.34, 20),
      new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    this.targetRing.rotation.x = -Math.PI / 2;
    this.targetRing.position.y = 0.03;
    this.targetRing.visible = false;
    this.worldGroup.add(this.targetRing);

    // Spelarfigur (elevens djur som krispig 3D-billboard + kontaktskugga + varm lykta!)
    this.playerGroup = new THREE.Group();
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.36, 16), new THREE.MeshBasicMaterial({ color: 0x0b1220, transparent: true, opacity: 0.42 }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.02;
    this.playerGroup.add(shadow);

    const tex = new THREE.Texture(petImg);
    tex.colorSpace = THREE.SRGBColorSpace;
    const markReady = () => { tex.needsUpdate = true; };
    if (petImg.complete) markReady(); else petImg.addEventListener('load', markReady, { once: true });
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    spr.scale.set(0.95, 1.1, 1);
    spr.position.y = 0.56;
    this.playerGroup.add(spr);
    this.playerSprite = spr;

    // Liten glödande lykta vid spelarens sida
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe48a }));
    lantern.position.set(0.34, 0.44, 0.2);
    this.playerGroup.add(lantern);
    this.playerLight = new THREE.PointLight(0xffd27d, 2.2, 8.5, 1.4);
    this.playerLight.position.set(0, 1.25, 0.25);
    this.playerGroup.add(this.playerLight);

    const stEv = this.elevAt(G.ax, G.ay);
    this.playerGroup.position.set(G.ax, stEv, G.ay);
    this.worldGroup.add(this.playerGroup);

    this.curLook.set(G.ax, stEv + 0.2, G.ay);
    this.curCam.set(G.ax + 2.6, stEv + 12.2, G.ay + 8.6);
    if (G.traps && G.traps.length) {
      for (const tr of G.traps) {
        const tm = createTrapMesh(tr);
        tm.position.set(tr.x, this.elevAt(tr.x, tr.y), tr.y);
        this.worldGroup.add(tm);
        this.trapMeshes.push(tm);
      }
    }
    if (G.props) {
      for (const [pk, pr] of Object.entries(G.props)) {
        const [px, py] = pk.split(',').map(Number);
        const pm = createPropMesh(pr.bm);
        pm.position.set(px, this.elevAt(px, py), py);
        this.worldGroup.add(pm);
        this.propMeshes.set(pk, pm);
      }
    }
    this.syncObjects();
  }

  syncObjects() {
    const G = this.G; if (!G) return;
    const alive = new Set();
    for (const [key, o] of Object.entries(G.objs)) {
      if ((o.t === 'foe' && o.solved)) continue;
      alive.add(key);
      let m = this.objMeshes.get(key);
      if (!m) {
        const [x, y] = key.split(',').map(Number);
        const b = G.biome[y][x];
        if (o.t === 'chest') m = createChestMesh();
        else if (o.t === 'shop') m = createShopMesh();
        else if (o.t === 'exit' || o.t === 'final') m = createExitMesh();
        else if (o.t === 'quest') m = createQuestMesh(o.index);
        else if (o.t === 'foe') m = createFoeMesh(b, o.world);
        if (m) {
          const ev = this.elevAt(x, y);
          m.position.set(x, ev, y);
          m.userData.objKey = key;
          m.userData.baseX = x;
          m.userData.baseY = ev;
          m.userData.baseZ = y;
          // Liten patrullaxel för vakter på breda rutor (håller sig inom egen ruta så BFS/kollision är 100 % stabil)
          if (o.t === 'foe' && !o.world) {
            const freeX = G.g[y]?.[x - 1] === 0 && G.g[y]?.[x + 1] === 0;
            const freeZ = G.g[y - 1]?.[x] === 0 && G.g[y + 1]?.[x] === 0;
            m.userData.patrolAxis = freeX ? 'x' : freeZ ? 'z' : null;
            m.userData.alerted = false;
            m.userData.alertPop = 0;
          }
          this.worldGroup.add(m);
          this.objMeshes.set(key, m);
        }
      }
      if (m) {
        const [x, y] = key.split(',').map(Number);
        const vis = G.seen[y][x] || o.t === 'shop' || G.owned.karta;
        m.visible = vis;
        if (o.t === 'quest' && m.userData.crystalMat) {
          const done = G.adventure.parts.includes(o.index);
          m.userData.done = done;
          m.userData.crystalMat.color.setHex(done ? 0xffe478 : [0x36c77a, 0x62d4ff, 0xff9f43][o.index]);
          m.userData.crystalMat.emissive.setHex(done ? 0xffb830 : [0x36c77a, 0x62d4ff, 0xff9f43][o.index]);
          m.userData.crystalMat.emissiveIntensity = done ? 0.95 : 0.5;
        }
        if ((o.t === 'exit' || o.t === 'final') && m.userData.jewels) {
          m.userData.jewels.forEach((j, idx) => {
            const on = G.adventure.parts.includes(idx);
            j.material.color.setHex(on ? 0xffe478 : 0x50607a);
            j.material.emissive.setHex(on ? 0xffb830 : 0x000000);
          });
          const ready = G.owned.nyckel && G.adventure.parts.length === 3;
          m.userData.portalMat.color.setHex(ready ? 0x36e690 : G.owned.nyckel ? 0x6fd8ff : 0x2c3c5c);
          m.userData.light.color.setHex(ready ? 0x36e690 : 0x6fd8ff);
        }
      }
    }
    for (const [key, m] of this.objMeshes) {
      if (!alive.has(key)) {
        this.objMeshes.delete(key);
        if (m.userData?.bodyGrp) {
          this.dying.push({ m, kind: m.userData.worldObs ? 'world' : 'foe', t: 0, dur: 0.55 });
        } else {
          this.worldGroup.remove(m);
        }
      }
    }
  }

  setTarget(tx, ty) {
    if (!this.targetRing) return;
    if (tx == null) { this.targetRing.visible = false; return; }
    this.targetRing.position.set(tx, this.elevAt(tx, ty) + 0.03, ty);
    this.targetRing.visible = true;
  }

  burst(x, y, colorHex = 0xffe066) {
    const geo = new THREE.OctahedronGeometry(0.09, 0);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    const ev = this.elevAt(x, y);
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, ev + 0.45, y);
      const a = Math.random() * Math.PI * 2, sp = 0.03 + Math.random() * 0.05;
      this.worldGroup.add(m);
      this.particles.push({ m, vx: Math.cos(a) * sp, vy: 0.06 + Math.random() * 0.06, vz: Math.sin(a) * sp, life: 1 });
    }
  }

  render(now) {
    const G = this.G; if (!G) return;
    const t = now * 0.001;
    this.syncObjects();

    // Uppdatera spelarposition + mjukt spring-gung (följer höjdnivån sömlöst!)
    const curEv = this.elevAt(G.ax, G.ay);
    const hop = G.moving ? Math.abs(Math.sin(t * 14)) * 0.14 : (G.anim ? Math.sin(((now - G.anim.t0) / G.anim.ms) * Math.PI) * 0.22 : 0);
    this.playerGroup.position.set(G.ax, curEv, G.ay);
    this.playerSprite.position.y = 0.56 + hop;
    this.playerSprite.material.rotation = G.moving ? Math.sin(t * 14) * 0.07 : 0;
    // Animera fjärilar och lavabubblor
    for (const bf of this.butterflies) {
      const a = t * 1.1 + bf.ph;
      bf.g.position.set(bf.hx + Math.cos(a) * bf.rad, bf.hy + Math.sin(t * 2.6 + bf.ph) * 0.18, bf.hz + Math.sin(a * 0.8) * bf.rad);
      bf.g.rotation.y = -a;
      const fl = Math.sin(t * 22 + bf.ph) * 0.75;
      bf.wL.rotation.y = fl;
      bf.wR.rotation.y = -fl;
    }
    for (const lb of this.lavaBubbles) {
      const cyc = ((t * lb.sp + lb.ph) % 2.4) / 2.4;
      const sc = cyc < 0.82 ? Math.sin((cyc / 0.82) * Math.PI) * 1.15 : 0.01;
      lb.m.scale.set(sc, sc * 0.55, sc);
    }
    // Animera landmärken: vattenhjul snurrar, vimplar fladdrar, smedjelåga pulserar, skorstensrök stiger!
    for (const lm of this.landmarks) {
      const a = lm.userData.lm;
      if (!a) continue;
      if (a.wheel && !this.reducedMotion) a.wheel.rotation.z -= 0.022;
      if (a.flag && !this.reducedMotion) a.flag.rotation.y = Math.sin(t * 5.2 + lm.position.x) * 0.25;
      if (a.flame) {
        const s = 0.88 + Math.sin(t * 10 + lm.position.x) * 0.18;
        a.flame.scale.set(s, s * 1.3, s);
        if (a.light) a.light.intensity = 1.8 + Math.sin(t * 11 + lm.position.x) * 0.4;
      }
    }
    for (const sp of this.smokePuffs) {
      const p = ((t * 0.55 + sp.ph) % 3) / 3;
      sp.m.position.set(sp.bx + Math.sin(t * 1.6 + sp.ph) * 0.12 * p, sp.by + p * 1.2, sp.bz);
      const sc = 0.6 + p * 1.4;
      sp.m.scale.setScalar(sc);
      sp.m.material.opacity = (1 - p) * 0.5;
    }
    // Synlighetskoll för krossbara tunnor/krukor
    for (const [pk, pm] of this.propMeshes) {
      const [px, py] = pk.split(',').map(Number);
      pm.visible = G.seen[py]?.[px] || G.owned.karta;
    }
    if (this.lavaMat) this.lavaMat.emissiveIntensity = 0.78 + Math.sin(t * 2.4) * 0.18;
    if (this.waterMat) this.waterMat.emissiveIntensity = 0.42 + Math.sin(t * 1.8) * 0.1;

    // Biom-övergång (mjuk lerp av ljus, bakgrund och dimma!)
    const curB = G.biome[G.py]?.[G.px] || 'skog';
    const cfg = BIOME_CFG[curB];
    this.scene.background.lerp(cfg.bg, 0.06);
    this.scene.fog.color.lerp(cfg.fog, 0.06);
    const targetDensity = (curB === 'grotta' ? 0.062 : curB === 'is' ? 0.044 : 0.038) * (G.owned.lykta ? 0.72 : 1);
    this.scene.fog.density += (targetDensity - this.scene.fog.density) * 0.06;
    this.ambLight.color.lerp(cfg.amb, 0.06);
    this.ambLight.intensity += (cfg.ambI * 0.65 - this.ambLight.intensity) * 0.06;
    if (this.hemiLight) {
      const gndCol = curB === 'grotta' ? 0x9c3a14 : curB === 'is' ? 0x2c567a : 0x35593c;
      this.hemiLight.color.lerp(cfg.amb, 0.06);
      this.hemiLight.groundColor.lerp(new THREE.Color(gndCol), 0.06);
    }
    this.dirLight.color.lerp(cfg.dir, 0.06);
    this.dirLight.intensity += (cfg.dirI - this.dirLight.intensity) * 0.06;

    // Animera svävande atmosfärpartiklar runt spelaren (eldflugor / snöflingor / glödgnistor)
    if (this.ambParts.length) {
      const pCol = curB === 'is' ? 0xeef9ff : curB === 'grotta' ? 0xff8c33 : 0xdcff78;
      for (const p of this.ambParts) {
        p.mat.color.setHex(pCol);
        if (curB === 'is') {
          // Dalande snöflingor
          p.oy -= 0.025 * p.sp;
          if (p.oy < -0.5) p.oy = 4.6;
          p.m.position.set(G.ax + p.ox + Math.sin(t * p.sp + p.phase) * 0.5, curEv + p.oy, G.ay + p.oz + Math.cos(t * 0.8 + p.phase) * 0.4);
          p.mat.opacity = 0.78;
        } else if (curB === 'grotta') {
          // Stigande glödgnistor ur lavan
          p.oy += 0.022 * p.sp;
          if (p.oy > 4.4) p.oy = -1.6;
          p.m.position.set(G.ax + p.ox + Math.sin(t * 2 * p.sp + p.phase) * 0.35, curEv + p.oy, G.ay + p.oz + Math.cos(t * 1.5 + p.phase) * 0.35);
          p.mat.opacity = 0.5 + Math.sin(t * 6 + p.phase) * 0.35;
        } else {
          // Svävande eldflugor i Skogsruinen
          p.m.position.set(
            G.ax + p.ox + Math.sin(t * 0.9 * p.sp + p.phase) * 0.85,
            curEv + 0.5 + (p.oy % 2.6) + Math.sin(t * 1.6 * p.sp + p.phase) * 0.35,
            G.ay + p.oz + Math.cos(t * 0.8 * p.sp + p.phase) * 0.85
          );
          p.mat.opacity = 0.35 + Math.sin(t * 3.2 + p.phase) * 0.4;
        }
      }
    }
    const flicker = Math.sin(t * 9) * 0.14 + Math.cos(t * 15) * 0.08;
    const wantTorch = cfg.torchI * (G.owned.lykta ? 1.45 : 1) + flicker;
    this.playerLight.intensity += (wantTorch - this.playerLight.intensity) * 0.15;
    this.playerLight.distance = G.owned.lykta ? 12.5 : 8.2;

    // Animera fällor (synkade med G.trapTime så de pausar när matterutan är öppen)
    const tt = G.trapTime || 0;
    for (const tm of this.trapMeshes) {
      const u = tm.userData, tr = u.tr;
      tm.visible = G.seen[tr.y]?.[tr.x] || G.owned.karta;
      const cyc = 3.4, ph = ((tt + tr.phase) % cyc + cyc) % cyc;
      const state = ph < 1.8 ? 'safe' : ph < 2.5 ? 'warn' : 'active';
      const p = state === 'safe' ? ph / 1.8 : state === 'warn' ? (ph - 1.8) / 0.7 : (ph - 2.5) / 0.9;

      if (state === 'safe') {
        u.warnMat.color.setHex(0xffd166);
        u.warnMat.opacity = 0.08;
      } else if (state === 'warn') {
        u.warnMat.color.setHex(0xffb703);
        u.warnMat.opacity = 0.28 + Math.sin(p * Math.PI * 6) * 0.14;
      } else {
        u.warnMat.color.setHex(0xff595e);
        u.warnMat.opacity = 0.42;
      }

      if (tr.kind === 'pendel' && u.pivot) {
        if (state === 'safe') u.pivot.rotation.z = 0.95;
        else if (state === 'warn') u.pivot.rotation.z = 0.95 + Math.sin(p * Math.PI * 8) * 0.08;
        else u.pivot.rotation.z = Math.cos(p * Math.PI * 2) * 0.95; // sveper fram och tillbaka genom mitten!
      } else if (tr.kind === 'spikar' && u.spikesGrp) {
        if (state === 'safe') u.spikesGrp.position.y = -0.58;
        else if (state === 'warn') u.spikesGrp.position.y = -0.46 + Math.sin(p * Math.PI * 6) * 0.03;
        else u.spikesGrp.position.y = -0.58 + Math.sin(p * Math.PI) * 0.62;
      } else if (tr.kind === 'pil' && u.arrow) {
        if (state === 'active') {
          u.arrow.visible = true;
          u.arrow.position.z = -0.42 + p * 1.15;
          u.glowMat.color.setHex(0xff595e);
        } else {
          u.arrow.visible = false;
          u.glowMat.color.setHex(state === 'warn' ? 0xffe066 : 0x6b4b3e);
        }
      }
    }

    // Animera facklor, broar, portaler, altare, fiender och kistor
    for (const f of this.torches) {
      const s = 0.85 + Math.sin(t * 11 + f.phase) * 0.2;
      f.fl.scale.set(s, s * 1.25, s);
      if (f.pl) f.pl.intensity = 1.7 + Math.sin(t * 13 + f.phase) * 0.4;
    }
    for (const m of this.objMeshes.values()) {
      const u = m.userData;
      if (u.qType === 'bridge') {
        const want = u.done ? 0 : -1.26;
        u.bridgeRot += (want - u.bridgeRot) * 0.1;
        u.hinge.rotation.x = u.bridgeRot;
        u.crystal.rotation.y = t * (u.done ? 2.6 : 1.1);
        u.crystal.position.y = 0.92 + Math.sin(t * 2.8) * 0.06;
      } else if (u.qType === 'portal') {
        u.ring.rotation.y = t * (u.done ? 3.2 : 0.7);
        u.ring.rotation.x = u.done ? Math.sin(t * 2) * 0.18 : 0.35;
        u.ringMat.emissiveIntensity = u.done ? 0.95 + Math.sin(t * 6) * 0.2 : 0.35;
        u.crystal.rotation.y = -t * 2.0;
        u.crystal.position.y = 0.72 + Math.sin(t * 3 + u.bob) * 0.08;
      } else if (u.qType === 'altar') {
        const wantF = u.done ? 1 : 0.01;
        u.flamePower += (wantF - u.flamePower) * 0.12;
        u.flames.forEach((fl, i) => {
          const fs = u.flamePower * (0.88 + Math.sin(t * 12 + i * 2) * 0.18);
          fl.scale.set(fs, fs * 1.35, fs);
        });
        u.light.intensity = u.done ? 2.6 + Math.sin(t * 11) * 0.4 : 0.9;
        u.crystal.rotation.y = t * (u.done ? 2.8 : 1.0);
        u.crystal.position.y = 0.62 + Math.sin(t * 2.6 + u.bob) * 0.07;
      } else if (u.bodyGrp) {
        const b = u.bob;
        const bx = u.baseX ?? m.position.x, bz = u.baseZ ?? m.position.z;
        const dist = Math.hypot(G.ax - bx, G.ay - bz);
        if (u.worldObs) {
          // Världshinder (stam, isblock, stenras) skakar/knakar lätt när man närmar sig!
          const near = dist < 2.8 && !this.reducedMotion;
          u.bodyGrp.rotation.z = near ? Math.sin(t * 14 + b) * 0.045 : 0;
          if (u.ring) {
            u.ring.material.opacity = near ? 0.72 : 0.35;
            u.ring.scale.setScalar(near ? 1.02 + Math.sin(t * 6) * 0.08 : 0.94);
          }
        } else {
          // Rörliga, anfallande väktare: följer sina fria koordinater (o.fx, o.fy) och går på attack när spelaren kommer nära!
          const o = G.objs[u.objKey];
          if (o && o.fx != null) {
            m.position.x = o.fx;
            m.position.z = o.fy;
            const fEv = this.elevAt(o.fx, o.fy);
            m.position.y = fEv;
            u.baseY = fEv;
          }
          const chasing = !!(o && o.chasing);
          const near = chasing || Math.hypot(G.ax - m.position.x, G.ay - m.position.z) < 3.8;
          if (near && !u.alerted) { u.alerted = true; u.alertPop = 1.0; }
          else if (!near && Math.hypot(G.ax - m.position.x, G.ay - m.position.z) > 4.6) { u.alerted = false; }
          if (u.alertPop > 0) u.alertPop = Math.max(0, u.alertPop - 0.045);

          if (near) {
            const wantRot = Math.atan2(G.ax - m.position.x, G.ay - m.position.z);
            let diff = wantRot - u.bodyGrp.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            u.bodyGrp.rotation.y += diff * 0.16;
          }
          // Lutar sig framåt i attackställning när den jagar!
          u.bodyGrp.rotation.x += ((chasing ? 0.22 : 0) - u.bodyGrp.rotation.x) * 0.15;

          const jump = Math.sin(u.alertPop * Math.PI) * 0.34 + (chasing ? Math.abs(Math.sin(t * 11 + b)) * 0.12 : 0);
          if (u.animKind === 'skog') {
            u.bodyGrp.position.y = Math.abs(Math.sin(t * (chasing ? 8 : 3.4) + b)) * 0.09 + jump;
            u.bodyGrp.rotation.z = Math.sin(t * (chasing ? 7 : 2.4) + b) * (chasing ? 0.14 : 0.08);
            if (u.parts.armL) { u.parts.armL.rotation.z = 0.25 + Math.sin(t * (chasing ? 12 : 4.5) + b) * 0.45; u.parts.armR.rotation.z = -0.25 - Math.sin(t * (chasing ? 12 : 4.5) + b) * 0.45; }
          } else if (u.animKind === 'is') {
            u.bodyGrp.position.y = jump;
            u.bodyGrp.rotation.z = Math.sin(t * (chasing ? 7 : 2.2) + b) * (chasing ? 0.16 : 0.11);
            if (u.parts.armL) { u.parts.armL.rotation.z = 0.7 + Math.sin(t * (chasing ? 11 : 3.6) + b) * 0.35; u.parts.armR.rotation.z = -0.7 - Math.sin(t * (chasing ? 11 : 3.6) + b) * 0.35; }
          } else if (u.animKind === 'grotta') {
            u.bodyGrp.position.y = 0.08 + Math.sin(t * (chasing ? 7 : 3.0) + b) * 0.12 + jump;
            if (!near) u.bodyGrp.rotation.y = Math.sin(t * 1.6 + b) * 0.35;
          }
          if (u.ring) {
            u.ring.material.color.setHex(chasing ? 0xff595e : near ? 0xff9f43 : 0xffd166);
            u.ring.scale.setScalar(0.95 + Math.sin(t * (chasing ? 9 : 4) + b) * 0.1);
          }
        }
      } else if (u.bob != null) {
        m.position.y = (u.baseY || 0) + Math.sin(t * 3 + u.bob) * 0.03;
      }
    }
    // Animera besegrade fiender, undanrullande hinder och kistor som fälls upp
    for (let i = this.dying.length - 1; i >= 0; i--) {
      const d = this.dying[i];
      d.t += 0.016;
      const p = Math.min(1, d.t / d.dur);
      if (d.kind === 'chest') {
        if (d.m.userData.lidHinge) d.m.userData.lidHinge.rotation.x = -1.45 * Math.min(1, p * 2.6);
        if (d.m.userData.innerGlow) d.m.userData.innerGlow.material.opacity = p < 0.7 ? 0.9 : Math.max(0, (1 - p) * 3);
        if (p > 0.65) d.m.scale.setScalar(Math.max(0.01, 1 - (p - 0.65) / 0.35));
      } else if (d.kind === 'prop') {
        d.m.position.y = (d.m.position.y || 0) + 0.04;
        d.m.rotation.y += 0.35;
        d.m.scale.setScalar(Math.max(0.01, 1 - p));
      } else if (d.kind === 'world') {
        d.m.rotation.z = p * 1.4;
        d.m.position.y = -p * 0.6;
        d.m.scale.setScalar(Math.max(0.01, 1 - p));
      } else {
        d.m.rotation.y += 0.28;
        d.m.position.y = Math.sin(p * Math.PI) * 0.7;
        d.m.scale.setScalar(Math.max(0.01, 1 - p));
      }
      if (p >= 1) { this.worldGroup.remove(d.m); this.dying.splice(i, 1); }
    }
    if (this.targetRing && this.targetRing.visible) {
      const s = 0.9 + Math.sin(t * 7) * 0.14;
      this.targetRing.scale.set(s, s, 1);
    }

    // 3D-gnistpartiklar
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.m.position.x += p.vx; p.m.position.y += p.vy; p.m.position.z += p.vz;
      p.vy -= 0.004; p.life -= 0.025;
      p.m.scale.setScalar(Math.max(0.01, p.life));
      if (p.life <= 0) { this.worldGroup.remove(p.m); this.particles.splice(i, 1); }
    }

    // Vridbar isometrisk 3D-kamera med mjuk interpolation + höger PS5-kameraspak!
    if (Math.abs(this.camStick.x) > 0.05) {
      this.targetAngle -= this.camStick.x * 0.042;
    }
    this.camAngle += (this.targetAngle - this.camAngle) * 0.14;
    const zoom = (this.W < 600 ? 1.22 : 1.0) * (1 + Math.max(0, this.camStick.y) * 0.35);
    const dist = 9.0 * zoom;
    const peek = Math.max(0, -this.camStick.y) * 3.4;
    const lookX = G.ax - Math.sin(this.camAngle) * peek;
    const lookZ = G.ay - Math.cos(this.camAngle) * peek;
    const goalLook = new THREE.Vector3(lookX, curEv + 0.25, lookZ);
    const goalCam = new THREE.Vector3(
      lookX + Math.sin(this.camAngle) * dist,
      curEv + 11.6 * zoom,
      lookZ + Math.cos(this.camAngle) * dist
    );
    this.curLook.lerp(goalLook, 0.14);
    this.curCam.lerp(goalCam, 0.14);
    this.camera.position.copy(this.curCam);
    this.camera.lookAt(this.curLook);

    this.renderer.render(this.scene, this.camera);
    this.drawHudOverlay();
  }

  project(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * this.W, y: (-v.y * 0.5 + 0.5) * this.H, z: v.z };
  }

  drawHudOverlay() {
    const G = this.G, ctx = this.hudCtx, W = this.W, H = this.H;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // !-bubbla över vakter som fått syn på spelaren
    for (const m of this.objMeshes.values()) {
      const u = m.userData;
      if (!m.visible || !u || !u.bodyGrp || u.worldObs || !u.alerted) continue;
      const ev = u.baseY || 0;
      const sp = this.project(m.position.x, ev + 1.15 + Math.sin(u.alertPop * Math.PI) * 0.25, m.position.z);
      if (sp.x > 14 && sp.x < W - 14 && sp.y > 14 && sp.y < H - 14) {
        ctx.save();
        ctx.translate(sp.x, sp.y);
        const sc = 1 + Math.sin(u.alertPop * Math.PI) * 0.28;
        ctx.scale(sc, sc);
        ctx.fillStyle = '#FFE066';
        ctx.strokeStyle = '#C9422B';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#8B1E1E';
        ctx.font = '800 16px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('!', 0, 1);
        ctx.restore();
      }
    }

    // Affärspil vid skärmkanten om affären är utanför skärmen
    if (G.shop) {
      const sp = this.project(G.shop[0], 0.8, G.shop[1]);
      if (sp.x < 28 || sp.x > W - 28 || sp.y < 28 || sp.y > H - 28) {
        const cx = W / 2, cy = H / 2, vx = sp.x - cx, vy = sp.y - cy;
        const m = Math.max(Math.abs(vx) / (W / 2 - 34), Math.abs(vy) / (H / 2 - 34), 1);
        const px = cx + vx / m, py = cy + vy / m, a = Math.atan2(vy, vx);
        ctx.save(); ctx.translate(px, py);
        ctx.fillStyle = 'rgba(255,244,204,.94)'; ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.fill();
        ctx.rotate(a); ctx.fillStyle = '#E8A100'; ctx.beginPath(); ctx.moveTo(29, 0); ctx.lineTo(18, -8); ctx.lineTo(18, 8); ctx.fill(); ctx.rotate(-a);
        ctx.font = '20px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏪', 0, 1);
        ctx.restore();
      }
    }

    // Kartmarkörer om eleven köpt Kartan
    if (G.owned.karta) {
      ctx.font = '18px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const [key, o] of Object.entries(G.objs)) {
        if (!['chest', 'quest', 'exit', 'final'].includes(o.t)) continue;
        const [x, y] = key.split(',').map(Number);
        if (Math.hypot(x - G.ax, y - G.ay) <= G.R) continue;
        const sp = this.project(x, 0.9, y);
        if (sp.x > 16 && sp.x < W - 16 && sp.y > 16 && sp.y < H - 16) {
          ctx.fillStyle = '#ffe7a4';
          ctx.fillText(o.t === 'chest' ? '◆' : o.t === 'quest' ? '✦' : '⚑', sp.x, sp.y);
        }
      }
    }
  }
}

window.Skatt3D = { Skatt3D, BIOME_CFG };
