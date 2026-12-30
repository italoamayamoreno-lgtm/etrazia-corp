// Datos fijos de cada curso (salen del sílabo). Para otro curso, agregar otra entrada.
const AYUDA = 'italo.amaya@etrazia.com';
const CURSOS = [{
  si: /customer experience/i,
  portada: 'cx.jpg',
  lema: 'Diseña experiencias que fidelizan',
  horas: null, // poner el número para que salga en el certificado
  docente: null, // { nombre: '', resena: '' }
  logros: ['Medir con NPS, CSAT y CES', 'Mapear el viaje del cliente', 'Diseñar estrategias omnicanal', 'Evaluar la madurez de CX'],
  modulos: [
    ['Fundamentos del Customer Experience', 'Evolución del CX · modelos Forrester, Gartner y CEMM · conexión emocional'],
    ['Medición y análisis', 'NPS, CSAT, CES · análisis de datos · escucha del cliente'],
    ['Gestión según Forrester', 'Efectividad · facilidad · emoción · omnicanalidad'],
    ['Ciclo de vida según Gartner', 'Viaje del cliente · puntos de contacto · personalización'],
    ['Escalar el CX (CEMM)', 'Nivel de madurez · tecnología y automatización · casos']
  ]
}];
export const ayuda = AYUDA;
export const infoCurso = nombre => CURSOS.find(c => c.si.test(nombre)) || { modulos: [], logros: [] };
