import * as THREE from './lib/three.module.min.js';
import { RoomEnvironment } from './lib/RoomEnvironment.js';
import { EN, VIVO } from './textos.js';
import { crearObjetos } from './objetos.js';
import { PALETAS, ELEGIDA } from './paletas.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- Paleta ---------- */
let P = PALETAS[ELEGIDA], rehacer = null;
function vestir() { for (const [k, v] of Object.entries(P)) if (typeof v === 'string' && v[0] === '#') document.documentElement.style.setProperty('--'+k, v); document.querySelector('meta[name=theme-color]').content = P.fondo; }
vestir();
addEventListener('paleta', e => { if (PALETAS[e.detail]) { P = PALETAS[e.detail]; vestir(); rehacer?.(); } });

/* ---------- Idioma ---------- */
const ES = {}; $$('[data-i]').forEach(e => { ES[e.dataset.i] = e.textContent; });
let idioma = 'es', objetos = []; try { idioma = localStorage.getItem('idioma') || (navigator.language.startsWith('es') ? 'es' : 'en'); } catch {}
const L = () => VIVO[idioma];
function traducir() {
  const d = idioma === 'es' ? ES : EN;
  document.documentElement.lang = idioma;
  $$('[data-i]').forEach(e => { e.textContent = d[e.dataset.i]; });
  const b = $('#idioma'); b.textContent = idioma === 'es' ? 'EN' : 'ES'; b.lang = idioma === 'es' ? 'en' : 'es'; b.setAttribute('aria-label', idioma === 'es' ? 'Switch to English' : 'Cambiar a español');
  $('#respuesta').textContent = ''; $$('[data-q]').forEach(e => e.setAttribute('aria-pressed', false));
  objetos.forEach(o => o.decir?.());
}
$('#idioma').addEventListener('click', () => { idioma = idioma === 'es' ? 'en' : 'es'; try { localStorage.setItem('idioma', idioma); } catch {} window.speechSynthesis?.cancel(); traducir(); });

/* ---------- Agente con voz ---------- */
let tiempo = 0;
$$('[data-q]').forEach(b => b.addEventListener('click', () => {
  const t = L().r[b.dataset.q], tel = objetos.find(o => o.clave === 'voz'); $('#respuesta').textContent = t; $$('[data-q]').forEach(q => q.setAttribute('aria-pressed', q === b));
  tel?.decirle(b.textContent, t); if (tel) tel.habla = tiempo + t.length*.05;
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel(); const s = new SpeechSynthesisUtterance(t), vs = speechSynthesis.getVoices(); s.lang = idioma === 'es' ? 'es-VE' : 'en-US';
  s.voice = (idioma === 'es' && vs.find(q => /^es-(VE|CO|MX|US|419)/i.test(q.lang))) || vs.find(q => q.lang.startsWith(idioma)) || null;
  if (s.voice) { if (tel) tel.habla = tiempo + t.length*.11; s.onend = () => { if (tel) tel.habla = 0; }; speechSynthesis.speak(s); }
}));

/* ---------- Escena: una pieza por sección, siempre en su propia mitad ---------- */
const lienzo = $('#escena');
let render;
try { render = new THREE.WebGLRenderer({ canvas:lienzo, antialias:true, alpha:true, powerPreference:'high-performance' }); } catch { lienzo.remove(); }
if (render) iniciar();
traducir();

