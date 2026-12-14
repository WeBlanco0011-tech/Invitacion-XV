/* ===== PERSONALIZA AQUÍ ===== */
const CANCION = 'assets/cancion.mp3'; // Ej.: 'assets/cancion.mp3' (vacío = melodía suave incluida)
const FECHA = new Date('2026-12-23T14:00:00-05:00'); // hora de Colombia
const WHATSAPP = '573115238903';

const $ = id => document.getElementById(id);

/* Degradados compartidos que dan volumen a los dibujos */
const grad = (id, tipo, ...c) => `<${tipo}Gradient id="${id}" ${tipo === 'radial' ? 'cx=".35" cy=".3" r=".8"' : 'x1="0" x2="1" y1="0" y2="0"'}>${c.map((x, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${x}"/>`).join('')}</${tipo}Gradient>`;
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${
  grad('v0', 'radial', '#f3eaff', '#a981e0', '#54318a') + grad('v1', 'radial', '#ffffff', '#cdb2f2', '#8a62c2') +
  grad('v2', 'radial', '#d9c2ff', '#7d52bd', '#321a5c') + grad('cil', 'linear', '#6a48a0', '#d8c6f6', '#fff', '#a684d8', '#4d2f80') +
  grad('oro', 'linear', '#a57c2c', '#f5dc8c', '#fff6cf', '#d2aa4c', '#8d661f') + grad('hoja', 'radial', '#e4e8f2', '#9c9fc4', '#62648f')
}</defs></svg>`);

/* Mariposa 3D: dos alas que baten con perspectiva y un cuerpo */
const forma = 'M50 39C45 14 24-1 8 4C-2 9 4 27 14 34C21 40 34 42 49 42C32 42 15 48 17 61C19 74 33 81 40 70C46 61 49 52 50 45Z';
const detalle = '<path d="M49 39Q32 17 10 8M48 39Q28 27 9 22M48 40Q32 35 17 35M49 44Q33 50 21 61M49 45Q42 57 34 72" fill="none" stroke="#fff" stroke-width=".8" opacity=".75"/><g fill="#fff"><circle cx="9" cy="10" r="2.2"/><circle cx="8" cy="18" r="1.6"/><circle cx="16" cy="5.5" r="1.4"/><circle cx="21" cy="64" r="1.8"/><circle cx="28" cy="72" r="1.5"/></g><ellipse cx="30" cy="22" rx="9" ry="5" transform="rotate(35 30 22)" fill="#fff" opacity=".35"/>';
const ala = c => `<path d="${forma}" fill="url(#${c})" stroke="#3b1d6e" stroke-width="2.4" stroke-linejoin="round"/>${detalle}`;
const svg = (clase, dentro) => `<svg class="${clase}" viewBox="0 0 100 80">${dentro}</svg>`;
const mariposa = c => `<span class="bf">${svg('izq-a', ala(c))}${svg('der-a', `<g transform="matrix(-1 0 0 1 100 0)">${ala(c)}</g>`)}${svg('cuerpo', '<ellipse cx="50" cy="47" rx="2.8" ry="17" fill="url(#v2)"/><circle cx="50" cy="28" r="3.8" fill="#321a5c"/><path d="M49 26Q45 14 38 11M51 26Q55 14 62 11" stroke="#321a5c" stroke-width="1.3" fill="none"/><circle cx="38" cy="11" r="1.8" fill="#321a5c"/><circle cx="62" cy="11" r="1.8" fill="#321a5c"/>')}</span>`;
document.querySelectorAll('[data-mariposa]').forEach(e => e.innerHTML = mariposa(e.className === 'sello' ? 'v1' : 'v0'));

for (let i = 0; i < 34; i++) {
  const e = document.createElement('i'), esLuz = i >= 16;
  e.className = esLuz ? 'luz' : 'vuela';
  e.style.left = Math.random() * 92 + '%';
  e.style.animationDelay = -Math.random() * 20 + 's';
  if (esLuz) e.style.top = Math.random() * 100 + '%';
  else {
    e.style.width = 22 + Math.random() * 24 + 'px';
    e.style.animationDuration = 16 + Math.random() * 12 + 's';
    e.innerHTML = mariposa(['v0', 'v1', 'v2'][i % 3]);
  }
  $('cielo').append(e);
}

