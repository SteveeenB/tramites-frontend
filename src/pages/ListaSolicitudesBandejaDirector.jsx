import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBandejaDirector } from '../hooks/useBandejaDirector';
import { useBandejaGrado } from '../hooks/useBandejaGrado';
import { useConfirmarAprobacion } from '../hooks/useConfirmarAprobacion';
import BandejaListadoLayout from '../components/bandeja-director/BandejaListadoLayout';
import EstadoBadge from '../components/bandeja-director/EstadoBadge';
import ModalRechazo from '../components/bandeja-director/ModalRechazo';
import ModalAprobarSolicitud from '../components/bandeja-director/ModalAprobarSolicitud';
import AccionesSolicitudLista from '../components/bandeja-director/AccionesSolicitudLista';
import BarraCreditos from '../components/bandeja-director/BarraCreditos';
import DocsBadge from '../components/bandeja-director/DocsBadge';
import { ClockIcon, XCircleIcon, CheckCircleIcon } from '../components/bandeja-director/icons';
import { formatFecha, formatCOP } from '../constants/procesodeGrado';

/**
 * Lista de solicitudes del Director (terminación de materias y grado).
 * Antes eran dos archivos casi idénticos (ListaSolicitudesDirector y
 * ListaSolicitudesGrado); lo que cambia por tipo está en TIPOS.
 */

// ── Por estado (común a los dos tipos) ────────────────────────────────────────
const ESTADOS = {
  pendientes: {
    label: 'Solicitudes Pendientes',
    icono: <ClockIcon className="h-5 w-5" />,
    conAcciones: true,
    colores: {
      iconWrapper: 'bg-amber-100 text-amber-700',
      badge: 'bg-amber-100 text-amber-700',
      card: 'border-amber-200 bg-amber-50',
      avatar: 'bg-amber-200 text-amber-800',
    },
  },
  aprobadas: {
    label: 'Solicitudes Aprobadas',
    icono: <CheckCircleIcon className="h-5 w-5" />,
    conAcciones: false,
    colores: {
      iconWrapper: 'bg-green-100 text-green-700',
      badge: 'bg-green-100 text-green-700',
      card: 'border-green-200 bg-green-50',
      avatar: 'bg-green-200 text-green-800',
    },
  },
  rechazadas: {
    label: 'Solicitudes Rechazadas',
    icono: <XCircleIcon className="h-5 w-5" />,
    conAcciones: false,
    colores: {
      iconWrapper: 'bg-red-100 text-red-700',
      badge: 'bg-red-100 text-red-700',
      card: 'border-red-200 bg-red-50',
      avatar: 'bg-red-200 text-red-800',
    },
  },
};

// ── Columnas reutilizables ────────────────────────────────────────────────────
const colEstudiante = (cfg) => ({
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
});

const COL_PROGRAMA = {
  header: 'Programa',
  render: (s) => <p className="text-sm text-gray-600">{s.estudiante?.programa || '—'}</p>,
};

const COL_FECHA = {
  header: 'Fecha',
  render: (s) => <p className="text-sm text-gray-600">{formatFecha(s.fechaSolicitud)}</p>,
};

const COL_ESTADO = {
  header: 'Estado',
  render: (s) => <EstadoBadge estado={s.estado} />,
};

const COL_VALOR = {
  header: 'Valor',
  render: (s) => <p className="text-sm font-semibold text-gray-700">{formatCOP(s.costo)}</p>,
};

const COL_CREDITOS = {
  header: 'Créditos',
  render: (s) => (
    <BarraCreditos
      aprobados={s.estudiante?.creditosAprobados}
      requeridos={s.estudiante?.creditosRequeridos}
    />
  ),
};

const COL_DOCS = {
  header: 'Docs',
  render: (s) => (
    <DocsBadge
      cargados={s.documentosCargados}
      requeridos={s.documentosRequeridos}
    />
  ),
};

