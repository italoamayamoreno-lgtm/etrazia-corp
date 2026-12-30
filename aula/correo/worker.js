// Aula Etrazia: correo de bienvenida desde contacto@etrazia.com (Zoho Mail).
// Secretos en Cloudflare: ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_CODE (solo la primera vez).
// Almacen KV enlazado con el nombre CORREO.
const PROYECTO = 'etrazia-aula';
const DE = 'contacto@etrazia.com';
const AULA = 'https://etrazia.com/aula/';
const ORIGENES = ['https://italoamayamoreno-lgtm.github.io', 'https://etrazia.com', 'https://www.etrazia.com'];
const CUENTAS = 'https://accounts.zoho.com/oauth/v2/token';
const API = 'https://mail.zoho.com/api/accounts';

class Fallo extends Error { constructor(m, s = 400) { super(m); this.status = s; } }

async function zohoToken(env, datos) {
  const r = await fetch(CUENTAS, { method: 'POST', body: new URLSearchParams({ client_id: env.ZOHO_CLIENT_ID, client_secret: env.ZOHO_CLIENT_SECRET, ...datos }) });
  const j = await r.json();
  if (j.error || !j.access_token) throw new Fallo('Zoho no dio permiso: ' + (j.error || r.status), 502);
  return j;
}

// El permiso de Zoho dura una hora: se guarda 50 minutos para no pedir uno en cada envio.
async function acceso(env) {
  const vigente = await env.CORREO.get('access');
  if (vigente) return vigente;
  const token = await nuevoAcceso(env);
  await env.CORREO.put('access', token, { expirationTtl: 3000 });
  return token;
}

async function nuevoAcceso(env) {
  if (!env.ZOHO_CLIENT_ID || !env.ZOHO_CLIENT_SECRET) throw new Fallo('Faltan los secretos de Zoho en Cloudflare.', 500);
  const guardado = await env.CORREO.get('refresh');
  if (guardado) return (await zohoToken(env, { grant_type: 'refresh_token', refresh_token: guardado })).access_token;
  if (!env.ZOHO_CODE) throw new Fallo('Falta el codigo de Zoho (ZOHO_CODE).', 500);
  const j = await zohoToken(env, { grant_type: 'authorization_code', code: env.ZOHO_CODE.trim() });
  if (!j.refresh_token) throw new Fallo('Zoho no entrego la llave permanente. Genera otro codigo.', 502);
  await env.CORREO.put('refresh', j.refresh_token);
  return j.access_token;
}

async function cuenta(token) {
  const r = await fetch(API, { headers: { Authorization: 'Zoho-oauthtoken ' + token } });
  const j = await r.json();
  const c = (j.data || []).find(x => (x.sendMailDetails || []).some(d => d.fromAddress === DE));
  if (!c) throw new Fallo('Esa cuenta de Zoho no puede enviar como ' + DE + '.', 502);
  return c.accountId;
}

// Lee Firestore con la sesion de quien llama: las reglas deciden que puede ver.
async function leer(ruta, idToken) {
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROYECTO}/databases/(default)/documents/${ruta}`, { headers: { Authorization: 'Bearer ' + idToken } });
  if (!r.ok) throw new Fallo(r.status === 404 ? 'No encontre ' + ruta.split('/')[0] : 'Sin permiso.', r.status === 404 ? 404 : 403);
  const f = (await r.json()).fields || {};
  return Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.stringValue ?? (v.integerValue != null ? Number(v.integerValue) : v.doubleValue)]));
}

function quien(idToken) {
  try {
    const p = JSON.parse(atob(idToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (p.aud !== PROYECTO) throw 0;
    return p.user_id;
  } catch { throw new Fallo('Sesion no valida.', 401); }
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

function plantilla(alumno, ed) {
  const fecha = ed.start ? new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', day: 'numeric', month: 'long', year: 'numeric' }).format(ed.start) : '';
  const fila = (t, v) => v ? `<tr><td style="padding:4px 14px 4px 0;color:#64748B">${t}</td><td style="padding:4px 0;font-weight:bold;color:#0B1120">${esc(v)}</td></tr>` : '';
  return `<div style="background:#F8FAFC;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#1E293B">
