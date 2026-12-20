export const workServices = [
  { id: 'all', label: 'Todos' }, { id: 'content', label: 'Contenido' },
  { id: 'web', label: 'Web' }, { id: 'systems', label: 'Sistemas' },
] as const;
export interface ProjectLink { label: string; url: string }
export type ProjectKind = 'client' | 'concept';
// Client cases are delivered work; concepts are illustrative studies.
// Add an external URL only when a real, public site or demo is supplied.
export const projects = [
  { id: 'brios-veterinaria', type: 'veterinary' as const, kind: 'client' as ProjectKind, title: 'Cuidado cercano, a un mensaje de distancia', category: 'Brios Clínica Veterinaria', summary: 'Un sitio para una clínica veterinaria de La Plata que presenta la atención en consultorio, a domicilio y de urgencia, y lleva cada visita a una consulta directa por WhatsApp o teléfono.', scope: 'Sitio web, contenidos, galería de pacientes, catálogo de alimentos y contacto por WhatsApp.', url: null as string | null, motion: '/work/veterinary-transition' as string | null },
  { id: 'proyecto-inmobiliario', type: 'real-estate' as const, kind: 'concept' as ProjectKind, title: 'Demanda, atención y seguimiento', category: 'Proyecto inmobiliario', summary: 'Una presencia social, un espacio para ordenar oportunidades y automatizaciones pensadas como partes del mismo recorrido de trabajo.', scope: 'Contenido, ingreso de consultas, organización y seguimiento.', url: null as string | null, motion: null as string | null },
  { id: 'proyecto-juridico', type: 'legal' as const, kind: 'concept' as ProjectKind, title: 'Credibilidad que convierte', category: 'Proyecto jurídico', summary: 'Un sistema de contenidos y una experiencia web orientados a presentar información con claridad y abrir un camino directo hacia la consulta.', scope: 'Identidad de contenido, jerarquía web y puntos de contacto.', url: null as string | null, motion: null as string | null },
  { id: 'proyecto-sistema', type: 'automation' as const, kind: 'concept' as ProjectKind, title: 'Cada consulta, un próximo paso', category: 'Sistema comercial', summary: 'Un ejemplo de cómo conectar el ingreso de consultas, la organización de contactos y el seguimiento en un mismo recorrido.', scope: 'CRM, automatizaciones e integración de canales.', url: null as string | null, motion: null as string | null },
];

export const projectDetails = {
  veterinary: {
    industry: 'Salud animal', services: ['Web', 'Contenido'], filters: ['web', 'content'],
    problem: 'Cómo mostrar a las familias de La Plata que su mascota puede atenderse sin traslados y que una urgencia se resuelve con un mensaje o una llamada.',
    context: 'Brios atiende perros, gatos y mascotas exóticas en consultorio y a domicilio, con urgencias las 24 horas en el Gran La Plata.',
    pieces: ['Servicios y atención a domicilio', 'Urgencias 24 h', 'Galería de pacientes', 'Catálogo de alimentos', 'Contacto por WhatsApp'], links: [] as ProjectLink[],
  },
  'real-estate': {
    industry: 'Inmobiliario', services: ['Contenido', 'CRM', 'Automatizaciones'], filters: ['content', 'systems'],
    problem: 'Cómo conectar la presencia social, el ingreso de consultas y el seguimiento de oportunidades en un mismo recorrido.',
    context: null,
    pieces: ['Contenido', 'Ingreso de consultas', 'Organización', 'Seguimiento'], links: [] as ProjectLink[],
  },
  legal: {
    industry: 'Servicios jurídicos', services: ['Contenido', 'Web'], filters: ['content', 'web'],
    problem: 'Cómo presentar la información de un estudio jurídico con claridad y abrir un camino directo hacia la consulta.',
    context: null,
    pieces: ['Identidad de contenido', 'Jerarquía web', 'Puntos de contacto'], links: [] as ProjectLink[],
  },
  automation: {
    industry: 'Gestión comercial', services: ['CRM', 'Automatizaciones', 'Integraciones'], filters: ['systems'],
    problem: 'Cómo conectar el ingreso de consultas, la organización de contactos y el seguimiento en un mismo recorrido.',
    context: null,
    pieces: ['CRM', 'Automatizaciones', 'Integración de canales'], links: [] as ProjectLink[],
  },
} as const;
export type Project = typeof projects[number];
export function projectPath(project: Project, locale: 'es' | 'en') {
  return `${locale === 'en' ? '/en/work' : '/trabajos'}/${project.id}/`;
}
// Concept artwork is rendered per language as PNG. Client cases are captures of
// the delivered site, which exists in one language, so they share a WebP.
export function projectImage(project: Project, locale: 'es' | 'en', variant: 'cover' | 'type' = 'cover') {
  const base = `/work/${project.type}${variant === 'type' ? '-type' : ''}`;
  if (project.kind === 'client') return `${base}.webp`;
  return `${base}${locale === 'en' ? '.en' : ''}.png`;
}
// A short looping capture of the delivered site in motion: `${motion}.mp4` plus a `${motion}.webp` poster.
export function projectMotion(project: Project) {
  return project.motion ? { video: `${project.motion}.mp4`, poster: `${project.motion}.webp` } : null;
}
// 3D puzzle pieces (generated with Higgsfield), one per entry in `pieces`, in order.
// Every piece shares one outline (socket left, tab right), so they chain at a fixed pitch.
const projectPuzzles: Partial<Record<Project['type'], string>> = { veterinary: '/work/veterinary-pieces' };
export function projectPuzzle(project: Project) {
  const base = projectPuzzles[project.type];
  return base ? projectDetails[project.type].pieces.map((_, index) => `${base}/piece-${index + 1}.webp`) : null;
}
export function projectLabel(project: Project) {
  return project.kind === 'client' ? 'Caso de cliente' : 'Estudio conceptual';
}
