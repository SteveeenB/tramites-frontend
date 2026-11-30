import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBandejaDirector } from '../hooks/useBandejaDirector';
import EstadoBadge from '../components/bandeja-director/EstadoBadge';
import DecisionSolicitudDetalle from '../components/bandeja-director/DecisionSolicitudDetalle';
import { formatFecha, formatCOP } from '../constants/procesodeGrado';

const DetalleSolicitudDirector = () => {
  const { estado, id } = useParams();
  const navigate = useNavigate();
  const { bandeja, cargando, aprobar, rechazar, accionEnCurso, errorAccion } = useBandejaDirector();

  const solicitud = Object.values(bandeja).flat().find(s => String(s.id) === String(id));
  const esPendiente = solicitud?.estado === 'EN_REVISION';

  const handleAprobar = async () => {
    await aprobar(solicitud.id);
    navigate(`/tramites/bandeja-director/${estado}`);
  };

  const handleRechazar = async (sid, motivo) => {
    await rechazar(sid, motivo);
    navigate(`/tramites/bandeja-director/${estado}`);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => navigate(`/tramites/bandeja-director/${estado}`)}
        className="mb-6 flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-700"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Volver a la lista
      </button>

      {(cargando || !solicitud) && (
        <div className="flex items-center justify-center py-20 text-gray-500">
          <span className="text-sm font-medium">Cargando solicitud…</span>
        </div>
      )}

      {!cargando && solicitud && (
        <div className="flex max-w-3xl flex-col gap-6">
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Terminación de Materias
                </p>
                <p className="font-mono text-xs font-semibold text-blue-700">
                  {solicitud.radicado ?? `#${solicitud.id}`}
                </p>
              </div>
              <EstadoBadge estado={solicitud.estado} />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Estudiante</p>
                <p className="mt-0.5 text-sm font-medium text-gray-800">{solicitud.estudiante?.nombre}</p>
                <p className="text-xs text-gray-500">CC {solicitud.estudiante?.cedula}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Programa</p>
                <p className="mt-0.5 text-sm font-medium text-gray-800">{solicitud.estudiante?.programa || '—'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Fecha solicitud</p>
                <p className="mt-0.5 text-sm font-medium text-gray-800">{formatFecha(solicitud.fechaSolicitud)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Valor del trámite</p>
                <p className="mt-0.5 text-sm font-medium text-gray-800">{formatCOP(solicitud.costo)}</p>
              </div>
            </div>

            {solicitud.observaciones && (
              <div className="mt-4 rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">
                <span className="font-semibold">Observaciones: </span>
                {solicitud.observaciones}
              </div>
            )}
          </div>

          {errorAccion && (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{errorAccion}</p>
          )}

          {esPendiente && (
            <DecisionSolicitudDetalle
              tipo="terminacion"
              solicitud={solicitud}
              accionEnCurso={accionEnCurso}
              onAprobar={handleAprobar}
              onRechazar={handleRechazar}
            />
          )}
        </div>
      )}
    </>
  );
};

export default DetalleSolicitudDirector;