/* Cuenta regresiva */
function contar() {
  const t = Math.max(0, Math.floor((FECHA - Date.now()) / 1000));
  $('d').textContent = Math.floor(t / 86400);
  $('h').textContent = Math.floor(t / 3600) % 24;
  $('m').textContent = Math.floor(t / 60) % 60;
  $('s').textContent = t % 60;
  if (!t) $('tituloCuenta').textContent = '¡Llegó el gran día!';
}
contar(); setInterval(contar, 1000);

/* Música */
let audio, ctx, ganancia, reloj, sonando = false, n = 0;
/* Vals original de cajita de música, en 3 tiempos: [bajo, melodía] */
const VALS = [
  [262,[784,1047,1319]], [220,[1175,1047,880]], [175,[880,1047,1397]], [196,[1319,1175,0]],
  [262,[1319,1568,1319]], [220,[1047,1319,880]], [175,[1047,880,1175]], [262,[1047,0,0]]
];
function toque(f, cuando, dur, vol) {
  [[1, 1], [2, .35], [3, .12]].forEach(([mult, v]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f * mult;
    g.gain.setValueAtTime(vol * v, cuando);
    g.gain.exponentialRampToValueAtTime(.001, cuando + dur / mult);
    o.connect(g).connect(ganancia); o.start(cuando); o.stop(cuando + dur);
  });
}
function nota() {
  const paso = n++ % 24, [bajo, melodia] = VALS[Math.floor(paso / 3)], k = paso % 3, t = ctx.currentTime + .05;
  if (!k) toque(bajo, t, 1.4, .16);
  else [2.52, 3].forEach(x => toque(bajo * x, t, .6, .04));
  if (melodia[k]) toque(melodia[k], t, 2, .18);
}
function musica() {
  sonando = !sonando;
  const vol = +$('volumen').value;
  if (CANCION) {
    audio ||= Object.assign(new Audio(CANCION), { loop: true });
    audio.volume = vol;
    sonando ? audio.play().catch(() => {}) : audio.pause();
  } else {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); ganancia = ctx.createGain(); ganancia.connect(ctx.destination); }
    ganancia.gain.value = vol; ctx.resume();
    clearInterval(reloj);
    if (sonando) n = 0;
    if (sonando) reloj = setInterval(nota, 400);
  }
  $('play').textContent = $('flot').textContent = sonando ? '❚❚' : '▶';
  $('musica').classList.toggle('sonando', sonando);
  $('play').setAttribute('aria-label', sonando ? 'Pausar música' : 'Reproducir música');
}
$('play').onclick = $('flot').onclick = musica;
$('volumen').oninput = e => { if (audio) audio.volume = +e.target.value; if (ganancia) ganancia.gain.value = +e.target.value; };

/* Abrir invitación */
const secciones = document.querySelectorAll('section');
const ver = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.remove('oculta')), { threshold: .1 });
$('abrir').onclick = () => {
  scrollTo(0, 0);
  $('portada').classList.add('abierta');
  document.body.classList.remove('cerrada');
  $('flot').hidden = false;
  bandada(16);
  secciones.forEach(s => { s.classList.add('oculta'); ver.observe(s); });
};

/* Confirmación */
function datos() {
  const asistencia = document.querySelector('[name=asiste]:checked')?.value || '';
  const cantidad = Math.min(15, Math.max(1, parseInt($('cantidad').value, 10) || 1));
  return { nombre: $('nombre').value.trim(), asistencia, cantidad };
}
function mensaje({ nombre, asistencia, cantidad }) {
  return ['Hola, confirmo mi asistencia a los XV años de Keila Yorley López Rangel.',
    'Nombre: ' + nombre,
    'Asistencia: ' + asistencia,
    asistencia.startsWith('Sí') && 'Cantidad de personas: ' + cantidad,
    '¡Muchas gracias por la invitación!'].filter(Boolean).join('\n\n');
}
/* Punto de conexión para una futura base de datos o panel privado */
function registrarConfirmacion(d) {}

