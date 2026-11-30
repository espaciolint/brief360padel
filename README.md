# Brief de marca · 360 Pádel

Formulario interactivo, paso a paso, para recoger la información que necesita el rebranding de 360 Pádel.
Lo diseñó Estudio Creativo by Edwar Hernández (eh.), con su sistema visual: crema, arena, azul #1C3ED5 e Inter.

- 30 preguntas en 9 bloques: Esencia, Público, Diagnóstico, Personalidad, Referentes, Línea visual, Contenido, Tono y Objetivos.
- Primero los datos de contacto, después un bloque por pantalla y al final una revisión con opción de editar.
- El avance se guarda en el navegador: el cliente puede cerrar la página y seguir después desde el mismo dispositivo.
- No muestra precios ni condiciones comerciales: solo recoge información para el proyecto visual.

## Estructura

```
index.html          página
css/styles.css      estilos y animaciones
js/config.js        ← lo único que hay que editar (Formspree y WhatsApp)
js/questions.js     las 30 preguntas (misma fuente que el script de Google Forms)
js/app.js           lógica: pasos, validación, guardado y envío
assets/favicon.svg  monograma eh.
.nojekyll           para que GitHub Pages sirva los archivos tal cual
```

## 1. Conectar Formspree (correo)

1. Crea una cuenta en https://formspree.io con el correo donde quieres recibir los briefs.
2. **New form**, ponle de nombre "Brief 360 Pádel".
3. Copia el ID del endpoint. Si el endpoint es `https://formspree.io/f/xabcdwxy`, el ID es `xabcdwxy`.
4. Pégalo en `js/config.js` → `formspreeId: 'xabcdwxy'`.
5. Haz un envío de prueba. El primero puede pedir que confirmes el correo en Formspree.

Cada brief llega al correo con todas las respuestas. "Responder" contesta directamente a quien lo llenó.

## 2. WhatsApp automático (opcional)

Formspree no envía WhatsApp por sí solo. Hay dos caminos; configura uno en `js/config.js`:

**A. CallMeBot (gratis, aviso corto)**
1. Desde tu WhatsApp, guarda el número +34 644 66 32 62 y envíale: `I allow callmebot to send me messages`.
2. Te responde con un `apikey`.
3. Pégalo en `whatsapp.callmebotApiKey`. Revisa que `whatsapp.phone` sea tu número con indicativo y sin "+", por ejemplo `573216301459`.

Cada vez que alguien envía el brief, te llega un aviso por WhatsApp. Las respuestas completas siguen llegando al correo.
El apikey queda visible en el código, pero solo sirve para escribirle a tu número.

**B. Make o Zapier (respuestas completas)**
1. En Make crea un escenario que empiece con **Webhooks → Custom webhook** y copia su URL.
2. Pégala en `webhookUrl`.
3. Agrega un módulo de WhatsApp (WhatsApp Business Cloud, Twilio u otro) que envíe los campos que quieras.

También puedes conectar Make o Zapier desde el panel de Formspree, en **Plugins**.

## 3. Publicar en GitHub Pages

1. Crea un repositorio en GitHub, por ejemplo `brief-360-padel`.
2. Sube el contenido de esta carpeta a la raíz del repositorio: `index.html` debe quedar en la raíz. Puedes arrastrar los archivos en **Add file → Upload files**.
3. Ve a **Settings → Pages**. En **Source** elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`. Guarda.
4. En un minuto el brief queda en `https://TU-USUARIO.github.io/brief-360-padel/`.

Si el repositorio es público, cualquiera con el enlace puede ver el código, incluido el ID de Formspree. Eso es normal: Formspree está pensado para usarse así. Si quieres, en su panel puedes limitar el envío a tu dominio de GitHub Pages.

## 4. Probar en local

Abre una terminal en esta carpeta y ejecuta:

```bash
python3 -m http.server 8000
```

Luego abre http://localhost:8000.

## Editar preguntas

Las preguntas están en `js/questions.js`. Tipos: `long` (texto), `single` (una opción), `multi` (varias), `pairs` (elegir un lado de cada par) y `groups` (varias opciones por grupo).
Opciones adicionales: `other` agrega "Otro" con campo de texto, `max` limita cuántas se pueden elegir, `detail` agrega una pregunta abierta opcional y `opt` hace la pregunta no obligatoria.

Si cambias una pregunta aquí, cámbiala también en el script de Google Forms (`src/brief_360padel.gs`) para que las dos versiones digan lo mismo.

## Mensaje sugerido para enviar el brief

> Hola María Camila, ¡qué gusto saludarte! Te comparto el brief de marca de 360 Pádel para dar inicio al rebranding: [link]
> Son 30 preguntas (unos 15–20 minutos). Lo ideal es que lo responda el equipo de comunicaciones. Si lo necesitan, pueden pausarlo y retomarlo después desde el mismo dispositivo. Cualquier duda me escribes.
