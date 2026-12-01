import { solicitudesApi } from '../api/solicitudesApi';
import { useBandejaSolicitudes } from './useBandejaSolicitudes';

const obtenerBandejaTerminacion = () => solicitudesApi.getBandejaDirector();

/** Bandeja del Director: solicitudes de terminación de materias. */
export const useBandejaDirector = () => useBandejaSolicitudes(obtenerBandejaTerminacion);
