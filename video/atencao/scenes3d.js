import * as THREE from 'three'
import { RoundedBoxGeometry } from './assets/lib/RoundedBoxGeometry.js'
import { RoomEnvironment } from './assets/lib/RoomEnvironment.js'
import { W, H, clamp, P, lerp, outE, outC, inC, io, ioS, lin, back, rng, key } from './util.js'

const SS = 1.5
export const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
gl.setPixelRatio(SS); gl.setSize(W, H); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap
gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1
const env = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), .04).texture
const FOV = 34, TAN = Math.tan(FOV / 2 * Math.PI / 180)
const cam = () => { const c = new THREE.PerspectiveCamera(FOV, W / H, .05, 200); return c }
const shift = (c, y) => { c.setViewOffset(W, H, 0, y, W, H); c.updateProjectionMatrix() }
const col = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k)
function tex(w, h, paint, scale = 2) { const c = document.createElement('canvas'); c.width = w * scale; c.height = h * scale; const x = c.getContext('2d'); x.scale(scale, scale); paint(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }

/* ============ 3: the cubes ============ */
export function makeCubes(T, CARD) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0); s.environment = env; s.environmentIntensity = .25; s.fog = new THREE.Fog(0, 24, 46)
  const c = cam(), N = 5, ST = 1.1
  const hemi = new THREE.HemisphereLight(0xffffff, 0x111111, .35), keyL = new THREE.DirectionalLight(0xffffff, 2.6), spot = new THREE.SpotLight(0xffffff, 0, 30, .16, .6, 1)
  keyL.position.set(-7, 11, 5); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); keyL.shadow.bias = -.0004; keyL.shadow.normalBias = .02; Object.assign(keyL.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 })
  spot.position.set(-3, 9, 5); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -.0004; spot.shadow.normalBias = .02
  s.add(hemi, keyL, spot, spot.target)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: 0x060606, roughness: .55, metalness: .3 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.52; floor.receiveShadow = true; s.add(floor)
  const box = new RoundedBoxGeometry(1, 1, 1, 5, .06), cubes = []
  const names = ['poster', 'story', 'gym', 'tower', 'reel', 'barber', 'print']
  // square crops of the same pieces that fill the wall in scene 4
  const faces = names.map(n => tex(400, 400, (x, w, h) => { x.beginPath(); x.roundRect(0, 0, w, h, 22); x.clip(); CARD[n](x, w, h) }))
  for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) {
    const tgt = r === 2 && q === 2, g = new THREE.Group(); let geo = box
    if (tgt) { const p = new THREE.Shape([[-.45, -.45], [-.05, -.45], [-.05, .05], [.45, .05], [.45, .45], [-.45, .45]].map(a => new THREE.Vector2(...a))); geo = new THREE.ExtrudeGeometry(p, { depth: .9, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 4 }); geo.translate(0, 0, -.45); geo.rotateX(-Math.PI / 2) }
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: .42 })); m.castShadow = m.receiveShadow = true; g.add(m)
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.94, .94), new THREE.MeshBasicMaterial({ map: faces[(r * 3 + q * 2) % names.length], toneMapped: false, transparent: true })); f.rotation.x = Math.PI / 2; f.position.y = -.504; g.add(f)
    s.add(g); cubes.push({ g, m, r, q, tgt, x: (q - 2) * ST, z: (r - 2) * ST, d: Math.hypot(q - 2, r - 2) })
  }
  const pm = new THREE.MeshStandardMaterial({ color: 0xff5a1f, roughness: .38, emissive: 0xff5a1f, emissiveIntensity: .25 })
  const piece = new THREE.Mesh(new RoundedBoxGeometry(.47, 1, .47, 5, .05), pm); piece.castShadow = piece.receiveShadow = true; s.add(piece)
  const glow = new THREE.PointLight(0xff5a1f, 0, 5, 1.6); s.add(glow)
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(.46, .46), new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0, toneMapped: false })); hole.rotation.x = -Math.PI / 2; hole.position.set(.265, -.5, .265); s.add(hole)
  const sn = T.snap, order = [...cubes].sort((a, b) => (a.q + a.r * 1.01) - (b.q + b.r * 1.01)); order.forEach((k, i) => k.at = 10.45 + i * .085)
  const FL = 18.3
  return Object.assign(t => {
    const focus = ioS(P(t, 12.5, 14)), fl0 = P(t, FL, FL + .9)
    const cp = key(t, [[10, [2.2, 1.62, 3.82]], [10.25, [2.2, 1.64, 4.1], inC], [12.6, [9.2, 14.5, 16.4], io], [14.3, [4.3, 8.6, 6.2], io], [sn, [3.2, 7.4, 4.9], lin], [sn + .12, [3.2, 7.6, 5.0], outC], [sn + 1.7, [0, 18.6, .9], io], [FL, [0, 18.2, .9], lin], [FL + .7, [0, 11, .5], inC]])
    const cl = key(t, [[10, [2.2, 1.6, 3]], [12.6, [0, 0, 0], io], [14.3, [.12, .25, .15], io], [sn, [.15, .25, .2], lin], [sn + 1.7, [0, 0, 0], io]])
    c.position.set(...cp); c.up.set(0, 1, 0); c.lookAt(...cl); c.rotateZ(key(t, [[10, .5], [12.6, 0, io], [14.3, -.05], [sn, .03, lin], [sn + 1.6, 0]]))
    shift(c, key(t, [[10, 0], [12.6, 40, io], [14.3, 270], [sn, 280], [sn + 1.7, 310], [FL, 310], [FL + .7, 0, inC]]))
    for (const k of cubes) {
      const a = P(t, k.at, k.at + .7), w = t - sn - k.d * .085, hop = w > 0 ? Math.sin(Math.min(w, 1.2) * 9) * Math.exp(-w * 4.2) * (k.d ? .42 : .0) : 0
      const fd = FL + k.d * .075, f = io(P(t, fd, fd + .6))
      k.g.visible = a > 0
      k.g.position.set(k.x, lerp(-1.6, 0, back(a)) + hop + Math.sin(f * Math.PI) * .9, k.z)
      k.g.rotation.set(f * Math.PI, 0, 0); k.g.scale.setScalar(lerp(.4, 1, outC(a)))
      const dim = k.tgt ? 0 : focus * (1 - P(w, 0, .3)); k.m.material.color.copy(col(0xf2f2f2, 0x0d0d0d, dim))
    }
    keyL.intensity = lerp(2.6, .75, focus * (1 - P(t, sn, sn + .8))); hemi.intensity = lerp(.35, .12, focus * (1 - P(t, sn, sn + .8)))
    spot.intensity = 62 * focus * (1 - P(t, sn + .2, sn + 1.2))
    hole.material.opacity = ioS(P(t, 12.5, 13)) * (t < sn ? .55 + .35 * Math.sin(t * 6) : 0) * (t < sn)
    // the wandering piece: two wrong tries, a held breath, then home
    const a = T.falta - .25, t1 = a + .8, t2 = t1 + .42, t3 = T.b2, t4 = t3 + .5, t5 = sn - .16
    const p = key(t, [[10, [2.2, 1.6, 3]], [12.4, [3.1, 1.2, 3.3], io], [a, [2.5, 1.5, 2.4]], [t1, [.36, .82, .34], io], [t1 + .1, [.5, 1.05, .45], outC], [t2, [1.75, 1.25, 1.25]], [t3, [.24, .7, .31], io], [t3 + .1, [.34, .92, .42], outC], [t4, [1.6, 1.2, 1.15]], [t5 - .32, [.268, .86, .27], outC], [t5, [.265, .83, .265], lin], [sn, [.265, 0, .265], inC]])
    const q = key(t, [[10, [0, 0, 0]], [12.4, [.9, 2.2, .4], io], [a, [1.2, 3.2, .7]], [t1, [.3, 3.95, .18], io], [t1 + .1, [.5, 4.1, .34], outC], [t2, [1.1, 5.2, .7]], [t3, [.08, 6.0, -.12], io], [t3 + .1, [.2, 6.1, -.28], outC], [t4, [.15, 6.2, -.1]], [t5 - .32, [.01, 6.2832, 0], outC], [t5, [0, 6.2832, 0], lin], [sn, [0, 6.2832, 0]]])
    const trem = t > t5 - .35 && t < t5 ? Math.sin(t * 90) * .006 : 0
    const cen = cubes[12], f = io(P(t, FL, FL + .6))
    piece.position.set(p[0] + trem, p[1] + (t > sn ? cen.g.position.y : 0), p[2]); piece.rotation.set(...q)
    if (f > 0) { const y = piece.position.y - cen.g.position.y, z = p[2]; piece.position.y = cen.g.position.y + y * Math.cos(f * Math.PI) - z * Math.sin(f * Math.PI); piece.position.z = y * Math.sin(f * Math.PI) + z * Math.cos(f * Math.PI); piece.rotation.x = f * Math.PI }
    pm.emissiveIntensity = t < sn ? .3 : .3 + .5 * Math.exp(-(t - sn) * 4)
    glow.position.copy(piece.position).add(new THREE.Vector3(0, .5, .4)); glow.intensity = t < sn ? 1.6 * focus : 6 * Math.exp(-(t - sn) * 3.5)
    gl.render(s, c)
  }, { popTimes: order.map(k => k.at), FL })
}

