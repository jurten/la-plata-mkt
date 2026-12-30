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
// Captures of each part of the delivered site, one per entry in `pieces`, in order. A case that has
// them shows those instead of the puzzle. `npm run assets:work -- veterinary --pieces` retakes them.
export interface PieceCapture { name: string; image: string; alt: string; note?: string }
const pieceCaptures: Partial<Record<Project['type'], { alt: string; note?: string }[]>> = {
  veterinary: [
    { alt: 'Tarjeta del sitio que presenta la veterinaria a domicilio' },
    { alt: 'Tarjeta del sitio que presenta las urgencias las 24 horas' },
    // The clinic's own patients are still pending; remove the note when its photos arrive.
    { alt: 'Galería del sitio con fotos de perros y gatos', note: 'Fotos de muestra' },
    { alt: 'Tarjeta del sitio que presenta alimento y productos' },
    { alt: 'Cierre del sitio con un botón para escribir por WhatsApp' },
  ],
};
export function projectPieceCaptures(project: Project): PieceCapture[] | null {
  const captures = pieceCaptures[project.type];
  return captures ? projectDetails[project.type].pieces.map((name, index) => ({ name, image: `/work/${project.type}-site/piece-${index + 1}`, ...captures[index] })) : null;
}
// 3D puzzle pieces (generated with Higgsfield), one per entry in `pieces`, in order.
// Every piece shares one outline (socket left, tab right), so they chain at a fixed pitch.
const projectPuzzles: Partial<Record<Project['type'], string>> = { legal: '/work/legal-pieces' };
export function projectPuzzle(project: Project) {
  const base = projectPuzzles[project.type];
  return base ? projectDetails[project.type].pieces.map((_, index) => `${base}/piece-${index + 1}.webp`) : null;
}
