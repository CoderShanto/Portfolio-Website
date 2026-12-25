/* shanto.dev: every 3D model on the page except the hero map.
   One WebGL canvas sits behind the content. Each element with data-view="..."
   is a window into its own small scene, and the space around them holds a
   field of particles and solids that moves with the scroll. */
/* Points on land, generated from Natural Earth (public domain) */
const LAND = 'm 5 8 5 3 5 5 3 1 2 5 2 3 5 3 5 8 8 2 3 8 1 c 1 5 2 1 9 3 1 8 1 3 1 4 3 1 1 4 3 1 3 1 3 1 3 1 1 4 3 4 1 3 1 2 2 1 2 1 1 3 1 3 1 1 1 1 2 1 2 3 1 1 1 2 2 1 2 1 1 1 2 1 2 4 1 1 1 1 1 1 1 2 1 1 1 1 1 1 2 2 3 1 1 1 2 1 2 1 1 1 1 1 1 2 1 1 1 2 1 1 1 1 1 1 2 2 3 1 1 1 1 1 1 2 1 2 1 1 1 2 1 1 1 2 1 1 1 2 1 2 1 1 3 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 1 3 1 1 1 2 1 2 1 1 2 1 1 1 1 2 1 2 1 1 1 2 1 2 2 3 1 2 1 1 1 2 1 1 2 1 1 1 1 2 1 2 1 1 3 1 2 2 3 1 1 1 1 1 1 2 1 1 1 2 1 2 2 3 1 4 1 2 1 1 3 1 1 1 1 1 1 2 1 1 3 3 2 3 1 1 1 2 3 1 1 3 1 2 2 3 1 1 1 2 3 1 1 3 1 1 2 1 3 1 1 3 3 2 3 1 3 1 3 1 1 3 1 4 3 1 1 3 2 1 1 1 3 1 1 2 1 3 1 1 3 5 3 1 1 1 1 1 3 1 1 3 1 3 1 3 1 1 3 2 1 1 1 3 1 3 1 3 1 1 3 5 3 1 1 2 1 2 1 1 1 3 1 1 2 1 3 1 1 3 3 1 1 3 1 1 1 1 1 3 1 1 3 2 2 1 3 1 1 2 1 2 1 1 1 3 1 1 2 1 3 1 1 3 3 1 1 3 1 1 2 1 2 1 1 1 3 1 1 2 1 3 1 1 3 2 1 1 1 3 1 1 2 1 3 1 1 3 2 1 1 1 3 1 1 3 3 1 1 3 1 1 2 1 3 1 1 3 2 1 1 1 3 1 1 2 1 3 1 1 3 2 2 1 3 1 1 2 1 3 1 1 3 1 1 3 3 1 1 3 2 2 1 3 1 1 3 3 1 1 3 2 2 1 3 1 1 2 1 2 1 1 1 3 1 1 2 1 3 1 1 3 2 2 1 3 1 1 3 3 1 1 3 1 1 2 1 3 1 1 3 2 2 1 3 1 1 3 3 1 1 3 2 2 1 3 1 4 3 1 4 1 1 2 1 3 1 1 3 2 2 1 3 1 1 3 3 1 1 3 4 1 3 1 4 2 2 1 3 1 1 3 3 1 1 3 4 1 3 1 4 3 1 4 1 4 3 1 4 3 1 1 3 1 1 3 2 1 1 1 3 2 2 1 3 1 4 2 2 4 1 4 3 1 4 4 1 3 1 1 3 2 2 1 3 1 1 3 3 1 1 3 4 4 1 1 3 3 1 1 3 2 2 1 3 1 1 3 2 2 1 3 1 4 3 1 1 3 4 1 3 1 4 2 2 1 3 5 3 1 1 3 4 4 1 4 4 1 3 4 1 3 1 1 3 2 2 1 3 1 4 4 1 3 3 1 1 3 1 1 3 3 1 1 3 5 3 1 1 3 2 2 4 1 4 4 1 3 2 2 1 3 1 4 4 1 3 5 3 1 1 3 2 1 1 1 3 1 4 4 1 3 2 2 1 3 1 4 3 1 1 3 5 4 1 3 2 2 1 3 1 4 4 1 3 5 3 1 4 2 1 1 1 3 1 4 4 1 3 2 3 3 1 4 2 2 1 3 5 3 1 4 2 2 1 3 1 4 4 1 3 2 3 3 1 4 2 2 1 3 5 4 1 3 2 3 3 1 4 2 2 1 3 2 3 3 1 4 2 2 1 3 2 3 4 1 3 2 3 3 1 1 3 2 2 1 3 2 3 3 1 1 3 2 2 1 3 2 3 2 2 1 3 2 3 3 1 1 3 2 3 3 2 3 4 1 3 2 3 3 1 1 3 2 3 3 2 3 3 1 1 3 2 3 3 2 3 2 3 3 2 3 3 1 1 3 2 6 2 3 4 1 3 2 2 1 3 1 1 3 2 3 3 2 3 3 1 1 3 2 6 2 3 2 2 1 3 2 2 1 3 2 3 2 3 3 2 3 4 4 2 6 2 3 2 3 3 2 3 3 1 1 3 2 6 2 3 2 2 1 3 2 6 1 1 3 2 3 3 2 6 1 1 3 2 6 2 3 2 3 3 2 6 2 3 2 3 3 2 3 3 1 4 2 3 3 2 3 2 3 3 2 7 1 3 2 3 3 2 3 2 2 1 3 2 3 3 2 3 2 3 3 2 7 1 3 2 3 3 2 3 2 3 3 2 8 3 2 2 1 3 2 5 2 6 3 3 2 3 2 3 3 2 7 1 3 2 3 3 2 5 2 1 5 2 6 3 2 2 1 3 2 7 1 5 3 5 3 2 3 3 2 8 3 2 3 3 2 5 2 6 8 3 2 2 1 3 2 2 6 5 3 3 2 3 2 2 6 8 3 2 2 1 3 2 5 1 2 5 8 3 2 2 1 5 8 5 3 3 2 5 2 6 8 3 2 2 1 3 2 8 5 6 2 3 2 8 8 5 2 4 2 5 3 5 8 3 2 3 3 2 8 5 2 4 2 5 3 5 8 5 8 5 1 2 5 6 2 3 2 3 5 8 5 2 4 2 5 3 5 8 3 2 6 2 8 5 6 2 5 3 5 8 5 3 5 6 2 5 8 3 2 3 5 2 6 5 2 6 2 3 3 5 8 3 2 3 5 2 6 5 8 2 3 3 5 2 6 5 8 2 4 2 5 8 5 3 5 2 6 5 8 2 3 1 2 5 2 6 3 2 3 5 2 6 5 8 2 3 3 5 2 4 2 5 8 2 6 5 8 2 3 3 5 2 6 d 2 6 5 2 4 2 2 9 2 2 6 d 2 6 3 2 2 6 2 b 2 6 7 6 2 b 2 6 d 2 6 5 2 4 2 2 9 2 2 6 b 2 2 9 2 2 6 2 b 2 6 7 4 2 2 9 2 2 4 2 b 2 2 b 2 4 2 2 b 2 6 7 4 2 2 4 7 2 4 2 2 b 2 b 2 4 2 2 9 2 2 6 2 5 4 2 2 b 2 6 2 4 7 2 8 5 4 2 2 4 7 2 4 2 2 4 7 2 8 3 2 6 2 4 5 2 2 6 2 4 1 6 2 8 3 1 1 6 2 4 7 2 8 5 6 2 b 1 1 6 2 4 1 6 2 8 3 1 1 6 2 b 2 8 4 1 6 2 8 3 2 6 2 4 5 2 2 8 5 6 2 b 2 6 2 4 1 4 2 2 8 3 2 4 2 2 b 2 4 4 5 6 2 8 3 2 6 2 b 2 8 4 1 6 2 b 2 6 2 5 6 2 8 3 2 6 2 b 2 8 5 6 2 b 2 6 2 4 7 2 8 5 6 2 b 2 8 b 2 4 7 2 6 2 b 2 8 5 6 2 b 2 6 2 b 2 4 7 2 6 2 b 2 4 4 b 1 1 4 2 5 2 6 2 4 7 2 4 4 3 2 6 2 4 7 2 4 4 4 7 2 4 2 5 2 6 2 b 2 4 4 b 2 4 7 2 4 4 4 7 2 4 2 5 8 2 4 7 2 4 4 4 7 2 4 2 5 2 4 4 4 7 2 4 4 b 2 4 7 2 4 4 4 7 2 4 2 5 6 2 2 4 7 2 4 4 4 5 2 2 4 7 2 4 4 4 7 2 4 2 6 5 2 2 4 7 2 4 4 4 7 2 4 7 2 4 4 4 7 2 4 8 5 2 2 4 7 2 4 8 7 2 4 2 6 5 4 4 7 2 4 8 7 2 4 7 2 4 8 7 2 4 8 5 2 2 4 7 2 4 8 7 2 4 8 1 4 4 4 7 2 4 8 5 2 2 4 7 2 4 8 7 2 4 8 5 4 4 7 2 4 8 7 2 4 9 4 8 7 2 4 8 5 4 4 7 2 4 8 7 2 c 1 4 8 7 2 c 9 d 4 8 7 2 c 5 8 7 2 c m c 9 c m c 9 d l c m l d l 7 r l y 7 r l c m 15 e y 15 e y 1j y 1j 2h 1j';

