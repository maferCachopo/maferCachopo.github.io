import { NODOS } from './nodos.js';
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), sv = (a, b, v) => { const t = lim((v-a)/(b-a), 0, 1); return t*t*(3-2*t); };

export function crearObjetos(THREE, { escena, L, idioma, vivo, P }) {
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness:.42, metalness:.05, ...o });
  const laton = M(P.b, { metalness:P.metal, roughness:.34 }), vino = M(P.marco, { roughness:.5 }), papel = M(P.papel, { roughness:.6 }), rosa = M(P.a, { roughness:.4 }), cielo = M(P.c, { roughness:.4 }), oscuro = M(P.tinta, { roughness:.55, metalness:.15 }), hilo = M(P.cable, { roughness:.6 });
  const malla = (g, m, x = 0, y = 0, z = 0, p) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p?.add(o); return o; };
  const caja = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const suaveA = v => v*v*(3-2*v);
  function pieza(clave, dz, y0, crear) {
    const g = new THREE.Group(), dentro = new THREE.Group(); g.position.z = dz; g.add(dentro); escena.add(g);
    const o = { clave, grupo:g, dentro, giro:0, yaw:0, ...crear(dentro) }, paso = o.paso;
    o.mover = (t, dt, foco) => { o.yaw += (o.giro-o.yaw)*Math.min(1, dt*7); const f = suaveA(foco), mv = innerWidth <= 800; dentro.rotation.y = (o.yaw0||0) + o.yaw + (1-f)*.5;
      dentro.scale.setScalar(Math.max(.001, (.55+.45*f)*Math.min(1, foco*4)*(mv ? (o.movil||.88) : (o.escala||1.08)))); g.position.y = y0*(mv ? .8 : 1) - (1-f)*.7 + (mv ? .15 : 0); paso?.call(o, t, dt, f); };
    return o;
  }

  /* 0. Sistema: piezas que se conectan y se pueden mover */
  const rotulo = (txt, c1, c2) => lienzo(512, 150, (c, w, h) => { c.fillStyle = c2; let px = 74; do { c.font = `600 ${px--}px Familjen, sans-serif`; } while (c.measureText(txt).width > w-50); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w/2, h/2+4); });
  const hex = { rosa:P.marco, laton:P.b, cielo:P.c, papel:P.papel };
  function ficha(d, x, z, color, nombre, icono, ancho = 1.62) {
    const g = new THREE.Group(); g.position.set(x, 0, z); d.add(g); const m = M(hex[color], { roughness:.6 }); const f = new THREE.Shape(), w = ancho/2, h = .62, r = .16;
    f.moveTo(-w+r,-h); f.lineTo(w-r,-h); f.quadraticCurveTo(w,-h,w,-h+r); f.lineTo(w,h-r); f.quadraticCurveTo(w,h,w-r,h); f.lineTo(-w+r,h); f.quadraticCurveTo(-w,h,-w,h-r); f.lineTo(-w,-h+r); f.quadraticCurveTo(-w,-h,-w+r,-h);
    const e = new THREE.ExtrudeGeometry(f, { depth:.2, bevelEnabled:true, bevelSize:.03, bevelThickness:.03, bevelSegments:3 }); e.rotateX(-Math.PI/2); malla(e, m, 0, 0, 0, g);
    const et = malla(new THREE.PlaneGeometry(ancho*.88, ancho*.88*150/512), new THREE.MeshBasicMaterial({ toneMapped:false, transparent:true }), 0, .237, .34, g); et.rotation.x = -Math.PI/2;
    const pinta = () => { et.material.map?.dispose(); et.material.map = rotulo(nombre(), hex[color], color === 'rosa' ? P.sobreA : P.tinta); et.material.needsUpdate = true; }; pinta(); document.fonts?.load('600 74px Familjen').then(pinta).catch(() => {});
    const i = new THREE.Group(); i.position.set(0, .23, -.2); i.rotation.set(-.42, .42, 0, 'YXZ'); g.add(i); icono(i, m); g.userData = { pinta, i, golpe:0 }; return g;
  }
  const globo = (g, c) => { const f = new THREE.Shape(); f.absarc(0, .5, .38, 0, Math.PI*2); const e = new THREE.ExtrudeGeometry(f, { depth:.14, bevelEnabled:true, bevelSize:.03, bevelThickness:.03, bevelSegments:3, curveSegments:32 }); malla(e, c, 0, 0, -.07, g); const p = malla(new THREE.ConeGeometry(.13, .3, 4), c, -.27, .17, 0, g); p.rotation.z = 2.5; for (const x of [-.17,0,.17]) malla(new THREE.SphereGeometry(.05, 12, 8), oscuro, x, .5, .12, g); };
  const telefono = g => { malla(caja(.44, .82, .1), oscuro, 0, .44, 0, g); malla(caja(.36, .62, .02), papel, 0, .46, .055, g); for (let k = 0; k < 4; k++) malla(caja(.045, [.12,.28,.2,.34][k], .03), rosa, -.11+k*.075, .46, .075, g); };
  const ventana = g => { malla(caja(.86, .62, .08), papel, 0, .4, 0, g); malla(caja(.86, .13, .1), oscuro, 0, .67, 0, g); malla(caja(.34, .28, .02), rosa, -.2, .37, .05, g); malla(caja(.28, .05, .02), oscuro, .2, .45, .05, g); malla(caja(.28, .05, .02), oscuro, .2, .33, .05, g); };
  const discos = g => { for (let k = 0; k < 3; k++) malla(new THREE.CylinderGeometry(.34, .34, .17, 36), k%2 ? papel : laton, 0, .12+k*.21, 0, g); };
  const gente = g => { for (const [x, z, c] of [[-.24,.06,rosa],[.24,.06,laton],[0,-.12,papel]]) { malla(new THREE.SphereGeometry(.125, 20, 14), c, x, .56, z, g); malla(new THREE.CylinderGeometry(.1, .18, .32, 20), c, x, .24, z, g); } };
  const barras = g => { [.26,.44,.34,.66].forEach((h, k) => malla(caja(.15, h, .15), [rosa,laton,papel,rosa][k], -.33+k*.22, h/2, 0, g)); };
  const nucleo = g => { malla(new THREE.IcosahedronGeometry(.42, 0), laton, 0, .62, 0, g); const a = malla(new THREE.TorusGeometry(.62, .028, 10, 60), papel, 0, .62, 0, g); a.rotation.x = 1.2; };
  function cable(d) { const m = malla(new THREE.BufferGeometry(), hilo, 0, 0, 0, d); m.userData.cable = true; m.userData.curva = null;
    m.userData.une = (a, b) => { const p = a.position, q = b.position, dx = Math.max(.5, Math.abs(q.x-p.x)*.5), s = q.x >= p.x ? 1 : -1; const c = new THREE.CubicBezierCurve3(new THREE.Vector3(p.x, .1, p.z), new THREE.Vector3(p.x+dx*s, .1, p.z), new THREE.Vector3(q.x-dx*s, .1, q.z), new THREE.Vector3(q.x, .1, q.z)); m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(c, 40, .035, 8); m.userData.curva = c; }; return m; }

  const sistema = pieza('inicio', 0, -.15, d => {
    const cuerpo = new THREE.Group(); cuerpo.rotation.set(.78, 0, 0); d.add(cuerpo); const mesa = new THREE.Group(); mesa.rotation.y = -.42; cuerpo.add(mesa);
    const N = () => L().fichas, ent = [0,1,2], sal = [4,5,6];
    const f = [ficha(mesa, -2.75, -1.75, 'rosa', () => N()[0], g => globo(g, papel)), ficha(mesa, -2.75, 0, 'rosa', () => N()[1], telefono), ficha(mesa, -2.75, 1.75, 'rosa', () => N()[2], ventana),
      ficha(mesa, 0, 0, 'laton', () => N()[3], nucleo, 1.9), ficha(mesa, 2.75, -1.75, 'cielo', () => N()[4], discos), ficha(mesa, 2.75, 0, 'cielo', () => N()[5], gente), ficha(mesa, 2.75, 1.75, 'cielo', () => N()[6], barras)];
    const c = [...ent.map(i => [i,3]), ...sal.map(i => [3,i])].map(([a, b]) => { const k = cable(mesa); return { a, b, k, une:() => k.userData.une(f[a], f[b]) }; }); c.forEach(q => q.une());
    const luz = new THREE.MeshBasicMaterial({ color:P.luz }), paq = Array.from({ length:4 }, () => { const p = malla(new THREE.SphereGeometry(.12, 20, 14), luz, 0, 0, 0, mesa); p.visible = false; return p; });
    let fase = -1, desde = 0, dicho = -1, espera = 1.2, sigue = 0; const meta = f.map(g => g.position.clone()), v = new THREE.Vector3();
    const di = k => { dicho = k; vivo(0, k < 0 ? L().s0 : k === 0 ? L().sIn[desde] : k === 1 ? L().sPiensa : L().sFin); };
    const enviar = i => { desde = i; fase = 0; f[i].userData.golpe = 1; di(0); };
    const dueno = o => { while (o && !f.includes(o)) o = o.parent; return o ? f.indexOf(o) : -1; };
    return { escala:.79, movil:.5, decir:() => { f.forEach(g => g.userData.pinta()); di(dicho); }, dueno, plano:mesa,
      arrastrar(i, p) { meta[i].set(lim(p.x, -3.6, 3.6), 0, lim(p.z, -2.5, 2.5)); }, soltar(i) { const m = meta[i]; m.set(Math.round(m.x/.25)*.25, 0, Math.round(m.z/.25)*.25); for (let n = 0; n < 12; n++) { const q = meta.find((o, j) => j !== i && Math.abs(o.x-m.x) < 1.9 && Math.abs(o.z-m.z) < 1.4); if (!q) break; m.z = q.z + (m.z >= q.z ? 1.5 : -1.5); if (Math.abs(m.z) > 2.6) { m.z = 0; m.x += m.x < 0 ? 1 : -1; } } },
      actuar(h) { const i = h ? dueno(h.object) : -1; enviar(i >= 0 && i < 3 ? i : (desde+1)%3); },
      paso(t, dt, foco) {
        f.forEach((g, i) => { const u = g.userData; if (g.position.distanceTo(meta[i]) > .002) { g.position.lerp(meta[i], Math.min(1, dt*14)); c.forEach(q => { if (q.a === i || q.b === i) q.une(); }); } u.golpe = Math.max(0, u.golpe-dt*1.8); const s = Math.sin(u.golpe*Math.PI); u.i.scale.setScalar(1+s*.22); u.i.position.y = .23+s*.12; });
        f[3].userData.i.children[0].rotation.y = t*.6; f[3].userData.i.children[1].rotation.z = t*.5;
        if (fase < 0) { paq.forEach(p => { p.visible = false; }); espera -= dt; if (espera < 0 && foco > .9) { enviar(sigue); sigue = (sigue+1)%3; } return; }
        const w = fase; fase += dt; paq[0].visible = fase < 1.1; if (fase < 1.1) { c[desde].k.userData.curva.getPoint(sv(0, 1.1, fase), v); paq[0].position.copy(v).setY(.2); }
        if (w < 1.05 && fase >= 1.05) { f[3].userData.golpe = 1; di(1); }
        for (let k = 0; k < 3; k++) { const e = fase-1.9-k*.18, p = paq[k+1]; p.visible = e > 0 && e < 1.1; if (p.visible) { c[3+k].k.userData.curva.getPoint(sv(0, 1.1, e), v); p.position.copy(v).setY(.2); } if (e >= 1.05 && e-dt < 1.05) f[4+k].userData.golpe = 1; }
        if (w < 3 && fase >= 3) di(2); if (fase > 5.6) { fase = -1; espera = 1.4; }
      } };
  });

  /* 1. (índice 0 del menú de proyectos) Pantalla curva con el sitio de Chirinos */
  const sitio = pieza('chirinos', 0, .2, d => {
    const g = new THREE.PlaneGeometry(4.9, 3.1, 40, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, x*x*.075); } g.computeVertexNormals();
    const m = new THREE.MeshBasicMaterial({ color:0xffffff, toneMapped:false }); new THREE.TextureLoader().load('portafolio/img/chirinos.jpg', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; m.map = t; m.needsUpdate = true; });
    malla(g, m, 0, 0, .03, d); const e = g.clone(); e.scale(1.035, 1.055, 1); malla(e, new THREE.MeshStandardMaterial({ color:P.marco, metalness:.1, roughness:.5, side:THREE.DoubleSide }), 0, 0, 0, d);
    malla(new THREE.CylinderGeometry(.05, .05, 1.1, 12), laton, 0, -2.1, 0, d); malla(new THREE.CylinderGeometry(.75, .8, .07, 40), laton, 0, -2.65, 0, d);
    return { yaw0:-.3, actuar:() => { location.href = 'chirinos/'; } };
  });

  /* 2. Estampadora */
  const prensa = pieza('prensa', 0, -.75, d => {
    d.rotation.x = .2; malla(caja(5, .16, 1.35), oscuro, 0, 0, 0, d);
    for (const x of [-2.5, 2.5]) { const r = malla(new THREE.CylinderGeometry(.3, .3, 1.4, 28), laton, x, -.2, 0, d); r.rotation.x = Math.PI/2; } malla(caja(5, .12, 1.35), oscuro, 0, -.44, 0, d);
    const listones = []; for (let i = 0; i < 13; i++) listones.push(malla(caja(.05, .03, 1.36), laton, 0, .085, 0, d));
    for (const z of [-.95, .95]) for (const x of [-.62, .62]) malla(caja(.13, 2.75, .13), vino, x, 1.15, z, d);
    malla(caja(1.6, .5, 2.15), vino, 0, 2.6, 0, d); const pist = new THREE.Group(); d.add(pist); malla(new THREE.CylinderGeometry(.15, .15, .95, 20), laton, 0, .5, 0, pist); malla(caja(.86, .16, .86), laton, 0, 0, 0, pist);
    const foco = malla(new THREE.SphereGeometry(.1, 16, 12), new THREE.MeshBasicMaterial({ color:P.tinta }), .82, 2.6, .9, d);
    const sello = lienzo(256, 256, c => { c.fillStyle = P.c; c.fillRect(0,0,256,256); c.fillStyle = P.marco; c.beginPath(); c.ellipse(108,168,40,29,-.35,0,7); c.fill(); c.fillRect(139,58,10,108); c.beginPath(); c.moveTo(149,58); c.quadraticCurveTo(190,78,184,128); c.quadraticCurveTo(178,98,149,92); c.fill(); });
    const carton = M(P.c, { roughness:.85 }), cinta = M(P.b, { roughness:.6 });
    const cajas = [0,1].map(() => { const g = new THREE.Group(), tapa = new THREE.MeshStandardMaterial({ map:sello, roughness:.8 }); malla(caja(.84, .74, .84), carton, 0, 0, 0, g); malla(caja(.16, .745, .845), cinta, 0, 0, 0, g); const s = malla(new THREE.PlaneGeometry(.8, .8), tapa, 0, .376, 0, g); s.rotation.x = -Math.PI/2; const f = malla(new THREE.PlaneGeometry(.8,.7), tapa, 0, 0, .428, g); s.visible = f.visible = false; g.userData = { s, f }; d.add(g); return g; });
    let fase = -1, cuenta = 0, cual = 0, avance = 0, dicho = '', auto = false, cola = 0;
    const pon = (g, x, e = 1) => { g.position.set(x, .46, 0); g.scale.setScalar(e); };
    const di = k => { dicho = k; vivo(1, k === 'n' ? L().stamped(cuenta) : L()[k]); };
    return { yaw0:-.55, decir:() => di(dicho || 'wait'), actuar() { if (fase < 0) { fase = 0; di('moving'); } else cola = 1; },
      paso(t, dt, f) {
        if (f > .97 && !auto) { auto = true; if (fase < 0) { fase = 0; di('moving'); } }
        const a = cajas[cual], b = cajas[1-cual]; let py = 1.95;
        if (fase >= 0) { const v = fase; fase += dt; if (v < 1 || (v > 1.95 && v < 3)) avance += dt*1.8;
          const x = fase < 1 ? -1.8*(1-sv(0,1,fase)) : fase < 1.95 ? 0 : 2.05*sv(1.95,3,fase); pon(a, x, fase > 2.6 ? 1-sv(2.65,3,fase) : 1); pon(b, -1.8, sv(2.2,2.9,fase));
          b.userData.s.visible = b.userData.f.visible = false; py = 1.95 - 1.03*(sv(1,1.32,fase) - sv(1.5,1.95,fase));
          if (v < 1 && fase >= 1) di('press'); if (v < 1.34 && fase >= 1.34) { a.userData.s.visible = a.userData.f.visible = true; cuenta++; di('n'); }
          if (fase >= 3) { fase = -1; cual = 1-cual; if (cola) { cola = 0; fase = 0; di('moving'); } }
        } else { pon(a, -1.8); pon(b, 0, 0); }
        pist.position.y = py; foco.material.color.set(fase > .95 && fase < 1.95 ? P.b : P.tinta);
        listones.forEach((l, i) => { l.position.x = ((i*5/13 + avance) % 5) - 2.5; });
      } };
  });

  /* 3. Árbol con los nodos reales del juego */
  const arbol = pieza('arbol', 0, -1.95, d => {
    const nodos = new Map(NODOS.map(([id, tipo, costo, es, en, hijos]) => [id, { id, tipo, costo, es, en, hijos, t:0, comprado:false }]));
    const mats = [laton, rosa, cielo], brote = new THREE.MeshStandardMaterial({ color:P.cable, transparent:true, opacity:.4, roughness:.5 });
    const hojas = n => n.hijos.length ? n.hijos.reduce((s, h) => s + hojas(nodos.get(h)), 0) : 1; const total = hojas(nodos.get(1)); let maxP = 0;
    (function sitiar(n, a, b, prof, padre) { maxP = Math.max(maxP, prof); const m = (a+b)/2, w = 2.35*Math.pow(prof/6, .75); n.p = new THREE.Vector3((m-.5)*2*w, prof*.68, prof ? Math.sin(n.id*2.4)*.55*Math.min(1, prof/2) : 0); n.padre = padre; let c = a; for (const h of n.hijos) { const k = nodos.get(h), an = (b-a)*hojas(k)/hojas(n); sitiar(k, c, c+an, prof+1, n); c += an; } })(nodos.get(1), 0, 1, 0, null);
    for (const n of nodos.values()) { n.m = malla(new THREE.IcosahedronGeometry(n.id === 1 ? .3 : .2, 3), brote, ...n.p, d); n.m.userData.id = n.id;
      if (n.padre) { const v = n.p.clone().sub(n.padre.p), g = new THREE.CylinderGeometry(.028, .045, 1, 8); g.translate(0,.5,0); n.r = malla(g, hilo, ...n.padre.p, d); n.r.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), v.clone().normalize()); n.l = v.length(); } }
    let ult = null, auto = 0;
    const libres = () => [...nodos.values()].filter(n => !n.comprado && (!n.padre || n.padre.comprado)).sort((a, b) => a.costo-b.costo);
    const di = () => vivo(2, !ult ? '' : libres().length ? `${idioma() === 'es' ? ult.es : ult.en}: ${ult.costo} ${idioma() === 'es' ? 'de entropía' : 'entropy'}.` : L().treeEnd);
    const comprar = n => { n.comprado = true; n.m.material = mats[n.tipo]; n.golpe = 1; ult = n; di(); };
    comprar(nodos.get(1));
    return { decir:di, actuar(h) { const l = libres(); if (!l.length) { nodos.forEach(n => { n.comprado = false; n.m.material = brote; }); comprar(nodos.get(1)); return; } const n = h && nodos.get(h.object.userData.id); comprar(n && l.includes(n) ? n : l[0]); },
      paso(t, dt, f) { if (f > .97 && auto < 9) { auto += dt*3.2; if (Math.floor(auto) > Math.floor(auto-dt*3.2)) comprar(libres()[0]); }
        nodos.forEach(n => { const v = n.comprado ? 1 : !n.padre || n.padre.comprado ? .62 : 0; n.t += (v-n.t)*Math.min(1, dt*6); n.golpe = Math.max(0, (n.golpe||0)-dt*2.4); n.m.scale.setScalar(Math.max(.001, n.t*(1 + .55*Math.sin(n.golpe*Math.PI)))); n.m.visible = n.t > .02; if (n.r) { n.r.scale.set(1, Math.max(.001, n.l*lim(n.t/.62,0,1)), 1); n.r.visible = n.t > .02; } });
        d.rotation.y += Math.sin(t*.35)*.22; } };
  });

  /* 4. Estante de partituras */
  const estante = pieza('estante', 0, -.1, d => {
    const N = 8; malla(caja(4.3, .14, 1.7), laton, 0, -1.35, 0, d); malla(caja(4.3, .14, 1.7), laton, 0, 1.75, 0, d); for (const x of [-2.1, 2.1]) malla(caja(.13, 3.1, 1.7), vino, x, .2, 0, d); malla(caja(4.2, 3.1, .08), oscuro, 0, .2, -.84, d);
    const hoja = s => lienzo(420, 560, (c, w, h) => { c.fillStyle = '#fffdfa'; c.fillRect(0,0,w,h); c.fillStyle = P.tinta; c.fillRect(120, 38, 180, 12); let r = s*7919+3; const az = () => (r = (r*16807)%2147483647)/2147483647; for (let k = 0; k < 5; k++) { const y = 100+k*92; c.fillStyle = '#9aa3b5'; for (let i = 0; i < 5; i++) c.fillRect(34, y+i*11, w-68, 1.6); c.fillStyle = P.tinta; let x = 74; while (x < w-55) { const p = Math.floor(az()*8); c.beginPath(); c.ellipse(x, y+p*5.5, 7, 5, -.35, 0, 7); c.fill(); c.fillRect(x+5, y+p*5.5-32, 2, 32); x += 26+az()*24; } } });
    const lomos = [P.b, P.a, P.c, P.cable, P.marco, P.b, P.c, P.a];
    const p = lomos.map((c, i) => { const g = new THREE.Group(), l = M(c, { roughness:.65 }), f = new THREE.MeshStandardMaterial({ map:hoja(i+1), roughness:.8 }); malla(caja(2, 2.7, .22), [l,l,l,l,f,l], 0, 0, 0, g); d.add(g); g.userData = { t:0, fuera:false, x:-1.72+i*.49 }; return g; });
    let n = 0, dicho = 0; const quedan = () => p.filter(g => !g.userData.fuera).length; const di = k => { dicho = k; vivo(3, k === 1 ? L().lent(quedan()) : k === 2 ? L().back : L().shelf(N)); };
    const A = new THREE.Euler(0, Math.PI/2, 0), qa = new THREE.Quaternion().setFromEuler(A), qb = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.08, .42, .05));
    return { yaw0:-.42, decir:() => di(dicho), actuar() { if (n >= 3) { p.forEach(g => { g.userData.fuera = false; }); n = 0; di(2); return; } const g = p[[3,5,1][n]]; g.userData.fuera = true; g.userData.k = n; n++; di(1); },
      paso(t, dt) { for (const g of p) { const q = g.userData; q.t += ((q.fuera ? 1 : 0)-q.t)*Math.min(1, dt*3.4); const s = q.t, k = q.k||0; g.position.set(q.x + (([.5,-1.15,1.75][k])-q.x)*s, .08 + s*(.25+k*.12) + Math.sin(s*Math.PI)*.3, s*(2.1+k*.32)); g.quaternion.slerpQuaternions(qa, qb, s); g.scale.set(.76 + .1*s, 1 - .16*s, 1); } } };
  });

  /* 5. Tres contenedores */
  const pila = pieza('pila', 0, .05, d => {
    const cara = (a, b, f, tx) => lienzo(1024, 224, (c, w, h) => { c.fillStyle = f; c.fillRect(0,0,w,h); c.fillStyle = tx; c.font = '600 84px Unbounded, sans-serif'; c.fillText(a, 48, 114); c.font = '500 48px Familjen, sans-serif'; c.fillText(b, 50, 180); });
    const D = [['Frontend','Nginx',P.a, P.sobreA],['API','Node.js + Express',P.b, P.tinta],['Datos','MySQL',P.c, P.tinta]], ys = [1.65, 0, -1.65], pisos = [];
    (document.fonts?.ready || Promise.resolve()).then(() => Promise.all([document.fonts?.load('600 84px Unbounded'), document.fonts?.load('500 48px Familjen')])).catch(() => {}).then(() => D.forEach(([a, b, f, tx], i) => { const m = M(f), g = new THREE.Group(); malla(caja(4.1, .9, 2), [m,m,m,m,new THREE.MeshStandardMaterial({ map:cara(a,b,f,tx), roughness:.5 }),m], 0, 0, 0, g); for (let k = 0; k < 7; k++) malla(caja(.05, .92, .05), oscuro, -1.95+k*.65, 0, -1.01, g); g.position.y = ys[i]; d.add(g); pisos[i] = g; }));
    for (const x of [-1.6, 1.6]) malla(new THREE.CylinderGeometry(.045, .045, 3.4, 10), laton, x, 0, .4, d);
    const paq = malla(new THREE.SphereGeometry(.17, 24, 16), new THREE.MeshBasicMaterial({ color:P.luz }), 1.6, 3, 1.25, d), estela = new THREE.PointLight(P.luz, 0, 4); paq.add(estela); paq.visible = false;
    let fase = -1, posts = 3, dicho = -1, auto = false; const discos = []; const di = k => { dicho = k; vivo(4, k < 0 ? L().d0 : k === 2 ? L().d[2](posts) : L().d[k]); };
    const disco = () => { if (discos.length < 7) discos.push(malla(new THREE.CylinderGeometry(.42, .42, .09, 28), laton, 1.4-(discos.length)*.0, -1.12+discos.length*.115, .3, d)); };
    return { yaw0:-.5, decir:() => di(dicho), actuar() { fase = 0; di(0); },
      paso(t, dt, f) { if (f > .97 && !auto) { auto = true; fase = 0; di(0); } d.rotation.x = .16;
        if (fase >= 0) { const v = fase; fase += dt*.8; paq.visible = true; const y = fase < .7 ? 3-(3-ys[0])*sv(0,.55,fase) : fase < 1.6 ? ys[0]-(ys[0]-ys[1])*sv(.75,1.3,fase) : ys[1]-(ys[1]-ys[2])*sv(1.65,2.2,fase); paq.position.set(1.6, y, 1.25); paq.scale.setScalar(1-sv(2.25,2.5,fase)); estela.intensity = 9*(1-sv(2.2,2.5,fase));
          if (v < 1.3 && fase >= 1.3) di(1); if (v < 2.25 && fase >= 2.25) { posts++; di(2); } if (fase > 2.55) { fase = -1; paq.visible = false; } }
        pisos.forEach((g, i) => { const h = fase >= 0 ? Math.max(0, 1-Math.abs(fase-[.6,1.35,2.25][i])*4) : 0; g.scale.setScalar(1+h*.05); }); } };
  });

  /* 6. Teléfono con la conversación */
  const movilito = pieza('voz', 0, 0, d => {
    const f = new THREE.Shape(), w = 1.28, h = 2.45, r = .3; f.moveTo(-w+r,-h); f.lineTo(w-r,-h); f.quadraticCurveTo(w,-h,w,-h+r); f.lineTo(w,h-r); f.quadraticCurveTo(w,h,w-r,h); f.lineTo(-w+r,h); f.quadraticCurveTo(-w,h,-w,h-r); f.lineTo(-w,-h+r); f.quadraticCurveTo(-w,-h,-w+r,-h);
    malla(new THREE.ExtrudeGeometry(f, { depth:.2, bevelEnabled:true, bevelSize:.05, bevelThickness:.05, bevelSegments:4, curveSegments:16 }), laton, 0, 0, -.2, d);
    const c = document.createElement('canvas'); c.width = 620; c.height = 1200; const x = c.getContext('2d'), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    malla(new THREE.PlaneGeometry(2.38, 4.6), new THREE.MeshBasicMaterial({ map:tx, toneMapped:false }), 0, 0, .056, d);
    let preg = '', resp = '', letras = 0, pintado = ''; const niveles = Array(17).fill(.08);
    const lineas = (t, an) => { const o = []; let l = ''; for (const p of t.split(' ')) { if (x.measureText(l+p).width > an && l) { o.push(l.trim()); l = ''; } l += p+' '; } o.push(l.trim()); return o; };
    const burbuja = (t, y, yo) => { x.font = '500 37px Familjen, sans-serif'; const ls = lineas(t, 410), an = Math.max(...ls.map(l => x.measureText(l).width))+52, al = ls.length*47+38, bx = yo ? 590-an : 30; x.fillStyle = yo ? P.a : P.papel; x.beginPath(); x.roundRect(bx, y, an, al, 28); x.fill(); x.fillStyle = yo ? P.sobreA : P.tinta; ls.forEach((l, i) => x.fillText(l, bx+26, y+54+i*47)); return y+al+24; };
    const pinta = () => { x.fillStyle = P.tinta; x.fillRect(0,0,620,1200); x.fillStyle = P.marco; x.fillRect(0,0,620,140); x.fillStyle = P.b; x.beginPath(); x.arc(76,76,34,0,7); x.fill(); x.fillStyle = '#ffffff'; x.font = '600 42px Familjen, sans-serif'; x.fillText(L().agente, 132, 90);
      let y = burbuja(L().hola, 180, false); if (preg) { y = burbuja(preg, y, true); if (letras > 1) burbuja(resp.slice(0, letras|0), y, false); }
      niveles.forEach((n, i) => { x.fillStyle = P.b; const al = 14+n*110; x.beginPath(); x.roundRect(64+i*30, 1100-al/2, 16, al, 8); x.fill(); }); tx.needsUpdate = true; };
    document.fonts?.load('500 37px Familjen').then(() => { pintado = ''; }).catch(() => {});
    return { yaw0:-.38, escala:1.12, movil:.5, habla:0, decir() { preg = resp = ''; letras = 0; pintado = ''; }, decirle(p, r) { preg = p; resp = r; letras = 0; }, actuar() { this.giro += Math.PI*2; },
      paso(t, dt) { letras = Math.min(resp.length, letras + dt*38); const activo = this.habla > t; niveles.forEach((n, i) => { niveles[i] += ((activo ? .15+.85*Math.abs(Math.sin(t*(4+i%5)+i*1.7)) : .06)-n)*Math.min(1, dt*12); }); const k = preg+(letras|0)+activo+(niveles[3] > .08 ? t : ''); if (k !== pintado) { pintado = k; pinta(); } } };
  });

  /* 7. Cierre: de un problema a una solución */
  const cierre = pieza('contacto', 0, -.1, d => {
    const cuerpo = new THREE.Group(); cuerpo.rotation.x = .78; d.add(cuerpo); const mesa = new THREE.Group(); mesa.rotation.y = -.42; cuerpo.add(mesa);
    const piezas = [[0,0],[1,0],[0,1],[1,1],[.5,.5]], a = ficha(mesa, -1.9, 0, 'rosa', () => L().cierre[0], g => { for (const [i, [x, y]] of piezas.entries()) { const b = malla(caja(.24,.24,.24), [papel,laton,cielo,rosa,papel][i], -.36+x*.7, .16+y*.42, (i%3-1)*.16, g); b.rotation.set(i, i*1.7, i*.6); } }, 2.1);
    const b = ficha(mesa, 1.9, 0, 'cielo', () => L().cierre[1], g => { for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) malla(caja(.27,.27,.27), [papel,laton,rosa][(x+y+z)%3], -.145+x*.29, .16+y*.29, -.145+z*.29, g); }, 2.1);
    const k = cable(mesa); k.userData.une(a, b); const p = malla(new THREE.SphereGeometry(.13, 20, 14), new THREE.MeshBasicMaterial({ color:P.luz }), 0, 0, 0, mesa), v = new THREE.Vector3();
    return { escala:1.1, movil:.7, decir:() => { a.userData.pinta(); b.userData.pinta(); }, paso(t) { const f = (t*.38)%1; k.userData.curva.getPoint(sv(.05, .8, f), v); p.position.copy(v).setY(.2); p.visible = f < .8; b.userData.i.scale.setScalar(1+.16*Math.sin(lim((f-.76)/.2,0,1)*Math.PI)); a.userData.i.children.forEach((q, i) => { q.rotation.y = i+t*.5; }); } };
  });

  return [sistema, sitio, prensa, arbol, estante, pila, movilito, cierre];
}
