# BasketPro Trainer

PWA en español para registrar entrenamientos de baloncesto y gimnasio. Guarda el progreso en el almacenamiento local del navegador y permite consultar sesiones anteriores sin conexión.

## Ejecutar en local

Los Service Workers requieren HTTPS o `localhost`. Desde esta carpeta ejecuta:

```sh
python3 -m http.server 8000
```

Abre <http://localhost:8000>. Puedes instalar la aplicación desde el menú del navegador cuando este ofrezca la opción.

## Funciones

- Registro de aciertos, errores o series, con cronómetro, eficacia y estimación de calorías.
- Ejercicios predefinidos y ejercicios personalizados por área.
- Historial y ajustes guardados en el dispositivo.
- Caché de la aplicación para abrirla sin conexión después de la primera visita.

Los datos se almacenan localmente en el navegador; no se sincronizan entre dispositivos.
