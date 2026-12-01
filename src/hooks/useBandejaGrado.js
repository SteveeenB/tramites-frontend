import { solicitudesApi } from '../api/solicitudesApi';
import { useBandejaSolicitudes } from './useBandejaSolicitudes';

const obtenerBandejaGrado = () => solicitudesApi.getBandejaGrado();

/** Bandeja del Director: solicitudes de grado. */
export const useBandejaGrado = () => useBandejaSolicitudes(obtenerBandejaGrado);
