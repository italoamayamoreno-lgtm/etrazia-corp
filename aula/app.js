import { db, auth, demo } from './datos.js';
import { correoWorker } from './config.js';
import { infoCurso, ayuda } from './curso.js';

const LIMITE = 5 * 1024 * 1024, LIMITE_MATERIAL = 25 * 1024 * 1024, PARTE = 700 * 1024, NOTA_MIN = 14, EMPRESA = 'etrazia';
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const val = id => $('#' + id).value.trim();
const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const hoy = () => Date.now();
const fecha = ms => new Date(ms).toLocaleDateString('es-PE');
const soloWeb = u => /^https:\/\//i.test(u);
let yo = null, acciones = {}, reloj = null;

// ---------- utilidades de pantalla ----------
function pintar(html, mapa = {}, ancho = false) {
  acciones = mapa;
  clearInterval(reloj);
  $('#vista').className = ancho ? '' : 'caja';
  $('#vista').innerHTML = (demo ? '<p class="aviso demo">Modo demostración: los datos quedan solo en este navegador.</p>' : '') + html;
  window.scrollTo(0, 0);
}
const banda = (antetitulo, titulo, texto = '', derecha = '') =>
  `<section class="banda"><div class="caja fila"><div><p class="ante">${esc(antetitulo)}</p><h1>${esc(titulo)}</h1>${texto ? `<p class="suave">${esc(texto)}</p>` : ''}</div>${derecha}</div></section>`;
const boton = (accion, texto, arg = '', clase = '', off = false) =>
  `<button class="${clase}" data-a="${accion}" data-x="${esc(arg)}" ${off ? 'disabled' : ''}>${esc(texto)}</button>`;
const card = (titulo, derecha = '', sub = '') =>
  `<div class="card"><div><b>${esc(titulo)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div><div>${derecha}</div></div>`;
const tabla = (cab, filas) =>
  `<div class="tabla"><table><tr>${cab.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;

document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const fn = b.dataset.a === 'salir' ? () => auth.signOut() : acciones[b.dataset.a];
  if (!fn) return;
  b.disabled = true;
  b.classList.add('cargando');
  try { await fn(b.dataset.x); }
  catch (err) { console.error(err); alert(err.message || 'No se pudo completar.'); }
  finally { b.disabled = false; b.classList.remove('cargando'); }
});

// ---------- archivos en partes ----------
// Un enlace de Drive abre su visor; esta forma descarga el archivo de frente.
function descargaDirecta(enlace) {
  const m = enlace.match(/^https:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=download&)?id=)([\w-]+)/);
  return m ? `https://drive.google.com/uc?export=download&id=${m[1]}` : enlace;
}
async function guardarArchivo(ruta, file, extra, limite = LIMITE) {
  if (file.size > limite) throw new Error(`El archivo supera ${limite / 1048576} MB. Usa un enlace de Drive.`);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const partes = Math.ceil(bytes.length / PARTE);
  // Primero el documento principal: las reglas de las partes lo consultan.
  const marcar = ruta.startsWith('materials/');
  await db.set(ruta, { ...extra, archivo: file.name, tipo: file.type, partes, ...(marcar ? { completo: false } : {}) });
  for (let i = 0; i < partes; i++) await db.set(`${ruta}/parts/${i}`, { data: db.bytes(bytes.subarray(i * PARTE, (i + 1) * PARTE)) });
  if (marcar) await db.update(ruta, { completo: true });
}
// Lo agregado después del inicio de una edición se ve, pero no se exige para su certificado.
const cuenta = (x, ed) => !x.creado || x.creado <= new Date(ed.start).setHours(23, 59, 59, 999);
async function bajarArchivo(ruta) {
  const d = await db.get(ruta);
  if (d.enlace) { window.open(descargaDirecta(d.enlace), '_blank', 'noopener'); return; }
  const trozos = [];
  for (let i = 0; i < d.partes; i++) trozos.push(db.unbytes((await db.get(`${ruta}/parts/${i}`)).data));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(trozos, { type: 'application/octet-stream' }));
  a.download = d.archivo; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

// ---------- ingreso ----------
function ingreso(msg = '') {
  $('#quien').innerHTML = `<a href="mailto:${ayuda}">Ayuda</a>`;
  const enviarClave = async () => {
    if (!val('correo')) throw new Error('Escribe tu correo y vuelve a presionar.');
    await auth.reset(val('correo').toLowerCase());
    alert('Si el correo está registrado, recibirás un mensaje para crear tu clave. Revisa también Spam.');
  };
  pintar(`<section class="portada"><div class="caja portada-grid">
    <div class="lema"><p><span class="chip">Etrazia Academy</span><span class="chip">Certificación internacional</span></p>
      <h1>Aquí empieza tu<br>siguiente nivel.<br><em>Escala para trascender.</em></h1>
      <p class="suave">Tu aula: clases en vivo, grabaciones, material y certificado en un solo lugar.</p>
      <div class="sello"><img src="sello.png" alt="Authorized Training Partner"><p><b>Authorized Training Partner</b><br>2026 | 2027</p></div></div>
    <form class="acceso" onsubmit="return false"><h2>Ingresa a tu aula</h2><p class="nota">Usa el correo con el que te inscribiste.</p>
      ${msg ? `<p class="aviso">${esc(msg)}</p>` : ''}
      <input id="correo" type="email" placeholder="Correo" autocomplete="username">
      <input id="clave" type="password" placeholder="Clave" autocomplete="current-password">
      ${boton('entrar', 'Ingresar', '', 'cta ancho')}
      ${boton('primera', 'Es mi primera vez: crear clave', '', 'sec ancho')}
      ${boton('olvide', 'Olvidé mi clave', '', 'enlace ancho')}
      ${demo ? '<small>Demostración: admin@demo.pe / demo123</small>' : ''}</form>
  </div></section>`, {
    entrar: () => auth.signIn(val('correo').toLowerCase(), val('clave')),
    primera: enviarClave,
    olvide: enviarClave
  }, true);
  $('#clave').addEventListener('keydown', e => { if (e.key === 'Enter') $('[data-a=entrar]').click(); });
}
auth.onChange(async u => {
  if (!u) { yo = null; return ingreso(); }
  const perfil = await db.get('users/' + u.uid);
  if (!perfil) { await auth.signOut(); return ingreso('Tu correo no tiene acceso todavía.'); }
  yo = { uid: u.uid, ...perfil };
  if (yo.role === 'alumno' && !yo.ingreso) await db.update('users/' + yo.uid, { ingreso: true });
  $('#quien').innerHTML = `<a href="mailto:${ayuda}">Ayuda</a><span>${esc(yo.name)}</span>${boton('salir', 'Salir', '', 'sec')}`;
  yo.role === 'admin' ? adminCursos() : yo.role === 'instructor' ? instructorInicio() : misCursos();
});