/* ============ 4: the wall ============ */
export function makeWall(T, CARD) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0); s.fog = new THREE.Fog(0, 27, 48)
  const c = cam(), wall = new THREE.Group(); s.add(wall)
  const cols = [[['poster', 520], ['video', 230], ['print', 470], ['tower', 420], ['story', 600]], [['site', 300], ['story', 620], ['gym', 440], ['hero', 290], ['reel', 560]], [['barber', 430], ['reel', 560], ['site2', 280], ['ooh', 300], ['poster', 520]]]
  const cache = {}, mat = (n, h) => cache[n + h] ||= tex(400, h, (x, w, hh) => { x.beginPath(); x.roundRect(0, 0, w, hh, 12); x.clip(); CARD[n](x, w, hh) })
  const items = [], r = rng(3), GAP = .28
  cols.forEach((cl, ci) => {
    const L = cl.reduce((a, [, h]) => a + h / 100 + GAP, 0); let y = 0
    cl.forEach(([n, h]) => { const hh = h / 100; for (let rep = 0; rep < 3; rep++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4, hh, 1, 10), new THREE.MeshBasicMaterial({ map: mat(n, h), transparent: true, side: THREE.DoubleSide, toneMapped: false })); wall.add(m); items.push({ m, ci, y0: -(y + hh / 2) - rep * L, L, hero: ci === 1 && n === 'reel', rep, dl: r() * .3, rx: (r() - .5) * 5, rz: (r() - .5) * 3 }) } y += hh + GAP })
    cols[ci].L = L
  })
  const heroY = items.find(i => i.hero).y0, h = T.halt + .12, q0 = T.q0
  const scroll = [[18.9, 0], [h - .6, 1, k => k * (.5 + .5 * k)], [h, 1.115, outC], [h + .35, 1.1, ioS]]
  return t => {
    const k = key(t, scroll), fr = io(P(t, 19.3, h + .1)), off = t - T.outras + .35
    wall.rotation.set(lerp(-.5, 0, fr), lerp(.62, 0, fr), lerp(.16, 0, fr))
    for (const i of items) {
      const L = i.L, dir = i.ci === 1 ? 1 : -1, dist = dir * 22 * (k - 1.1) // zero exactly at the stop
      let y = i.y0 - heroY + dist + (i.ci === 1 ? 0 : 1.3 * dir)
      y = ((y + 1.5 * L) % (3 * L) + 3 * L) % (3 * L) - 1.5 * L
      let z = -y * y * .02, rx = y * .04, rz = 0, sc = 1, op = 1
      const isHero = i.hero && Math.abs(y - 0) < 1
      if (off > 0 && !isHero) { const d = Math.max(0, off - i.dl); z -= d * d * 8; y -= d * d * 22; rx += i.rx * d; rz = i.rz * d; op = 1 - P(d, .35, .9) }
      if (off > 0 && isHero) { z += 7.2 * io(P(t, T.outras - .1, q0)) }
      i.m.position.set((i.ci - 1) * 4.28, y, z); i.m.rotation.set(rx, 0, rz); i.m.scale.setScalar(sc); i.m.material.opacity = op; i.m.visible = op > 0
    }
    c.position.set(lerp(-2.6, 0, fr), lerp(1, 0, fr), key(t, [[18.9, 13], [h, 24, io], [q0, 22.4, lin]])); c.lookAt(0, 0, 0); shift(c, key(t, [[19, 0], [h, 40]]))
    gl.render(s, c)
  }
}

