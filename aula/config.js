// Configuracion publica de la app web en Firebase (proyecto etrazia-aula).
// La seguridad la dan las reglas de Firestore (firestore.rules).
export const firebaseConfig = {
  apiKey: "AIzaSyAKyx-REN38LxbwBbwjD2w5D_o0DhFfuuw",
  authDomain: "etrazia-aula.firebaseapp.com",
  projectId: "etrazia-aula",
  storageBucket: "etrazia-aula.firebasestorage.app",
  messagingSenderId: "720733291700",
  appId: "1:720733291700:web:44927d1d948815988b03e1"
};

// Direccion del programa que envia el correo de bienvenida (carpeta correo/). Vacio = no envia.
export const correoWorker = 'https://aula-correo.italoamaya-moreno.workers.dev/';