// ---------- alumno ----------
async function misCursos() {
  const ins = await db.list('enrollments', 'uid', yo.uid);
  const tarjetas = [];
  for (const i of ins) {
    const d = await datosAlumno(i.id), info = infoCurso(d.ed.courseName);
    const hechos = d.requisitos.filter(r => r[1]).length, total = d.requisitos.length;
    tarjetas.push(`<article class="curso">${info.portada ? `<img src="${info.portada}" alt="">` : '<div class="sin-portada"></div>'}
      <div class="curso-txt"><p class="ante">En vivo · ${esc(d.ed.name)}</p><h2>${esc(d.ed.courseName)}</h2><p>Inicia el ${fecha(d.ed.start)}</p>
      ${progreso(hechos, total)}<p>${boton('entrar', 'Entrar al curso', i.id, 'cta')}</p></div>
      ${claseViva(d.ed)}</article>`);
  }
  pintar(banda('Bienvenido a Etrazia Academy', `Hola, ${yo.name.split(' ')[0]}`, 'Aquí están tus cursos y tu avance.', '<img class="sello-banda" src="sello.png" alt="">') +
    `<div class="caja">${tarjetas.join('') || '<p>Aún no tienes cursos asignados.</p>'}
    <h2>Tu ruta hasta el certificado</h2><div class="pasos">${[['Participa', 'En las clases en vivo o mira la grabación.'], ['Descarga', 'El material y los videos de cada sesión.'], ['Certifícate', 'Descarga tu certificado de finalización.']]
      .map(([a, t], n) => `<div class="paso"><span>0${n + 1}</span><b>${a}</b><small>${t}</small></div>`).join('')}</div></div>`,
    { entrar: aula }, true);
}
const progreso = (hechos, total) =>
  `<div class="barra"><i style="width:${total ? Math.round(100 * hechos / total) : 0}%"></i></div><small>${total ? `Avance: ${hechos} de ${total} completados` : 'Tu avance aparecerá con la primera clase'}</small>`;
const claseViva = ed => `<aside class="viva"><b>Clases en vivo</b><p>${esc(ed.horario || 'Horario por confirmar')}</p>${ed.zoom && soloWeb(ed.zoom)
  ? `<a class="btn sec" href="${esc(ed.zoom)}" target="_blank" rel="noopener">Unirme por Zoom</a>` : '<small>El enlace aparecerá aquí.</small>'}</aside>`;

async function datosAlumno(insId) {
  const ins = await db.get('enrollments/' + insId);
  const ed = await db.get('editions/' + ins.editionId);
  const [sesiones, material, evaluaciones, tareas, bajadas, entregas] = await Promise.all([
    db.list(`editions/${ed.id}/sessions`), db.list('materials', 'courseId', ed.courseId),
    db.list('exams', 'courseId', ed.courseId), db.list('tasks', 'courseId', ed.courseId),
    db.list('downloads', 'uid', yo.uid), db.list('submissions', 'uid', yo.uid)
  ]);
  const visibles = material.filter(m => m.completo !== false);
  const examenes = evaluaciones.filter(x => !x.practica), simulacros = evaluaciones.filter(x => x.practica);
  const intentos = entregas.filter(x => x.editionId === ed.id && x.clase === 'simulacro').sort((a, b) => a.cuando - b.cuando);
  const hecho = new Set(bajadas.filter(b => b.editionId === ed.id).map(b => b.itemId));
  const ent = Object.fromEntries(entregas.filter(x => x.editionId === ed.id).map(x => [x.itemId, x]));
  sesiones.sort((a, b) => a.creado - b.creado);
  // El enlace va aparte: las reglas solo lo entregan mientras la sesión está vigente.
  for (const s of sesiones) if (hoy() < s.vence) Object.assign(s, await db.get(`editions/${ed.id}/sessions/${s.id}/secreto/video`), { id: s.id });
  const requisitos = [
    ...sesiones.map(s => [s.title, hecho.has(s.id), hecho.has(s.id) ? 'Descargado' : 'Pendiente']),
    // Sin grabaciones todavía, se muestran como pendiente para que el avance no salga completo.
    ...(sesiones.length || ins.certManual === true ? [] : [['Clases grabadas', false, 'Aún no publicadas']]),
    ...visibles.filter(m => cuenta(m, ed)).map(m => [m.nombre, hecho.has(m.id), hecho.has(m.id) ? 'Descargado' : 'Pendiente']),
    ...[...examenes, ...tareas].filter(x => cuenta(x, ed)).map(x => {
      const n = ent[x.id]?.grade;
      return [x.title, n != null && n >= NOTA_MIN, n != null ? 'Nota ' + n : ent[x.id] ? 'Por calificar' : 'Pendiente'];
    })
  ];
  const listo = ins.certManual === true || (sesiones.length > 0 && requisitos.every(r => r[1]));
  return { ins, ed, sesiones, material: visibles, simulacros, intentos, examenes, tareas, hecho, ent, requisitos, listo };
}
const anotar = (ed, itemId) => db.set(`downloads/${ed.id}_${yo.uid}_${itemId}`, { uid: yo.uid, editionId: ed.id, itemId, cuando: hoy() });

