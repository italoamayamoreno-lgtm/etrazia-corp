# Aula Etrazia (etapa 1)

Estado: primera versión, probada solo en modo demostración. No publicar sin probar con Firebase.

## Para conectar Firebase (plan gratis Spark, sin tarjeta)
1. Crear el proyecto y registrar una app web.
2. Authentication: activar "Correo y contraseña". En Settings > Authorized domains, agregar el dominio donde se publique.
3. Firestore: crear la base y pegar el contenido de `firestore.rules` en Reglas.
4. Pegar la configuración en `config.js`.
5. Primer administrador: crear el usuario en Authentication y luego el documento `users/<uid>` con
   `email` (en minúsculas), `name`, `role: "admin"`, `companyId: "etrazia"`.

## Pendiente de probar
- Las reglas de seguridad contra Firebase real.
- Correo para crear la clave y descarga desde Zoom.
- Tamaño real de archivos dentro de los cupos gratis.
