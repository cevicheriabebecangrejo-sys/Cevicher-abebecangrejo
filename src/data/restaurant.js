export const IMAGES = {
  hero: '/images/hero-ceviche.jpg',
  cevichePescado: '/images/ceviche-pescado.jpg',
  cevichePota: '/images/ceviche-pota.jpg',
  mascot: '/images/mascot-chef.jpg',
  chef: '/images/chef-jheyson.jpg',
  ronda: '/images/ronda-marina.jpg',
  ronda2: '/images/ronda-marina-2.jpg',
  arroz: '/images/arroz-mariscos.jpg',
  lecheCausa: '/images/leche-causa.jpg',
  chicharronChicha: '/images/chicharron-chicha.jpg',
  portada: '/images/portada.jpg',
  cevicheMixto: '/images/ceviche-mixto.jpg',
  chaufa: '/images/chaufa-mariscos.jpg',
  causa: '/images/causa-acevichada.jpg',
  chicha: '/images/chicha-morada.jpg',
  premioSello4: '/images/premio-sello4.jpg',
  duo: '/images/duo-marino.jpg',
  duoPescado: '/images/duo-pescado.jpg',
  trio: '/images/trio-marino.jpg',
  trioPescado: '/images/trio-pescado.jpg',
};

export const RESTAURANT = {
  name: 'Cevichería Bebé Cangrejo',
  shortName: 'Bebé Cangrejo',
  whatsappNumber: '51943534956',
  phoneDisplay: '943 534 956',
  address: 'Los Jazmines Mz. J5, San Antonio de Jicamarca, Anexo 8, Lurigancho-Chosica 15461, Lima',
  shortAddress: 'San Antonio de Jicamarca, Anexo 8',
  mapsUrl: 'https://maps.google.com/maps?cid=8240299916086472521',
  mapsEmbedUrl: 'https://maps.google.com/maps?cid=8240299916086472521&output=embed',
  reviewUrl: 'https://g.page/r/CUnvA10dbVtyEBE/review',
  socials: {
    tiktok: 'https://www.tiktok.com/@cevicheria.bebe.cangrejo',
    tiktokHandle: '@cevicheria.bebe.cangrejo',
    instagram: 'https://www.instagram.com/cevicheriabebecangrejo',
    instagramHandle: '@cevicheriabebecangrejo',
    facebook: 'https://www.facebook.com/share/1A96RhkQXB/',
    facebookLabel: 'Cevichería Bebé Cangrejo',
  },
  deliveryRange: 'S/ 2 a S/ 4 según zona',
  chefName: 'Jheyson P. L.',
  rating: '5.0',
  reviewCount: 10,
  schedule: {
    weekdays: 'Martes a Viernes: 9:00 a. m. – 9:00 p. m. (Lunes: Descanso)',
    weekends: 'Sábados y Domingos: 9:00 a. m. – 6:00 p. m.',
  },
  paymentMethods: ['Yape', 'Plin', 'Efectivo', 'Transferencia'],
};

export const SPICE_LEVELS = [
  { id: 'sin-picante', label: 'Sin picante', emoji: '🌿' },
  { id: 'suave', label: 'Picante suave', emoji: '🌶️' },
  { id: 'peruano', label: 'Bien picante', emoji: '🔥' },
];