async function aula(insId) {
  const d = await datosAlumno(insId), { ed } = d, info = infoCurso(ed.courseName);
  const item = (titulo, sub, derecha, n = '') => `<div class="item">${n ? `<span class="num">${n}</span>` : ''}<div><b>${esc(titulo)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div>${derecha}</div>`;
  const sesiones = d.sesiones.map(s => {
    const vigente = hoy() < s.vence;
    return item(s.title, vigente ? `Disponible hasta el ${fecha(s.vence)}${s.codigo ? ' · Código: ' + s.codigo : ''}` : '',
      boton('video', vigente ? 'Descargar video' : 'Ya no disponible', s.id, '', !vigente));
  }).join('');
  const lado = [claseViva(ed),
    info.logros.length ? `<div class="panel"><b>Lo que lograrás</b><ul>${info.logros.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '',
    info.docente ? `<div class="panel"><b>Tu docente</b><p>${esc(info.docente.nombre)}</p><small>${esc(info.docente.resena)}</small></div>` : '',
    `<div class="panel"><b>Tu certificado</b>${progreso(d.requisitos.filter(r => r[1]).length, d.requisitos.length)}<p>${boton('avance', 'Ver mi avance', '', 'sec')}</p></div>`].join('');
  pintar(banda(`${ed.courseName} · ${ed.name}`, info.lema || ed.courseName, info.modulos.length ? `${info.modulos.length} módulos · clases en vivo y grabadas` : '',
      info.portada ? `<img class="portada-mini" src="${info.portada}" alt="">` : '') +
    `<div class="caja">${boton('volver', 'Volver a mis cursos', '', 'enlace')}<div class="dos"><div>
    <h2>Clases grabadas</h2>${sesiones || '<p class="vacio">Las grabaciones aparecen aquí después de cada clase.</p>'}
    <h2>Material del curso</h2>${d.material.map(m => item(m.nombre, '', boton('material', 'Descargar', m.id, 'sec'))).join('') || '<p class="vacio">Sin material todavía.</p>'}
    ${d.simulacros.length ? '<h2>Simulacro de examen</h2>' : ''}${d.simulacros.map(x => {
      const hechos = d.intentos.filter(i => i.examId === x.id);
      const mejor = hechos.length ? Math.max(...hechos.map(i => porcentaje(i.aciertos, x.preguntas.length))) : null;
      return item(x.title, `${x.preguntas.length} preguntas · ${x.minutos} minutos · apruebas con ${x.minimo}%${mejor != null ? ` · Tu mejor nota: ${mejor}%` : ''}`,
        `<span class="botones">${hechos.length ? boton('revision', 'Ver respuestas', x.id, 'sec') : ''}${boton('simular', hechos.length ? 'Intentar otra vez' : 'Dar simulacro', x.id, 'cta')}</span>`);
    }).join('')}
    ${d.examenes.length + d.tareas.length ? '<h2>Evaluaciones</h2>' : ''}
    ${d.examenes.map(x => item(x.title, '', d.ent[x.id] ? `<span>${esc(d.ent[x.id].grade != null ? 'Nota ' + d.ent[x.id].grade : 'Enviado')}</span>` : boton('rendir', 'Rendir', x.id, 'sec'))).join('')}
    ${d.tareas.map(x => item(x.title, d.ent[x.id]?.comment || '', d.ent[x.id]?.grade != null ? `<span>${esc('Nota ' + d.ent[x.id].grade)}</span>` : boton('tarea', d.ent[x.id] ? 'Reemplazar' : 'Entregar', x.id, 'sec'))).join('')}
    ${info.modulos.length ? '<h2>Temario</h2>' : ''}${info.modulos.map(([a, t], n) => item(a, t, '', '0' + (n + 1))).join('')}
    </div><div>${lado}</div></div></div>`, {
    volver: misCursos,
    video: async id => {
      const s = d.sesiones.find(x => x.id === id);
      window.open(s.enlace, '_blank', 'noopener');
      await anotar(ed, id);
    },
    material: async id => { await bajarArchivo('materials/' + id); await anotar(ed, id); },
    simular: id => simulacro(insId, ed, d.simulacros.find(x => x.id === id)),
    revision: id => resultado(insId, ed, d.simulacros.find(x => x.id === id), d.intentos.filter(i => i.examId === id).pop().respuestas),
    rendir: id => rendir(insId, ed, d.examenes.find(x => x.id === id)),
    tarea: id => entregar(insId, ed, d.tareas.find(x => x.id === id)),
    avance: () => avance(insId)
  }, true);
}

function rendir(insId, ed, ex) {
  pintar(`<h1>${esc(ex.title)}</h1><p class="aviso">Un solo intento.</p>` + ex.preguntas.map((p, i) =>
    `<h2>${i + 1}. ${esc(p.texto)}</h2>` + p.opciones.map((o, j) => `<label class="card"><span><input type="radio" name="p${i}" value="${j}">${esc(o)}</span></label>`).join('')).join('') +
    `<nav>${boton('enviar', 'Enviar examen')}${boton('volver', 'Cancelar', '', 'sec')}</nav>`, {
    volver: () => aula(insId),
    enviar: async () => {
      const respuestas = ex.preguntas.map((_, i) => { const r = $(`input[name=p${i}]:checked`); return r ? Number(r.value) : -1; });
      if (respuestas.includes(-1)) throw new Error('Responde todas las preguntas.');
      if (!confirm('¿Enviar el examen?')) return;
      await db.set(`submissions/${ed.id}_${yo.uid}_${ex.id}`, { uid: yo.uid, editionId: ed.id, itemId: ex.id, clase: 'examen', respuestas, cuando: hoy() });
      aula(insId);
    }
  });
}

const porcentaje = (aciertos, total) => Math.round(100 * aciertos / total);
const claves = p => [].concat(p.correcta ?? []);
const acierta = (p, r) => String([].concat(r).filter(x => x >= 0).sort()) === String([...claves(p)].sort());

const leidas = r => typeof r === 'string' ? r.split(',').map(Number) : r;

// ---------- simulacro: sin límite de intentos, nota y explicación al terminar ----------
function simulacro(insId, ed, ex) {
  const fin = hoy() + ex.minutos * 60000;
  // Firestore no admite listas dentro de listas: varias marcas se guardan como texto "0,1,2".
  const marcadas = () => ex.preguntas.map((p, i) => { const r = [...document.querySelectorAll(`input[name=p${i}]:checked`)].map(x => Number(x.value)); return !r.length ? -1 : claves(p).length > 1 ? r.join(',') : r[0]; });
  const faltantes = () => marcadas().filter(r => r === -1).length;
  let enviado = false;
  const terminar = async () => {
    if (enviado) return;
    enviado = true;
    const respuestas = marcadas(), aciertos = ex.preguntas.filter((p, i) => acierta(p, leidas(respuestas[i]))).length;
    const itemId = `${ex.id}-${nuevoId()}`;
    try { await db.set(`submissions/${ed.id}_${yo.uid}_${itemId}`, { uid: yo.uid, editionId: ed.id, itemId, examId: ex.id, clase: 'simulacro', respuestas, aciertos, cuando: hoy() }); }
    catch (err) { enviado = false; throw err; }
    resultado(insId, ed, ex, respuestas);
  };
  pintar(`<div class="cronometro"><b id="tiempo"></b><span id="cuenta">0 de ${ex.preguntas.length} respondidas</span></div><h1>${esc(ex.title)}</h1>` +
    ex.preguntas.map((p, i) => `<fieldset class="pregunta"><legend>${i + 1}. ${esc(p.texto)}</legend>${claves(p).length > 1 ? '<small>Marca todas las que correspondan.</small>' : ''}${p.opciones.map((o, j) => `<label class="opc"><input type="${claves(p).length > 1 ? 'checkbox' : 'radio'}" name="p${i}" value="${j}"><span>${esc(o)}</span></label>`).join('')}</fieldset>`).join('') +
    `<nav>${boton('enviar', 'Terminar y ver mi nota', '', 'cta')}${boton('volver', 'Salir sin guardar', '', 'sec')}</nav>`, {
    volver: () => { if (confirm('¿Salir? Este intento no se guardará.')) return aula(insId); },
    enviar: async () => {
      const faltan = faltantes();
      if (confirm(faltan ? `Te faltan ${faltan} preguntas. ¿Terminar igual?` : '¿Terminar el simulacro?')) await terminar();
    }
  });
  const marcar = () => {
    const s = Math.max(0, Math.round((fin - hoy()) / 1000));
    if (!$('#tiempo')) return clearInterval(reloj);
    $('#tiempo').textContent = `Tiempo: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    if (!s) { clearInterval(reloj); terminar().catch(() => alert('No se pudo guardar. Revisa tu internet y presiona Terminar.')); }
  };
  document.querySelectorAll('.pregunta input').forEach(r => r.addEventListener('change', () => { $('#cuenta').textContent = `${ex.preguntas.length - faltantes()} de ${ex.preguntas.length} respondidas`; }));
  marcar(); reloj = setInterval(marcar, 1000);
}

function resultado(insId, ed, ex, respuestas) {
  const total = ex.preguntas.length, aciertos = ex.preguntas.filter((p, i) => acierta(p, leidas(respuestas[i]))).length;
  const texto = (p, r) => [].concat(r).map(j => p.opciones[j]).filter(Boolean).join(' · ');
  const nota = porcentaje(aciertos, total), aprobado = nota >= ex.minimo;
  pintar(`<div class="nota-final ${aprobado ? 'ok' : ''}"><b>${nota}%</b><div><h1>${aprobado ? '¡Aprobado!' : 'Todavía no'}</h1><p>Acertaste ${aciertos} de ${total}. Se aprueba con ${ex.minimo}%.</p></div></div>
    <nav>${boton('otra', 'Intentar otra vez', '', 'cta')}${boton('volver', 'Volver al curso', '', 'sec')}</nav><h2>Revisión de tus respuestas</h2>` +
    ex.preguntas.map((p, i) => {
      const bien = acierta(p, leidas(respuestas[i]));
      return `<div class="revisada ${bien ? 'ok' : 'mal'}"><b>${i + 1}. ${esc(p.texto)}</b><p>Tu respuesta: ${esc(texto(p, leidas(respuestas[i])) || 'Sin responder')} — <em>${bien ? 'Correcta' : 'Incorrecta'}</em></p>${bien ? '' : `<p>Respuesta correcta: ${esc(texto(p, p.correcta))}</p>`}${p.explicacion ? `<small>${esc(p.explicacion)}</small>` : ''}</div>`;
    }).join(''), {
    otra: () => simulacro(insId, ed, ex),
    volver: () => aula(insId)
  });
}