$('rsvp').onchange = () => { $('bloqueCantidad').hidden = !datos().asistencia.startsWith('Sí'); $('error').textContent = ''; };
$('rsvp').onsubmit = e => e.preventDefault();
document.querySelectorAll('[data-paso]').forEach(b => b.onclick = () => $('cantidad').value = Math.min(15, Math.max(1, datos().cantidad + +b.dataset.paso)));
$('cantidad').onblur = () => $('cantidad').value = datos().cantidad;
$('enviar').onclick = e => {
  const d = datos();
  const falta = !d.nombre ? 'Escribe tu nombre para continuar.' : !d.asistencia ? 'Elige si podrás asistir.' : '';
  $('error').textContent = falta;
  if (falta) return e.preventDefault();
  $('enviar').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje(d))}`;
  registrarConfirmacion(d);
};

/* Bandadas que cruzan la pantalla */
function bandada(cuantas) {
  if (document.hidden) return;
  const izq = Math.random() < .5, W = innerWidth, H = innerHeight, base = H * (.3 + Math.random() * .6);
  for (let i = 0; i < cuantas; i++) {
    const e = document.createElement('i'), t = 34 + Math.random() * 56, onda = 40 + Math.random() * 70;
    e.className = 'pasa';
    e.style.width = t + 'px';
    e.style.setProperty('--ritmo', .22 + Math.random() * .18 + 's');
    e.innerHTML = mariposa(['v0', 'v1', 'v2'][i % 3]);
    $('cielo').append(e);
    const y = base + (Math.random() - .5) * H * .5, desde = izq ? -100 : W + 100, hasta = izq ? W + 100 : -100;
    e.animate([0, 1, 2, 3, 4].map(k => ({ transform: `translate(${desde + (hasta - desde) * k / 4}px, ${y - k * H * .09 + (k % 2 ? -onda : 0)}px) rotate(${(izq ? 55 : -55) + (k % 2 ? -18 : 18)}deg)` })),
      { duration: 4200 + Math.random() * 2800, delay: Math.random() * 1200, easing: 'ease-in-out', fill: 'both' }).onfinish = () => e.remove();
  }
}
setInterval(() => document.body.classList.contains('cerrada') || bandada(4 + Math.floor(Math.random() * 4)), 3000);

/* Dibujos: flores y adornos */
const petalos = (n, r, g, giro) => Array.from({ length: n }, (_, i) => `<path transform="rotate(${giro + i * 360 / n})" d="M0 0C${-r * .9} ${-r * .3} ${-r * .7} ${-r * 1.15} 0 ${-r}C${r * .7} ${-r * 1.15} ${r * .9} ${-r * .3} 0 0Z" fill="url(#${g})" stroke="#fff" stroke-width=".7"/>`).join('');
const flor = (x, y, r, g = 'v0') => `<g transform="translate(${x} ${y})">${petalos(6, r, g, 0)}${petalos(5, r * .7, 'v1', 30)}${petalos(4, r * .45, g, 10)}<circle r="${r * .16}" fill="url(#oro)"/></g>`;
const hoja = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-20 0Q0 -14 22 0Q0 14 -20 0Z" fill="url(#hoja)"/><path d="M-20 0H18M-6 0l8-6M4 0l8 5" stroke="#fff" stroke-width=".7" fill="none"/></g>`;
const perla = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#v1)"/>`;
document.querySelectorAll('[data-ramo]').forEach(e => e.innerHTML = `<svg viewBox="0 0 150 150">${hoja(78,22,8)}${hoja(108,48,28)}${hoja(22,86,82)}${hoja(52,112,55)}${hoja(70,62,40)}${flor(40,42,30)}${flor(88,34,20,'v1')}${flor(32,90,21,'v2')}${flor(122,42,11,'v2')}${flor(42,128,12)}${perla(66,70,4)}${perla(75,79,3)}${perla(137,52,3)}</svg>`);
const torre = (x, y, h, w = 22) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#cil)"/><path d="M${x - 5} ${y}Q${x + w / 2 - 3} ${y - 14} ${x + w / 2} ${y - 36}Q${x + w / 2 + 3} ${y - 14} ${x + w + 5} ${y}Z" fill="url(#v2)"/><path d="M${x + w / 2} ${y - 36}v-9l10 4-10 3" fill="url(#oro)" stroke="url(#oro)"/><rect x="${x - 2}" y="${y}" width="${w + 4}" height="4" fill="url(#oro)"/>${ventana(x + w / 2, y + 14)}`;
const ventana = (x, y) => `<path d="M${x - 4} ${y + 12}v-9a4 4 0 0 1 8 0v9z" fill="#fff3bf" stroke="#54318a"/>`;
const rueda = (x, r) => `<g transform="translate(${x} 108)" fill="none" stroke="url(#oro)"><circle r="${r}" stroke-width="4"/>${[0,45,90,135].map(a => `<path transform="rotate(${a})" d="M${-r} 0H${r}" stroke-width="2"/>`).join('')}<circle r="4" fill="url(#oro)"/></g>`;
const ARTE = {
  castillo: torre(22,72,62) + torre(116,72,62) + torre(46,60,70,18) + torre(96,60,70,18) + torre(68,46,70,24) + '<path d="M36 98h88v36H36z" fill="url(#cil)"/>' + [36,50,64,88,102,116].map(x => `<rect x="${x}" y="92" width="8" height="7" fill="url(#cil)"/>`).join('') + '<path d="M68 134v-18a12 12 0 0 1 24 0v18z" fill="url(#v2)" stroke="url(#oro)" stroke-width="3"/>' + ventana(52,108) + ventana(108,108),
  carroza: '<ellipse cx="80" cy="62" rx="46" ry="40" fill="url(#v1)" stroke="url(#oro)" stroke-width="3"/><path d="M80 22C50 35 50 90 80 102M80 22c30 13 30 68 0 80M80 22C30 30 30 92 80 102M80 22c50 8 50 70 0 80" fill="none" stroke="url(#oro)" stroke-width="2"/><path d="M67 92V58a13 15 0 0 1 26 0v34z" fill="url(#v2)" stroke="url(#oro)" stroke-width="2.5"/><path d="M62 24l6-16 12 9 12-9 6 16z" fill="url(#oro)"/><path d="M30 92q50 30 100 0q12-2 14-14" fill="none" stroke="url(#oro)" stroke-width="5"/>' + rueda(40,22) + rueda(122,27) + perla(80,7,4),
  reloj: '<circle cx="80" cy="16" r="8" fill="none" stroke="url(#oro)" stroke-width="4"/><circle cx="80" cy="76" r="52" fill="url(#oro)"/><circle cx="80" cy="76" r="44" fill="url(#v2)"/><circle cx="80" cy="76" r="39" fill="url(#v1)"/>' + ['XII','III','VI','IX'].map((t, i) => `<text x="${80 + [0,29,0,-29][i]}" y="${80 + [-27,0,28,0][i]}" text-anchor="middle" font-size="10" font-family="serif" fill="#321a5c">${t}</text>`).join('') + '<path d="M80 76V48M80 76l-10-25" stroke="#321a5c" stroke-width="3" stroke-linecap="round"/>' + perla(80,76,4) + hoja(48,122,20) + hoja(112,122,160) + flor(66,122,16) + flor(94,122,16,'v2'),
  corona: '<path d="M28 102L18 42l34 28 28-52 28 52 34-28-10 60z" fill="url(#oro)" stroke="#8d661f"/><rect x="27" y="100" width="106" height="17" rx="8" fill="url(#oro)" stroke="#8d661f"/>' + [[18,40,7],[80,15,9],[142,40,7],[52,68,4],[108,68,4]].map(p => perla(...p)).join('') + [45,62,80,98,115].map(x => `<ellipse cx="${x}" cy="108.5" rx="5" ry="6" fill="url(#v2)" stroke="#fff6cf"/>`).join('') + '<path d="M80 54l11 20-11 16-11-16z" fill="url(#v0)" stroke="#fff6cf" stroke-width="2"/>',
  capilla: '<path d="M36 132V74l44-32 44 32v58z" fill="url(#cil)"/><path d="M28 78L80 38l52 40" fill="none" stroke="url(#v2)" stroke-width="9"/><path d="M80 36V8M70 17h20" stroke="url(#oro)" stroke-width="5"/><path d="M66 132v-28a14 14 0 0 1 28 0v28z" fill="url(#v2)" stroke="url(#oro)" stroke-width="3"/><circle cx="80" cy="70" r="9" fill="#fff3bf" stroke="url(#oro)" stroke-width="3"/>' + ventana(48,92) + ventana(112,92),
  salon: '<path d="M16 66Q80 0 144 66z" fill="url(#v0)"/><rect x="18" y="64" width="124" height="9" fill="url(#oro)"/><path d="M28 73h104v52H28z" fill="url(#v2)"/>' + [32,58,90,116].map(x => `<rect x="${x}" y="73" width="12" height="52" fill="url(#cil)"/>`).join('') + '<rect x="18" y="124" width="124" height="10" rx="3" fill="url(#cil)"/>' + perla(80,28,7)
};
document.querySelectorAll('[data-arte]').forEach(e => e.innerHTML = `<svg viewBox="0 0 160 140" aria-hidden="true">${ARTE[e.dataset.arte]}</svg>`);