export const PROMOS = [
  {
    id: 'duo-pota',
    name: 'Dúo con Pota',
    category: 'Promos',
    price: 20,
    badge: 'Chicha Gratis',
    serves: '1 persona bien servida',
    description: 'Arroz con mariscos o chaufa de mariscos, más ceviche de pota fresco del día.',
    image: IMAGES.duo,
    freeChicha: true,
    customizableSpice: true,
    variants: [
      { id: 'arroz-mariscos', label: 'Arroz con mariscos', cartLabel: 'Ceviche de pota + Arroz con mariscos', price: 20 },
      { id: 'chaufa-mariscos', label: 'Chaufa de mariscos', cartLabel: 'Ceviche de pota + Chaufa de mariscos', price: 20 },
    ],
  },
  {
    id: 'duo-pescado',
    name: 'Dúo con Pescado',
    category: 'Promos',
    price: 23,
    badge: 'Chicha Gratis',
    serves: '1 persona bien servida',
    description: 'Arroz con mariscos o chaufa de mariscos, más ceviche de pescado fresco del día.',
    image: IMAGES.duoPescado,
    freeChicha: true,
    customizableSpice: true,
    variants: [
      { id: 'arroz-mariscos', label: 'Arroz con mariscos', cartLabel: 'Ceviche de pescado + Arroz con mariscos', price: 23 },
      { id: 'chaufa-mariscos', label: 'Chaufa de mariscos', cartLabel: 'Ceviche de pescado + Chaufa de mariscos', price: 23 },
    ],
  },
  {
    id: 'trio-pota',
    name: 'Trío con Pota',
    category: 'Promos',
    price: 25,
    badge: 'Chicha Gratis',
    serves: '1–2 personas',
    description: 'Arroz o chaufa de mariscos, ceviche de pota y chicharrón de pota crocante.',
    image: IMAGES.trio,
    freeChicha: true,
    customizableSpice: true,
    variants: [
      { id: 'arroz-mariscos', label: 'Arroz con mariscos', cartLabel: 'Ceviche de pota + Arroz con mariscos + Chicharrón', price: 25 },
      { id: 'chaufa-mariscos', label: 'Chaufa de mariscos', cartLabel: 'Ceviche de pota + Chaufa de mariscos + Chicharrón', price: 25 },
    ],
  },
  {
    id: 'trio-pescado',
    name: 'Trío con Pescado',
    category: 'Promos',
    price: 28,
    badge: 'Chicha Gratis',
    serves: '1–2 personas',
    description: 'Arroz o chaufa de mariscos, ceviche de pescado fresco y chicharrón de pota crocante.',
    image: IMAGES.trioPescado,
    freeChicha: true,
    customizableSpice: true,
    variants: [
      { id: 'arroz-mariscos', label: 'Arroz con mariscos', cartLabel: 'Ceviche de pescado + Arroz con mariscos + Chicharrón', price: 28 },
      { id: 'chaufa-mariscos', label: 'Chaufa de mariscos', cartLabel: 'Ceviche de pescado + Chaufa de mariscos + Chicharrón', price: 28 },
    ],
  },
  {
    id: 'ronda-1',
    name: 'Ronda Marina – Opción 1',
    category: 'Rondas',
    price: 50,
    badge: 'Bandeja Familiar',
    serves: '3–4 personas',
    description: 'Bandeja familiar con causa acevichada, ceviche, arroz con mariscos, chaufa, chicharrón de pota y acompañamientos.',
    image: IMAGES.ronda,
    freeChicha: false,
    customizableSpice: true,
  },
  {
    id: 'ronda-2',
    name: 'Ronda Marina – Opción 2',
    category: 'Rondas',
    price: 50,
    badge: 'Bandeja Familiar',
    serves: '3–4 personas',
    description: 'Bandeja familiar con leche de tigre al centro, ceviche, arroz, chaufa, chicharrón de pota y acompañamientos.',
    image: IMAGES.ronda2,
    freeChicha: false,
    customizableSpice: true,
  },
];

