export const seccion = {
  blockType: 'howItWorks',
  eyebrow: 'Asistente del diplomado',
  titulo: 'Tus dudas no tienen que esperar a la próxima sesión',
  subtitulo:
    'Tu acceso al diplomado incluye chat.aprendoclub.com, un asistente con IA que responde a partir de las clases del programa. Lo tienes mientras dure tu acceso.',
  // Un ctaHref terminado en .mp4 se muestra como video (ver HowItWorks).
  ctaLabel: 'Demo del Coach con AI',
  ctaHref: '/diplomado/asistente/demo.mp4',
  items: [
    {
      iconMode: 'image',
      archivo: 'asistente-privacidad.avif',
      alt: 'Pantalla inicial de aprendobot con el aviso de que los chats no se guardan',
      titulo: 'Empieza con una pregunta',
      descripcion:
        'No guardamos tus conversaciones ni tus adjuntos. Para responderte, los procesamos con proveedores de IA.',
    },
    {
      iconMode: 'image',
      archivo: 'asistente-menciones.avif',
      alt: 'Menú de menciones de aprendobot con la lista de coaches y los temas que atiende cada uno',
      titulo: 'Ve directo al tema',
      descripcion: 'Escribe @ y elige la semana, la clase o el coach sobre el que quieres preguntar.',
    },
    {
      iconMode: 'image',
      archivo: 'asistente-fuentes.avif',
      alt: 'Respuesta de aprendobot con las fuentes consultadas: Semana 4, una clase bonus y Semana 6',
      titulo: 'Pregunta lo que necesites',
      descripcion:
        'Escribe tu duda y recibe una respuesta basada en las clases. El asistente indica de qué semana o clase parte.',
    },
    {
      iconMode: 'image',
      archivo: 'asistente-adjunto.avif',
      alt: 'Pregunta con una imagen adjunta en aprendobot y las clases que consultó para responder',
      titulo: 'Pide una revisión rápida',
      descripcion: 'Adjunta hasta 3 imágenes o enlaces a páginas públicas y pregunta qué puedes mejorar.',
    },
  ],
}

export const BENEFICIO =
  'Asistente con IA en chat.aprendoclub.com para preguntar sobre las clases entre una sesión en vivo y otra.'
export const FEATURE_PLAN = 'Coach con AI'

export const faqs = [
  {
    question: '¿Qué pasa si tengo dudas fuera de las sesiones en vivo?',
    answer:
      'Puedes preguntar en chat.aprendoclub.com, el asistente con IA del diplomado. Responde a partir de las clases del programa y admite hasta 60 preguntas por día. Es un apoyo: tus coaches siguen resolviendo dudas en las sesiones en vivo.',
  },
  {
    question: '¿Qué pasa con lo que adjunto al asistente?',
    answer:
      'No guardamos tus conversaciones ni tus adjuntos, y desaparecen al cerrar o recargar la pestaña. Para responderte, los procesamos con proveedores de IA.',
  },
]
