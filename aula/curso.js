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
}, {
  si: /business model canvas/i,
  portada: 'bmc.jpg',
  lema: 'Diseña modelos de negocio que funcionan',
  horas: null,
  docente: null,
  logros: ['Construir los 9 bloques del lienzo', 'Reconocer patrones de modelo de negocio', 'Aplicar Lean Startup y Lean Canvas', 'Evaluar y pivotar tu modelo'],
  modulos: [
    ['Fundamentos', 'Tipos de modelo de negocio · qué es el Business Model Canvas'],
    ['Los bloques del lienzo', 'Clientes, propuesta de valor, canales, ingresos, recursos, actividades, asociados y costes'],
    ['Patrones de modelo de negocio', 'Desagregación · larga cola · multilateral · freemium · plataforma abierta'],
    ['Océano Azul y Lean Startup', 'Innovación de valor · crear, medir y aprender · Lean Canvas'],
    ['Estrategia y herramientas', 'Entorno y evaluación · mapa de empatía · ideación · prototipos']
  ]
}, {
  si: /agent manager/i,
  portada: 'ai-agent-manager.jpg',
  lema: 'Lidera equipos de personas y agentes de IA',
  horas: null,
  docente: null,
  logros: ['Diseñar e incorporar agentes de IA', 'Supervisarlos con métricas y gobernanza', 'Gestionar equipos híbridos', 'Escalar su uso en la organización'],
  modulos: [
    ['Fundamentos agentic', 'Qué es un agente de IA y el nuevo rol de quien lo gestiona'],
    ['Diseño y onboarding', 'Cómo definir e incorporar agentes al trabajo'],
    ['Supervisión y gobernanza', 'Controles, métricas y seguimiento'],
    ['Equipos híbridos', 'Personas y agentes · gestión del cambio'],
    ['Estrategia y escalamiento', 'Del piloto al uso en toda la organización']
  ]
}, {
  si: /ai foundation/i,
  portada: 'ai-foundation.jpg',
  lema: 'Usa la inteligencia artificial con criterio',
  horas: null,
  docente: null,
  logros: ['Entender cómo funciona la IA', 'Reconocer riesgos y sesgos', 'Proteger la privacidad', 'Usarla de forma responsable en el trabajo'],
  modulos: [
    ['Fundamentos de IA', 'Conceptos y pensamiento algorítmico'],
    ['Riesgos y confiabilidad', 'Sesgos, impacto y confiabilidad'],
    ['Privacidad', 'Configuración segura'],
    ['Uso responsable', 'Aplicación en tareas laborales'],
    ['Comunicación responsable', 'Desinformación y verificación']
  ]
}, {
  si: /ai management/i,
  portada: 'ai-management.jpg',
  lema: 'Gestiona la IA con la norma ISO/IEC 42001',
  horas: null,
  docente: null,
  logros: ['Entender el sistema de gestión de IA', 'Definir política y planificación', 'Controlar riesgos e impactos', 'Medir y mejorar continuamente'],
  modulos: [
    ['Fundamentos y contexto', 'El sistema de gestión de IA'],
    ['Liderazgo y planificación', 'Política, roles y objetivos'],
    ['Soporte y operación', 'Recursos y funcionamiento'],
    ['Riesgos e impactos', 'Controles y evaluación'],
    ['Medición y mejora', 'Aseguramiento y mejora continua']
  ]
}, {
  si: /project manager foundation/i,
  portada: 'ai-project-manager-foundation.jpg',
  lema: 'Gestiona proyectos con ayuda de la IA',
  horas: null,
  docente: null,
  logros: ['Aplicar IA en la gestión de proyectos', 'Escribir buenas instrucciones (prompts)', 'Usarla en los 5 grupos de procesos', 'Medir tu cociente tecnológico como líder'],
  modulos: [
    ['IA en gestión de proyectos', 'Oportunidades y límites'],
    ['Ingeniería de prompts', 'Cómo pedirle bien a la IA'],
    ['Grupos de procesos', 'Inicio, planificación, ejecución, control y cierre'],
    ['PMTQ', 'Cociente tecnológico en gestión de proyectos'],
    ['IA aplicada', 'Casos y práctica']
  ]
}, {
  si: /agile coach/i,
  portada: 'agile-coach.jpg',
  lema: 'Acompaña a equipos y organizaciones en su agilidad',
  horas: null,
  docente: null,
  logros: ['Entender el rol del Agile Coach', 'Aplicar técnicas de coaching', 'Ejercer liderazgo Lean-Agile', 'Acompañar la transformación'],
  modulos: [
    ['Agile Coaching', 'Vista general'],
    ['Ser Agile Coach', 'Dominios técnico, de negocio y de transformación'],
    ['Coaching', 'Cómo acompañar a personas y equipos'],
    ['Liderazgo Lean-Agile', 'Liderar el cambio']
  ]
}, {
  si: /agile hr/i,
  portada: 'agile-hr.jpg',
  lema: 'Lleva la agilidad a la gestión de personas',
  horas: null,
  docente: null,
  logros: ['Adoptar una mentalidad ágil en RR. HH.', 'Planificar de forma ágil', 'Atraer y desarrollar talento', 'Replantear desempeño y compensaciones'],
  modulos: [
    ['Agilidad como mentalidad', 'Principios y valores'],
    ['Cultura Agile en HR', 'El nuevo rol del área'],
    ['Planning Agile', 'Planificación ágil'],
    ['Atracción de talento', 'Reclutamiento y selección'],
    ['Formación y desarrollo', 'Aprendizaje continuo'],
    ['Desempeño y compensaciones', 'Seguimiento y reconocimiento']
  ]
}, {
  si: /agile leader/i,
  portada: 'agile-leader.jpg',
  lema: 'Lidera en entornos que cambian',
  horas: null,
  docente: null,
  logros: ['Entender la agilidad y el liderazgo', 'Reconocer las 12 dimensiones del líder ágil', 'Facilitar, comunicar y negociar', 'Construir equipos ágiles'],
  modulos: [
    ['Agilidad', 'Principios y mentalidad'],
    ['Liderazgo', 'Estilos y evolución del líder'],
    ['Dimensiones', '12 dimensiones del liderazgo ágil'],
    ['Habilidades', 'Facilitación, coaching, comunicación y negociación'],
    ['Equipos ágiles', 'Cómo formarlos y acompañarlos']
  ]
}, {
  si: /business agility/i,
  portada: 'business-agility.jpg',
  lema: 'Adapta tu empresa a un mercado impredecible',
  horas: null,
  docente: null,
  logros: ['Responder a los cambios del mercado', 'Poner al cliente al centro', 'Conocer los 12 dominios', 'Medir la madurez de la agilidad'],
  modulos: [
    ['Introducción', 'VUCA · principios · dominios de la agilidad empresarial'],
    ['El cliente', 'Comprenderlo, mejorar su experiencia y generar confianza'],
    ['Relaciones', 'Fuerza laboral, junta directiva y socios externos'],
    ['Liderazgo', 'Gestión de personas, equipo y agilidad estratégica'],
    ['Individuos', 'Mentalidad de crecimiento, excelencia y responsabilidad'],
    ['Operaciones', 'Agilidad estructural, de procesos y empresarial']
  ]
}, {
  si: /design sprint/i,
  portada: 'design-sprint.jpg',
  lema: 'De la idea al prototipo en un sprint',
  horas: null,
  docente: null,
  logros: ['Desarrollar mentalidad de innovación', 'Combinar Lean, Agile y Design Thinking', 'Construir un producto mínimo viable', 'Conducir un Design Sprint'],
  modulos: [
    ['Innovación', 'Mentalidad de innovación'],
    ['Los tres enfoques', 'Lean, Agile y Design Thinking'],
    ['Lean Startup', 'Producto mínimo viable'],
    ['El sprint', 'Cómo se realiza paso a paso']
  ]
}, {
  si: /design thinking/i,
  portada: 'design-thinking.jpg',
  lema: 'Innova poniendo a las personas al centro',
  horas: null,
  docente: null,
  logros: ['Entender el proceso de innovación', 'Empatizar y definir problemas', 'Idear soluciones', 'Prototipar y probar'],
  modulos: [
    ['Innovación', 'Conceptos y mentalidad'],
    ['Los tres enfoques', 'Lean, Agile y Design Thinking'],
    ['Empatizar y definir', 'Entender a la persona y el problema'],
    ['Idear', 'Generar y elegir soluciones'],
    ['Prototipar y probar', 'Aprender rápido con usuarios']
  ]
}, {
  si: /high performance/i,
  portada: 'high-performance-leadership.jpg',
  lema: 'Forma equipos de alto rendimiento',
  horas: null,
  docente: null,
  logros: ['Liderar para el alto rendimiento', 'Fortalecer cultura y valores', 'Dar retroalimentación útil', 'Adaptarte al cambio'],
  modulos: [
    ['Fundamentos', 'Liderazgo de alto rendimiento'],
    ['Equipos', 'Equipos de alto rendimiento'],
    ['Cultura y valores', 'La base del desempeño'],
    ['Rendimiento', 'Seguimiento y retroalimentación'],
    ['Cambio', 'Adaptabilidad y gestión del cambio']
  ]
}, {
  si: /innovation management/i,
  portada: 'innovation-management.jpg',
  lema: 'Convierte ideas en valor',
  horas: null,
  docente: null,
  logros: ['Aplicar los principios Lean', 'Analizar un modelo de negocio', 'Reconocer los 10 tipos de innovación', 'Usar Design Thinking'],
  modulos: [
    ['Lean', 'Los 7 principios'],
    ['Modelo de negocio', 'Propuesta, cadena y red de valor · costos'],
    ['Implementación', 'Llevar el modelo a la práctica'],
    ['Tipos de innovación', 'Los 10 tipos'],
    ['Design Thinking', 'Innovar desde las personas']
  ]
}, {
  si: /lean leadership/i,
  portada: 'lean-leadership.jpg',
  lema: 'Lidera la mejora continua',
  horas: null,
  docente: null,
  logros: ['Entender el liderazgo Lean', 'Desarrollar líderes', 'Usar PDCA y gestión visual', 'Aplicar Shop Floor Management'],
  modulos: [
    ['Introducción', 'Qué es el liderazgo Lean'],
    ['Líderes Lean', 'Cómo se desarrollan'],
    ['Sistemas', 'PDCA y gestión visual'],
    ['Implementación', 'Cómo ponerlo en marcha'],
    ['Shop Floor Management', 'Gestión donde ocurre el trabajo']
  ]
}, {
  si: /\bokr/i,
  portada: 'okr.jpg',
  lema: 'Enfoca a tu equipo en lo que importa',
  horas: null,
  docente: null,
  logros: ['Entender el valor de los OKR', 'Redactar objetivos y resultados clave', 'Alinear equipos', 'Aplicar OKR a nivel avanzado'],
  modulos: [
    ['Valor de los OKR', 'Para qué sirven'],
    ['Fundamentos', 'Objetivos y resultados clave'],
    ['Nivel intermedio', 'Alineación y seguimiento'],
    ['Nivel avanzado', 'Uso en toda la organización']
  ]
}, {
  si: /scaled scrum/i,
  portada: 'scaled-scrum.jpg',
  lema: 'Lleva Scrum a varios equipos',
  horas: null,
  docente: null,
  logros: ['Entender cómo escalar Scrum', 'Coordinar roles, artefactos y eventos', 'Planificar lanzamientos', 'Medir y acompañar equipos remotos'],
  modulos: [
    ['Fundamentos', 'Scrum y su escalado'],
    ['Roles y artefactos', 'Quién hace qué y con qué'],
    ['Eventos', 'Coordinación entre equipos'],
    ['Lanzamiento y planificación', 'Cómo organizar las entregas'],
    ['Implementación y métricas', 'Puesta en marcha y medición'],
    ['Remoto y coaching', 'Equipos distribuidos y acompañamiento']
  ]
}, {
  si: /scrum advanced/i,
  portada: 'scrum-advanced.jpg',
  lema: 'Demuestra tu experiencia aplicando Scrum',
  horas: null,
  docente: null,
  logros: ['Validar el conocimiento de todo el marco', 'Aplicarlo en proyectos reales', 'Acreditar tu experiencia profesional'],
  modulos: [
    ['Marco Scrum', 'Conceptos, eventos y artefactos'],
    ['Aplicación real', 'La práctica de Scrum en proyectos']
  ]
}, {
  si: /scrum foundation/i,
  portada: 'scrum-foundation.jpg',
  lema: 'Tu primer paso en Scrum',
  horas: null,
  docente: null,
  logros: ['Entender Agile y Scrum', 'Conocer las prácticas de Scrum', 'Planificar con Scrum', 'Dar seguimiento a proyectos'],
  modulos: [
    ['Introducción', 'Agile y Scrum'],
    ['Conceptos básicos', 'El marco Scrum'],
    ['Prácticas', 'Cómo se trabaja en Scrum'],
    ['Planificación', 'Planificar el trabajo'],
    ['Seguimiento', 'Monitoreo de proyectos']
  ]
}, {
  si: /scrum master/i,
  portada: 'scrum-master.jpg',
  lema: 'Facilita equipos que entregan valor',
  horas: null,
  docente: null,
  logros: ['Entender Agile y su manifiesto', 'Aplicar la teoría de Scrum', 'Ejercer el rol de Scrum Master', 'Manejar eventos y artefactos'],
  modulos: [
    ['Agile', 'El manifiesto y sus principios'],
    ['Teoría de Scrum', 'Empirismo'],
    ['Roles', 'El equipo Scrum'],
    ['Eventos', 'El Sprint y sus reuniones'],
    ['Artefactos', 'Pila del producto, del Sprint e incremento']
  ]
}, {
  si: /product owner/i,
  portada: 'scrum-product-owner.jpg',
  lema: 'Maximiza el valor del producto',
  horas: null,
  docente: null,
  logros: ['Entender Agile y Scrum', 'Ejercer el rol de Product Owner', 'Gestionar el Product Backlog', 'Priorizar por valor'],
  modulos: [
    ['Agile', 'El manifiesto y sus principios'],
    ['Teoría de Scrum', 'Empirismo'],
    ['Roles', 'Responsabilidades del Product Owner'],
    ['Eventos', 'El Sprint y sus reuniones'],
    ['Product Backlog', 'Gestión y priorización por valor']
  ]
}];
export const ayuda = AYUDA;
export const infoCurso = nombre => CURSOS.find(c => c.si.test(nombre)) || { modulos: [], logros: [] };
