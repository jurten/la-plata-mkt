import type { getTranslator } from './i18n';

/*
 * One invented client, Sofía, crosses the seven stages. Casa Norte is an example
 * business: nothing here describes a real client or a real result.
 */
export function getSystemStory(t: ReturnType<typeof getTranslator>) {
  return {
    // What the caption under the device tells, one line per stage.
    moments: [
      [t('Lunes, 10:24'), t('Sofía ve el anuncio')],
      [t('Lunes, 10:25'), t('Entra a la web')],
      [t('Lunes, 10:27'), t('Escribe su consulta')],
      [t('Lunes, 10:31'), t('Recibe una respuesta')],
      [t('Lunes, 10:32'), t('Casa Norte ya tiene sus datos')],
      [t('Jueves, 10:00'), t('El equipo visita su casa')],
      [t('Doce días después'), t('Sofía confirma la compra')],
    ],
    clocks: ['10:24', '10:25', '10:27', '10:31'],
    pause: t('Pausar'),
    play: t('Reproducir'),
    note: t('Historia de ejemplo'),
    sponsored: t('Publicidad'),
    caption: t('Tu cocina nueva, hecha a medida para tu casa'),
    cta: t('Pedí tu presupuesto'),
    headline: t('Cocinas hechas a medida'),
    subline: t('Diseño, fabricación e instalación'),
    services: [t('Diseño'), t('Fabricación'), t('Instalación')],
    formTitle: t('Contanos qué necesitás'),
    nameLabel: t('Nombre'),
    phoneLabel: t('Teléfono'),
    messageLabel: t('Mensaje'),
    name: 'Sofía Méndez',
    phone: '221 555 0142',
    message: t('Quiero renovar mi cocina. ¿Hacen visitas?'),
    send: t('Enviar consulta'),
    formNote: t('Te respondemos por WhatsApp'),
    online: t('en línea'),
    today: t('Hoy'),
    replies: [t('¡Hola, Sofía! Sí, la visita es sin cargo'), t('¿Te queda bien el jueves a las 10?'), t('¡Perfecto!')],
    contacts: t('Contactos'),
    tracking: t('Seguimiento'),
    results: t('Resultados'),
    search: t('Buscar un contacto'),
    fresh: t('Nueva'),
    people: [
      ['SM', 'Sofía Méndez', t('Cocina a medida')],
      ['MR', 'Martín Ríos', t('Placard, esperando medidas')],
      ['LP', 'Lucía Paz', t('Baño, presupuesto enviado')],
      ['EV', 'Estudio Vera', t('Oficina, primera consulta')],
      ['TC', 'Tomás Cabral', t('Vestidor, visita agendada')],
    ],
    project: t('Cocina a medida'),
    source: [[t('Llegó por'), 'Meta Ads'], [t('Teléfono'), '221 555 0142'], [t('Canal'), 'WhatsApp']],
    history: [['10:24', t('Vio el anuncio')], ['10:27', t('Envió su consulta')], ['10:31', t('Recibió respuesta')]],
    lanes: [t('Consulta nueva'), t('Visita agendada'), t('Presupuesto enviado')],
    deals: [[['Estudio Vera', t('Oficina')], ['Ana Quiroga', t('Placard')]], [['Tomás Cabral', t('Vestidor')]], [['Lucía Paz', t('Baño')], ['Bruno Sala', t('Cocina')]]],
    tasks: [t('Llamar hoy'), t('Jueves, 10:00'), t('Esperando respuesta')],
    reminder: t('Recordatorio enviado a Sofía'),
    origin: t('Llegó por este anuncio'),
    route: [[t('Lunes'), t('Vio el anuncio')], [t('Lunes'), t('Recibió respuesta')], [t('Jueves'), t('Tuvo la visita')], [t('Día 12'), t('Confirmó la compra')]],
    sold: t('Venta confirmada'),
  };
}
export type SystemStory = ReturnType<typeof getSystemStory>;

/** Milliseconds: how long each stage stays, and when its small events happen. */
export const TIMELINE = [
  { stay: 6200, beats: [700, 4700] },
  { stay: 6200, beats: [700, 4700] },
  { stay: 7400, beats: [900, 1900, 2900, 5700] },
  { stay: 8000, beats: [1300, 2700, 4100, 5700] },
  { stay: 7600, beats: [1100, 1900, 2500, 3100] },
  { stay: 8200, beats: [1200, 2500, 3500, 5200] },
  { stay: 8800, beats: [1000, 1600, 2200, 2800, 3500] },
];

/** How many of a stage's events have already happened. */
export const beatAt = (stage: number, elapsed: number) => TIMELINE[stage].beats.filter(at => at <= elapsed).length;