/* ============ 5: generic ads thrown at the lens ============ */
export function makeAds(T, paintAd) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0); s.environment = env; s.environmentIntensity = .35
  const c = cam(), L = new THREE.DirectionalLight(0xffffff, 2.2); L.position.set(-5, 8, 14); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); Object.assign(L.shadow.camera, { left: -9, right: 9, top: 12, bottom: -12, near: 1, far: 40 }); L.shadow.bias = -.0006; L.shadow.normalBias = .02; s.add(L)
  const r = rng(11), n = 52, end = T.vista - .1, g = new THREE.BoxGeometry(6.4, 4.3, .05), maps = {}
  const list = []
  for (let i = 0; i < n; i++) {
    const v = i === 0 ? 0 : Math.floor(r() * 4), k = i % 10, id = k + '_' + v
    maps[id] ||= tex(640, 430, (x, w, h) => paintAd(x, w, h, k, v), 1.5)
    const side = new THREE.MeshStandardMaterial({ color: 0x888888 }), m = new THREE.Mesh(g, [side, side, side, side, new THREE.MeshStandardMaterial({ map: maps[id], roughness: .6 }), side]); m.castShadow = m.receiveShadow = true; s.add(m)
    list.push({ m, t: 27.2 + (end - 27.2) * Math.pow(i / (n - 1), .56), x: (r() - .5) * 8.6, y: (r() - .5) * 17, rz: (r() - .5) * .55, s: .8 + r() * .5, a: [(r() - .5) * 3, (r() - .5) * 4, (r() - .5) * 3], dx: (r() - .5) * 7, dy: -6 - r() * 5, sp: (r() - .5) * 8 })
  }
  ;[[0, .4], [-1.2, 4.6], [1.4, -4], [1.2, 2.6], [-1.6, -2.2], [.8, -7], [-2, 7.2]].forEach(([x, y], i) => Object.assign(list[i], { x, y })); list[0].rz = -.05; list[0].s = 1.15
  return Object.assign(t => {
    let sh = 0, shy = 0
    const D = key(t, [[27.2, 21], [T.vista, 25.5, lin]])
    list.forEach((a, i) => {
      const k = P(t, a.t - .2, a.t), e = inC(k) * .35 + k * .65, hit = t - a.t
      if (hit > 0 && hit < .25) { const p = Math.exp(-hit * 18) * .09; sh += Math.sin(i * 12.9) * p; shy += Math.cos(i * 7.1) * p }
      const im = P(t, T.vista + (i % 7) * .012, T.vista + .3 + (i % 7) * .012), q = inC(im)
      a.m.visible = k > 0 && im < 1
      const z = lerp(D + 1, i * .055, e), px = lerp(a.x * .2 + a.dx * .25, a.x, e), py = lerp(a.y * .2 + a.dy * .35, a.y, e), an = q * (4 + a.sp)
      const X = px * (1 - q), Y = py * (1 - q); a.m.position.set(X * Math.cos(an) - Y * Math.sin(an), X * Math.sin(an) + Y * Math.cos(an), lerp(z, 4, q))
      a.m.rotation.set(a.a[0] * (1 - e) + q * a.sp, a.a[1] * (1 - e), lerp(a.rz + a.a[2] * (1 - e), a.rz + an, q)); a.m.scale.setScalar(a.s * (1 - q) + .001)
    })
    c.position.set(sh, shy, D); c.lookAt(sh * .5, shy * .5, 0); c.rotateZ(sh * .03); shift(c, 0); gl.render(s, c)
  }, { times: list.map(a => a.t) })
}