function entregar(insId, ed, t) {
  const ruta = `submissions/${ed.id}_${yo.uid}_${t.id}`;
  const base = { uid: yo.uid, editionId: ed.id, itemId: t.id, clase: 'tarea', cuando: hoy() };
  pintar(`<h1>${esc(t.title)}</h1><p class="aviso">${esc(t.indicaciones)}</p>
    <input type="file" id="archivo"><input id="enlace" placeholder="O pega un enlace de Drive (https://...)">
    <nav>${boton('enviar', 'Enviar tarea')}${boton('volver', 'Cancelar', '', 'sec')}</nav>`, {
    volver: () => aula(insId),
    enviar: async () => {
      const file = $('#archivo').files[0], enlace = val('enlace');
      if (file) await guardarArchivo(ruta, file, base);
      else if (soloWeb(enlace)) await db.set(ruta, { ...base, enlace });
      else throw new Error('Elige un archivo o pega un enlace que empiece con https://');
      aula(insId);
    }
  });
}

async function avance(insId) {
  const d = await datosAlumno(insId);
  pintar(banda(d.ed.courseName, 'Mi avance', d.listo ? 'Tu certificado está listo.' : d.sesiones.length ? 'Completa lo pendiente para habilitar tu certificado.' : 'Tu certificado se habilita cuando se publiquen las clases grabadas y las descargues.') +
    `<div class="caja">${tabla(['Requisito', 'Estado'], d.requisitos.map(r => [esc(r[0]), `<span class="estado ${r[1] ? 'ok' : ''}">${esc(r[2])}</span>`]))}
    <br><nav>${boton('cert', 'Descargar certificado', '', 'cta', !d.listo)}${boton('volver', 'Volver al curso', '', 'sec')}</nav></div>`, {
    volver: () => aula(insId),
    cert: () => certificado(yo.name, d.ed)
  }, true);
}

async function certificado(nombre, ed) {
  const imagen = async ruta => {
    const blob = await (await fetch(ruta)).blob(), bmp = await createImageBitmap(blob);
    return { datos: new Uint8Array(await blob.arrayBuffer()), alto: bmp.height / bmp.width };
  };
  const [marca, sello] = await Promise.all([imagen('marca.png'), imagen('sello.png')]);
  const pdf = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const linea = (t, y, tam, estilo = 'normal', color = '#1E293B') => {
    pdf.setFont('helvetica', estilo); pdf.setFontSize(tam); pdf.setTextColor(color);
    pdf.text(t, 184, y, { align: 'center', maxWidth: 200 });
  };
  pdf.setFillColor('#0B1120'); pdf.rect(0, 0, 70, 210, 'F');
  pdf.setFillColor('#D97706'); pdf.rect(70, 0, 3, 210, 'F');
  pdf.addImage(marca.datos, 'PNG', 13, 24, 44, 44 * marca.alto);
  pdf.addImage(sello.datos, 'PNG', 16, 146, 38, 38 * sello.alto);
  linea('ETRAZIA ACADEMY', 36, 11, 'bold', '#B87333');
  linea('CERTIFICADO DE FINALIZACIÓN', 52, 26, 'bold', '#0B1120');
  linea('Otorgado a', 72, 13);
  pdf.setFont('helvetica', 'bold');
  let tam = 30;
  while (tam > 10 && pdf.setFontSize(tam).getTextWidth(nombre) > 180) tam--;
  linea(nombre, 91, tam, 'bold', '#D97706');
  pdf.setDrawColor('#CBD5E1'); pdf.setLineWidth(.4); pdf.line(104, 99, 264, 99);
  linea('por completar el programa', 112, 13); linea(ed.courseName, 124, 19, 'bold', '#0B1120');
  const horas = infoCurso(ed.courseName).horas;
  linea(`Edición ${ed.name}${horas ? ` · ${horas} horas` : ''} · Emitido el ${fecha(hoy())}`, 140, 11, 'normal', '#64748B');
  pdf.setDrawColor('#1E293B'); pdf.setLineWidth(.3); pdf.line(144, 172, 224, 172);
  linea('Italo Amaya', 179, 12, 'bold'); linea('Founder y CEO de Etrazia', 185, 11, 'normal', '#64748B');
  linea('Escala para trascender.', 199, 9, 'italic', '#64748B');
  pdf.save('Certificado Etrazia.pdf');
}

// ---------- administrador ----------
const menu = activo => `<nav class="pestanas">${[['mCursos', 'Cursos'], ['mAlumnos', 'Alumnos'], ['mReportes', 'Reportes']].map(([a, t]) => boton(a, t, '', a === activo ? '' : 'sec')).join('')}</nav>`;
// Misma portada y mismo ancho que la vista del alumno.
const panel = (titulo, texto, cuerpo, mapa, activo = 'mCursos', extra = '') =>
  pintar(banda('Panel de administración', titulo, texto, extra || '<img class="sello-banda" src="sello.png" alt="">') +
    `<div class="caja">${activo ? menu(activo) : ''}${cuerpo}</div>`, mapa, true);
const bloque = (titulo, cuerpo) => `<section class="bloque"><h2>${esc(titulo)}</h2>${cuerpo}</section>`;
const cifras = lista => `<div class="cifras">${lista.map(([n, t]) => `<div><b>${n}</b><small>${t}</small></div>`).join('')}</div>`;
const nav = () => ({ mCursos: adminCursos, mAlumnos: adminAlumnos, mReportes: () => reportes() });

// ---------- carga de la carpeta con todos los cursos ----------
const llano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[_\s-]+/g, ' ').trim();
const tituloArchivo = n => n.replace(/\.[^.]+$/, '').replace(/[ _-]*V\d{5,6}[A-Z]?([ _-]*SP)?$/i, '').replace(/_/g, ' ').trim();
// El examen de muestra trae las respuestas: nunca se marca solo.
// Los PowerPoint y el material del trainer son del instructor: tampoco se marcan.
const paraAlumno = n => /\.pdf$/i.test(n) && /material|manual|syllabus|silabo|condiciones|guide|guia/.test(llano(n)) && !/trainer|sample|muestra|respuesta|answer/.test(llano(n));
const buscarCurso = (cursos, nombre) => cursos.find(c => llano(c.name) === llano(nombre));
// La carpeta "Customer Experience Strategist" corresponde al curso "Customer Experience".
const emparejar = (cursos, nombre) => buscarCurso(cursos, nombre) || cursos.filter(c => !llano(c.name).startsWith('prueba') && llano(nombre).includes(llano(c.name))).sort((a, b) => b.name.length - a.name.length)[0];
function agruparCarpeta(archivos, cursos) {
  const utiles = [...archivos].filter(f => /\.(pdf|docx?|pptx?)$/i.test(f.name) && !/^[.~]/.test(f.name));
  // Con una subcarpeta por curso, el nombre es el segundo tramo; si eligió un solo curso, es el primero.
  const hondo = utiles.some(f => f.webkitRelativePath.split('/').length > 2);
  const grupos = new Map();
  for (const f of utiles) {
    const tramos = f.webkitRelativePath.split('/');
    if (hondo && tramos.length < 3) continue;
    const carpeta = tramos[hondo ? 1 : 0];
    if (!grupos.has(carpeta)) grupos.set(carpeta, []);
    grupos.get(carpeta).push(f);
  }
  return [...grupos].sort((a, b) => a[0].localeCompare(b[0])).map(([carpeta, files]) => {
    const igual = emparejar(cursos, carpeta);
    return { nombre: igual?.name || carpeta.replace(/_/g, ' ').trim(), existe: !!igual, files };
  });
}
function vistaPrevia(grupos) {
  return grupos.map((g, i) => `<fieldset class="grupo"><label>Curso ${g.existe ? '(ya existe)' : '(se creará)'}<input class="g-nombre" data-g="${i}" value="${esc(g.nombre)}"></label>
    ${g.files.map((f, j) => {
      const grande = f.size > LIMITE_MATERIAL;
      return `<label class="fila-arch"><input type="checkbox" data-f="${i}-${j}" ${!grande && paraAlumno(f.name) ? 'checked' : ''} ${grande ? 'disabled' : ''}><span>${esc(f.name)} <small>${(f.size / 1048576).toFixed(1)} MB${grande ? ' · supera 25 MB' : ''}</small></span></label>`;
    }).join('')}</fieldset>`).join('');
}
async function subirCarpeta(grupos, aviso) {
  const elegidos = grupos.flatMap((g, i) => g.files.map((f, j) => ({ f, i })).filter((x, j) => $(`[data-f="${i}-${j}"]`).checked));
  if (!elegidos.length) throw new Error('Marca al menos un archivo.');
  const nombres = grupos.map((g, i) => $(`[data-g="${i}"]`).value.trim());
  if (elegidos.some(x => !nombres[x.i])) throw new Error('Falta el nombre de un curso.');
  const cursos = await db.list('courses'), fallos = [];
  let subidos = 0, repetidos = 0, nuevos = 0, n = 0;
  for (const { f, i } of elegidos) {
    aviso(`Subiendo ${++n} de ${elegidos.length}: ${f.name}. No cierres esta página.`);
    try {
      let curso = buscarCurso(cursos, nombres[i]);
      if (!curso) {
        curso = { id: nuevoId(), name: nombres[i] };
        await db.set('courses/' + curso.id, { name: curso.name, companyId: EMPRESA });
        cursos.push(curso); nuevos++;
      }
      const previo = (await db.list('materials', 'courseId', curso.id)).find(m => m.archivo === f.name);
      // Si una carga anterior quedó a medias, falta su última parte y se vuelve a subir.
      if (previo && previo.completo !== false && await db.get(`materials/${previo.id}/parts/${previo.partes - 1}`)) { repetidos++; continue; }
      await guardarArchivo('materials/' + (previo?.id || nuevoId()), f, { creado: previo ? previo.creado || 0 : hoy(), courseId: curso.id, nombre: tituloArchivo(f.name), companyId: EMPRESA }, LIMITE_MATERIAL);
      subidos++;
    } catch (e) { fallos.push(`${f.name} (${e.message})`); }
  }
  return `Listo: ${subidos} archivos subidos, ${nuevos} cursos nuevos${repetidos ? `, ${repetidos} que ya estaban` : ''}.${fallos.length ? ' No subieron: ' + fallos.join('; ') : ''}`;
}

