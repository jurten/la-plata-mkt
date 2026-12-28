import type { getTranslator } from './i18n';

export type SystemStage = { title: string; description: string; points: string[] };

// Rendered on the server and again when React takes over, so both read one source.
export function getSystemStages(t: ReturnType<typeof getTranslator>): SystemStage[] {
  return [
    { title: t('Publicidad'), description: t('Llegá a quienes necesitan lo que ofrecés.'), points: [t('Campañas en Meta Ads'), t('Contenido y anuncios'), t('Medición y ajustes')] },
    { title: 'Web', description: t('Presentá tu negocio y facilitá el siguiente paso.'), points: [t('Sitios y landing pages'), t('Oferta y servicios'), t('Accesos a la consulta')] },
    { title: t('Consulta'), description: t('Convertí el interés en una consulta.'), points: [t('Formularios de contacto'), t('Pedidos y reservas'), t('Datos para responder')] },
    { title: t('Comunicación'), description: t('Atendé cada consulta por el canal adecuado.'), points: [t('WhatsApp y correo'), t('Atención de consultas'), t('Continuidad del contacto')] },
    { title: 'CRM', description: t('Registrá quién consultó y en qué quedó.'), points: [t('Contactos centralizados'), t('Historial de consultas'), t('Estado de oportunidades')] },
    { title: t('Proceso'), description: t('Dale continuidad a cada consulta.'), points: [t('Etapas y responsables'), t('Tareas y recordatorios'), t('Automatizaciones')] },
    { title: t('Venta'), description: t('Medí los resultados para entender qué mejorar.'), points: [t('Registro de resultados'), t('Seguimiento comercial'), t('Medición del recorrido')] },
  ];
}
