/* ============================================================
   IDIOMA — español / inglés para las páginas nuevas del sitio.
   Cómo funciona: el texto original está en español en el HTML (y en
   tienda.js / primer-paso.html). Si la persona elige inglés, cada texto
   se busca en EN y se cambia, también lo que aparece después (carrito,
   fichas, resultados). Un texto que no esté en EN se queda en español.
   Al cambiar un texto en español en la web, cambia también su clave aquí.
   La elección se guarda en "alq_lang", igual que en assets/i18n.js.
   ============================================================ */
(function () {
  'use strict';

  var EN = {
    /* Menú, pie y títulos de página */
    'Tienda': 'Shop', 'Primer Paso': 'First Step', 'El Primer Paso': 'The First Step', 'Contacto': 'Contact',
    'Trabaja con Alquimia': 'Work with Alquimia', 'Transformar propósito en impacto': 'Turning purpose into impact',
    'Política de privacidad': 'Privacy policy',
    'Abrir menú': 'Open menu', 'Cerrar menú': 'Close menu',
    'Tienda esotérica: instrumentos ritualísticos, tarot, piedras y más': 'Esoteric shop: ritual instruments, tarot, stones and more',
    'Productos esotéricos y libros con intención': 'Esoteric products and books with intention',
    'El Primer Paso: elige la intención de tu ritual': 'The First Step: choose the intention of your ritual',
    'Blog de bienestar y propósito': 'Wellbeing and purpose blog', 'Producto': 'Product',

    /* Comunidad */
    'Comunidad consciente en español': 'A conscious community',
    'Conoce otros': 'Meet other',
    'alquimistas': 'alchemists',
    'Haz preguntas, conversa y encuentra personas que recorren su propio camino.': 'Ask questions, talk and find people walking their own path.',
    'Haz preguntas, conversa y encuentra personas que recorren su propio camino. Aquí nadie camina en soledad.': 'Ask questions, talk and find people walking their own path. Here, nobody walks alone.',
    'Entrar a la comunidad': 'Enter the community',
    'Cómo nos acompañamos': 'How we support each other',
    'Formas de estar en comunidad': 'Ways to be in community',
    'Distintas puertas para conectar, según lo que necesites hoy.': 'Different doors to connect, depending on what you need today.',
    'Conversaciones': 'Conversations',
    'Un lugar para hablar sin juicios, hacer preguntas y encontrar respuestas en compañía.': 'A place to talk without judgement, ask questions and find answers together.',
    'Círculos de apoyo': 'Support circles',
    'Encuentros para compartir lo que llevas dentro y sentir compañía de verdad.': 'Gatherings to share what you carry inside and feel truly accompanied.',
    'Encuentros y eventos': 'Gatherings and events',
    'Talleres, charlas y celebraciones para tejer comunidad, en línea y en persona.': 'Workshops, talks and celebrations to weave community, online and in person.',
    'Muy pronto': 'Coming soon',
    'Nuestros acuerdos': 'Our agreements',
    'Un espacio seguro': 'A safe space',
    'Sin juicios': 'No judgement',
    'Confidencialidad': 'Confidentiality',
    'Escucha real': 'Real listening',
    'Apoyo mutuo': 'Mutual support',
    'Trata a las demás personas con respeto. No se permiten insultos, acoso ni discriminación.': 'Treat others with respect. Insults, harassment and discrimination are not allowed.',
    'Lo que se cuenta aquí se queda aquí: no copies ni compartas fuera mensajes, imágenes o datos de otras personas.': 'What is shared here stays here: do not copy or share messages, images or details of other people elsewhere.',
    'Habla desde tu experiencia y la tradición. No prometas curas ni resultados.': 'Speak from your experience and tradition. Do not promise cures or results.',
    'La comunidad no reemplaza a profesionales de la salud. Si estás en peligro o en crisis, llama al número de emergencias de tu país (112 en la Unión Europea).': 'The community does not replace health professionals. If you are in danger or in crisis, call the emergency number in your country (112 in the European Union).',
    'Sube solo imágenes tuyas o que puedas compartir. No se permite contenido sexual, violento ni ilegal.': 'Only upload images that are yours or that you may share. Sexual, violent or illegal content is not allowed.',
    'No se permite publicidad ni spam.': 'Advertising and spam are not allowed.',
    'Es un espacio para personas de 18 años o más.': 'This is a space for people aged 18 or over.',
    'Puedes reportar cualquier mensaje. Alquimia puede borrar contenido o bloquear a quien no cumpla estas normas. Si crees que fue un error, escríbenos a alquimiaespiritu@gmail.com.': 'You can report any message. Alquimia may delete content or block anyone who breaks these rules. If you think it was a mistake, write to alquimiaespiritu@gmail.com.',
    'Cargando…': 'Loading…',
    'Comunidad que se acompaña': 'A community that supports each other',

    /* Pilares e intenciones */
    'Cuerpo': 'Body', 'Mente': 'Mind', 'Alma': 'Soul', 'Tierra': 'Earth', 'Comunidad': 'Community',
    'Limpieza': 'Cleansing', 'Protección': 'Protection', 'Abundancia': 'Abundance', 'Amor propio': 'Self-love', 'Abrir caminos': 'Opening paths', 'Calma': 'Calm',

    /* Buscadores y guía de la tienda */
    'Rituales, espiritualidad y productos esotéricos': 'Rituals, spirituality and esoteric products',
    'Tienda esotérica online: tarot, piedras, incienso y rituales': 'Online esoteric shop: tarot, stones, incense and rituals',
    'El Primer Paso: rituales de limpieza, protección y abundancia': 'The First Step: rituals for cleansing, protection and abundance',
    'Blog de autoconocimiento y crecimiento personal': 'Self-knowledge and personal growth blog',
    'Qué encontrarás en nuestra tienda esotérica': 'What you will find in our esoteric shop',
    'Estamos preparando una selección para acompañar tus rituales y tu conexión con el cuerpo, la mente, el alma y la tierra. Elegimos cada pieza con intención, entre Latinoamérica y Europa.': 'We are preparing a selection to accompany your rituals and your connection with the body, the mind, the soul and the earth. We choose each piece with intention, between Latin America and Europe.',
    'Hablamos de tradición e intención: ninguna pieza cura ni garantiza resultados. ¿No sabes por dónde empezar?': 'We speak of tradition and intention: no piece cures or guarantees results. Not sure where to start?',
    'Cartas del tarot, oráculos y runas para hacerte buenas preguntas y mirar hacia adentro.': 'Tarot cards, oracles and runes to ask yourself good questions and look within.',
    'Minerales en bruto o pulidos y joyas hechas a mano, como cuarzo rosa, amatista o turmalina negra, cada uno con su historia y su tradición.': 'Raw or polished minerals and handmade jewellery, such as rose quartz, amethyst or black tourmaline, each with its own history and tradition.',
    'Sahumerios, incienso, copal y resinas que muchas tradiciones usan en sus rituales de limpieza.': 'Smudging bundles, incense, copal and resins that many traditions use in their cleansing rituals.',
    'Campanas, tingshas y tambores para abrir un ritual, meditar o cerrar una práctica.': 'Bells, tingshas and drums to open a ritual, meditate or close a practice.',
    'Libros de tarot, astrología, espiritualidad, plantas y crecimiento personal.': 'Books on tarot, astrology, spirituality, plants and personal growth.',

    /* Categorías */
    'Instrumentos ritualísticos': 'Ritual instruments',
    'Piedras y joyería': 'Stones and jewellery', 'Tarot y oráculos': 'Tarot and oracles', 'Librería': 'Bookshop', 'Plantas y sahumerios': 'Plants and smudging',
    'Lo que suena y vibra': 'What sounds and resonates', 'Lo que llevas contigo': 'What you carry with you', 'Lo que te ayuda a mirar adentro': 'What helps you look within',
    'Lo que aclara': 'What brings clarity', 'Lo que nace de la tierra': 'What is born of the earth',
    'El sonido acompaña a los rituales desde hace siglos. Campanas, tingshas y tambores para abrir y cerrar tus prácticas, meditar o crear un espacio de calma en casa.': 'Sound has accompanied rituals for centuries. Bells, tingshas and drums to open and close your practice, meditate or create a calm space at home.',
    'Cada mineral tiene su historia y su tradición. Piedras en bruto o pulidas, y joyas hechas a mano para llevar tu intención contigo.': 'Every mineral has its own history and tradition. Raw or polished stones, and handmade jewellery to carry your intention with you.',
    'Herramientas para la reflexión y el diálogo contigo misma. Barajas clásicas y de autora, oráculos y runas, con todo lo necesario para tus lecturas.': 'Tools for reflection and for a conversation with yourself. Classic and artist-made decks, oracles and runes, with everything you need for your readings.',
    'Lecturas para aprender y profundizar, de autoras y editoriales independientes de Latinoamérica y Europa.': 'Books to learn from and go deeper, by independent authors and publishers from Latin America and Europe.',
    'Lo que la tierra ofrece para tus rituales de limpieza y aroma: sahumerios, copal, resinas, inciensos y mezclas de plantas para baños.': 'What the earth offers for your cleansing and scent rituals: smudge bundles, copal, resins, incense and plant blends for baths.',
    'Campanas y tingshas': 'Bells and tingshas', 'Tambores': 'Drums', 'Sonajeros': 'Rattles', 'Diapasones': 'Tuning forks',
    'Cuarzos y minerales': 'Quartz and minerals', 'Pulseras': 'Bracelets', 'Collares y colgantes': 'Necklaces and pendants', 'Anillos': 'Rings', 'Péndulos': 'Pendulums',
    'Barajas de tarot': 'Tarot decks', 'Cartas de oráculo': 'Oracle cards', 'Runas': 'Runes', 'Paños de lectura': 'Reading cloths', 'Bolsas y cajas': 'Pouches and boxes',
    'Astrología': 'Astrology', 'Plantas y rituales': 'Plants and rituals', 'Meditación': 'Meditation', 'Crecimiento personal': 'Personal growth',
    'Sahumerios': 'Smudge bundles', 'Copal y resinas': 'Copal and resins', 'Inciensos': 'Incense', 'Plantas para baños': 'Plants for baths', 'Sales rituales': 'Ritual salts',

    /* Tienda */
    'La tienda de': 'The', 'Alquimia': 'Alquimia shop', 'Categorías de la tienda': 'Shop categories',
    'Herramientas para tu ritual, elegidas con intención: instrumentos ritualísticos, piedras y joyería, tarot, libros, plantas y sahumerios.': 'Tools for your ritual, chosen with intention: ritual instruments, stones and jewellery, tarot, books, plants and smudging.',
    '¿No sabes por dónde empezar? Elige tu intención en': 'Not sure where to start? Choose your intention in',
    'Acompaña rituales de': 'Goes with rituals for', 'Primeras piezas muy pronto': 'First pieces coming soon', 'Avísame cuando llegue': 'Let me know when it arrives',
    '¿Creas piezas con intención?': 'Do you create pieces with intention?',
    'Estamos eligiendo a nuestras creadoras fundadoras: artesanas, talleres y marcas de Latinoamérica y Europa. Tú preparas y envías tus piezas; nosotras las mostramos con cuidado.': 'We are choosing our founding makers: artisans, workshops and brands from Latin America and Europe. You prepare and ship your pieces; we present them with care.',
    'Colecciones': 'Collections', 'Todo': 'All', 'Intención': 'Intention', 'Todas las intenciones': 'All intentions', 'Ordenar': 'Sort by', 'Destacados': 'Featured', 'Nombre, A–Z': 'Name, A–Z', 'Nombre, Z–A': 'Name, Z–A',
    'Ejemplo': 'Sample', 'Precio por definir': 'Price to be confirmed', 'Añadir al carrito': 'Add to cart', 'No hay productos con estos filtros todavía.': 'No products match these filters yet.',
    'Tu carrito': 'Your cart', 'Abrir carrito': 'Open cart', 'Cerrar carrito': 'Close cart', 'Tu carrito está vacío.': 'Your cart is empty.', 'Explorar la tienda': 'Explore the shop',
    'Quitar uno': 'Remove one', 'Añadir uno': 'Add one', 'Subtotal': 'Subtotal', 'Por definir': 'To be confirmed', 'El envío y los impuestos se calculan en el pago.': 'Shipping and taxes are calculated at checkout.',
    'Finalizar compra': 'Check out', 'El pago seguro se activa cuando conectemos la tienda con Shopify.': 'Secure checkout will be available once the shop is connected to Shopify.',
    'Este producto no está disponible': 'This product is not available', 'Volver a la tienda': 'Back to the shop', 'Ruta': 'Breadcrumb',
    'Cómo usarlo en tu ritual': 'How to use it in your ritual', 'Origen y creadora': 'Origin and maker', 'Envío': 'Shipping',
    'Aquí irá el nombre de la creadora, su país y cómo se hace la pieza.': "The maker's name, her country and how the piece is made will go here.",
    'Cada creadora prepara y envía tu pedido. Enviamos a España y otros países de Europa; el costo y el plazo se calculan en el pago.': 'Each maker prepares and ships your order. We ship to Spain and other European countries; cost and delivery time are calculated at checkout.',
    'Productos para acompañar tus rituales según la tradición. No sustituyen ningún tratamiento médico ni prometen resultados.': 'Products to accompany your rituals according to tradition. They do not replace medical treatment or promise results.',
    'También te puede acompañar': 'You may also like',

    /* Newsletter y formularios */
    'Comunidad Alquimia': 'Alquimia community', 'Únete a la': 'Join the', 'comunidad': 'community',
    'Déjanos tu correo y sé de las primeras en conocer la tienda.': 'Leave us your email and be among the first to see the shop.',
    'Te avisamos cuando abra la tienda y puedas crear tu cuenta': "We'll let you know when the shop opens and you can create your account",
    'Descuentos para quienes son parte de la comunidad': 'Discounts for members of the community',
    'Ideas para tus rituales y novedades de Alquimia Soy': 'Ideas for your rituals and news from Alquimia Soy',
    'Tu nombre': 'Your name', '(opcional)': '(optional)', 'Correo': 'Email', '¿Qué te interesa?': 'What are you interested in?',
    'Quiero recibir por correo novedades y descuentos de Alquimia Soy. Puedo darme de baja cuando quiera.': 'I want to receive news and discounts from Alquimia Soy by email. I can unsubscribe at any time.',
    'Unirme': 'Join', 'Solo usamos tu correo para escribirte sobre Alquimia Soy.': 'We only use your email to write to you about Alquimia Soy.',
    'Gracias por unirte. Te mandamos un correo de bienvenida; si no lo ves, mira en spam.': 'Thank you for joining. We have sent you a welcome email; if you do not see it, check your spam folder.',
    'No pudimos enviar tus datos. Inténtalo de nuevo en un momento.': "We couldn't send your details. Please try again in a moment.",
    'Usamos tus datos solo para responderte.': 'We only use your details to reply to you.',

    /* Trabaja con Alquimia */
    'Elegimos a mano cada producto de la tienda. Si eres artesana, taller o marca de Latinoamérica o Europa, cuéntanos qué haces y te escribimos si encaja con Alquimia.': "We choose every product in the shop by hand. If you are an artisan, workshop or brand from Latin America or Europe, tell us what you make and we'll write to you if it fits Alquimia.",
    'Cómo elegimos': 'How we choose', 'Piezas hechas con intención y respeto por la tradición': 'Pieces made with intention and respect for tradition',
    'Origen claro: quién la hace, dónde y con qué': 'A clear origin: who makes it, where and with what', 'Sin promesas milagrosas ni curas': 'No miracle promises or cures',
    'Capacidad de enviar a España y otros países de Europa': 'Able to ship to Spain and other European countries',
    'Leemos cada mensaje. Si tu propuesta encaja, te escribimos para conocer tus piezas y acordar las condiciones.': "We read every message. If your proposal fits, we'll write to get to know your pieces and agree on terms.",
    'Marca o taller': 'Brand or workshop', 'País': 'Country', '¿Qué creas?': 'What do you make?', 'Instagram o web': 'Instagram or website', '@tumarca o https://...': '@yourbrand or https://...',
    'Cuéntanos de tus piezas': 'Tell us about your pieces', 'Qué haces, cómo lo haces y de dónde viene.': 'What you make, how you make it and where it comes from.',
    'Enviar mi propuesta': 'Send my proposal', 'Gracias. Recibimos tu propuesta. Te mandamos un correo de confirmación; si no lo ves, mira en spam.': 'Thank you. We received your proposal. We have sent you a confirmation email; if you do not see it, check your spam folder.',

    /* Contacto */
    'Hablemos': "Let's talk", '¿Tienes una pregunta o quieres ser parte de Alquimia? Escríbenos y te respondemos pronto.': "Do you have a question or want to be part of Alquimia? Write to us and we'll reply soon.",
    'Escríbenos': 'Write to us', 'Ubicación': 'Location', 'Utrecht, Países Bajos': 'Utrecht, the Netherlands', 'Redes': 'Social media', 'Un puente entre Latinoamérica y Europa 🌿': 'A bridge between Latin America and Europe 🌿',
    'Envíanos un mensaje': 'Send us a message', 'Nombre': 'Name', 'Mensaje': 'Message', 'Enviar mensaje': 'Send message',
    'Gracias. Recibimos tu mensaje y te respondemos pronto.': "Thank you. We've received your message and will reply soon.",

    /* Blog */
    'Reflexiones para transformar': 'Reflections to transform', 'Palabras honestas sobre cuerpo, mente, alma, tierra y comunidad. Sin recetas mágicas.': 'Honest words about body, mind, soul, earth and community. No magic recipes.',
    'Todos': 'All', 'Leer →': 'Read →',
    'El bienestar de 2026 dejó de ser épico (y por fin lo agradecemos)': 'Wellbeing in 2026 stopped being epic (and we are finally grateful)',
    'Volver al cuerpo sin hazañas, sin culpa: el descanso también es transformación.': 'Coming back to the body without feats or guilt: rest is transformation too.',
    'Emprender te encanta. Tu cabeza no siempre opina lo mismo': "You love running your business. Your head doesn't always agree",
    'Sostener la mente cuando el negocio que amas también te agota.': 'Holding your mind steady when the business you love also wears you out.',
    'El propósito no paga las facturas, pero decide cuánto aguantas para pagarlas': "Purpose doesn't pay the bills, but it decides how long you last paying them",
    'Sobre el propósito, el dinero y hasta dónde vale la pena sostener.': 'On purpose, money and how far it is worth holding on.',
    'El planeta no te pide perfección. Te pide que dejes de mentir': "The planet doesn't ask you for perfection. It asks you to stop lying",
    'No se trata de ser perfecta con la Tierra, sino de dejar de mentirnos.': "It isn't about being perfect with the Earth, but about no longer lying to ourselves.",
    'La vida mejora bastante cuando descubres que no eres la única confundida': "Life gets a lot better when you find out you're not the only one confused",
    'La fuerza de saber que no caminas sola.': "The strength of knowing you don't walk alone.",

    /* El Primer Paso */
    '¿Qué intención': 'What intention', 'traes hoy?': 'do you bring today?',
    'Elige la intención de tu ritual y te mostramos qué herramientas la acompañan según la tradición. Es una guía para inspirarte, no una promesa.': "Choose the intention of your ritual and we'll show you which tools go with it according to tradition. It's a guide to inspire you, not a promise.",
    'Tu intención': 'Your intention', 'Herramientas que la acompañan': 'Tools that go with it', 'Lo que la tradición suele usar para esta intención.': 'What tradition often uses for this intention.',
    'Un ritual sencillo': 'A simple ritual', 'Hazlo a tu manera: la intención la pones tú.': 'Do it your way: the intention is yours.', 'Ver en la tienda': 'See in the shop', 'Elegir otra intención': 'Choose another intention',
    'El Primer Paso · una guía inspirada en la tradición, no un consejo médico': 'The First Step · a guide inspired by tradition, not medical advice',
    'Despejar tu espacio y empezar de nuevo.': 'Clear your space and begin again.',
    'En muchas tradiciones, limpiar es el primer gesto de todo ritual: abrir ventanas, dejar que el humo y el sonido recorran la casa y soltar lo que ya no quieres cargar.': 'In many traditions, cleansing is the first gesture of every ritual: opening windows, letting smoke and sound move through the house and letting go of what you no longer want to carry.',
    'Sahumerios, copal y plantas para baños': 'Smudge bundles, copal and plants for baths', 'Una campana o un tambor para cerrar la limpieza': 'A bell or a drum to close the cleansing',
    'Cuarzo transparente o selenita, que la tradición asocia a la claridad': 'Clear quartz or selenite, which tradition associates with clarity',
    'Abre las ventanas y ordena un rincón de tu casa.': 'Open the windows and tidy a corner of your home.', 'Enciende un sahumerio y recorre los espacios de adentro hacia afuera.': 'Light a smudge bundle and walk through the rooms from the inside out.',
    'Cierra con el sonido de la campana y di tu intención en voz alta.': 'Close with the sound of the bell and say your intention out loud.',
    'Cuidar tus límites.': 'Look after your boundaries.',
    'En la tradición, protegerse es poner un límite amoroso: decidir qué entra a tu espacio y qué no, y llevar contigo algo que te lo recuerde.': 'In tradition, protecting yourself means setting a loving boundary: deciding what enters your space and what does not, and carrying something that reminds you of it.',
    'Turmalina negra, obsidiana u ojo de tigre, tradicionalmente usadas como amuleto': "Black tourmaline, obsidian or tiger's eye, traditionally used as amulets", 'Ruda, romero y copal para sahumar la entrada': 'Rue, rosemary and copal to smudge the entrance',
    'Una campana para marcar el inicio y el cierre del ritual': 'A bell to mark the beginning and the end of the ritual', 'Haz primero una limpieza de tu espacio.': 'First, cleanse your space.',
    'Sostén tu piedra en las manos y nombra lo que quieres cuidar.': 'Hold your stone in your hands and name what you want to look after.', 'Déjala en la entrada de tu casa o llévala contigo.': 'Leave it at the entrance of your home or carry it with you.',
    'Abrirte a recibir.': 'Open yourself to receive.', 'Para muchas culturas, la abundancia empieza por agradecer lo que ya tienes y hacerle espacio a lo nuevo.': 'For many cultures, abundance begins with being grateful for what you already have and making room for the new.',
    'Citrino y pirita, que la tradición asocia a la prosperidad': 'Citrine and pyrite, which tradition associates with prosperity', 'Canela, laurel y mezclas para baños': 'Cinnamon, bay leaf and blends for baths', 'Lecturas sobre rituales y gratitud': 'Books on rituals and gratitude',
    'Escribe tres cosas que agradeces hoy.': 'Write down three things you are grateful for today.', 'Escribe en una hoja de laurel lo que quieres recibir.': 'Write on a bay leaf what you want to receive.', 'Guárdala junto a tu piedra en un lugar que veas cada día.': 'Keep it with your stone somewhere you will see it every day.',
    'Volver a ti con ternura.': 'Come back to yourself with tenderness.', 'Rituales para mirarte con cariño: tiempo para ti, palabras amables y objetos que te recuerden quién eres.': 'Rituals to look at yourself with affection: time for you, kind words and objects that remind you who you are.',
    'Cuarzo rosa, que la tradición asocia al amor, o una joya que sea tu recordatorio': 'Rose quartz, which tradition associates with love, or a piece of jewellery as your reminder', 'Cartas para preguntarte qué necesitas hoy': 'Cards to ask yourself what you need today', 'Lecturas de crecimiento personal': 'Books on personal growth',
    'Prepara un baño o un momento a solas, sin prisa.': 'Prepare a bath or a moment alone, without hurry.', 'Saca una carta y escribe lo que te inspira.': 'Draw a card and write down what it inspires in you.', 'Termina con una frase amable para ti, en voz alta.': 'End with a kind sentence for yourself, out loud.',
    'Empezar algo nuevo.': 'Begin something new.', 'Cuando buscas un cambio, la tradición propone despejar, pedir claridad y dar un primer paso concreto.': 'When you are looking for change, tradition suggests clearing, asking for clarity and taking a concrete first step.',
    'Baños de plantas y sahumerios de copal': 'Plant baths and copal smudging', 'Una tirada para mirar tus opciones': 'A spread to look at your options', 'Sonido para cerrar un ciclo y abrir otro': 'Sound to close one cycle and open another',
    'Haz una limpieza con sahumerio.': 'Do a cleansing with a smudge bundle.', 'Saca tres cartas: lo que dejas, lo que llega y tu siguiente paso.': 'Draw three cards: what you leave, what arrives and your next step.', 'Haz hoy una acción pequeña en esa dirección.': 'Take one small action in that direction today.',
    'Bajar el ritmo.': 'Slow down.', 'Rituales sencillos para respirar, escuchar y quedarte en silencio un momento.': 'Simple rituals to breathe, listen and stay in silence for a moment.',
    'Una campana suave para acompañar la meditación': 'A gentle bell to accompany meditation', 'Lavanda e inciensos suaves': 'Lavender and gentle incense', 'Libros de meditación y respiración': 'Books on meditation and breathing',
    'Busca un rincón tranquilo y silencia el teléfono.': 'Find a quiet corner and silence your phone.', 'Haz sonar la campana y respira hasta que el sonido se apague.': 'Ring the bell and breathe until the sound fades.', 'Repítelo tres veces.': 'Repeat three times.'
  };

  var lang = 'es';
  try {
    var g = localStorage.getItem('alq_lang');
    if (g === 'nl') { g = 'en'; localStorage.setItem('alq_lang', g); } // el neerlandés ya no se ofrece
    if (g === 'en') lang = 'en';
  } catch (e) {}
  document.documentElement.lang = lang;

  function trad(s) {
    var k = s.replace(/\s+/g, ' ').trim();
    if (!k) return null;
    var v = Object.prototype.hasOwnProperty.call(EN, k) ? EN[k] : null, m;
    if (v == null && (m = k.match(/^(\d+) productos?$/))) v = m[1] + (m[1] === '1' ? ' product' : ' products');
    if (v == null) return null;
    return s.match(/^\s*/)[0] + v + s.match(/\s*$/)[0]; // conserva los espacios de los lados
  }
  function atributos(el) {
    if (el.closest('[data-notrad]')) return;
    ['placeholder', 'aria-label', 'title'].forEach(function (a) {
      var v = el.getAttribute(a), n = v && trad(v);
      if (n && n !== v) el.setAttribute(a, n);
    });
  }
  function recorrer(raiz) {
    var e = raiz.nodeType === 3 ? raiz.parentNode : raiz;
    if (e && e.closest && e.closest('[data-notrad]')) return; // lo que escriben las personas no se traduce
    if (raiz.nodeType === 3) {
      var p = raiz.parentNode;
      if (!p || /^(SCRIPT|STYLE)$/.test(p.nodeName) || (p.closest && p.closest('.brand,.foot b'))) return;
      var n = trad(raiz.nodeValue);
      if (n && n !== raiz.nodeValue) raiz.nodeValue = n;
      return;
    }
    if (raiz.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(raiz.nodeName)) return;
    atributos(raiz);
    Array.prototype.slice.call(raiz.childNodes).forEach(recorrer);
  }
  function titulo() {
    var t = document.title.split(' | '), n = t.map(function (x) { return x === 'Alquimia Soy' ? x : (trad(x) || x); }).join(' | ');
    if (n !== document.title) document.title = n;
  }

  function selector() {
    var s = document.querySelector('header.bar .bar-right > span.selector');
    if (!s) return; // la portada tiene su propio selector
    var c = document.createElement('div');
    c.className = 'idi';
    c.innerHTML = '<button type="button" class="selector" aria-haspopup="true" aria-expanded="false" aria-label="' + (lang === 'en' ? 'Language: English' : 'Idioma: español') + '">' + lang.toUpperCase() +
      '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' +
      '<div class="idi-menu"><button type="button" lang="es" data-idioma="es">Español</button><button type="button" lang="en" data-idioma="en">English</button></div>';
    s.replaceWith(c);
    c.querySelector('[data-idioma="' + lang + '"]').setAttribute('aria-current', 'true');
    var b = c.querySelector('.selector');
    function abrir(si) { c.classList.toggle('abierto', si); b.setAttribute('aria-expanded', String(si)); }
    c.addEventListener('click', function (e) {
      e.stopPropagation();
      var i = e.target.closest('[data-idioma]');
      if (i) cambiar(i.dataset.idioma); else abrir(!c.classList.contains('abierto'));
    });
    document.addEventListener('click', function () { abrir(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') abrir(false); });
  }
  function cambiar(l) {
    if (l !== 'es' && l !== 'en') return;
    try { localStorage.setItem('alq_lang', l); } catch (e) {}
    location.reload();
  }
  window.ALQ_IDIOMA = { get lang() { return lang; }, cambiar: cambiar };

  selector();
  document.querySelectorAll('input[name="idioma"]').forEach(function (i) { i.value = lang; });
  if (lang === 'en') {
    recorrer(document.body); titulo();
    new MutationObserver(function (cambios) {
      cambios.forEach(function (c) {
        if (c.type === 'attributes') atributos(c.target);
        else Array.prototype.forEach.call(c.addedNodes, recorrer);
      });
      titulo();
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title'] });
  }
})();
