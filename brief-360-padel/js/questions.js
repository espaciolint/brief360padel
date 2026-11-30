/**
 * Las 30 preguntas del brief de marca · 360 Pádel
 * Misma fuente que src/brief_360padel.gs (Google Forms).
 * type: long | single | multi | pairs | groups
 * other: añade "Otro" · max: máximo de opciones · detail: campo abierto opcional · opt: no obligatoria
 */
(function () {
  const SERV = ['Alquiler de canchas', 'Clases y academia', 'Torneos y ligas', 'Membresías',
    'Tienda de artículos', 'Cafetería / bar', 'Eventos corporativos y privados'];

  window.BRIEF_BLOCKS = [
    {name: 'Esencia', d: 'Qué es 360 Pádel, qué ofrece y qué la separa de otros clubes.'},
    {name: 'Público', d: 'Quién llega al club, qué busca y cómo lo encuentra.'},
    {name: 'Diagnóstico', d: 'Lo que hay hoy en el feed, en los archivos y en las herramientas.'},
    {name: 'Personalidad', d: 'Cómo se comporta la marca cuando nadie la está mirando.'},
    {name: 'Referentes', d: 'Con quién se compara y qué marcas inspiran.'},
    {name: 'Línea visual', d: 'Color, tipografía, fotografía, patrones e íconos.'},
    {name: 'Contenido', d: 'Qué se publica, en qué formatos y dónde vive la marca.'},
    {name: 'Tono', d: 'Cómo le habla la marca a su comunidad.'},
    {name: 'Objetivos', d: 'Qué debe lograr el rebranding y cuándo.'}
  ];

  window.BRIEF_Q = [
    {b: 'Esencia', t: '¿Cómo describirían 360 Pádel en una frase y qué la hace diferente de otros clubes?', h: 'Si el nombre "360" tiene un significado especial, cuéntennos también.', type: 'long'},
    {b: 'Esencia', t: '¿Qué servicios ofrece hoy 360 Pádel?', h: 'Pueden elegir varias opciones.', type: 'multi', o: SERV, other: true},
    {b: 'Esencia', t: '¿Cuál es el servicio que más se adquiere?', type: 'single', o: SERV, other: true},
    {b: 'Esencia', t: '¿Qué servicio quieren impulsar en los próximos 6 meses?', type: 'single', o: SERV, other: true},
    {b: 'Público', t: '¿Cuál es el rango de edad principal de sus clientes?', h: 'Pueden elegir varias opciones.', type: 'multi', o: ['18 a 24 años', '25 a 34 años', '35 a 44 años', '45 a 54 años', '55 años o más']},
    {b: 'Público', t: '¿Qué perfiles de jugador reciben con más frecuencia?', h: 'Pueden elegir varias opciones.', type: 'multi', o: ['Principiantes', 'Nivel intermedio', 'Competitivos', 'Familias', 'Empresas y grupos corporativos', 'Extranjeros y turistas'], other: true},
    {b: 'Público', t: '¿Qué valora más su cliente al elegir un club?', h: 'Elijan hasta 3 opciones.', type: 'multi', max: 3, o: ['Exclusividad', 'Comunidad y ambiente social', 'Calidad de las canchas', 'Ubicación', 'Servicio y atención', 'Disponibilidad de horarios', 'Entrenadores', 'Instalaciones complementarias']},
    {b: 'Público', t: '¿Cómo descubren el club la mayoría de sus clientes?', h: 'Pueden elegir varias opciones.', type: 'multi', o: ['Referidos / voz a voz', 'Instagram', 'TikTok', 'Google / Maps', 'Torneos y eventos', 'Alianzas con empresas'], other: true},
    {b: 'Público', t: '¿Qué debería sentir una persona al ver el perfil de 360 Pádel por primera vez?', type: 'long'},
    {b: 'Diagnóstico', t: '¿Qué no les gusta del feed actual y por qué creen que no conecta con su público?', h: 'Cuéntennos también qué elementos actuales sí son reconocibles y no deberían perderse.', type: 'long'},
    {b: 'Diagnóstico', t: '¿Qué publicaciones les han funcionado mejor?', h: 'Pueden pegar enlaces o describirlas, y contar si funcionaron por métricas o por comentarios.', type: 'long'},
    {b: 'Diagnóstico', t: '¿Qué archivos de la marca tienen hoy?', h: 'Pueden elegir varias opciones.', type: 'multi', o: ['Logo en vector (AI, SVG o PDF)', 'Logo en PNG o JPG', 'Archivos de las tipografías', 'Plantillas de redes', 'Banco de fotos propio', 'Videos del club', 'No tenemos archivos organizados']},
    {b: 'Diagnóstico', t: '¿Qué herramientas se utilizan actualmente para diseñar?', h: 'Pueden elegir varias opciones.', type: 'multi', o: ['Canva', 'Illustrator', 'Photoshop', 'Figma', 'CapCut', 'Premiere / After Effects', 'Editores del celular'], other: true},
    {b: 'Personalidad', t: 'Si 360 Pádel fuera una persona, ¿cómo sería?', h: 'Cómo viste, cómo habla, qué hace un fin de semana.', type: 'long'},
    {b: 'Personalidad', t: '¿Qué 3 adjetivos describen la marca y qué 3 nunca la deberían describir?', type: 'long'},
    {b: 'Personalidad', t: '¿Hacia qué lado se inclina la marca?', h: 'Elijan una opción en cada par.', type: 'pairs', o: [['Elegante', 'Deportiva'], ['Exclusiva', 'Cercana'], ['Minimalista', 'Expresiva'], ['Clásica', 'Moderna'], ['Seria', 'Divertida']]},
    {b: 'Personalidad', t: 'La marca debería sentirse más como…', type: 'single', o: ['Un club social', 'Un centro deportivo', 'Una marca de estilo de vida (lifestyle)']},
    {b: 'Referentes', t: '¿Quiénes son sus principales competidores y qué hacen bien o mal visualmente?', type: 'long'},
    {b: 'Referentes', t: '¿Qué marcas admiran por su estética y qué estilos definitivamente no quieren ver?', h: 'Pueden ser o no de pádel. Compartan de 2 a 5 perfiles o enlaces.', type: 'long'},
    {b: 'Línea visual', t: 'Sobre los colores de marca, ¿están abiertos a sumar colores de apoyo?', type: 'single', o: ['Sí, neutros sobrios (negro, blanco, beige, gris)', 'Sí, acentos que complementen la paleta', 'Ambos: neutros y acentos', 'No, preferimos solo los colores actuales'], detail: '¿Algún color de la marca debería dominar?'},
    {b: 'Línea visual', t: 'Sobre la tipografía, ¿qué prefieren?', type: 'single', o: ['Mantener la tipografía actual', 'Explorar una tipografía nueva', 'Combinar la actual con una nueva'], detail: '¿Qué les gusta o disgusta de la tipografía actual?'},
    {b: 'Línea visual', t: '¿Cómo debería sentirse la fotografía de la marca?', type: 'groups', g: [
      {l: 'Estilo de fotografía', o: ['Personas jugando', 'Instalaciones', 'Detalles (pala, bola, red)', 'Ambiente social y lifestyle', 'Editorial y retratos', 'Comunidad y eventos']},
      {l: '¿Con qué recursos fotográficos cuentan?', o: ['Banco de fotos propio', 'Sesiones fotográficas programadas', 'Fotos y videos con celular', 'Abiertos a fotos de stock o ilustración']}]},
    {b: 'Línea visual', t: '¿Qué elementos les gustaría ver reflejados en los patrones e íconos?', h: 'Pueden elegir varias opciones.', type: 'multi', o: ['La cancha y sus líneas', 'La red', 'La pala', 'La bola', 'El concepto "360"', 'La arquitectura del club'], other: true},
    {b: 'Contenido', t: '¿Qué contenido publican con más frecuencia o se repite cada semana o mes?', h: 'Pueden elegir varias opciones.', type: 'multi', o: ['Inicio de semana', 'Horarios', 'Precios y tarifas', 'Torneos y resultados', 'Promociones', 'Clases y academia', 'Comunidad y eventos', 'Contenido educativo o de técnica'], other: true},
    {b: 'Contenido', t: '¿En qué formatos y canales publican?', h: 'Pueden elegir varias opciones.', type: 'multi', o: ['Feed cuadrado (1:1)', 'Feed vertical (4:5)', 'Historias', 'Reels', 'TikTok', 'WhatsApp', 'Pantallas del club']},
    {b: 'Contenido', t: '¿Los videos actuales son acordes con la identidad de la marca o necesitan apoyo?', type: 'single', o: ['Ya siguen la identidad de la marca', 'Necesitan apoyo en portadas, textos y subtítulos', 'Necesitan apoyo completo en la línea gráfica del video', 'Aún no hacemos video'], detail: '¿Qué estilo de reels les gustaría tener?'},
    {b: 'Contenido', t: '¿La marca necesita aplicarse fuera de redes sociales?', h: 'Pueden elegir varias opciones.', type: 'multi', o: ['Uniformes', 'Señalética del club', 'Merch y artículos', 'Impresos (flyers, carnés)', 'Pantallas del club', 'Por ahora no'], other: true},
    {b: 'Tono', t: '¿Cómo le habla la marca a su público?', type: 'single', o: ['De tú: cercano y relajado', 'De usted: formal y respetuoso', 'Mixto, según el contenido'], detail: 'Frases, slogans o hashtags que quieran mantener, y palabras o temas que se deban evitar.'},
    {b: 'Objetivos', t: '¿Cuál es el objetivo principal del rebranding?', h: 'Elijan hasta 2 opciones.', type: 'multi', max: 2, o: ['Elevar la percepción premium', 'Aumentar las reservas', 'Vender más membresías', 'Fortalecer la comunidad', 'Posicionarse como referente del pádel'], other: true, detail: '¿Cómo sabrán que el rebranding funcionó?'},
    {b: 'Objetivos', t: '¿Hay fechas clave próximas que debamos tener en cuenta?', h: 'Torneos, aniversario, temporada alta o lanzamientos. Si no hay, pueden dejarlo en blanco.', type: 'long', opt: true}
  ];
})();