(() => {
  const T = window.THREE;
  if (!T) return;

  /* Studio lighting for reflections, shared with the hero map */
  const studio = renderer => {
    const s = new T.Scene(), g = new T.PlaneGeometry(1, 1);
    s.add(new T.Mesh(new T.SphereGeometry(20, 16, 12), new T.MeshBasicMaterial({ color: 0x141a2c, side: T.BackSide })));
    [[0, 9, -3, 12, 2.5, 5], [-10, 2, 4, 3, 10, 5], [10, 3, 2, 2, 9, 4], [0, 1, 11, 9, 2, 1.4], [0, -8, 0, 12, 6, .5]].forEach(([x, y, z, w, h, v]) => {
      const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(v, v, v * 1.06), side: T.DoubleSide }));
      m.position.set(x, y, z); m.scale.set(w, h, 1); m.lookAt(0, 0, 0); s.add(m);
    });
    const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture; p.dispose(); return t;
  };
  window.S3D = { studio };

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const holder = document.createElement('div'), canvas = document.createElement('canvas');
  holder.id = 'world'; holder.setAttribute('aria-hidden', 'true'); holder.append(canvas);
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); }
  catch { return; }
  document.body.prepend(holder);
  document.body.classList.add('has3d');
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.autoClear = false; renderer.setClearColor(0, 0);
  const env = studio(renderer), V = (x, y, z) => new T.Vector3(x, y, z);

  /* ---------- Colours follow the theme ---------- */
  const themed = [];
  const shade = (m, name) => { themed.push([m, name]); return m; };
  const repaint = () => {
    const s = getComputedStyle(document.body);
    themed.forEach(([m, n]) => m.color.set(s.getPropertyValue(n).trim()).convertSRGBToLinear());
  };
  const std = (color, metalness = .35, roughness = .28, more) => {
    const m = new T.MeshStandardMaterial({ metalness, roughness, envMap: env, ...more });
    if (typeof color === 'string') shade(m, color); else m.color.setHex(color).convertSRGBToLinear();
    return m;
  };
  const M = {
    a: std('--accent'), b: std('--accent-2'), c: std('--query'),
    silver: std(0xbcc3d4, .85, .3), dark: std(0x1a1f30, .6, .38), key: std(0x0e1220, .2, .6), paper: std(0xf3f1ea, 0, .8)
  };
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o; };
  /* A box with rounded corners, centred, thickness along z */
  const slab = (w, h, d, r) => {
    const s = new T.Shape(), x = w / 2, y = h / 2, bev = Math.min(d * .22, .04);
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
    const g = new T.ExtrudeGeometry(s, { depth: d - bev * 2, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 3, curveSegments: 8 });
    g.translate(0, 0, -d / 2 + bev); return g;
  };
  const many = (g, m, list) => {
    const im = new T.InstancedMesh(g, m, list.length), o = new T.Object3D();
    list.forEach((f, i) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); f(o); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.frustumCulled = false; return im;
  };
  const loader = new T.TextureLoader();
  const picture = (src, w, h) => {
    const m = new T.MeshBasicMaterial({ color: 0x0b0e18, toneMapped: false });
    loader.load(src, t => { t.encoding = T.sRGBEncoding; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); m.map = t; m.color.set(0xffffff); m.needsUpdate = true; kick(); });
    return new T.Mesh(new T.PlaneGeometry(w, h), m);
  };
  const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  /* ---------- Models. Each returns what to draw, the space it needs and its motion ---------- */
  const MODELS = {
    /* A laptop that opens as it scrolls in, with a phone or tablet beside it */
    device(el) {
      const g = new T.Group(), side = el.dataset.side === 'left' ? -1 : 1;
      const ratio = +el.dataset.ratio, w = 6, h = w / ratio, W = w + .3, H = h + .36, D = 4;
      const base = mesh(slab(W, D, .22, .2), M.silver); base.rotation.x = -Math.PI / 2; g.add(base);
      g.add(mesh(new T.BoxGeometry(W * .88, .02, D * .47), M.dark, 0, .112, -D * .16));
      const keys = [];
      for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) if (r < 4 || c < 4 || c > 9) keys.push(o => o.position.set((c - 6.5) * W * .061, .135, -D * .16 + (r - 2) * D * .088));
      keys.push(o => { o.position.set(0, .135, -D * .16 + 2 * D * .088); o.scale.x = 6.4; });
      g.add(many(new T.BoxGeometry(W * .052, .05, D * .07), M.key, keys));
      g.add(mesh(new T.BoxGeometry(W * .3, .012, D * .27), std(0x9aa2b6, .8, .22), 0, .113, D * .29));
      const hinge = new T.Group(); hinge.position.set(0, .13, -D / 2 + .06); g.add(hinge);
      hinge.add(mesh(slab(W, H, .13, .2), M.silver, 0, H / 2, -.02));
      hinge.add(mesh(new T.PlaneGeometry(W - .1, H - .1), M.key, 0, H / 2, .05));
      const shot = picture(el.dataset.src, w, h); shot.position.set(0, H / 2 + .02, .056); hinge.add(shot);
      let extra;
      if (el.dataset.art) {
        const tall = el.dataset.artRatio < 1, ph = tall ? 3.1 : 2.1, pw = ph * el.dataset.artRatio;
        extra = new T.Group();
        extra.add(mesh(slab(pw + .2, ph + .2, .2, .22), M.dark));
        const p = picture(el.dataset.art, pw, ph); p.position.z = .106; extra.add(p);
        g.add(extra);
        extra.userData = { x: side * (W / 2 - pw * .12), y: ph / 2 + .12, z: D / 2 + .5 };
      }
      g.position.y = -H * .42;
      const root = new T.Group(); root.add(g);
      return {
        root, w: 7.9, h: H + 2.1, tilt: .24,
        move(t, p) {
          const open = ease((p - .08) / .34);
          hinge.rotation.x = Math.PI / 2 * (1 - open) - .2 * open;
          root.rotation.set(.2 + (1 - open) * .3, -side * (.42 - (p - .5) * .75), 0);
          root.position.y = Math.sin(t * .8) * .07;
          if (extra) {
            const u = extra.userData, on = ease((p - .2) / .28);
            extra.position.set(u.x + side * (1 - on) * 2.4, u.y + Math.sin(t * 1.1 + 1) * .1, u.z);
            extra.rotation.set(-.08, -side * .28 + (1 - on) * side * 2.4, 0); extra.scale.setScalar(Math.max(.001, on));
          }
        }
      };
    },
    /* Double helix lying across the whole width of the page */
    helix() {
      const root = new T.Group(), L = 46, turns = .82, R = 2.1;
      const at = (x, k) => V(x, Math.cos(x * turns + k) * R, Math.sin(x * turns + k) * R), gap = 2.5;
      [[0, M.a], [gap, M.b]].forEach(([k, m]) => {
        const pts = []; for (let x = -L / 2; x <= L / 2; x += .35) pts.push(at(x, k));
        root.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 520, .2, 12), m));
      });
      const half = [[], []], balls = [[], []], up = V(0, 1, 0);
      for (let x = -L / 2; x < L / 2; x += .62) {
        const a = at(x, 0), b = at(x, gap), mid = a.clone().add(b).multiplyScalar(.5);
        [a, b].forEach((e, i) => {
          const d = mid.clone().sub(e), len = d.length(), c = e.clone().add(mid).multiplyScalar(.5);
          half[i].push(o => { o.position.copy(c); o.scale.set(1, len, 1); o.quaternion.setFromUnitVectors(up, d.clone().normalize()); });
          balls[i].push(o => o.position.copy(e));
        });
      }
      const rod = new T.CylinderGeometry(.085, .085, 1, 10), ball = new T.SphereGeometry(.34, 20, 14);
      root.add(many(rod, M.c, half[0]), many(rod, M.silver, half[1]), many(ball, M.a, balls[0]), many(ball, M.b, balls[1]));
      const tip = new T.Group(); tip.add(root); tip.rotation.z = -.07;
      return { root: tip, w: 15, h: 6.6, tilt: .08, move: (t, p) => { root.rotation.x = t * .35 + p * 5; } };
    },
    /* Server rack with working lights */
    rack() {
      const root = new T.Group(), n = 7, lights = [];
      const post = new T.BoxGeometry(.16, n * .72 + .5, .16);
      [-1.9, 1.9].forEach(x => [-1.3, 1.3].forEach(z => root.add(mesh(post, M.silver, x, 0, z))));
      [1, -1].forEach(s => { const m = mesh(slab(4.1, 2.9, .14, .12), M.silver, 0, s * (n * .72 + .5) / 2); m.rotation.x = Math.PI / 2; root.add(m); });
      const unit = slab(3.6, .6, 2.5, .05), vent = new T.BoxGeometry(.05, .34, .05);
      const units = [];
      for (let i = 0; i < n; i++) {
        const u = new T.Group(); u.position.y = (i - (n - 1) / 2) * .72; units.push(u); root.add(u);
        u.add(mesh(unit, i === 3 ? M.a : M.dark));
        u.add(many(vent, M.key, Array.from({ length: 16 }, (_, k) => o => o.position.set(-1.5 + k * .11, 0, 1.26))));
        for (let k = 0; k < 6; k++) {
          const m = new T.MeshBasicMaterial({ toneMapped: false }); shade(m, k % 3 === 2 ? '--accent-2' : '--query');
          lights.push([m, i * 7 + k * 3]); m.transparent = true;
          u.add(mesh(new T.BoxGeometry(.1, .1, .05), m, .75 + k * .17, 0, 1.27));
        }
      }
      return {
        root, w: 5.6, h: 8.4, tilt: .3,
        move(t, p) {
          root.rotation.set(.3, -.62 + (p - .5) * 1.6, 0);
          units.forEach((u, i) => { u.position.z = ease((p - .22 - i * .035) / .16) * (1 - ease((p - .42 - i * .035) / .16)) * 1.5; });
          lights.forEach(([m, s]) => { m.opacity = Math.sin(t * 3 + s * 1.7) + Math.sin(t * 5.3 + s) > -.3 ? 1 : .15; });
        }
      };
    },
    /* Globe made of land points, marked at Dhaka */
    globe() {
      const root = new T.Group(), R = 3, N = 7000, dots = [];
      const put = (lat, lon, r) => { const a = lat * Math.PI / 180, b = lon * Math.PI / 180; return V(Math.cos(a) * Math.sin(b) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(b) * r); };
      let i = 0;
      LAND.split(' ').forEach(d => {
        i += parseInt(d, 36);
        const q = put(Math.asin(1 - 2 * (i + .5) / N) * 180 / Math.PI, (i * 137.50776) % 360 - 180, R + .03);
        dots.push(o => { o.position.copy(q); o.lookAt(0, 0, 0); });
      });
      root.add(new T.Mesh(new T.SphereGeometry(R, 64, 44), std('--globe', .5, .32)));
      root.add(many(new T.CylinderGeometry(.042, .042, .05, 7).rotateX(Math.PI / 2), M.a, dots));
      const pin = new T.Group(), hot = shade(new T.MeshBasicMaterial({ toneMapped: false }), '--query'), ringM = shade(new T.MeshBasicMaterial({ toneMapped: false, transparent: true, side: T.DoubleSide }), '--query');
      pin.position.copy(put(23.81, 90.41, R)); pin.lookAt(put(23.81, 90.41, R * 2));
      pin.add(mesh(new T.CylinderGeometry(.03, .03, .9, 8).rotateX(Math.PI / 2), hot, 0, 0, .45), mesh(new T.SphereGeometry(.12, 20, 14), hot, 0, 0, .95));
      const ring = mesh(new T.RingGeometry(.9, 1, 48), ringM, 0, 0, .06); pin.add(ring); root.add(pin);
      const orbit = new T.Group(), o1 = mesh(new T.TorusGeometry(R * 1.28, .025, 8, 160), M.b), o2 = mesh(new T.TorusGeometry(R * 1.42, .018, 8, 160), M.silver);
      o1.rotation.x = 1.25; o2.rotation.set(1.9, .5, 0);
      const moon = mesh(new T.IcosahedronGeometry(.22, 0), M.b); o1.add(moon); orbit.add(o1, o2);
      const all = new T.Group(); all.add(root, orbit);
      return {
        root: all, w: 8.8, h: 8.2, tilt: .4,
        move(t, p) {
          root.rotation.set(.36, -1.58 + Math.sin(t * .22) * .55 + (p - .5) * 1.2, 0);
          const k = (t * .6) % 1; ring.scale.setScalar(.1 + k * .6); ringM.opacity = 1 - k;
          moon.position.set(Math.cos(t * .5) * R * 1.28, Math.sin(t * .5) * R * 1.28, 0); moon.rotation.y = t;
        }
      };
    },
    cap() {
      const root = new T.Group();
      const top = mesh(slab(4, 4, .16, .08), M.a, 0, .6); top.rotation.x = -Math.PI / 2; root.add(top);
      root.add(mesh(new T.CylinderGeometry(1.25, 1.35, 1, 40, 1, true), std('--accent', .3, .4, { side: T.DoubleSide }), 0, .05));
      root.add(mesh(new T.CylinderGeometry(.16, .16, .12, 20), M.c, 0, .74));
      const cord = new T.CatmullRomCurve3([V(0, .78, 0), V(.9, .74, .9), V(1.85, .7, 1.85), V(1.95, .2, 1.95), V(1.95, -.5, 1.95)]);
      root.add(new T.Mesh(new T.TubeGeometry(cord, 40, .045, 8), M.c), mesh(new T.CylinderGeometry(.09, .22, .75, 16), M.c, 1.95, -.85, 1.95));
      return { root, w: 5.6, h: 4.2, tilt: .4, move: (t, p) => { root.rotation.set(.42, .5 + Math.sin(t * .5) * .3 + p * 1.5, 0); root.position.y = Math.sin(t) * .1; } };
    },
    /* Medical cross held inside a knowledge graph */
    medical() {
      const root = new T.Group(), core = new T.Group(), net = new T.Group();
      core.add(mesh(slab(2.3, .8, .7, .16), M.b), mesh(slab(.8, 2.3, .72, .16), M.b));
      const pts = Array.from({ length: 14 }, (_, i) => { const y = 1 - 2 * (i + .5) / 14, r = Math.sqrt(1 - y * y), a = i * 2.4; return V(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(2.3); });
      const rods = [];
      pts.forEach((a, i) => pts.slice(i + 1).forEach(b => { const d = b.clone().sub(a); if (d.length() < 2.1) rods.push(o => { o.position.copy(a).add(b).multiplyScalar(.5); o.scale.set(1, d.length(), 1); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); }); }));
      net.add(many(new T.CylinderGeometry(.03, .03, 1, 8), M.silver, rods), many(new T.SphereGeometry(.19, 20, 14), M.c, pts.map(p => o => o.position.copy(p))));
      root.add(core, net);
      return { root, w: 6.2, h: 4.9, tilt: .4, move: (t, p) => { core.rotation.y = Math.sin(t * .6) * .5 + (p - .5); net.rotation.set(.2, t * .25 + p * 2, 0); } };
    },
    books() {
      const root = new T.Group(), list = [];
      [[4.4, 3, .62, M.a], [4, 2.8, .5, M.dark], [4.2, 2.9, .7, M.b], [3.6, 2.6, .46, M.c]].reduce((y, [w, d, h, m], i) => {
        const b = new T.Group(); b.position.y = y + h / 2; b.userData = { y: y + h / 2, i };
        const cover = new T.BoxGeometry(w, .07, d);
        b.add(mesh(cover, m, 0, h / 2 - .035), mesh(cover, m, 0, -h / 2 + .035), mesh(new T.BoxGeometry(.07, h, d), m, -w / 2 + .035), mesh(new T.BoxGeometry(w - .2, h - .14, d - .16), M.paper, .02));
        list.push(b); root.add(b); return y + h + .02;
      }, -1.2);
      return {
        root, w: 6.2, h: 4.4, tilt: .35,
        move(t, p) {
          root.rotation.set(.38, -.55 + Math.sin(t * .3) * .12 + (p - .5) * .8, 0);
          list.forEach(b => { const k = b.userData, up = 1 - ease((p - .1 - k.i * .05) / .22); b.position.y = k.y + up * (1 + k.i) + Math.sin(t * .9 + k.i) * .03 * k.i; b.rotation.y = (k.i % 2 ? .22 : -.14) + up * 1.4; });
        }
      };
    }
  };

  const light = s => { const d = new T.DirectionalLight(0xffffff, .95); d.position.set(-6, 5, 9); s.add(d, new T.AmbientLight(0xffffff, .25)); return s; };
  const views = [...document.querySelectorAll('[data-view]')].map(el => ({ el, near: false }));
  const make = v => {
    const m = MODELS[v.el.dataset.view](v.el);
    v.scene = light(new T.Scene()); v.hold = new T.Group(); v.hold.add(m.root); v.scene.add(v.hold);
    v.cam = new T.PerspectiveCamera(26, 1, .1, 200); v.m = m; v.x = v.y = 0; repaint();
  };

  /* ---------- Space behind the page ---------- */
  const back = light(new T.Scene()), backCam = new T.PerspectiveCamera(40, 1, .1, 90); backCam.position.z = 20;
  const dotPos = new Float32Array(900 * 3);
  const rand = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
  for (let i = 0; i < dotPos.length; i += 3) { dotPos[i] = (rand() - .5) * 60; dotPos[i + 1] = rand() * -80 + 18; dotPos[i + 2] = rand() * -34 + 6; }
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dotPos, 3));
  back.add(new T.Points(dg, shade(new T.PointsMaterial({ size: .07, transparent: true, opacity: .75, depthWrite: false }), '--muted')));
  const forms = [new T.IcosahedronGeometry(1, 0), new T.TorusGeometry(.8, .3, 20, 48), slab(1.5, 1.5, 1.5, .2), new T.OctahedronGeometry(1.1, 0), new T.TorusKnotGeometry(.62, .22, 110, 16), new T.CylinderGeometry(.75, .75, .5, 6)];
  const solids = Array.from({ length: 16 }, (_, i) => {
    const m = mesh(forms[i % forms.length], [M.a, M.b, M.silver, M.c][i % 4]);
    m.userData = { side: i % 2 ? 1 : -1, y: -3.4 - i * 3.6, z: -2 - rand() * 5, s: .55 + rand() * .5, v: .2 + rand() * .3 };
    back.add(m); return m;
  });

  /* ---------- Drawing ---------- */
  let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 1.75), id = 0, t0 = 0, time = 0, slow = 0, px = 0, py = 0;
  const size = () => {
    W = document.documentElement.clientWidth; H = innerHeight;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H); kick();
  };
  const draw = (scene, cam, x, y, w, h) => {
    renderer.setViewport(x, H - y - h, w, h); renderer.setScissor(x, H - y - h, w, h);
    renderer.clearDepth(); renderer.render(scene, cam);
  };
  const frame = now => {
    id = 0;
    const gap = now - t0; t0 = now;
    if (!calm) time += Math.min(.05, gap / 1000);
    /* On a slow device, draw fewer pixels instead of dropping frames */
    if (gap > 32 && gap < 400) slow++; else slow = Math.max(0, slow - 1);
    if (slow > 40 && dpr > 1) { dpr = 1; slow = 0; size(); }

    const top = scrollY, limit = Math.max(0, document.documentElement.scrollHeight - H);
    canvas.style.transform = `translateY(${Math.max(0, Math.min(limit, top))}px)`;
    renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.clear(); renderer.setScissorTest(true);

    backCam.aspect = W / H; backCam.updateProjectionMatrix();
    backCam.position.y = -top * .0075; backCam.position.x += (px * .8 - backCam.position.x) * .05;
    const small = W < 760;
    solids.forEach(m => {
      const u = m.userData, half = Math.tan(Math.PI / 9) * (20 - u.z) * W / H;
      m.position.set(u.side * half * (small ? 1.02 : .97), u.y * (small ? 1.7 : 1), u.z); m.scale.setScalar(u.s * (small ? .6 : 1));
      m.rotation.set(time * u.v + top * .0012, time * u.v * 1.3, 0);
    });
    draw(back, backCam, 0, 0, W, H);

    views.forEach(v => {
      const r = v.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H || !r.width) return;
      if (!v.m) make(v);
      const p = calm ? .5 : (H - r.top) / (H + r.height), asp = r.width / r.height, f = Math.tan(v.cam.fov * Math.PI / 360);
      v.cam.aspect = asp; v.cam.position.z = Math.max(v.m.h / 2 / f, v.el.dataset.view === 'helix' ? 0 : v.m.w / 2 / f / asp) + 2; v.cam.updateProjectionMatrix();
      v.x += (px * v.m.tilt - v.x) * .08; v.y += (py * v.m.tilt * .6 - v.y) * .08;
      v.hold.rotation.set(v.y, v.x, 0);
      v.m.move(time, p);
      /* Draw a little past the element's edges, so a turning model is never cut off */
      const pad = v.el.dataset.view === 'helix' ? 0 : Math.round(Math.min(r.width, r.height) * .22);
      v.cam.setViewOffset(r.width, r.height, -pad, -pad, r.width + pad * 2, r.height + pad * 2);
      draw(v.scene, v.cam, r.left - pad, r.top - pad, r.width + pad * 2, r.height + pad * 2);
    });
    if (!calm) kick();
  };
  function kick() { if (!id && !document.hidden) id = requestAnimationFrame(frame); }
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', size);
  document.addEventListener('visibilitychange', kick);
  const themeWatch = new MutationObserver(() => { repaint(); kick(); });
  themeWatch.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
  repaint(); size();
})();
