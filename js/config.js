/**
 * Configuración del brief · 360 Pádel
 * Edita solo este archivo para conectar el envío.
 */
window.BRIEF_CONFIG = {
  // 1. Formspree (obligatorio). Crea un formulario en https://formspree.io,
  //    copia el ID que aparece en la URL del endpoint (https://formspree.io/f/XXXXXXXX)
  //    y pégalo aquí. Cada brief enviado llega al correo de la cuenta de Formspree.
  formspreeId: 'xbgovqjb',

  // 2. WhatsApp automático (opcional). Dos caminos, usa uno:
  //    a) CallMeBot: desde tu WhatsApp envía "I allow callmebot to send me messages"
  //       al +34 644 66 32 62, recibirás un apikey. Pégalo abajo.
  //       Llega un aviso corto a tu WhatsApp cada vez que alguien envía el brief.
  //       Nota: el apikey queda visible en el código; solo sirve para escribirte a ti.
  //    b) Webhook (Make o Zapier): pega la URL del webhook. Recibe todas las respuestas
  //       en JSON y desde ahí puedes mandarlas a WhatsApp, Sheets o donde quieras.
  whatsapp: {
    phone: '573216301459',      // número que recibe el aviso, con indicativo y sin "+"
    callmebotApiKey: ''
  },
  webhookUrl: '',

  // Contacto que se muestra al terminar el brief
  contacto: {
    nombre: 'Jhon Edwar Hernández Cuevas',
    correo: 'edwar05tp@gmail.com',
    whatsapp: '573216301459'
  }
};
