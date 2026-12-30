export const workServices = [
  { id: 'all', label: 'Todos' }, { id: 'content', label: 'Contenido' },
  { id: 'web', label: 'Web' }, { id: 'systems', label: 'Sistemas' },
] as const;
export interface ProjectLink { label: string; url: string }
// Delivered client work only. Add an external URL only when the site is public under the client's own domain.
export const projects = [
  { id: 'brios-veterinaria', type: 'veterinary' as const, title: 'Cuidado cercano, a un mensaje de distancia', category: 'Brios Clínica Veterinaria', summary: 'Un sitio para una clínica veterinaria de La Plata que presenta la atención en consultorio, a domicilio y de urgencia, y lleva cada visita a una consulta directa por WhatsApp o teléfono.', url: null as string | null },
  { id: 'laumann-asociados', type: 'legal' as const, title: 'Lo legal, en palabras simples', category: 'Laumann & Asociados', summary: 'Un sitio para un estudio jurídico de La Plata que explica jubilaciones, amparos de salud y sucesiones sin tecnicismos, y lleva cada situación a una consulta por WhatsApp, formulario o email.', url: 'https://laumannasociados.com.ar/' as string | null },
];

export const projectDetails = {
  veterinary: {
    industry: 'Salud animal', services: ['Web', 'Contenido'], filters: ['web', 'content'],
    problem: 'Cómo mostrar a las familias de La Plata que su mascota puede atenderse sin traslados y que una urgencia se resuelve con un mensaje o una llamada.',
    context: 'Brios atiende perros, gatos y mascotas exóticas en consultorio y a domicilio, con urgencias las 24 horas en el Gran La Plata.',
    pieces: ['Servicios y atención a domicilio', 'Urgencias 24 h', 'Galería de pacientes', 'Alimento y productos', 'Contacto por WhatsApp'], links: [] as ProjectLink[],
  },
  legal: {
    industry: 'Servicios jurídicos', services: ['Web', 'Contenido'], filters: ['web', 'content'],
    problem: 'Cómo ayudar a personas y familias de La Plata a reconocer su situación sin conocer los términos legales, y a dar el primer paso con una consulta clara.',
    context: 'Con más de 30 años de trayectoria en La Plata, el estudio acompaña jubilaciones y pensiones, reajustes de haberes, amparos de salud y sucesiones.',
    pieces: ['Servicios explicados por situación', 'El proceso en tres pasos', 'Preguntas frecuentes', 'Formulario de consulta', 'Contacto por WhatsApp'], links: [] as ProjectLink[],
  },
} as const;
export type Project = typeof projects[number];
export function projectPath(project: Project, locale: 'es' | 'en') {
  return `${locale === 'en' ? '/en/work' : '/trabajos'}/${project.id}/`;
}
// A filter is offered only when it narrows the list; one that keeps everything or nothing is noise.
export function usefulWorkFilters() {
  const narrowing = workServices.filter(({ id }) => {
    const matches = projects.filter(project => (projectDetails[project.type].filters as readonly string[]).includes(id)).length;
    return matches > 0 && matches < projects.length;
  });
  return narrowing.length ? [workServices[0], ...narrowing] : [];
}
// Captures of the delivered site, which exists in one language, so both locales share them.
// `npm run assets:work` regenerates them.
export function projectImage(project: Project, variant: 'cover' | 'type' = 'cover') {
  return `/work/${project.type}${variant === 'type' ? '-type' : ''}.webp`;
}
// A short looping capture of the delivered site in motion, with its poster.
export function projectMotion(project: Project) {
  return { video: `/work/${project.type}-transition.mp4`, poster: `/work/${project.type}-transition.webp` };
}
// One photo per entry in `pieces`, in order, with the point that must stay in view when its panel is
// closed: x from 0 to 1, y in percent, and the height of the eyes from 0 to 1 for the low strips of a
// phone. `npm run assets:grain` prints the blue copy of each one.
export interface PiecePhoto { name: string; image: string; alt: string; size: readonly [number, number]; focus: readonly [x: number, y: number, eyes: number] }
const piecePhotos: Record<Project['type'], { note: string; photos: Omit<PiecePhoto, 'name' | 'image'>[] }> = {
  // Generated for this page. Replace them when the clinic sends real ones.
  veterinary: {
    note: 'Imágenes ilustrativas, generadas con IA',
    photos: [
      { alt: 'Un beagle espera en la puerta de su casa junto al maletín violeta de la veterinaria', size: [1600, 1066], focus: [.505, 50, .34] },
      { alt: 'Una ambulancia veterinaria llega de noche con las luces encendidas y un perro a bordo', size: [1600, 1066], focus: [.5, 50, .36] },
      { alt: 'Fotos de perros, gatos, un loro, un conejo y un cobayo colgadas de dos cordeles con broches', size: [1600, 1066], focus: [.43, 50, .33] },
      { alt: 'Un gato naranja se asoma sobre un plato amarillo con alimento', size: [1600, 1066], focus: [.5, 50, .42] },
      { alt: 'Una mano sostiene un teléfono con un chat abierto y un beagle espera en el sillón', size: [1600, 1066], focus: [.5, 50, .52] },
    ],
  },
  // Generated for this page, in the same light and with the colours of the firm.
  legal: {
    note: 'Imágenes ilustrativas, generadas con IA',
    photos: [
      { alt: 'Una pareja mayor lee una carta en la mesa de la cocina, con el mate al lado', size: [1600, 1066], focus: [.41, 50, .4] },
      { alt: 'Tres tarjetas en fila con uno, dos y tres puntos, y una mano que señala la segunda', size: [1600, 1066], focus: [.5, 50, .5] },
      { alt: 'Un hombre mayor con anteojos apoya la cara en la mano y mira a cámara', size: [1600, 1066], focus: [.44, 50, .37] },
      { alt: 'Dos manos completan un formulario en una notebook, con el mate al lado', size: [1600, 1066], focus: [.5, 50, .42] },
      { alt: 'Una mujer sonríe al leer un mensaje en su teléfono', size: [1600, 1066], focus: [.52, 50, .3] },
    ],
  },
};
export function projectPieces(project: Project) {
  const { note, photos } = piecePhotos[project.type];
  return { note, photos: photos.map((photo, index): PiecePhoto => ({ ...photo, name: projectDetails[project.type].pieces[index], image: `/work/${project.type}-photos/piece-${index + 1}` })) };
}