const preguntaValida = p => p?.texto && Array.isArray(p.opciones) && p.opciones.length > 1 && claves(p).length && claves(p).every(c => Number.isInteger(c) && c >= 0 && c < p.opciones.length);
const simulacroValido = x => x?.title && x.minutos > 0 && x.minimo > 0 && Array.isArray(x.preguntas) && x.preguntas.length && x.preguntas.every(preguntaValida);
const guardarSimulacro = (courseId, x) => db.set('exams/' + nuevoId(), { courseId, practica: true, title: x.title, minutos: x.minutos, minimo: x.minimo, preguntas: x.preguntas });
// Un solo archivo con los simulacros de varios cursos; cada uno trae el nombre de su curso.
async function subirSimulacros(file, aviso) {
  let lista;
  try { lista = JSON.parse(await file.text()); } catch { throw new Error('El archivo no se pudo leer.'); }
  if (!Array.isArray(lista) || !lista.length || !lista.every(x => x.curso && simulacroValido(x))) throw new Error('El archivo no tiene el formato de los simulacros.');
  const cursos = await db.list('courses');
  let cargados = 0, repetidos = 0, n = 0;
  for (const x of lista) {
    aviso(`Cargando simulacro ${++n} de ${lista.length}: ${x.curso}`);
    let curso = emparejar(cursos, x.curso);
    if (!curso) {
      curso = { id: nuevoId(), name: x.curso };
      await db.set('courses/' + curso.id, { name: curso.name, companyId: EMPRESA });
      cursos.push(curso);
    }
    if ((await db.list('exams', 'courseId', curso.id)).some(e => e.practica)) { repetidos++; continue; }
    await guardarSimulacro(curso.id, x); cargados++;
  }
  return `Listo: ${cargados} simulacros cargados${repetidos ? `, ${repetidos} cursos ya tenían el suyo` : ''}.`;
}

async function adminCursos() {
  const [cursos, eds, alumnos] = await Promise.all([db.list('courses'), db.list('editions'), db.list('users', 'role', 'alumno')]);
  const tarjeta = c => {
    const info = infoCurso(c.name), n = eds.filter(e => e.courseId === c.id).length;
    return `<article class="ficha">${info.portada ? `<img src="${info.portada}" alt="">` : '<div class="sin-portada"></div>'}<div><h3>${esc(c.name)}</h3><small>${n} ${n === 1 ? 'edición' : 'ediciones'}</small>
      <p class="botones">${boton('editar', 'Editar material', c.id)}${boton('nuevaEd', 'Nueva edición', c.id, 'sec')}</p></div></article>`;
  };
  let grupos = [];
  panel('Tus cursos', 'Material, ediciones y alumnos de Etrazia Academy.',
    cifras([[cursos.length, 'Cursos'], [eds.length, 'Ediciones'], [alumnos.length, 'Alumnos']]) +
    bloque('Cargar carpeta de cursos', `<p class="nota">Elige tu carpeta principal, con una subcarpeta por curso. Antes de subir verás la lista.</p>
      <input type="file" id="carpeta" webkitdirectory multiple><div id="previa"></div><p id="hecho" class="estado ok"></p>`) +
    bloque('Cargar simulacros de varios cursos', `<p class="nota">Elige el archivo "Simulacros Etrazia".</p>
      <input type="file" id="varios" accept=".json">${boton('subirVarios', 'Cargar simulacros')}<p id="hechoSim" class="estado ok"></p>`) +
    `<h2>Cursos</h2><div class="rejilla">${cursos.map(tarjeta).join('') || '<p class="vacio">Aún no hay cursos.</p>'}</div>
    <h2>Ediciones</h2>${eds.sort((a, b) => a.start - b.start).map(e => card(`${e.courseName} · ${e.name}`, boton('abrir', 'Abrir', e.id), 'Inicia el ' + fecha(e.start))).join('') || '<p class="vacio">Sin ediciones.</p>'}
    ${bloque('Nuevo curso', `<input id="curso" placeholder="Nombre del curso">${boton('crear', 'Nuevo curso')}`)}`, {
    ...nav(), editar: materialCurso, abrir: edicion,
    subirTodo: async () => {
      const resumen = await subirCarpeta(grupos, t => { $('#hecho').textContent = t; });
      await adminCursos(); $('#hecho').textContent = resumen;
    },
    subirVarios: async () => {
      const file = $('#varios').files[0];
      if (!file) throw new Error('Elige el archivo de simulacros.');
      $('#hechoSim').textContent = await subirSimulacros(file, t => { $('#hechoSim').textContent = t; });
    },
    crear: async () => {
      if (!val('curso')) throw new Error('Escribe el nombre.');
      await db.set('courses/' + nuevoId(), { name: val('curso'), companyId: EMPRESA }); adminCursos();
    },
    nuevaEd: id => {
      const c = cursos.find(x => x.id === id);
      panel(c.name, 'Nueva edición', bloque('Datos de la edición', `<input id="nombre" placeholder="Nombre, por ejemplo Enero 2027"><input id="inicio" type="date">${boton('guardar', 'Crear edición')}`), {
        ...nav(), guardar: async () => {
          if (!val('nombre') || !val('inicio')) throw new Error('Completa nombre y fecha.');
          await db.set('editions/' + nuevoId(), { courseId: c.id, courseName: c.name, name: val('nombre'), start: new Date(val('inicio') + 'T12:00').getTime(), instructorId: '', companyId: EMPRESA });
          adminCursos();
        }
      });
    }
  });
  $('#carpeta').onchange = e => {
    grupos = agruparCarpeta(e.target.files, cursos);
    $('#previa').innerHTML = grupos.length ? vistaPrevia(grupos) + boton('subirTodo', 'Subir lo marcado') : '<p class="vacio">No encontré archivos PDF, Word o PowerPoint.</p>';
    $('#hecho').textContent = '';
  };
}

