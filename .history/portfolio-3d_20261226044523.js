/* shanto.dev: theme, menu, 3D project map, scroll and pointer effects.
   To add a project to the hero map, add a line to PROJECTS
   (with an image it is shown as a screen, without one as a solid). */
(() => {
  const PROJECTS = [
    { name: 'OmniCore', href: '#omnicore', uses: ['React', 'Node.js', 'MongoDB', 'Qwen 2.5', 'n8n', 'FAISS', 'Docker', 'RAG', 'JWT'] },
    { name: 'EduVerse', href: '#eduverse', image: 'assets/web/eduverse.webp', uses: ['Laravel', 'React', 'MySQL', 'PostgreSQL', 'Sanctum', 'RBAC', 'REST'] },
    { name: 'FashionX', href: '#fashionx', image: 'assets/web/fashionx.webp', uses: ['Laravel', 'React', 'MySQL', 'PostgreSQL', 'Sanctum', 'REST'] },
    { name: 'DocScheduler', href: '#docscheduler', image: 'assets/web/docscheduler.webp', uses: ['MongoDB', 'Express', 'React', 'Node.js', 'JWT', 'RBAC'] },
    { name: 'AssetFlow', href: '#assetflow', image: 'assets/web/assetflow.webp', uses: ['Spring Boot', 'JWT', 'PostgreSQL', 'REST'] },
    { name: 'MedQwen', href: '#medqwen', research: true, uses: ['Qwen 2.5', 'RAG', 'DoRA', 'NLI'] },
    { name: 'KG-Mamba', href: '#kg-mamba', research: true, uses: ['Knowledge graphs', 'RAG'] }
  ];
  const CHIPS = ['React', 'Laravel', 'Node.js', 'JWT', 'MongoDB', 'PostgreSQL', 'Qwen 2.5', 'RAG'];
  const START = 'React';

  const $ = s => document.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const onTheme = [];

  /* ---------- Theme and menu ---------- */
  const themeBtn = $('.theme-toggle');
  const saved = store.get('portfolio-theme');
  const setTheme = t => {
    document.body.dataset.theme = t;
    themeBtn.innerHTML = `<i class="fa-regular fa-${t === 'light' ? 'sun' : 'moon'}" aria-hidden="true"></i>`;
    themeBtn.setAttribute('aria-label', `Switch to ${t === 'light' ? 'dark' : 'light'} theme`);
    onTheme.forEach(f => f());
  };
  setTheme(saved === 'light' ? 'light' : 'dark');
  themeBtn.addEventListener('click', () => {
    const t = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('portfolio-theme', t); setTheme(t);
  });

  const menuBtn = $('.menu-toggle'), menu = $('.menu');
  const setMenu = open => {
    menu.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menuBtn.innerHTML = `<i class="fa-solid fa-${open ? 'xmark' : 'bars'}" aria-hidden="true"></i>`;
  };
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  $('#year').textContent = new Date().getFullYear();

  /* A missing picture shows the project name instead of a broken icon */
  document.querySelectorAll('.screen img, .portrait-photo img').forEach(img => {
    const miss = () => img.classList.add('is-missing');
    img.addEventListener('error', miss);
    if (img.complete && !img.naturalWidth && img.loading !== 'lazy') miss();
  });

  /* ---------- Pointer tilt, scroll-driven turning ---------- */
  if (!calm && matchMedia('(hover: hover)').matches) document.querySelectorAll('[data-tilt]').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.parentElement.getBoundingClientRect(), c = v => Math.max(-.5, Math.min(.5, v - .5)).toFixed(3);
      el.style.setProperty('--px', c((e.clientX - r.left) / r.width));
      el.style.setProperty('--py', c((e.clientY - r.top) / r.height));
    });
    el.addEventListener('pointerleave', () => { el.style.removeProperty('--px'); el.style.removeProperty('--py'); });
  });
  const stack = $('[data-open]'), rigs = [...document.querySelectorAll('[data-turn]')];
  if (stack && !calm) {
    let queued = false;
    const open = () => {
      queued = false;
      const r = stack.closest('.stack-scene').getBoundingClientRect();
      const p = (innerHeight - r.top) / (innerHeight * .35 + r.height * .7);
      stack.style.setProperty('--open', Math.max(0, Math.min(1, p)).toFixed(3));
      rigs.forEach(el => {
        const b = el.parentElement.getBoundingClientRect();
        if (b.bottom < -200 || b.top > innerHeight + 200) return;
        const s = (b.top + b.height / 2 - innerHeight / 2) / innerHeight;
        el.style.setProperty('--s', Math.max(-1, Math.min(1, s)).toFixed(3));
      });
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(open); } }, { passive: true });
    addEventListener('resize', open); open();
  }

  /* ---------- Project map: data ---------- */
  const nodes = PROJECTS.map(p => ({ ...p, project: true }));
  const byName = {}; nodes.forEach(n => byName[n.name] = n);
  const links = [];
  PROJECTS.forEach(p => p.uses.forEach(u => {
    if (!byName[u]) nodes.push(byName[u] = { name: u });
    links.push([byName[p.name], byName[u]]);
  }));
  const near = n => links.filter(l => l.includes(n)).map(l => l[0] === n ? l[1] : l[0]);

  const labels = $('#map-labels'), chips = $('#map-chips'), result = $('#map-result');
  let active = null, focus = () => {};
  const select = n => {
    active = n;
    const lit = new Set([n, ...near(n)]);
    nodes.forEach(m => {
      m.lit = lit.has(m);
      m.el.classList.toggle('is-lit', m.lit);
      m.el.classList.toggle('is-dim', !m.lit);
    });
    chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === n.name)));
    result.textContent = '';
    const bold = document.createElement('b'); bold.textContent = n.name;
    const list = near(n);
    if (n.project) {
      const a = document.createElement('a'); a.href = n.href; a.textContent = 'Read about it';
      result.append(bold, ` is built on ${list.map(m => m.name).join(', ')}. `, a);
    } else {
      result.append(bold, ' is used in ');
      list.forEach((m, i) => {
        const a = document.createElement('a'); a.href = m.href; a.textContent = m.name;
        result.append(i ? (i === list.length - 1 ? ' and ' : ', ') : '', a);
      });
      result.append('.');
    }
    focus(n);
  };
  nodes.forEach(n => {
    const b = n.el = document.createElement('button');
    b.type = 'button'; b.textContent = n.name; b.className = n.project ? 'is-project' : '';
    b.addEventListener('click', () => select(n));
    labels.append(b);
  });
  CHIPS.forEach(c => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = c;
    b.addEventListener('click', () => select(byName[c]));
    chips.append(b);
  });

  /* ---------- Project map: 3D scene ---------- */
  const stage = $('#map-stage');
  const flat = () => document.body.classList.add('no3d');
  try { if (window.THREE) build(); else flat(); } catch (e) { console.warn('3D map unavailable.', e); flat(); }
  select(byName[START]);

  function build() {
    const T = THREE, canvas = $('#map-canvas');
    const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, .1, 100);
    const sway = new T.Group(), world = new T.Group(); sway.add(world); scene.add(sway);
    const sun = new T.DirectionalLight(0xffffff, .95); sun.position.set(-6, 9, 10);
    scene.fog = new T.Fog(0, 17, 32);
    if (window.S3D) scene.environment = S3D.studio(renderer); scene.add(sun, new T.AmbientLight(0xffffff, .5));

    /* Layout: linked nodes pull together, all others push apart */
    nodes.forEach((n, i) => {
      const y = 1 - 2 * (i + .5) / nodes.length, r = Math.sqrt(1 - y * y), a = i * 2.399963;
      n.pos = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(6);
    });
    const d = new T.Vector3();
    for (let k = 0; k < 260; k++) {
      const heat = .5 * (1 - k / 260);
      nodes.forEach(n => n.f = new T.Vector3());
      nodes.forEach((a, i) => nodes.slice(i + 1).forEach(b => {
        d.subVectors(a.pos, b.pos); const l = Math.max(.5, d.length());
        d.multiplyScalar((a.project && b.project ? 26 : 9) / (l * l * l)); a.f.add(d); b.f.sub(d);
      }));
      links.forEach(([a, b]) => {
        d.subVectors(b.pos, a.pos); d.multiplyScalar((d.length() - 3) * .05); a.f.add(d); b.f.sub(d);
      });
      nodes.forEach(n => n.pos.add(n.f.addScaledVector(n.pos, -.03).multiplyScalar(heat).clampLength(0, .6)));
    }
    const mid = nodes.reduce((s, n) => s.add(n.pos), new T.Vector3()).divideScalar(nodes.length);
    nodes.forEach(n => n.pos.sub(mid));
    const span = Math.max(...nodes.map(n => n.pos.length()));
    nodes.forEach(n => n.pos.setLength(6.6 * Math.pow(n.pos.length() / span, .55)));

    const box = new T.BoxGeometry(1.2, 1.2, 1.2), gem = new T.IcosahedronGeometry(.88, 0), dot = new T.SphereGeometry(.2, 20, 14);
    nodes.forEach((n, i) => {
      n.mesh = new T.Mesh(n.project ? (n.research ? gem : box) : dot, new T.MeshStandardMaterial({ roughness: .24, metalness: .35, envMapIntensity: .55, flatShading: !!n.project }));
      n.mesh.position.copy(n.pos); n.mesh.rotation.set(i, i * 1.7, 0); n.mesh.userData.n = n; n.size = 1;
      world.add(n.mesh);
    });
    /* Projects with a picture become screens that always face the viewer */
    const slab = new T.BoxGeometry(3, 1.6, .16), loader = new T.TextureLoader();
    nodes.filter(n => n.image).forEach(n => loader.load(n.image, tex => {
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const img = tex.image, want = 3 / 1.6, have = img.width / img.height;
      if (have < want) { tex.repeat.y = have / want; tex.offset.y = 1 - tex.repeat.y; } else { tex.repeat.x = want / have; tex.offset.x = (1 - tex.repeat.x) / 2; }
      const side = n.mesh.material, face = new T.MeshBasicMaterial({ map: tex });
      n.face = face; n.side = side; n.mesh.geometry = slab;
      n.mesh.material = [side, side, side, side, face, side];
      paint(); wake();
    }, undefined, () => {}));
    const facing = new T.Quaternion(), lean = new T.Quaternion();

    /* Links are thin tubes, since WebGL lines are always one pixel wide */
    const rod = new T.CylinderGeometry(1, 1, 1, 6), up = new T.Vector3(0, 1, 0);
    const rods = links.map(([a, b]) => {
      const m = new T.Mesh(rod, new T.MeshBasicMaterial({ transparent: true, depthWrite: false }));
      d.subVectors(b.pos, a.pos); m.len = d.length();
      m.position.copy(a.pos).add(b.pos).multiplyScalar(.5);
      m.quaternion.setFromUnitVectors(up, d.clone().normalize());
      m.pair = [a, b]; world.add(m); return m;
    });

    let col = {};
    const paint = () => {
      rods.forEach(r => {
        const on = r.pair.includes(active), w = on ? .045 : .016;
        r.scale.set(w, r.len, w);
        r.material.color.set(on ? col.query : col.muted); r.material.opacity = on ? 1 : .28;
      });
      nodes.forEach(n => {
        const c = n === active ? col.query : n.research ? col.pink : n.project ? col.accent : col.muted;
        (n.side || n.mesh.material).color.set(c).lerp(new T.Color(col.bg), n.lit ? 0 : .5);
        if (n.face) { n.face.transparent = !n.lit; n.face.opacity = n.lit ? 1 : .4; n.face.needsUpdate = true; }
        n.goal = n === active ? (n.project ? 1.25 : 2.1) : n.lit ? 1.1 : .85;
      });
    };
    const readColours = () => {
      const s = getComputedStyle(document.body), v = k => s.getPropertyValue(k).trim();
      col = { bg: v('--bg'), accent: v('--accent'), pink: v('--accent-2'), muted: v('--muted'), query: v('--query') };
      scene.fog.color.set(col.bg); paint(); wake();
    };

    /* Of 700 evenly spread viewpoints, take the one where the lit objects
       overlap least and nothing else stands in front of them */
    const goal = new T.Quaternion(), views = [];
    for (let i = 0; i < 700; i++) {
      const h = (k, b) => { let r = 0, f = 1; for (; k; k = Math.floor(k / b)) { f /= b; r += f * (k % b); } return r; };
      const u = h(i + 1, 2), v = h(i + 1, 3) * 2 * Math.PI, w = h(i + 1, 5) * 2 * Math.PI, a = Math.sqrt(1 - u), b = Math.sqrt(u);
      views.push(new T.Quaternion(a * Math.sin(v), a * Math.cos(v), b * Math.sin(w), b * Math.cos(w)));
    }
    const best = new Map(), half = n => n.image ? [1.75, 1.35] : n.project ? [1.1, 1.3] : [.55, .7];
    const viewFor = n => {
      if (best.has(n)) return best.get(n);
      const lit = new Set([n, ...near(n)]), solid = nodes.filter(m => lit.has(m) || m.project);
      let top = -Infinity, pick;
      views.forEach(q => {
        const at = solid.map(m => ({ m, p: m.pos.clone().applyQuaternion(q), h: half(m) }));
        let score = 0;
        at.forEach((a, i) => {
          if (lit.has(a.m)) score += a.p.z * .25 - Math.max(0, Math.abs(a.p.y) - 4.2) * 3;
          at.slice(i + 1).forEach(b => {
            const both = lit.has(a.m) && lit.has(b.m);
            if (!both && !lit.has(a.m) && !lit.has(b.m)) return;
            const ox = a.h[0] + b.h[0] - Math.abs(a.p.x - b.p.x), oy = a.h[1] + b.h[1] - Math.abs(a.p.y - b.p.y);
            if (ox > 0 && oy > 0) score -= Math.min(ox, oy) * (both ? 10 : (lit.has(a.m) ? b.p.z > a.p.z : a.p.z > b.p.z) ? 6 : 1.5);
          });
        });
        if (score > top) { top = score; pick = q; }
      });
      best.set(n, pick); return pick;
    };
    focus = n => {
      goal.copy(viewFor(n));
      if (calm) world.quaternion.copy(goal);
      paint(); wake();
    };

    /* Drag to turn, tap an object to select it */
    const turn = new T.Quaternion(), ax = new T.Vector3(1, 0, 0);
    let drag = null;
    stage.addEventListener('pointerdown', e => { if (!e.target.closest('button')) drag = { x: e.clientX, y: e.clientY, far: 0 }; });
    addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.far += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
      goal.premultiply(turn.setFromAxisAngle(up, dx * .008));
      if (e.pointerType === 'mouse') goal.premultiply(turn.setFromAxisAngle(ax, dy * .008));
      world.quaternion.copy(goal); wake();
    });
    addEventListener('pointercancel', () => drag = null);
    const ray = new T.Raycaster();
    addEventListener('pointerup', e => {
      if (drag && drag.far < 6) {
        const r = canvas.getBoundingClientRect();
        ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, camera);
        const hit = ray.intersectObjects(nodes.map(n => n.mesh))[0];
        if (hit) select(hit.object.userData.n);
      }
      drag = null;
    });

    let W = 1, H = 1;
    const size = () => {
      W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return;
      renderer.setSize(W, H, false); camera.aspect = W / H;
      camera.position.z = Math.max(18.5, 18.5 / camera.aspect); scene.fog.near = camera.position.z - 4; scene.fog.far = camera.position.z + 11; camera.updateProjectionMatrix();
      nodes.forEach(n => { n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; });
      wake();
    };
    const p = new T.Vector3();
    const place = () => {
      nodes.forEach(n => {
        n.mesh.getWorldPosition(p); n.z = p.z;
        const unit = H / (2 * Math.tan(camera.fov * Math.PI / 360) * (camera.position.z - p.z)); // pixels per world unit
        p.project(camera);
        n.cx = (p.x + 1) / 2 * W; n.cy = (1 - p.y) / 2 * H;
        n.r = (n.face ? .88 : n.project ? .95 : .25) * n.size * unit;
        n.rx = n.face ? 1.45 * n.size * unit : n.r;
      });
      /* Most important label first. Each tries above its object, then below;
         a label with no clear spot is hidden until the map turns. */
      const rank = n => (n === active ? 200 : 0) + (n.lit ? 60 : 0) + (n.project ? 40 : 0) + n.z, kept = [];
      const hits = (n, y, x0, x1, y0, y1) => n.x < x1 && x0 < n.x + n.w && y < y1 && y0 < y + n.h;
      [...nodes].sort((a, b) => rank(b) - rank(a)).forEach(n => {
        n.x = Math.max(0, Math.min(W - n.w, n.cx - n.w / 2));
        const spots = [n.cy - n.r - n.h, n.cy + n.r].map(y => Math.max(0, Math.min(H - n.h, y)));
        const free = strict => spots.find(y => !kept.some(k => hits(n, y, k.x, k.x + k.w, k.y, k.y + k.h)) &&
          !(strict && nodes.some(m => m !== n && m.project && m.z > n.z - 1 && hits(n, y, m.cx - m.rx * .85, m.cx + m.rx * .85, m.cy - m.r * .8, m.cy + m.r * .8))));
        let y = W < 480 && !n.lit && !n.project ? undefined : free(true);
        if (y === undefined && n.lit) y = free(false);
        const hide = y === undefined;
        n.y = hide ? spots[0] : y;
        if (!hide) kept.push(n);
        n.el.classList.toggle('is-hidden', hide);
        n.el.style.transform = `translate(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px)`;
      });
    };

    let seen = true, id = 0, last = 0, time = 0;
    const frame = now => {
      id = 0;
      const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; time += dt;
      if (!calm) {
        world.quaternion.slerp(goal, 1 - Math.exp(-dt * 4));
        if (!drag) sway.rotation.y = Math.sin(time * .35) * .22;
      }
      nodes.forEach(n => {
        n.size += ((n.goal || 1) - n.size) * (calm ? 1 : 1 - Math.exp(-dt * 8));
        n.mesh.scale.setScalar(n.size);
      });
      sway.updateMatrixWorld();
      world.getWorldQuaternion(facing).invert();
      nodes.forEach(n => {
        if (!n.face) return;
        n.mesh.getWorldPosition(p);
        n.mesh.quaternion.copy(facing).multiply(lean.setFromEuler(new T.Euler(.08, -.32 - p.x * .03 + sway.rotation.y, 0)));
      });
      renderer.render(scene, camera); place();
      if (!calm) wake();
    };
    function wake() { if (!id && seen && !document.hidden) id = requestAnimationFrame(frame); }
    const eye = new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }); eye.observe(stage);
    document.addEventListener('visibilitychange', wake);
    const fit = new ResizeObserver(size); fit.observe(stage);
    document.fonts?.ready.then(size);
    onTheme.push(readColours); readColours(); size();
  }
})();
