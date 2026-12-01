import { useCallback, useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { solicitudesApi } from '../api/solicitudesApi';
import { ApiError } from '../api/apiClient';

const BANDEJA_VACIA = { pendientes: [], aprobadas: [], rechazadas: [] };

const mensajeDeError = (e) => {
  if (e instanceof ApiError) {
    if (e.status === 403) return 'No tienes permisos para ver esta bandeja.';
    if (e.status === 404) return 'Director no encontrado.';
    if (e.status >= 500) return 'Error en el servidor. Intenta más tarde.';
  }
  if (e.name === 'TypeError') return 'No se pudo conectar con el servidor.';
  return e.message || 'Error inesperado.';
};

/**
 * Bandeja del Director (común a terminación de materias y grado; antes eran
 * dos hooks idénticos salvo por el endpoint). `obtenerBandeja` debe ser una
 * referencia estable (definida a nivel de módulo).
 *
 * Hallazgo #32: `aprobar` y `rechazar` devuelven true si la acción funcionó y
 * false si falló; en ambos casos el mensaje queda en `errorAccion`.
 */
export const useBandejaSolicitudes = (obtenerBandeja) => {
  const { usuario } = useAuth();

  const [bandeja, setBandeja]           = useState(BANDEJA_VACIA);
  const [cargando, setCargando]         = useState(true);
  const [error, setError]               = useState('');
  const [accionEnCurso, setAccion]      = useState(null); // id de la solicitud en proceso
  const [errorAccion, setErrorAccion]   = useState('');

  const cargarBandeja = useCallback(async () => {
    if (!usuario) return;
    try {
      const data = await obtenerBandeja();
      setBandeja(data);
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }, [usuario, obtenerBandeja]);

  useEffect(() => {
    setCargando(true);
    void cargarBandeja().finally(() => setCargando(false));
  }, [cargarBandeja]);

  const ejecutarAccion = async (id, accion) => {
    setAccion(id);
    setErrorAccion('');
    try {
      await accion();
      await cargarBandeja();
      return true;
    } catch (e) {
      setErrorAccion(mensajeDeError(e));
      return false;
    } finally {
      setAccion(null);
    }
  };

  const aprobar = (id) => ejecutarAccion(id, () => solicitudesApi.aprobar(id));
  const rechazar = (id, motivo = '') => ejecutarAccion(id, () => solicitudesApi.rechazar(id, motivo));

  return { usuario, bandeja, cargando, error, aprobar, rechazar, accionEnCurso, errorAccion };
};