export const MENU_ITEMS = [
  { id: 'ceviche-pescado', name: 'Ceviche de Pescado', category: 'Ceviches', price: 18, badge: 'El favorito', description: 'Trozos de pescado fresco del día, marinados en limón con ají limo, cebolla, camote, choclo y cancha.', image: IMAGES.cevichePescado, customizableSpice: true },
  { id: 'ceviche-pota', name: 'Ceviche de Pota', category: 'Ceviches', price: 12, description: 'Finos cortes de pota tierna marinados en nuestra leche de tigre especial, ají limo, camote, choclo y cancha.', image: IMAGES.cevichePota, customizableSpice: true },
  { id: 'leche-tigre', name: 'Leche de Tigre', category: 'Ceviches', price: 12, badge: 'Cítrica', description: 'Fresca, cremosa y con el punto perfecto de picante, acompañada de cancha crocante y chifles.', image: IMAGES.lecheCausa, customizableSpice: true, variants: [{ id: 'clasica-12', label: 'Clásica · S/ 12', cartLabel: 'Clásica', price: 12 }, { id: 'grande-15', label: 'Grande · S/ 15', cartLabel: 'Grande', price: 15 }] },
  { id: 'causa-acevichada', name: 'Causa Acevichada', category: 'Ceviches', price: 12, badge: '1 día antes', preOrderDays: 1, description: 'Suave causa de papa amarilla coronada con ceviche de pescado fresco. Se prepara por encargo con 1 día de anticipación.', image: IMAGES.causa, customizableSpice: true },
  { id: 'ceviche-mixto', name: 'Ceviche Mixto', category: 'Ceviches', price: 18, badge: 'Pescado + Pota', description: 'Ceviche de pescado y pota, acompañado de chicharrón de pota crocante y chifles.', image: IMAGES.cevicheMixto, customizableSpice: true },
  { id: 'arroz-mariscos', name: 'Arroz con Mariscos', category: 'Calientes', price: 20, description: 'Clásico jugoso y lleno de sabor norteño, con mariscos seleccionados flambeados al pisco.', image: IMAGES.arroz, customizableSpice: false },
  { id: 'chaufa-mariscos', name: 'Arroz Chaufa de Mariscos', category: 'Calientes', price: 20, description: 'La fusión perfecta: arroz salteado al wok a fuego alto con mariscos frescos y toque oriental.', image: IMAGES.chaufa, customizableSpice: false },
  { id: 'chicharron-pota', name: 'Chicharrón de Pota', category: 'Calientes', price: 15, badge: 'Crocante', description: 'Pota doradita y crocante acompañada de yuca frita, una porción de ceviche y mayonesa de la casa.', image: IMAGES.chicharronChicha, customizableSpice: false },
  { id: 'chicha-morada', name: 'Chicha Morada Casera', category: 'Bebidas', price: 10, description: 'Casera, bien heladita y refrescante. Elige presentación personal o jarra de 1 litro para la mesa.', image: IMAGES.chicha, customizableSpice: false, variants: [{ id: 'jarra-1l', label: 'Jarra 1L · S/ 10', cartLabel: 'Jarra 1L', price: 10 }, { id: 'personal', label: 'Personal · S/ 2', cartLabel: 'Personal', price: 2 }] },
];

export const ALL_CATALOG = [...PROMOS, ...MENU_ITEMS];

export const REVIEWS = [
  { id: 'r1', author: 'Franklin Palacios', rating: 5, text: 'Excelente servicio', source: 'Google Maps' },
  { id: 'r2', author: 'Isaac Chota', rating: 5, text: 'Estaba muy bueno', source: 'Google Maps' },
  { id: 'r3', author: 'Leofernandezz', rating: 5, text: 'Muy buen lugar, 100% recomendado, buen ambiente y un lugar seguro.', source: 'Google Maps' },
];

export const REVIEW_TEMPLATES = [
  '¡El mejor ceviche de Jicamarca! Súper fresco, bien servido y la atención 10/10 🦀🍋',
  'Riquísimo el Trío Marino con su chicha morada gratis. Llegó rapidísimo por delivery ⭐',
  'Excelente sazón, súper limpio y precios justos. 100% recomendado para toda la familia 🙌',
  'La Ronda Marina espectacular para compartir. ¡Volveremos pronto a Bebé Cangrejo! 🔥',
];