// ── Lo que cambia por tipo ────────────────────────────────────────────────────
const TIPOS = {
  terminacion: {
    sublabel: 'Terminación de Materias',
    mensajesVacio: {
      pendientes: 'No hay solicitudes pendientes de revisión.',
      aprobadas: 'No hay solicitudes aprobadas.',
      rechazadas: 'No hay solicitudes rechazadas.',
    },
    breadcrumb: 'TRÁMITES / DIRECTOR / SOLICITUDES / TERMINACIÓN DE MATERIAS',
    rutaVer: (estado, id) => `/tramites/bandeja-director/${estado}/${id}`,
    columnas: (cfg) => [colEstudiante(cfg), COL_PROGRAMA, COL_FECHA, COL_ESTADO, COL_VALOR],
    cuerpoMovil: (s) => (
      <div className="mt-3 space-y-1 text-xs text-gray-500">
        <p>{s.estudiante?.programa || '—'}</p>
        <p>CC {s.estudiante?.cedula}</p>
        {s.costo != null && <p className="font-semibold text-gray-700">{formatCOP(s.costo)}</p>}
      </div>
    ),
  },
  grado: {
    sublabel: 'Solicitud de Grado',
    mensajesVacio: {
      pendientes: 'No hay solicitudes de grado pendientes de revisión.',
      aprobadas: 'No hay solicitudes de grado aprobadas.',
      rechazadas: 'No hay solicitudes de grado rechazadas.',
    },
    breadcrumb: 'TRÁMITES / DIRECTOR / SOLICITUDES / SOLICITUD DE GRADO',
    rutaVer: (estado, id) => `/tramites/bandeja-director/grado/${estado}/${id}`,
    columnas: (cfg) => [colEstudiante(cfg), COL_PROGRAMA, COL_CREDITOS, COL_FECHA, COL_DOCS, COL_ESTADO],
    cuerpoMovil: (s) => (
      <div className="mt-3 space-y-2 text-xs text-gray-500">
        <p>{s.estudiante?.programa || '—'}</p>
        <div className="flex items-center gap-4">
          <BarraCreditos
            aprobados={s.estudiante?.creditosAprobados}
            requeridos={s.estudiante?.creditosRequeridos}
          />
          <DocsBadge cargados={s.documentosCargados} requeridos={s.documentosRequeridos} />
        </div>
        {s.observacionesDirector && (
          <p className="italic text-gray-500">{s.observacionesDirector}</p>
        )}
      </div>
    ),
  },
};

// ── Lista común ───────────────────────────────────────────────────────────────
const ListaBandeja = ({ tipo, datos }) => {
  const { estado } = useParams();
  const navigate = useNavigate();
  const { bandeja, cargando, error, aprobar, rechazar, accionEnCurso, errorAccion } = datos;
  const [solicitudARechazar, setSolicitudARechazar] = useState(null);
  // Hallazgo #4: aprobar no se puede deshacer, así que se confirma primero.
  const { solicitudAAprobar, pedirAprobacion, cancelarAprobacion, confirmarAprobacion } =
    useConfirmarAprobacion(aprobar);

  const tipoCfg = TIPOS[tipo];
  const cfg = ESTADOS[estado] && {
    ...ESTADOS[estado],
    sublabel: tipoCfg.sublabel,
    mensajeVacio: tipoCfg.mensajesVacio[estado],
  };
  const solicitudes = bandeja[estado] ?? [];

  if (!cfg) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="font-medium text-red-700">Sección no válida.</p>
      </div>
    );
  }

  const verDetalle = (s) => navigate(tipoCfg.rutaVer(estado, s.id));

  const renderAcciones = (s) => (
    <AccionesSolicitudLista
      solicitud={s}
      conAcciones={cfg.conAcciones}
      accionEnCurso={accionEnCurso}
      onAprobar={pedirAprobacion}
      onRechazar={setSolicitudARechazar}
      onVer={verDetalle}
    />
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
      {tipoCfg.cuerpoMovil(s)}
      <div className="mt-4 flex gap-2">
        <AccionesSolicitudLista
          movil
          solicitud={s}
          conAcciones={cfg.conAcciones}
          accionEnCurso={accionEnCurso}
          onAprobar={pedirAprobacion}
          onRechazar={setSolicitudARechazar}
          onVer={verDetalle}
        />
      </div>
    </div>
  );

  return (
    <>
      <BandejaListadoLayout
        cfg={cfg}
        estado={estado}
        breadcrumb={tipoCfg.breadcrumb}
        rutaVolver="/tramites/bandeja-solicitudes"
        solicitudes={solicitudes}
        cargando={cargando}
        error={error}
        errorAccion={errorAccion}
        columnas={tipoCfg.columnas(cfg)}
        renderAcciones={renderAcciones}
        renderMobileCard={renderMobileCard}
      />

      {solicitudARechazar && (
        <ModalRechazo
          solicitud={solicitudARechazar}
          procesando={accionEnCurso === solicitudARechazar.id}
          onConfirmar={(id, motivo) => { void rechazar(id, motivo); setSolicitudARechazar(null); }}
          onCancelar={() => setSolicitudARechazar(null)}
        />
      )}

      {solicitudAAprobar && (
        <ModalAprobarSolicitud
          tipo={tipo}
          nombreEstudiante={solicitudAAprobar.estudiante?.nombre}
          procesando={accionEnCurso === solicitudAAprobar.id}
          onConfirmar={confirmarAprobacion}
          onCancelar={cancelarAprobacion}
        />
      )}
    </>
  );
};

// Un envoltorio por tipo: cada uno llama siempre al mismo hook de datos, así el
// orden de los hooks no cambia entre renders aunque cambie `tipo`.
const ListaTerminacion = () => <ListaBandeja tipo="terminacion" datos={useBandejaDirector()} />;
const ListaGrado = () => <ListaBandeja tipo="grado" datos={useBandejaGrado()} />;

const ListaSolicitudesBandejaDirector = ({ tipo }) =>
  (tipo === 'grado' ? <ListaGrado /> : <ListaTerminacion />);

export default ListaSolicitudesBandejaDirector;