async function materialCurso(courseId) {
  const curso = await db.get('courses/' + courseId);
  const [mat, exs, tas] = await Promise.all(['materials', 'exams', 'tasks'].map(c => db.list(c, 'courseId', courseId)));
  const fila = (col, x, nombre) => card(x.completo === false ? `${nombre} (subida incompleta: borra y vuelve a subir)` : nombre, boton('borrar', 'Borrar', `${col}/${x.id}`, 'sec'));
  const info = infoCurso(curso.name);
  panel(curso.name, 'Material, simulacro y evaluaciones del curso.',
    bloque('Archivos', `${mat.map(m => fila('materials', m, m.nombre)).join('')}
      <input type="file" id="archivo"><input id="enlace" placeholder="O enlace de Drive (https://...)"><input id="nombre" placeholder="Nombre que verá el alumno">${boton('subir', 'Subir archivo')}`) +
    bloque('Simulacro', `<p class="nota">El alumno lo da las veces que quiera y ve su nota al momento. Sube el archivo (.json) o pega su contenido.</p>
      <input type="file" id="simulacro" accept=".json"><textarea id="pegado" rows="2" placeholder="O pega aquí el contenido del simulacro"></textarea>${boton('importar', 'Cargar simulacro')}<p id="hecho" class="estado ok"></p>`) +
    bloque('Exámenes y tareas', `${exs.map(x => fila('exams', x, x.title)).join('')}${tas.map(x => fila('tasks', x, x.title)).join('')}
      <nav>${boton('examen', 'Nuevo examen', '', 'sec')}${boton('tareaN', 'Nueva tarea', '', 'sec')}</nav>`), {
    ...nav(),
    subir: async () => {
      const file = $('#archivo').files[0], enlace = val('enlace'), id = nuevoId();
      const nombre = val('nombre') || file?.name;
      if (file) await guardarArchivo('materials/' + id, file, { creado: hoy(), courseId, nombre, companyId: EMPRESA }, LIMITE_MATERIAL);
      else if (soloWeb(enlace) && nombre) await db.set('materials/' + id, { creado: hoy(), courseId, nombre, enlace, companyId: EMPRESA });
      else throw new Error('Elige un archivo, o pega un enlace con https:// y ponle nombre.');
      materialCurso(courseId);
    },
    borrar: async ruta => {
      if (!confirm('¿Borrar?')) return;
      const d = await db.get(ruta);
      for (let i = 0; i < (d.partes || 0); i++) await db.del(`${ruta}/parts/${i}`);
      await db.del(ruta); materialCurso(courseId);
    },
    importar: async () => {
      const file = $('#simulacro').files[0], pegado = val('pegado');
      if (!file && !pegado) throw new Error('Elige el archivo del simulacro o pega su contenido.');
      let x;
      try { x = JSON.parse(file ? await file.text() : pegado); } catch { throw new Error('El archivo no se pudo leer.'); }
      if (!simulacroValido(x)) throw new Error('El archivo no tiene el formato del simulacro.');
      await guardarSimulacro(courseId, x);
      await materialCurso(courseId); $('#hecho').textContent = `Simulacro cargado: ${x.preguntas.length} preguntas.`;
    },
    examen: () => nuevoExamen(courseId, () => materialCurso(courseId)),
    tareaN: () => panel(curso.name, 'Nueva tarea', bloque('Datos de la tarea', `<input id="titulo" placeholder="Título"><textarea id="indic" rows="5" placeholder="Indicaciones"></textarea>${boton('guardar', 'Publicar tarea')}`), {
      ...nav(), guardar: async () => {
        if (!val('titulo')) throw new Error('Escribe el título.');
        await db.set('tasks/' + nuevoId(), { creado: hoy(), courseId, title: val('titulo'), indicaciones: val('indic') }); materialCurso(courseId);
      }
    })
  });
}

function nuevoExamen(courseId, volver) {
  const preguntas = [], correctas = [];
  let titulo = '';
  const leer = () => {
    titulo = val('titulo');
    const texto = val('pregunta');
    const ops = [...document.querySelectorAll('.opcion')].map((o, i) => ({ t: o.value.trim(), ok: $(`input[name=ok][value="${i}"]`).checked })).filter(o => o.t);
    if (!texto && !ops.length) return;
    if (!texto || ops.length < 2 || !ops.some(o => o.ok)) throw new Error('Completa la pregunta, al menos dos opciones y marca la correcta.');
    preguntas.push({ texto, opciones: ops.map(o => o.t) }); correctas.push(ops.findIndex(o => o.ok));
  };
  const opcion = i => `<div class="card"><input type="radio" name="ok" value="${i}" aria-label="Correcta"><input class="opcion" placeholder="Opción ${i + 1}"></div>`;
  const form = () => panel('Nuevo examen', 'Marca la opción correcta de cada pregunta.', `<p>${preguntas.length} preguntas guardadas</p><input id="titulo" placeholder="Título" value="${esc(titulo)}">
    <input id="pregunta" placeholder="Pregunta"><div id="ops">${opcion(0)}${opcion(1)}</div>
    <nav>${boton('opcion', 'Agregar opción', '', 'sec')}${boton('otra', 'Agregar pregunta', '', 'sec')}${boton('publicar', 'Publicar examen')}${boton('volver', 'Cancelar', '', 'sec')}</nav>`, {
    volver, opcion: () => $('#ops').insertAdjacentHTML('beforeend', opcion(document.querySelectorAll('.opcion').length)),
    otra: () => { leer(); form(); },
    publicar: async () => {
      leer();
      if (!titulo || !preguntas.length) throw new Error('Falta el título o las preguntas.');
      const id = nuevoId();
      await db.set('examKeys/' + id, { correctas });
      await db.set('exams/' + id, { creado: hoy(), courseId, title: titulo, preguntas });
      volver();
    }
  }, '');
  form();
}