/* ============ 4a: the phone ============ */
export function makePhone(T, CARD) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0); s.environment = env; s.environmentIntensity = .55
  const c = cam(), ph = new THREE.Group(); s.add(ph)
  const L = new THREE.DirectionalLight(0xffffff, 2.2); L.position.set(-6, 8, 12); s.add(L)
  const R = new THREE.PointLight(0xff5a1f, 60, 30, 1.6); R.position.set(7, -5, -3); s.add(R)
  const PW = 5.4, PH = 11.3, SW = 5.06, SHH = SW * 844 / 390, K = 2
  const body = new THREE.Mesh(new RoundedBoxGeometry(PW, PH, .52, 8, .25), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: .9, roughness: .28 })); ph.add(body)
  // rounded outline extruded: gives the real phone silhouette instead of a box
  const rs = (w, h, r) => { const p = new THREE.Shape(), x = -w / 2, y = -h / 2; p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); p.lineTo(x + w, y + h - r); p.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); p.lineTo(x + r, y + h); p.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); p.lineTo(x, y + r); p.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return p }
  body.geometry = new THREE.ExtrudeGeometry(rs(PW - .12, PH - .12, .78), { depth: .4, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 5, curveSegments: 24 }); body.geometry.translate(0, 0, -.46)
  for (const [x, y, h] of [[-1, 2.2, .7], [-1, 3.3, .7], [1, 2.4, 1.2]]) { const b = new THREE.Mesh(new RoundedBoxGeometry(.08, h, .2, 3, .03), body.material); b.position.set(x * PW / 2, y, -.23); ph.add(b) }
  const cv = document.createElement('canvas'); cv.width = 390 * K; cv.height = 844 * K; const x = cv.getContext('2d'), map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(SW, SHH), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false })); scr.position.z = .012; ph.add(scr)
  const hero = new THREE.Mesh(new THREE.PlaneGeometry(SW, SW * 1.4), new THREE.MeshBasicMaterial({ map: tex(400, 560, (q, w, h) => { q.beginPath(); q.roundRect(0, 0, w, h, 6); q.clip(); CARD.reel(q, w, h) }), transparent: true, toneMapped: false })); hero.visible = false; s.add(hero)
  // posts of the feed
  const list = [['site', 300], ['poster', 520], ['video', 250], ['story', 600], ['print', 470], ['tower', 420], ['gym', 440], ['site2', 280], ['barber', 430], ['ooh', 300], ['poster', 520], ['reel', 560], ['story', 600], ['gym', 440]]
  const imgs = list.map(([n, h]) => { const m = document.createElement('canvas'); m.width = 390 * K; m.height = Math.round(390 * K * h / 400); const q = m.getContext('2d'); q.scale(390 * K / 400, 390 * K / 400); CARD[n](q, 400, h); return m })
  const HEAD = 62, FOOT = 54; let y = 124; const pos = list.map(([n, h]) => { const o = { y, h: 390 * h / 400 }; y += HEAD + o.h + FOOT; return o }), hi = 11
  const END = pos[hi].y + HEAD + pos[hi].h / 2 - 422, h0 = T.halt + .06
  const f1 = 20.15, seg = (h0 - f1) / 4, fl = [f1, f1 + seg * .95, f1 + seg * 1.85, f1 + seg * 2.7]
  const st = [0, END * .12, END * .36, END * .68, END]
  const scroll = t => { let v = 0; for (let k = 0; k < 4; k++) v += (st[k + 1] - st[k]) * outC(P(t, fl[k], k < 3 ? fl[k + 1] + .04 : h0)); return v }
  const Q = 'algo que chame atenção', txt = (a, f, X, Y, col, al = 'left') => { x.font = f; x.fillStyle = col; x.textAlign = al; x.textBaseline = 'middle'; x.letterSpacing = '0px'; x.fillText(a, X, Y) }
  function draw(t) {
    x.setTransform(K, 0, 0, K, 0, 0); x.clearRect(0, 0, 390, 844); x.save(); x.beginPath(); x.roundRect(0, 0, 390, 844, 46); x.clip(); x.fillStyle = '#0b0b0b'; x.fillRect(0, 0, 390, 844)
    const sc = scroll(t), vel = Math.abs(scroll(t + .01) - scroll(t - .01)) / .02
    const open = outE(P(t, 19.95, 20.4))
    x.globalAlpha = open; x.save(); x.translate(0, (1 - open) * 120)
    pos.forEach((p, i) => { const yy = p.y - sc; if (yy > 860 || yy + HEAD + p.h + FOOT < 0) return
      x.fillStyle = i === hi ? '#ff5a1f' : '#2c2c2c'; x.beginPath(); x.arc(36, yy + 31, 17, 0, 7); x.fill(); x.fillStyle = '#e8e8e8'; x.beginPath(); x.roundRect(64, yy + 20, 96 + (i * 37) % 60, 9, 5); x.fill(); x.fillStyle = '#555'; x.beginPath(); x.roundRect(64, yy + 36, 60 + (i * 23) % 40, 7, 4); x.fill()
      x.drawImage(imgs[i], 0, yy + HEAD, 390, p.h)
      const b = yy + HEAD + p.h + 27; x.strokeStyle = '#ddd'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(30, b + 9); x.bezierCurveTo(10, b - 4, 20, b - 16, 30, b - 6); x.bezierCurveTo(40, b - 16, 50, b - 4, 30, b + 9); if (i === hi && t > h0 + .35) { x.fillStyle = '#ff5a1f'; x.fill(); x.strokeStyle = '#ff5a1f' } x.stroke(); x.beginPath(); x.arc(76, b - 1, 10, .6, 6.6); x.stroke(); x.beginPath(); x.moveTo(108, b - 9); x.lineTo(130, b - 9); x.lineTo(117, b + 10); x.closePath(); x.stroke() })
    x.restore(); x.globalAlpha = 1
    // header with the search field
    x.fillStyle = 'rgba(11,11,11,.94)'; x.fillRect(0, 0, 390, 118); txt('9:41', '600 16px Archivo', 46, 26, '#fff'); x.fillStyle = '#000'; x.beginPath(); x.roundRect(140, 12, 110, 30, 15); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(322, 20, 24, 12, 3); x.fill()
    x.fillStyle = '#1f1f1f'; x.beginPath(); x.roundRect(18, 58, 354, 46, 23); x.fill(); x.strokeStyle = t < 20 ? '#ff5a1f' : '#333'; x.lineWidth = 1.6; x.stroke(); x.strokeStyle = '#aaa'; x.lineWidth = 2.2; x.beginPath(); x.arc(44, 79, 7, 0, 7); x.moveTo(49, 85); x.lineTo(55, 91); x.stroke()
    const n = Math.floor(Q.length * P(t, 19.2, 19.88)); txt(Q.slice(0, n), '450 18px Archivo', 70, 82, '#fff'); if (t < 20 && Math.floor(t * 5) % 2 === 0) { x.fillStyle = '#ff5a1f'; x.fillRect(72 + x.measureText(Q.slice(0, n)).width, 71, 2, 21) }
    // keyboard
    const kb = 1 - ioS(P(t, 19.9, 20.15)); if (kb > 0) { x.save(); x.translate(0, 300 * (1 - kb)); x.fillStyle = '#191919'; x.fillRect(0, 560, 390, 300);['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].forEach((r, ri) => [...r].forEach((ch, ci) => { const w = 33, X = 195 - r.length * 18.5 + ci * 37 + 2, Y = 580 + ri * 58, hit = n < Q.length && t > 19.2 && Q[n] === ch; x.fillStyle = hit ? '#ff5a1f' : '#363636'; x.beginPath(); x.roundRect(X, Y, w, 46, 7); x.fill(); txt(ch, '450 20px Archivo', X + w / 2, Y + 24, '#fff', 'center') })); x.fillStyle = '#363636'; x.beginPath(); x.roundRect(95, 756, 200, 46, 7); x.fill(); x.restore() }
    // the finger
    for (const f of fl) { const k = P(t, f - .1, f + .2); if (k > 0 && k < 1) { const a = Math.sin(k * Math.PI), Y = lerp(640, 250, ioS(k)); x.globalAlpha = a * .5; x.fillStyle = '#fff'; x.beginPath(); x.arc(270 + 16 * k, Y, 30, 0, 7); x.fill(); x.globalAlpha = a * .18; x.beginPath(); x.ellipse(270 + 8 * k, Y + 60 * k, 26, 80 * k + 20, 0, 0, 7); x.fill(); x.globalAlpha = 1 } }
    for (const d of [.3, .42]) { const k = P(t, h0 + d, h0 + d + .22); if (k > 0 && k < 1) { x.globalAlpha = 1 - k; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.arc(195, 422, 14 + 60 * outC(k), 0, 7); x.stroke(); x.globalAlpha = 1 } }
    x.restore(); map.needsUpdate = true
    return vel
  }
  // the posts that go unnoticed
  const r = rng(21), fly = []; for (let i = 0; i < 26; i++) { const [n, h] = list[i % 11], m = new THREE.Mesh(new THREE.PlaneGeometry(3, 3 * h / 400), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(imgs[i % 11]), transparent: true, side: THREE.DoubleSide, toneMapped: false })); m.material.map.colorSpace = THREE.SRGBColorSpace; s.add(m); const an = r() * 6.28; fly.push({ m, vx: Math.cos(an) * (4 + r() * 7), vy: Math.sin(an) * 7 + 5, vz: -3 - r() * 7, rx: (r() - .5) * 6, ry: (r() - .5) * 6, rz: (r() - .5) * 4, d: r() * .12 }) }
  const O = T.outras - .3, q0 = T.q0
  return Object.assign(t => {
    draw(t)
    const a = P(t, 18.95, 19.75), e = outE(a); let kick = 0; for (const f of fl) { const d = t - f; if (d > 0 && d < .6) kick += Math.sin(d * 10.5) * Math.exp(-d * 6) * .22 }
    const slam = t > h0 && t < h0 + .5 ? Math.sin((t - h0) * 26) * Math.exp(-(t - h0) * 9) * .1 : 0, still = ioS(P(t, h0 - .3, h0))
    const sway = 1 - still, out = P(t, O, O + .55), oc = inC(out)
    ph.position.set(lerp(2.5, 0, e) + sway * .25 * Math.sin(t * 1.4), lerp(-15, 0, e) + kick * .8 - oc * 13 + slam, lerp(6, 0, e) - oc * 6)
    ph.rotation.set(lerp(-1.3, -.12 * sway, e) - kick * .5 - oc * 1.6 + slam, lerp(2.6, .34 * Math.sin(t * 1.1 + 2.2) * sway, e), lerp(.8, .07 * Math.sin(t * .9) * sway, e) + oc * .5); ph.visible = out < 1
    hero.visible = t >= O; if (hero.visible) { hero.position.set(0, 0, .05 + 8.6 * io(P(t, O, q0))); hero.rotation.z = -.02 * Math.sin(P(t, O, q0) * 3.14) }
    for (const f of fly) { const d = Math.max(0, t - O - f.d); f.m.visible = d > 0; if (d > 0) { f.m.position.set(f.vx * d * 1.6, f.vy * d - 9 * d * d, -1 + f.vz * d); f.m.rotation.set(f.rx * d, f.ry * d, f.rz * d); f.m.material.opacity = 1 - P(d, .35, .75) } }
    c.position.set(0, 0, key(t, [[18.95, 26], [20, 23], [h0, 20.5, ioS], [q0, 19.6, lin]])); c.lookAt(0, 0, 0); shift(c, 60); gl.render(s, c)
  }, { flicks: fl, stop: h0 })
}

