// Estados de solicitud según la bandeja de Posgrados. Única fuente para la tarjeta
// (BandejaPosgrados) y para la lista detallada (ListaSolicitudesPosgrados): si cambian
// aquí, ambas pantallas siguen igual.

// Estados terminales del backend. Todo lo que no esté aquí está "En Proceso".
export const ESTADOS_FINALES_POSGRADOS = ['APROBADA', 'APROBADA_POSGRADOS', 'RECHAZADA', 'RECHAZADA_POSGRADOS'];

// Estados que cuentan como "Aprobadas".
export const ESTADOS_APROBADA_POSGRADOS = ['APROBADA', 'APROBADA_POSGRADOS'];