export const GALLERY_ITEMS = [
  { id: 'g1', dishId: 'ceviche-pescado', title: 'Ceviche de Pescado del Día', caption: 'Pesca fresca marinada al instante con ají limo y camote glaseado.', image: IMAGES.cevichePescado },
  { id: 'g2', dishId: 'ronda-1', title: 'Ronda Marina Familiar', caption: 'Bandeja generosa para compartir entre 3 a 4 personas.', image: IMAGES.ronda },
  { id: 'g3', dishId: 'trio-pescado', title: 'Trío Marino + Chicha Gratis', caption: 'Ceviche, arroz o chaufa de mariscos y chicharrón crocante.', image: IMAGES.trioPescado },
  { id: 'g4', dishId: 'ceviche-mixto', title: 'Ceviche Mixto Especial', caption: 'Pescado fresco, pota tierna, chicharrón y chifles.', image: IMAGES.cevicheMixto },
  { id: 'g5', dishId: 'arroz-mariscos', title: 'Arroz con Mariscos al Pisco', caption: 'Jugoso, aromático y servido al momento.', image: IMAGES.arroz },
  { id: 'g6', dishId: 'chaufa-mariscos', title: 'Chaufa de Mariscos al Wok', caption: 'Salteado a fuego alto con toque oriental.', image: IMAGES.chaufa },
  { id: 'g7', dishId: 'causa-acevichada', title: 'Causa Acevichada', caption: 'Papa amarilla suave coronada con ceviche (por encargo 1 día antes).', image: IMAGES.causa },
  { id: 'g8', dishId: 'chicharron-pota', title: 'Chicharrón de Pota Crocante', caption: 'Con yuca frita doradita, ceviche y mayonesa de la casa.', image: IMAGES.chicharronChicha },
];

export const FAQS = [
  { q: '¿Cuál es el horario de atención?', a: 'Atendemos de martes a viernes de 9:00 a. m. a 9:00 p. m., y sábados y domingos de 9:00 a. m. a 6:00 p. m. Los lunes descansamos (puedes dejar tu reserva para el martes).' },
  { q: '¿Cuánto cuesta el delivery y en qué zonas reparten?', a: 'Repartimos en San Antonio de Jicamarca (Anexo 8 y zonas cercanas). El costo es de S/ 2 a S/ 4 según dirección.' },
  { q: '¿Cómo funciona la promoción de Chicha Morada GRATIS?', a: 'Por cada Dúo o Trío que agregues a tu pedido, te regalamos 1 Chicha Morada automáticamente en el carrito.' },
  { q: '¿Qué métodos de pago aceptan?', a: 'No cobramos en la web. Aceptamos Yape, Plin, efectivo o transferencia al confirmar por WhatsApp.' },
  { q: '¿La Causa Acevichada se pide con anticipación?', a: 'Sí, se prepara por encargo con 1 día de anticipación. El carrito te pedirá elegir la fecha.' },
  { q: '¿Puedo recoger mi pedido en tienda?', a: 'Claro, selecciona Recojo en tienda en tu carrito (sin costo de delivery) en Los Jazmines Mz. J5, Anexo 8.' },
];