/* ============ 6: scrambled black and white blocks tremble, try to come together, and become the star ============ */
export function makeBlocks(T, S2) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0); s.environment = env; s.environmentIntensity = .18
  const c = cam(), D = 20, upp = 2 * D * TAN / H, U = 7, SC = S2 * upp, r = rng(5)
  const L = new THREE.DirectionalLight(0xffffff, 2.4); L.position.set(-6, 9, 12); s.add(L, new THREE.HemisphereLight(0xffffff, 0x222222, .5))
  const test = document.createElement('canvas').getContext('2d'), p2 = p => { const q = new Path2D(); p.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); return q }, B = p2(MARK_BODY), K = p2(MARK_TIP)
  const whites = []; let best = null
  for (let y = 3; y < 254; y += U) for (let x = 3; x < 234; x += U) { const inB = test.isPointInPath(B, x, y), inT = test.isPointInPath(K, x, y); if (inB || inT) { const o = { x: (x - 117) * SC, y: (127 - y) * SC, tip: inT }; whites.push(o); if (inT && (!best || Math.hypot(x - 108, y - 57) < best.d)) best = { d: Math.hypot(x - 108, y - 57), o } } }
  const scat = o => { o.sx = (r() - .5) * 6.6; o.sy = (r() - .5) * 11.4; o.sz = -3.5 + r() * 5; o.rx = r() * 6.28; o.ry = r() * 6.28; o.rz = r() * 6.28; o.s = 1.1 + r() * 2.2; o.p = r() * 50; o.d = r() }
  whites.forEach(scat); const orange = best.o; orange.sx = 0; orange.sy = 0; orange.sz = 2; orange.s = 2.6
  const blacks = Array.from({ length: 330 }, () => { const o = { x: (r() - .5) * 8, y: (r() - .5) * 14 }; scat(o); return o })
  const G = new RoundedBoxGeometry(1, 1, 1, 3, .07)
  const mw = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .62, emissive: 0xffffff, emissiveIntensity: 0 }), mb = new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: .5, metalness: .1 })
  const W_ = new THREE.InstancedMesh(G, mw, whites.length), B_ = new THREE.InstancedMesh(G, mb, blacks.length); s.add(W_, B_)
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Z = new THREE.Vector3(), CC = new THREE.Color()
  const a = T.spark, seat = T.seat, t1 = a + 1.35, t2 = t1 + .42, t3 = t2 + .42
  return Object.assign(t => {
    const amp = key(t, [[a + .6, 0], [t1 - .1, .07], [t1 + .1, .05], [t2, .1], [t3, .06], [seat - .5, .16], [seat - .1, .02], [seat, 0]])
    const burst = k => back(clamp(k)), near = .74
    const place = (o, i, white) => {
      const b = burst((t - a - o.d * .35) / .7), tr = amp * (.5 + o.s * .25)
      const n = q => Math.sin(t * (47 + o.p % 9) + o.p + q) * .6 + Math.sin(t * (71 + o.p % 13) + o.p * 2 + q * 3) * .4
      let k = 0
      if (white) { const try1 = t < t2 ? io(P(t, t1 + o.d * .1, t2 - .06)) * near : near * (1 - outC(P(t, t2 + o.d * .04, t3))); const fin = io(P(t, seat - .62 + o.d * .2, seat - .02 - (o.tip ? 0 : .06) * (1 - o.d))); k = Math.max(try1, fin); if (o === orange) k = inC(P(t, seat - .16, seat)) * (1 - .12) + .12 * io(P(t, seat - .7, seat - .3)); }
      const turn = (1 - k) * k * 2.6, X = lerp(o.sx, o.x, k), Y = lerp(o.sy, o.y, k), cs = Math.cos(turn), sn = Math.sin(turn)
      const kick = t > seat ? Math.exp(-(t - seat) * 6) * Math.sin((t - seat) * 26) * .06 : 0
      V.set((X * cs - Y * sn) * b + n(0) * tr, (X * sn + Y * cs) * b + n(1) * tr, lerp(o.sz, 0, k) * b + n(2) * tr + (white ? kick * Math.hypot(o.x, o.y) : 0))
      let sz = lerp(o.s * U * SC, U * SC * 1.0, k) * clamp(b * 1.2)
      if (!white) { // black blocks are blown off screen when the star closes
        const f = outC(P(t, seat - .04, seat + .55)), an = Math.atan2(o.sy, o.sx); V.x += Math.cos(an) * f * 13; V.y += Math.sin(an) * f * 15; V.z -= f * 3
        const pull = io(P(t, t1, t2 - .06)) * (t < t2 ? 1 : 1 - outC(P(t, t2, t3))) * .18; V.x *= 1 - pull; V.y *= 1 - pull }
      const ro = (1 - k) * (1 + .25 * Math.sin(t * .7 + o.p)); E.set(o.rx * ro + n(3) * tr * 2, o.ry * ro + n(4) * tr * 2, o.rz * ro); Q.setFromEuler(E); Z.setScalar(Math.max(sz, .0001)); M.compose(V, Q, Z)
    }
    whites.forEach((o, i) => { place(o, i, true); W_.setMatrixAt(i, M); const w = ioS(P(t, seat + .05, seat + .45)); W_.setColorAt(i, o === orange ? CC.set(0xff5a1f).lerp(new THREE.Color(0xffffff), w) : CC.set(0xffffff)) })
    blacks.forEach((o, i) => { place(o, i, false); B_.setMatrixAt(i, M) })
    W_.instanceMatrix.needsUpdate = B_.instanceMatrix.needsUpdate = true; if (W_.instanceColor) W_.instanceColor.needsUpdate = true
    mw.emissiveIntensity = ioS(P(t, seat, seat + .25)) * .9; B_.visible = t < seat + .6
    const h = t > a && t < seat ? amp * .25 : 0; c.position.set(Math.sin(t * 61) * h, Math.cos(t * 53) * h, D); c.lookAt(0, 0, 0); c.rotateZ(key(t, [[a, -.1], [seat, 0, ioS]])); shift(c, 60); gl.render(s, c)
  }, { beats: { t1, t2, t3 } })
}