<table role="presentation" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;width:100%;background:#ffffff;border:1px solid #CBD5E1;border-radius:12px;overflow:hidden">
<tr><td style="background:#0B1120;padding:22px 28px"><img src="https://etrazia.com/logo-etrazia-correo.png" alt="Etrazia" height="34" style="display:block;height:34px;color:#ffffff"></td></tr>
<tr><td style="height:4px;background:#B87333"></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 14px;font-size:22px;color:#0B1120">Te damos la bienvenida, ${esc(alumno.name)}</h1>
<p style="margin:0 0 16px;line-height:1.6">Ya tienes tu inscripción en <b>${esc(ed.courseName)}</b> de Etrazia Academy.</p>
<table role="presentation" style="margin:0 0 18px;font-size:14px">${fila('Edición', ed.name)}${fila('Inicio', fecha)}${fila('Horario', ed.horario)}</table>
<p style="margin:0 0 20px;line-height:1.6">En el aula puedes descargar tu material, revisar el temario y practicar con el simulacro.</p>
<p style="margin:0 0 22px"><a href="${AULA}" style="background:#B87333;color:#ffffff;text-decoration:none;padding:13px 24px;border-radius:8px;font-weight:bold;display:inline-block">Entrar al aula</a></p>
<p style="margin:0;font-size:13px;color:#64748B;line-height:1.6">Ingresa con este correo (${esc(alumno.email)}). Si aún no tienes clave, usa el correo de creación de clave que te llegó o la opción para recuperarla en la pantalla de ingreso.</p>
</td></tr>
<tr><td style="padding:16px 28px;background:#FDF3E7;font-size:12px;color:#64748B">Etrazia Academy · contacto@etrazia.com · etrazia.com</td></tr>
</table></div>`;
}

export default {
  async fetch(req, env) {
    const origen = req.headers.get('Origin');
    const cors = ORIGENES.includes(origen) ? { 'Access-Control-Allow-Origin': origen, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', Vary: 'Origin' } : {};
    const sale = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      if (req.method !== 'POST') throw new Fallo('No encontrado.', 404);
      const idToken = (req.headers.get('Authorization') || '').replace(/^Bearer /, '');
      const yo = await leer('users/' + quien(idToken), idToken);
      if (yo.role !== 'admin') throw new Fallo('Solo el administrador puede enviar.', 403);
      const { editionId, uid } = await req.json();
      const id = /^[\w-]+$/;
      if (!id.test(editionId || '') || !id.test(uid || '')) throw new Fallo('Datos incompletos.');
      await leer(`enrollments/${editionId}_${uid}`, idToken);
      const [alumno, ed] = await Promise.all([leer('users/' + uid, idToken), leer('editions/' + editionId, idToken)]);
      const marca = `envio:${editionId}_${uid}`;
      if (await env.CORREO.get(marca)) return sale({ ok: true, repetido: true, correo: alumno.email });
      const token = await acceso(env);
      const r = await fetch(`${API}/${await cuenta(token)}/messages`, {
        method: 'POST',
        headers: { Authorization: 'Zoho-oauthtoken ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromAddress: DE, toAddress: alumno.email, subject: `Bienvenido a ${ed.courseName} | Etrazia Academy`, content: plantilla(alumno, ed), mailFormat: 'html', encoding: 'UTF-8' })
      });
      if (!r.ok) throw new Fallo('Zoho no envio el correo (' + r.status + ').', 502);
      await env.CORREO.put(marca, '1', { expirationTtl: 600 });
      return sale({ ok: true, correo: alumno.email });
    } catch (e) {
      return sale({ ok: false, error: e instanceof Fallo ? e.message : 'Error inesperado.' }, e.status || 500);
    }
  }
};