function iniciar() {
  render.toneMapping = THREE.ACESFilmicToneMapping; render.toneMappingExposure = 1.1;
  const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60);
  const pm = new THREE.PMREMGenerator(render); escena.environment = pm.fromScene(new RoomEnvironment(), .03).texture; escena.environmentIntensity = .6;
  const sol = new THREE.DirectionalLight(0xffeee0, 2.5); sol.position.set(3, 8, 7); escena.add(sol);
  const crear = () => crearObjetos(THREE, { escena, P, L, idioma:() => idioma, vivo:(i, t) => { const e = $(`[data-live="${i}"]`); if (e) e.textContent = t; } });
  objetos = crear();
  const secciones = $$('[data-pieza]').map(el => ({ el, i:+el.dataset.pieza, o:objetos[+el.dataset.pieza], foco:0 }));
  rehacer = () => { objetos.forEach(o => { escena.remove(o.grupo); o.grupo.traverse(q => { q.geometry?.dispose(); [q.material].flat().forEach(k => { k?.map?.dispose(); k?.dispose(); }); }); }); objetos = crear(); secciones.forEach(s => { s.o = objetos[s.i]; }); objetos.forEach(o => o.decir?.()); };

  let W, H, movil;
  function medir() {
    W = innerWidth; H = innerHeight; movil = W <= 800;
    render.setPixelRatio(Math.min(devicePixelRatio, 2)); render.setSize(W, H, false);
    // La pieza cabe en la mitad derecha (escritorio) o en la parte alta (teléfono).
    const ancho = movil ? W : W*.52, alto = movil ? H*.44 : H*.86, vis = Math.max(movil ? 4.9 : 6.6, (movil ? 5 : 6.7)*alto/ancho);
    cam.aspect = W/H; cam.position.set(0, .25, vis*(H/alto)/2/Math.tan(cam.fov*Math.PI/360)); cam.lookAt(0, 0, 0);
    cam.setViewOffset(W, H, movil ? 0 : -W*.225, movil ? H*.215 : -H*.02, W, H);
    secciones.forEach(s => { const r = s.el.getBoundingClientRect(), y = r.top + scrollY; s.y = movil ? y + r.height - H : y + r.height/2 - H/2; });
    secciones[0].y = 0;
  }
  addEventListener('resize', medir); new ResizeObserver(medir).observe(document.body); medir();
  const rampa = (v, a, b) => lim((v-a)/(b-a), 0, 1);
  const visible = (s, i) => { const d = (scrollY - s.y)/H, ini = i === 0 ? 1 : rampa(d, movil ? -.55 : -.5, movil ? -.2 : -.2), fin = i === secciones.length-1 ? 1 : 1 - rampa(d, movil ? .03 : .12, movil ? .16 : (s.o.clave === 'voz' ? .32 : .46)); return Math.min(ini, fin); };

  const raton = new THREE.Vector2(), rayo = new THREE.Raycaster(), plano = new THREE.Plane(), v = new THREE.Vector3(), n = new THREE.Vector3(); let arr = null, activa = null;
  const apuntar = e => { raton.set(e.clientX/W*2-1, -(e.clientY/H*2-1)); rayo.setFromCamera(raton, cam); };
  const tocada = () => { if (!activa) return null; return rayo.intersectObject(activa.grupo, true).find(h => !h.object.userData.cable) || null; };
  const enMesa = o => { n.set(0, 1, 0).transformDirection(o.plano.matrixWorld); plano.setFromNormalAndCoplanarPoint(n, v.setFromMatrixPosition(o.plano.matrixWorld)); const p = rayo.ray.intersectPlane(plano, new THREE.Vector3()); return p && o.plano.worldToLocal(p); };
  lienzo.addEventListener('pointerdown', e => {
    apuntar(e); const h = tocada(); if (!h) return; const i = activa.dueno ? activa.dueno(h.object) : -1;
    arr = { o:activa, h, i, x:e.clientX, y:e.clientY, tot:0 }; if (i >= 0) { const p = enMesa(activa), o = h.object; let f = o; while (f.parent !== activa.plano) f = f.parent; arr.d = p ? f.position.clone().sub(p) : null; } lienzo.setPointerCapture(e.pointerId); lienzo.style.cursor = 'grabbing';
  });
  addEventListener('pointermove', e => {
    apuntar(e);
    if (!arr) { if (e.pointerType === 'mouse') lienzo.style.cursor = e.target === lienzo && tocada() ? 'grab' : ''; return; }
    arr.tot += Math.abs(e.clientX-arr.x) + Math.abs(e.clientY-arr.y);
    if (arr.tot > 6) { if (arr.i >= 0) { const p = enMesa(arr.o); if (p && arr.d) arr.o.arrastrar(arr.i, p.add(arr.d)); } else arr.o.giro += (e.clientX-arr.x)*.008; }
    arr.x = e.clientX; arr.y = e.clientY;
  }, { passive:true });
  const soltar = e => { if (!arr) return; if (arr.tot <= 6 && e.type === 'pointerup') arr.o.actuar?.(arr.h); else if (arr.i >= 0) arr.o.soltar(arr.i); arr = null; lienzo.style.cursor = ''; };
  addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  $$('[data-act]').forEach(b => b.addEventListener('click', () => objetos.find(o => o.clave === ['','prensa','arbol','estante','pila'][b.dataset.act]).actuar()));

  const reloj = new THREE.Clock(); let primera = true;
  function cuadro() {
    const dt = Math.min(reloj.getDelta(), .05); tiempo += dt; activa = null;
    secciones.forEach((s, i) => { const m = visible(s, i); s.foco = quieto || primera ? m : s.foco + (m-s.foco)*(1-Math.exp(-dt*11)); if (s.foco < .004 && m === 0) s.foco = 0; s.o.grupo.visible = s.foco > 0; if (s.foco > 0) s.o.mover(tiempo, dt, s.foco); if (s.foco > .8) activa = s.o; });
    render.render(escena, cam);
    if (primera) { primera = false; lienzo.classList.add('lista'); }
  }
  render.setAnimationLoop(cuadro);
  document.addEventListener('visibilitychange', () => { render.setAnimationLoop(document.hidden ? null : cuadro); });
}
