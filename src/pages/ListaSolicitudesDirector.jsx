import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBandejaDirector } from '../hooks/useBandejaDirector';
import BandejaListadoLayout from '../components/bandeja-director/BandejaListadoLayout';
import EstadoBadge from '../components/bandeja-director/EstadoBadge';
import ModalRechazo from '../components/bandeja-director/ModalRechazo';
import { ModalConfirmacion } from '../components/ui';
import { ClockIcon, XCircleIcon, CheckCircleIcon, EyeIcon } from '../components/bandeja-director/icons';
import { formatFecha, formatCOP } from '../constants/procesodeGrado';

const CONFIG = {
  pendientes: {
    label: 'Solicitudes Pendientes', sublabel: 'Terminación de Materias',
    icono: <ClockIcon className="h-5 w-5" />,
    mensajeVacio: 'No hay solicitudes pendientes de revisión.',
    conAcciones: true,
    colores: {
      iconWrapper: 'bg-amber-100 text-amber-700',
      badge: 'bg-amber-100 text-amber-700',
      card: 'border-amber-200 bg-amber-50',
      avatar: 'bg-amber-200 text-amber-800',
    },
  },
  aprobadas: {
    label: 'Solicitudes Aprobadas', sublabel: 'Terminación de Materias',
    icono: <CheckCircleIcon className="h-5 w-5" />,
    mensajeVacio: 'No hay solicitudes aprobadas.',
    conAcciones: false,
    colores: {
      iconWrapper: 'bg-green-100 text-green-700',
      badge: 'bg-green-100 text-green-700',
      card: 'border-green-200 bg-green-50',
      avatar: 'bg-green-200 text-green-800',
    },
  },
  rechazadas: {
    label: 'Solicitudes Rechazadas', sublabel: 'Terminación de Materias',
    icono: <XCircleIcon className="h-5 w-5" />,
    mensajeVacio: 'No hay solicitudes rechazadas.',
    conAcciones: false,
    colores: {
      iconWrapper: 'bg-red-100 text-red-700',
      badge: 'bg-red-100 text-red-700',
      card: 'border-red-200 bg-red-50',
      avatar: 'bg-red-200 text-red-800',
    },
  },
};