export const ASSISTANT_TOPICS = [
  {
    id: 'promos',
    icon: '🎁',
    shortLabel: 'Promos y Chicha Gratis',
    question: '¿Qué promociones tienen hoy?',
    answer: '¡Por cada Dúo (S/ 20–23) o Trío (S/ 25–28) llevas 1 Chicha Morada GRATIS! También tenemos Rondas Marinas familiares a S/ 50 para 3–4 personas.',
    action: { type: 'add', dishId: 'trio-pescado', label: '+ Agregar Trío con Pescado (S/ 28)' },
    secondaryAction: { type: 'navigate', href: '/promociones/', label: 'Ver las 6 promos' },
  },
  {
    id: 'favoritos',
    icon: '⭐',
    shortLabel: 'Platos más pedidos',
    question: '¿Qué plato me recomiendas?',
    answer: 'Los favoritos de la casa son el Ceviche de Pescado (S/ 18), el Trío con Pescado con Chicha GRATIS (S/ 28) y el Ceviche Mixto (S/ 18). Todo preparado al instante por el chef Jheyson P. L.',
    action: { type: 'add', dishId: 'ceviche-pescado', label: '+ Agregar Ceviche de Pescado (S/ 18)' },
    secondaryAction: { type: 'navigate', href: '/carta/', label: 'Explorar toda la carta' },
  },
  {
    id: 'delivery',
    icon: '🛵',
    shortLabel: 'Delivery (S/ 2–4)',
    question: '¿Cuánto cuesta el delivery?',
    answer: 'Hacemos delivery en San Antonio de Jicamarca (Anexo 8 y alrededores) desde S/ 2 hasta S/ 4 según zona. El recojo en tienda es totalmente GRATIS.',
    action: { type: 'openCart', label: 'Abrir mi pedido' },
  },
  {
    id: 'horario',
    icon: '🕐',
    shortLabel: 'Horario de hoy',
    question: '¿Cuál es el horario de atención?',
    answer: 'Atendemos Martes a Viernes de 9:00 a. m. a 9:00 p. m., y Sábados y Domingos de 9:00 a. m. a 6:00 p. m. (Lunes descansamos, con reservas abiertas para el martes).',
    action: { type: 'navigate', href: '/contacto/', label: 'Ver ubicación y horario' },
  },
  {
    id: 'ubicacion',
    icon: '📍',
    shortLabel: 'Cómo llegar',
    question: '¿Dónde están ubicados?',
    answer: 'Estamos en Los Jazmines Mz. J5, San Antonio de Jicamarca, Anexo 8, Lurigancho-Chosica 15461, Lima.',
    action: { type: 'external', url: RESTAURANT.mapsUrl, label: 'Abrir en Google Maps' },
  },
  {
    id: 'pagos',
    icon: '💳',
    shortLabel: 'Yape, Plin y pagos',
    question: '¿Qué métodos de pago aceptan?',
    answer: 'Aceptamos Yape, Plin, Efectivo y Transferencia bancaria. No pedimos tarjeta en la web: todo se coordina rápido por WhatsApp al 943 534 956.',
    action: { type: 'openCart', label: 'Ir a mi carrito' },
  },
  {
    id: 'familiar',
    icon: '👨‍👩‍👧‍👦',
    shortLabel: 'Pedido familiar',
    question: '¿Qué conviene para 3 o 4 personas?',
    answer: 'Para compartir en familia te recomiendo la Ronda Marina (S/ 50) + una Jarra de Chicha Morada de 1L (S/ 10). ¡Quedan todos felices!',
    action: { type: 'add', dishId: 'ronda-1', label: '+ Agregar Ronda Marina (S/ 50)' },
    secondaryAction: { type: 'add', dishId: 'chicha-morada', label: '+ Jarra Chicha 1L (S/ 10)' },
  },
  {
    id: 'causa',
    icon: '📅',
    shortLabel: 'Causa por encargo',
    question: '¿Cómo pido la Causa Acevichada?',
    answer: 'La Causa Acevichada (S/ 12) se prepara fresquita por encargo con 1 día de anticipación. Agrégala al carrito y elige la fecha de entrega.',
    action: { type: 'add', dishId: 'causa-acevichada', label: '+ Reservar Causa Acevichada (S/ 12)' },
  },
  {
    id: 'resena',
    icon: '💛',
    shortLabel: 'Dejar 5 estrellas',
    question: 'Quiero dejar una reseña de 5 estrellas',
    answer: '¡Muchas gracias por tu apoyo! 🦀💛 Puedes tocar el botón de abajo para abrir nuestro asistente de reseñas y publicar tus 5 estrellas directo en Google Maps.',
    action: { type: 'openReview', label: '⭐ Dejar 5 estrellas en Google' },
  },
];

export function formatPEN(v) {
  return `S/ ${Number(v).toFixed(2)}`;
}
