import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBandejaGrado } from '../hooks/useBandejaGrado';
import EstadoBadge from '../components/bandeja-director/EstadoBadge';
import ModalRechazo from '../components/bandeja-director/ModalRechazo';
import { ModalConfirmacion } from '../components/ui';
import { solicitudesApi } from '../api/solicitudesApi';

const TIPO_PROYECTO = {
  INVESTIGACION:    'Trabajo de Investigación',
  MONOGRAFIA:       'Monografía',
  SISTEMATIZACION:  'Sistematización del Conocimiento',
  TRABAJO_DIRIGIDO: 'Trabajo Dirigido',
  PASANTIA:         'Pasantía',
};

const TIPO_DOC = {
  FOTO_ESTUDIANTE:    'Fotografía del Estudiante',
  ACTA_SUSTENTACION:  'Acta de Sustentación',
  CERTIFICADO_INGLES: 'Certificado de Inglés',
};

const formatBytes = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const DocCard = ({ doc }) => {
  const esImagen = doc.contentType?.startsWith('image/');
  const esPdf    = doc.contentType === 'application/pdf';
  const label    = TIPO_DOC[doc.tipo] || doc.tipo;
  const fileUrl  = doc.url;

  const iconBg  = esImagen ? 'bg-blue-500' : esPdf ? 'bg-red-500' : 'bg-gray-500';
  const iconTxt = esImagen ? 'IMG' : esPdf ? 'PDF' : 'DOC';

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow">
      <div className="flex min-w-0 items-center gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white ${iconBg}`}>
          {iconTxt}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-800">{label}</p>
          <p className="truncate text-xs text-gray-500">
            {doc.nombreOriginal}
            {doc.tamano ? <span className="ml-1 text-gray-500">· {formatBytes(doc.tamano)}</span> : null}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 gap-2">
        {(esImagen || esPdf) && fileUrl && (
          <button
            type="button"
            onClick={() => window.open(fileUrl, '_blank', 'noopener')}
            className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
          >
            Ver
          </button>
        )}
        {fileUrl && (
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-200"
          >
            Descargar
          </a>
        )}
      </div>
    </div>
  );
};

const DetalleSolicitudGrado = () => {
  const { estado, id } = useParams();
  const navigate = useNavigate();
  const { usuario, bandeja, cargando, aprobar, rechazar, accionEnCurso, errorAccion } = useBandejaGrado();

  const [documentos, setDocumentos]       = useState([]);
  const [cargandoDocs, setCargandoDocs]   = useState(true);
  const [modalRechazo, setModalRechazo]   = useState(false);
  // Hallazgo #4: aprobar no se puede deshacer, así que se confirma primero.
  const [modalAprobar, setModalAprobar]   = useState(false);

  const solicitud = Object.values(bandeja).flat().find(s => String(s.id) === String(id));
  const esPendiente = solicitud?.estado === 'EN_REVISION' || solicitud?.estado === 'PENDIENTE_PAGO';

  useEffect(() => {
    if (!id) return;
    setCargandoDocs(true);
    solicitudesApi.getDocumentos(Number(id), usuario?.cedula)
      .then(setDocumentos)
      .catch(() => setDocumentos([]))
      .finally(() => setCargandoDocs(false));
  }, [id, usuario?.cedula]);

  const handleAprobar = async () => {
    await aprobar(solicitud.id);
    setModalAprobar(false);
    navigate(`/tramites/bandeja-director/grado/${estado}`);
  };

  const handleRechazar = async (sid, motivo) => {
    await rechazar(sid, motivo);
    setModalRechazo(false);
    navigate(`/tramites/bandeja-director/grado/${estado}`);
  };

  return (
    <>
            <button
              type="button"
              onClick={() => navigate(`/tramites/bandeja-director/grado/${estado}`)}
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
              <div className="mx-auto flex max-w-3xl flex-col gap-6">

                {/* ── Info general ────────────────────────────────────── */}
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Solicitud de Grado
                      </p>
                      <p className="font-mono text-xs font-semibold text-red-700">
                        {solicitud.radicado ?? `#${solicitud.id}`}
                      </p>
                      <h2 className="mt-1 text-xl font-bold text-gray-900">
                        {solicitud.tituloProyecto || 'Sin título'}
                      </h2>
                      {solicitud.tipoProyecto && (
                        <p className="mt-0.5 text-sm text-gray-500">
                          {TIPO_PROYECTO[solicitud.tipoProyecto] ?? solicitud.tipoProyecto}
                        </p>
                      )}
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
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Fecha</p>
                      <p className="mt-0.5 text-sm font-medium text-gray-800">{solicitud.fechaSolicitud || '—'}</p>
                    </div>
                  </div>

                  {solicitud.observacionesDirector && (
                    <div className="mt-4 rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">
                      <span className="font-semibold">Observaciones: </span>
                      {solicitud.observacionesDirector}
                    </div>
                  )}
                </div>

                {/* ── Resumen del proyecto ─────────────────────────────── */}
                {solicitud.resumenProyecto && (
                  <div className="rounded-lg border border-gray-200 bg-white p-6 shadow">
                    <h3 className="mb-3 text-base font-bold text-gray-900">Resumen del Proyecto</h3>
                    <p className="text-sm leading-relaxed text-gray-600">{solicitud.resumenProyecto}</p>
                  </div>
                )}

                {/* ── Documentos ──────────────────────────────────────── */}
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 shadow">
                  <h3 className="mb-4 text-base font-bold text-gray-900">Documentos adjuntos</h3>
                  {cargandoDocs ? (
                    <p className="text-sm text-gray-600">Cargando documentos…</p>
                  ) : documentos.length === 0 ? (
                    <p className="text-sm text-gray-600">No hay documentos adjuntos.</p>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {documentos.map(doc => <DocCard key={doc.id} doc={doc} />)}
                    </div>
                  )}
                </div>

                {/* ── Acciones ────────────────────────────────────────── */}
                {errorAccion && (
                  <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{errorAccion}</p>
                )}

                {esPendiente && (
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      disabled={!!accionEnCurso}
                      onClick={() => setModalRechazo(true)}
                      className="rounded-lg border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                    >
                      Rechazar
                    </button>
                    <button
                      type="button"
                      disabled={!!accionEnCurso}
                      onClick={() => setModalAprobar(true)}
                      className="rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:opacity-50"
                    >
                      {accionEnCurso ? 'Procesando…' : 'Aprobar Solicitud'}
                    </button>
                  </div>
                )}

              </div>
            )}

      {modalRechazo && solicitud && (
        <ModalRechazo
          solicitud={solicitud}
          procesando={!!accionEnCurso}
          onConfirmar={handleRechazar}
          onCancelar={() => setModalRechazo(false)}
        />
      )}

      {modalAprobar && solicitud && (
        <ModalConfirmacion
          titulo="Aprobar solicitud de grado"
          mensaje={(
            <p>
              ¿Aprobar la solicitud de grado de{' '}
              <strong className="text-gray-900">{solicitud.estudiante?.nombre}</strong>?
              {' '}Se habilitará el pago de derechos de grado y se enviarán las solicitudes de paz y salvo.
            </p>
          )}
          textoConfirmar="Sí, aprobar"
          procesando={!!accionEnCurso}
          onConfirmar={handleAprobar}
          onCancelar={() => setModalAprobar(false)}
        />
      )}
    </>
  );
};

export default DetalleSolicitudGrado;