const ListaSolicitudesDirector = () => {
  const { estado } = useParams();
  const navigate = useNavigate();
  const { bandeja, cargando, error, aprobar, rechazar, accionEnCurso, errorAccion } = useBandejaDirector();
  const [solicitudARechazar, setSolicitudARechazar] = useState(null);
  // Hallazgo #4: aprobar no se puede deshacer, así que se confirma primero.
  const [solicitudAAprobar, setSolicitudAAprobar] = useState(null);

  // `aprobar` ya captura el error en `errorAccion`; el modal se cierra al terminar.
  const confirmarAprobacion = async () => {
    await aprobar(solicitudAAprobar.id);
    setSolicitudAAprobar(null);
  };

  const cfg = CONFIG[estado];
  const solicitudes = bandeja[estado] ?? [];

  if (!cfg) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="font-medium text-red-700">Sección no válida.</p>
      </div>
    );
  }

  const columnas = [
    {
      header: 'Estudiante',
      render: (s) => (
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${cfg.colores.avatar}`}>
            {(s.estudiante?.nombre || 'E').slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-gray-900">{s.estudiante?.nombre}</p>
            <p className="text-xs text-gray-500">CC {s.estudiante?.cedula}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Programa',
      render: (s) => <p className="text-sm text-gray-600">{s.estudiante?.programa || '—'}</p>,
    },
    {
      header: 'Fecha',
      render: (s) => <p className="text-sm text-gray-600">{formatFecha(s.fechaSolicitud)}</p>,
    },
    {
      header: 'Estado',
      render: (s) => <EstadoBadge estado={s.estado} />,
    },
    {
      header: 'Valor',
      render: (s) => <p className="text-sm font-semibold text-gray-700">{formatCOP(s.costo)}</p>,
    },
  ];

  const renderAcciones = (s) => (
    <>
      {cfg.conAcciones && (
        <>
          <button
            type="button"
            disabled={accionEnCurso === s.id}
            onClick={() => setSolicitudAAprobar(s)}
            className="rounded-lg bg-green-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {accionEnCurso === s.id ? 'Procesando…' : 'Aprobar'}
          </button>
          <button
            type="button"
            disabled={accionEnCurso === s.id}
            onClick={() => setSolicitudARechazar(s)}
            className="rounded-lg bg-primario px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-primario-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            Rechazar
          </button>
        </>
      )}
      <button
        type="button"
        onClick={() => navigate(`/tramites/bandeja-director/${estado}/${s.id}`)}
        className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
      >
        <EyeIcon className="h-3.5 w-3.5" />
        Ver
      </button>
    </>
  );

  const renderMobileCard = (s) => (
    <div key={s.id} className={`rounded-lg border p-4 shadow ${cfg.colores.card}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${cfg.colores.avatar}`}>
            {(s.estudiante?.nombre || 'E').slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-gray-900">{s.estudiante?.nombre}</p>
            <p className="text-xs text-gray-500">{formatFecha(s.fechaSolicitud)}</p>
          </div>
        </div>
        <EstadoBadge estado={s.estado} />
      </div>
      <div className="mt-3 space-y-1 text-xs text-gray-500">
        <p>{s.estudiante?.programa || '—'}</p>
        <p>CC {s.estudiante?.cedula}</p>
        {s.costo != null && <p className="font-semibold text-gray-700">{formatCOP(s.costo)}</p>}
      </div>
      <div className="mt-4 flex gap-2">
        {cfg.conAcciones && (
          <>
            <button
              type="button"
              disabled={accionEnCurso === s.id}
              onClick={() => setSolicitudAAprobar(s)}
              className="flex-1 rounded-lg bg-green-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {accionEnCurso === s.id ? 'Proc…' : 'Aprobar'}
            </button>
            <button
              type="button"
              disabled={accionEnCurso === s.id}
              onClick={() => setSolicitudARechazar(s)}
              className="flex-1 rounded-lg bg-primario px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-primario-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              Rechazar
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => navigate(`/tramites/bandeja-director/${estado}/${s.id}`)}
          className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
        >
          <EyeIcon className="h-3.5 w-3.5" />
          Ver
        </button>
      </div>
    </div>
  );

  return (
    <>
      <BandejaListadoLayout
        cfg={cfg}
        estado={estado}
        breadcrumb="TRÁMITES / DIRECTOR / SOLICITUDES / TERMINACIÓN DE MATERIAS"
        rutaVolver="/tramites/bandeja-solicitudes"
        solicitudes={solicitudes}
        cargando={cargando}
        error={error}
        errorAccion={errorAccion}
        columnas={columnas}
        renderAcciones={renderAcciones}
        renderMobileCard={renderMobileCard}
      />

      {solicitudARechazar && (
        <ModalRechazo
          solicitud={solicitudARechazar}
          procesando={accionEnCurso === solicitudARechazar.id}
          onConfirmar={(id, motivo) => { rechazar(id, motivo); setSolicitudARechazar(null); }}
          onCancelar={() => setSolicitudARechazar(null)}
        />
      )}

      {solicitudAAprobar && (
        <ModalConfirmacion
          titulo="Aprobar solicitud"
          mensaje={(
            <p>
              ¿Aprobar la solicitud de terminación de materias de{' '}
              <strong className="text-gray-900">{solicitudAAprobar.estudiante?.nombre}</strong>?
              {' '}El estudiante será notificado.
            </p>
          )}
          textoConfirmar="Sí, aprobar"
          procesando={accionEnCurso === solicitudAAprobar.id}
          onConfirmar={confirmarAprobacion}
          onCancelar={() => setSolicitudAAprobar(null)}
        />
      )}
    </>
  );
};

export default ListaSolicitudesDirector;