async function edicion(id) {
  const ed = await db.get('editions/' + id);
  const [ses, users] = await Promise.all([db.list(`editions/${id}/sessions`), db.list('users')]);
  const inst = users.filter(u => u.role === 'instructor');
  const tope = desde => { const d = new Date(desde); d.setMonth(d.getMonth() + 2); d.setHours(23, 59, 59, 999); return d.getTime(); };
  const dia = ms => new Date(ms).toLocaleDateString('en-CA');
  let editando = null;
  panel(ed.courseName, `Edición ${ed.name} · inicia el ${fecha(ed.start)}`,
    bloque('Clases en vivo', `<input id="horario" placeholder="Días y hora, por ejemplo: martes y jueves, 7 pm" value="${esc(ed.horario)}"><input id="zoom" placeholder="Enlace de Zoom de la clase en vivo (https://...)" value="${esc(ed.zoom)}">${boton('vivo', 'Guardar clase en vivo')}`) +
    bloque('Sesión grabada', `<input id="titulo" placeholder="Título de la sesión"><input id="enlace" placeholder="Enlace de la grabación en Zoom (https://...)"><input id="codigo" placeholder="Código de acceso (si tiene)">
      <small>Disponible hasta</small><input id="vence" type="date" value="${dia(tope(hoy()))}">${boton('guardar', 'Guardar sesión')}`) +
    bloque('Sesiones publicadas', ses.sort((a, b) => a.creado - b.creado).map(s => card(s.title, boton('editar', 'Editar', s.id, 'sec') + ' ' + boton('borrar', 'Borrar', s.id, 'sec'), 'Hasta el ' + fecha(s.vence))).join('') || '<p class="vacio">Sin sesiones.</p>') +
    bloque('Instructor', `<select id="inst"><option value="">Sin asignar</option>${inst.map(u => `<option value="${esc(u.id)}" ${u.id === ed.instructorId ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select>${boton('asignar', 'Asignar')}
      <input id="iNombre" placeholder="Nombre de un instructor nuevo"><input id="iCorreo" type="email" placeholder="Su correo">${boton('altaInst', 'Registrar instructor', '', 'sec')}`) +
    bloque('Evaluaciones', boton('revisar', 'Revisar entregas', '', 'sec')) +
    bloque('Borrar edición', `<p class="suave">Solo se puede borrar una edición sin alumnos inscritos. El curso, su material y sus simulacros no se borran.</p>${boton('borrarEd', 'Borrar esta edición', '', 'mini rojo')}`), {
    ...nav(),
    borrarEd: async () => {
      const inscritos = (await db.list('enrollments', 'editionId', id)).length;
      if (inscritos) return alert(`No se puede borrar: hay ${inscritos} alumno(s) inscrito(s). Retíralos primero con "Quitar" en Alumnos.`);
      if (!confirm(`¿Borrar la edición ${ed.courseName} · ${ed.name}? No se puede deshacer.`)) return;
      for (const s of ses) { await db.del(`editions/${id}/sessions/${s.id}/secreto/video`); await db.del(`editions/${id}/sessions/${s.id}`); }
      await db.del('editions/' + id);
      adminCursos();
    },
    vivo: async () => {
      if (val('zoom') && !soloWeb(val('zoom'))) throw new Error('El enlace debe empezar con https://');
      await db.update('editions/' + id, { horario: val('horario'), zoom: val('zoom') }); alert('Guardado.'); edicion(id);
    },
    guardar: async () => {
      if (!val('titulo') || !soloWeb(val('enlace')) || !val('vence')) throw new Error('Completa título, enlace con https:// y fecha.');
      const previa = ses.find(s => s.id === editando);
      const limite = tope(previa?.creado || hoy());
      if (new Date(val('vence') + 'T23:59').getTime() > limite) throw new Error(`El video puede estar disponible como máximo 2 meses: hasta el ${fecha(limite)}.`);
      const ruta = `editions/${id}/sessions/${editando || nuevoId()}`;
      await db.set(ruta, { title: val('titulo'), vence: new Date(val('vence') + 'T23:59').getTime(), creado: previa?.creado || hoy() });
      await db.set(ruta + '/secreto/video', { enlace: val('enlace'), codigo: val('codigo') });
      edicion(id);
    },
    editar: async sid => {
      const s = { ...ses.find(x => x.id === sid), ...await db.get(`editions/${id}/sessions/${sid}/secreto/video`) }; editando = sid;
      $('#titulo').value = s.title; $('#enlace').value = s.enlace; $('#codigo').value = s.codigo; $('#vence').value = new Date(s.vence).toLocaleDateString('en-CA'); $('#titulo').focus();
    },
    borrar: async sid => { if (confirm('¿Borrar la sesión? El video en Zoom se borra aparte.')) { await db.del(`editions/${id}/sessions/${sid}/secreto/video`); await db.del(`editions/${id}/sessions/${sid}`); edicion(id); } },
    asignar: async () => { await db.update('editions/' + id, { instructorId: val('inst') }); alert('Instructor asignado.'); edicion(id); },
    altaInst: async () => { await registrar(val('iCorreo').toLowerCase(), val('iNombre'), 'instructor'); edicion(id); },
    revisar: () => revisar(id, () => edicion(id))
  });
}

async function registrar(correo, nombre, rol) {
  const previo = (await db.list('users', 'email', correo))[0];
  if (previo) {
    if (previo.role !== rol) throw new Error(`Ese correo ya está registrado como ${previo.role === 'admin' ? 'administrador' : previo.role}. Usa otro.`);
    return previo.id;
  }
  if (!correo.includes('@') || !nombre) throw new Error('Escribe nombre y correo.');
  const uid = await auth.createAccount(correo);
  await db.set('users/' + uid, { email: correo, name: nombre, role: rol, companyId: EMPRESA, ...auth.demoExtra });
  await auth.reset(correo);
  return uid;
}

// Pide al Worker el correo de bienvenida. Si falla, la inscripcion queda hecha igual.
async function bienvenida(editionId, uid) {
  if (!correoWorker || demo) return;
  try {
    const r = await fetch(correoWorker, { method: 'POST', headers: { Authorization: 'Bearer ' + await auth.token(), 'Content-Type': 'application/json' }, body: JSON.stringify({ editionId, uid }) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error);
    alert((j.repetido ? 'La bienvenida ya se envió hace unos minutos a ' : 'Bienvenida enviada a ') + j.correo);
  } catch (e) {
    alert('El alumno quedó inscrito, pero no salió el correo de bienvenida: ' + e.message);
  }
}

async function adminAlumnos() {
  const [eds, users, ins] = await Promise.all([db.list('editions'), db.list('users', 'role', 'alumno'), db.list('enrollments')]);
  const edDe = Object.fromEntries(eds.map(e => [e.id, e]));
  const iniciales = n => (n || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
  const fichas = [...users].sort((x, y) => (x.name || '').localeCompare(y.name || '')).map(u => {
    const cursos = ins.filter(i => i.uid === u.id && edDe[i.editionId]).map(i => {
      const e = edDe[i.editionId];
      return `<li><div><b>${esc(e.courseName)}</b><small>${esc(e.name)}</small></div><div class="acc">
        ${correoWorker ? boton('saludar', 'Enviar bienvenida', i.id, 'mini') : ''}${boton('quitar', 'Quitar', i.id, 'mini rojo')}</div></li>`;
    }).join('');
    return `<article class="alumno" data-busca="${esc(llano(u.name + ' ' + u.email))}">
      <header><span class="avatar">${esc(iniciales(u.name))}</span>
        <div class="quien"><b>${esc(u.name)}</b><small>${esc(u.email)}</small></div>
        ${boton('nombre', 'Editar nombre', u.id, 'mini')}${boton('reenviar', 'Reenviar acceso', u.email, 'mini')}</header>
      <ul>${cursos || '<li class="nada">Sin cursos asignados</li>'}</ul></article>`;
  }).join('');
  panel('Alumnos', 'Inscribe y gestiona los accesos.', bloque('Inscribir alumno', `<input id="correo" type="email" placeholder="Correo"><input id="nombre" placeholder="Nombre completo (saldrá en el certificado)">
    <select id="ed">${eds.map(e => `<option value="${esc(e.id)}">${esc(e.courseName + ' · ' + e.name)}</option>`).join('')}</select>${boton('inscribir', 'Inscribir')}`) + bloque(`Inscritos (${users.length})`, users.length ? `<input id="buscar" type="search" placeholder="Buscar por nombre o correo">${fichas}` : '<p>Todavía no hay alumnos.</p>'), {
    ...nav(),
    inscribir: async () => {
      const ed = edDe[val('ed')];
      if (!ed) throw new Error('Primero crea una edición.');
      const uid = await registrar(val('correo').toLowerCase(), val('nombre'), 'alumno');
      const repetido = ins.some(i => i.id === `${ed.id}_${uid}`);
      if (!repetido) await db.set(`enrollments/${ed.id}_${uid}`, { uid, editionId: ed.id, courseId: ed.courseId, certManual: false });
      await db.set(`access/${ed.courseId}_${uid}`, { uid, courseId: ed.courseId });
      if (repetido) { alert('Ya estaba inscrito en esta edición. No se cambió nada.'); return adminAlumnos(); }
      await bienvenida(ed.id, uid);
      adminAlumnos();
    },
    saludar: async id => { const i = ins.find(x => x.id === id); await bienvenida(i.editionId, i.uid); },
    nombre: async id => {
      const n = prompt('Nombre completo (saldrá en el certificado)', users.find(u => u.id === id).name)?.trim();
      if (!n) return;
      await db.update('users/' + id, { name: n }); adminAlumnos();
    },
    reenviar: async c => { await auth.reset(c); alert('Correo enviado.'); },
    quitar: async id => {
      if (!confirm('¿Retirar este curso al alumno?')) return;
      const i = ins.find(x => x.id === id);
      await db.del('enrollments/' + id);
      if (!ins.some(x => x.id !== id && x.uid === i.uid && x.courseId === i.courseId)) await db.del(`access/${i.courseId}_${i.uid}`);
      adminAlumnos();
    }
  }, 'mAlumnos');
  $('#buscar')?.addEventListener('input', () => {
    const q = llano(val('buscar'));
    document.querySelectorAll('.alumno').forEach(f => { f.hidden = !f.dataset.busca.includes(q); });
  });
  $('#correo').addEventListener('change', () => { const u = users.find(x => x.email === val('correo').toLowerCase()); if (u) $('#nombre').value = u.name; });
}

async function reportes(edId) {
  const eds = await db.list('editions');
  const ed = eds.find(e => e.id === edId) || eds[0];
  if (!ed) return panel('Reportes', '', '<p class="vacio">Aún no hay ediciones.</p>', nav(), 'mReportes');
  const [ins, users, ses, mat, exs, tas, baj, ent] = await Promise.all([
    db.list('enrollments', 'editionId', ed.id), db.list('users'), db.list(`editions/${ed.id}/sessions`),
    db.list('materials', 'courseId', ed.courseId), db.list('exams', 'courseId', ed.courseId), db.list('tasks', 'courseId', ed.courseId),
    db.list('downloads', 'editionId', ed.id), db.list('submissions', 'editionId', ed.id)]);
  const datos = ins.map(i => {
    const u = users.find(x => x.id === i.uid) || { name: '?' };
    const bajo = new Set(baj.filter(b => b.uid === i.uid).map(b => b.itemId));
    const exigido = mat.filter(m => m.completo !== false && cuenta(m, ed));
    const notas = [...exs.filter(x => !x.practica), ...tas].filter(x => cuenta(x, ed)).map(x => ent.find(s => s.uid === i.uid && s.itemId === x.id)?.grade);
    const nv = ses.filter(s => bajo.has(s.id)).length, nm = exigido.filter(m => bajo.has(m.id)).length;
    const ok = i.certManual || (ses.length > 0 && nv === ses.length && nm === exigido.length && notas.every(n => n != null && n >= NOTA_MIN));
    return { id: i.id, fila: [u.name, u.ingreso ? 'Sí' : 'No', `${nv} de ${ses.length}`, `${nm} de ${exigido.length}`, notas.map(n => n ?? '-').join(' / ') || '-', ok ? 'Habilitado' : 'Pendiente'], ok };
  });
  const cab = ['Alumno', 'Ingresó', 'Videos', 'Material', 'Notas', 'Certificado'];
  panel('Reportes', 'Avance y certificados por edición.', cifras([[datos.length, 'Inscritos'], [datos.filter(d => d.ok).length, 'Con certificado habilitado']]) + `<select id="ed">${eds.map(e => `<option value="${esc(e.id)}" ${e.id === ed.id ? 'selected' : ''}>${esc(e.courseName + ' · ' + e.name)}</option>`).join('')}</select>
    ${tabla(cab, datos.map(d => [...d.fila.slice(0, 5).map(esc), d.ok ? 'Habilitado' : boton('habilitar', 'Pendiente', d.id, 'sec')]))}<br>${boton('csv', 'Descargar reporte')}`, {
    ...nav(),
    habilitar: async id => { if (confirm('¿Habilitar el certificado a mano?')) { await db.update('enrollments/' + id, { certManual: true }); reportes(ed.id); } },
    csv: () => {
      const celda = v => '"' + String(v).replace(/^[=+\-@](?=.)/, "'$&").replace(/"/g, '""') + '"';
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\ufeff' + [cab, ...datos.map(d => d.fila)].map(f => f.map(celda).join(';')).join('\r\n')], { type: 'text/csv' }));
      a.download = `Reporte ${ed.name}.csv`; a.click();
    }
  }, 'mReportes');
  $('#ed').addEventListener('change', () => reportes($('#ed').value));
}

// ---------- instructor y revisión ----------
async function instructorInicio() {
  const eds = await db.list('editions', 'instructorId', yo.uid);
  pintar(banda('Panel del instructor', 'Mis ediciones') + '<div class="caja">' + (eds.map(e => card(`${e.courseName} · ${e.name}`, boton('revisar', 'Revisar entregas', e.id) + ' ' + boton('examen', 'Nuevo examen', e.courseId, 'sec'))).join('') || '<p class="vacio">Sin ediciones asignadas.</p>') + '</div>', {
    revisar: id => revisar(id, instructorInicio),
    examen: courseId => nuevoExamen(courseId, instructorInicio)
  }, true);
}

async function revisar(edId, volver) {
  const ed = await db.get('editions/' + edId);
  const [ent, exs, tas, ins] = await Promise.all([db.list('submissions', 'editionId', edId), db.list('exams', 'courseId', ed.courseId), db.list('tasks', 'courseId', ed.courseId), db.list('enrollments', 'editionId', edId)]);
  for (const s of ent.filter(s => s.clase === 'examen' && s.grade == null)) {
    const clave = await db.get('examKeys/' + s.itemId);
    if (!clave) continue;
    s.grade = Math.round(20 * clave.correctas.filter((c, i) => s.respuestas[i] === c).length / clave.correctas.length);
    await db.update('submissions/' + s.id, { grade: s.grade });
  }
  const nombres = {};
  for (const i of ins) nombres[i.uid] = (await db.get('users/' + i.uid))?.name;
  const titulo = id => [...exs, ...tas].find(x => x.id === id)?.title || 'Eliminado';
  ent.splice(0, ent.length, ...ent.filter(s => s.clase !== 'simulacro'));
  pintar(banda(ed.courseName, `Entregas · ${ed.name}`) + `<div class="caja"><nav>${boton('volver', 'Volver', '', 'sec')}</nav>` + (ent.map((s, n) => card(
    `${nombres[s.uid] || 'Alumno'} · ${titulo(s.itemId)}`,
    s.clase === 'examen' ? esc('Nota ' + s.grade) : boton('ver', 'Ver archivo', s.id, 'sec'),
    s.clase === 'tarea' && s.grade != null ? 'Nota ' + s.grade : '') +
    (s.clase === 'tarea' ? `<input id="n${n}" type="number" min="0" max="20" placeholder="Nota (0 a 20)" value="${esc(s.grade)}"><input id="c${n}" placeholder="Comentario" value="${esc(s.comment)}">${boton('nota', 'Guardar nota', n)}` : '')).join('') || '<p class="vacio">Aún no hay entregas.</p>') + '</div>', {
    volver,
    ver: id => bajarArchivo('submissions/' + id),
    nota: async n => {
      const g = Number(val('n' + n));
      if (val('n' + n) === '' || g < 0 || g > 20) throw new Error('La nota va de 0 a 20.');
      await db.update('submissions/' + ent[n].id, { grade: g, comment: val('c' + n) });
      revisar(edId, volver);
    }
  }, true);
}
