import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { solicitudesApi } from '../api/solicitudesApi';
import BandejaListadoLayout from '../components/bandeja-director/BandejaListadoLayout';
import EstadoBadge from '../components/bandeja-director/EstadoBadge';
import { ClockIcon, XCircleIcon, CheckCircleIcon } from '../components/bandeja-director/icons';
import { formatFecha } from '../constants/procesodeGrado';
import { ModalConfirmacion } from '../components/ui';
import { ESTADOS_APROBADA_POSGRADOS, ESTADOS_FINALES_POSGRADOS } from '../constants/estadosBandejaPosgrados';

const CONFIG = {
    pendientes: {
        label:        'En Proceso',
        sublabel:     'Solicitudes activas pendientes de acción',
        icono:        <ClockIcon className="h-5 w-5" />,
        mensajeVacio: 'No hay solicitudes en proceso.',
        colores: {
            iconWrapper: 'bg-amber-100 text-amber-700',
            badge:       'bg-amber-100 text-amber-700',
            avatar:      'bg-amber-200 text-amber-800',
        },
    },
    aprobadas: {
        label:        'Aprobadas',
        sublabel:     'Solicitudes aprobadas exitosamente',
        icono:        <CheckCircleIcon className="h-5 w-5" />,
        mensajeVacio: 'No hay solicitudes aprobadas.',
        colores: {
            iconWrapper: 'bg-green-100 text-green-700',
            badge:       'bg-green-100 text-green-700',
            avatar:      'bg-green-200 text-green-800',
        },
    },
    rechazadas: {
        label:        'Rechazadas',
        sublabel:     'Solicitudes no aprobadas',
        icono:        <XCircleIcon className="h-5 w-5" />,
        mensajeVacio: 'No hay solicitudes rechazadas.',
        colores: {
            iconWrapper: 'bg-red-100 text-red-700',
            badge:       'bg-red-100 text-red-700',
            avatar:      'bg-red-200 text-red-800',
        },
    },
};

// ── Modal Rechazo ─────────────────────────────────────────────────────────────
const ModalRechazo = ({ solicitud, onClose, onExito }) => {
    const [motivo, setMotivo] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState(null);

    const handleRechazar = async () => {
        if (!motivo.trim()) { setError('Ingresa el motivo del rechazo.'); return; }
        setEnviando(true);
        try {
            await solicitudesApi.rechazarPosgrados(solicitud.id, motivo.trim());
            onExito();
        } catch (e) {
            setError(e.message || 'No se pudo rechazar.');
            setEnviando(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={(e) => { if (e.target === e.currentTarget && !enviando) onClose(); }}>
            <div className="mx-4 w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
                <h3 className="mb-1 text-lg font-bold text-gray-900">Rechazar solicitud</h3>
                <p className="mb-4 text-sm text-gray-500">
                    Estudiante: <strong>{solicitud.nombreEstudiante}</strong>
                </p>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Motivo <span className="text-red-700">*</span>
                </label>
                <textarea
                    value={motivo}
                    onChange={(e) => { setMotivo(e.target.value); setError(null); }}
                    rows={4}
                    placeholder="Describe el motivo del rechazo…"
                    className="mb-3 w-full rounded-lg border border-gray-200 px-4 py-3 text-sm focus:border-red-300 focus:outline-none resize-none focus:ring-2 focus:ring-primario-borde"
                />
                {error && <p className="mb-3 rounded-lg bg-red-50 px-4 py-2 text-xs text-red-700">{error}</p>}
                <div className="flex gap-3">
                    <button onClick={onClose} disabled={enviando}
                        className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50">
                        Cancelar
                    </button>
                    <button onClick={handleRechazar} disabled={enviando || !motivo.trim()}
                        className="flex-1 rounded-lg bg-primario px-4 py-2.5 text-sm font-semibold text-white hover:bg-primario-hover disabled:opacity-50">
                        {enviando ? 'Rechazando…' : 'Confirmar'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const ListaSolicitudesPosgrados = () => {
    const { tipo, estado } = useParams();
    const [datos, setDatos] = useState({ terminacion: [], grado: [] });
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [generandoId, setGenerandoId] = useState(null);
    const [errorAccion, setErrorAccion] = useState(null);
    const [solicitudARechazar, setSolicitudARechazar] = useState(null);
    // Hallazgos #11 y #31: generar un acta no se puede deshacer, así que se
    // confirma primero. { accion: 'terminacion' | 'grado', solicitud }
    const [confirmacion, setConfirmacion] = useState(null);

    const cargar = useCallback(async () => {
        setCargando(true);
        setError(null);
        try {
            const data = await solicitudesApi.getBandejaPosgrados();
            setDatos(data || { terminacion: [], grado: [] });
        } catch (e) {
            setError(e.message || 'No se pudo cargar.');
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => { void cargar(); }, [cargar]);

    const cfg = CONFIG[estado];
    if (!cfg) {
        return <p className="font-medium text-red-700">Sección no válida.</p>;
    }

    const listaBase = tipo === 'terminacion'
        ? (datos.terminacion || [])
        : (datos.grado || []);

    // FIX TP-198 (Johan Bueno, 07/10/2026): la lista "rechazadas" debe
    // incluir también RECHAZADA_POSGRADOS, no sólo las que rechazó el
    // Director. Antes las solicitudes rechazadas por la misma Posgrados
    // no aparecían en su propia bandeja (CP-029).
    const solicitudes = estado === 'pendientes'
        ? listaBase.filter(s => !ESTADOS_FINALES_POSGRADOS.includes(s.estado))
        : estado === 'aprobadas'
            ? listaBase.filter(s => ESTADOS_APROBADA_POSGRADOS.includes(s.estado))
            : listaBase.filter(s => s.estado === 'RECHAZADA' || s.estado === 'RECHAZADA_POSGRADOS');

    const handleGenerar = async (s) => {
        setGenerandoId(s.id);
        setErrorAccion(null);
        try {
            // aprobar-posgrados responde un JSON de confirmación (no el PDF):
            // primero se aprueba y luego se descarga el certificado por su endpoint.
            // Antes se leía `{ blob }` de la respuesta JSON, quedaba undefined,
            // createObjectURL fallaba y la lista nunca se refrescaba aunque el
            // backend ya hubiera aprobado (el siguiente clic daba 422).
            if (s.estado === 'APROBADA_DIRECTOR') {
                await solicitudesApi.aprobarPosgrados(s.id);
            }
            const { blob } = await solicitudesApi.descargarCertificadoPdf(s.id);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `acta-terminacion-${s.id}.pdf`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            setErrorAccion(
                err?.message
                    ? `No se pudo generar el acta: ${err.message}`
                    : 'No se pudo generar el acta.'
            );
        } finally {
            // Se recarga siempre: si la aprobación se hizo pero la descarga falló,
            // la lista debe mostrar el estado real.
            await cargar();
            setGenerandoId(null);
        }
    };

    // TP-156: Posgrados genera el acta de grado cuando la solicitud está
    // aprobada y el estudiante ya eligió su fecha de grado. El backend
    // (GET /solicitudes/{id}/acta) la genera la primera vez y después
    // devuelve la misma, por eso el botón se mantiene para volver a descargarla.
    const handleActaGrado = async (s) => {
        setGenerandoId(s.id);
        setErrorAccion(null);
        try {
            const { blob } = await solicitudesApi.descargarActa(s.id);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `acta-grado-${s.radicado || s.id}.pdf`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            setErrorAccion(
                err?.message
                    ? `No se pudo generar el acta de grado: ${err.message}`
                    : 'No se pudo generar el acta de grado.'
            );
        } finally {
            setGenerandoId(null);
        }
    };

    // Si el acta de grado ya existe, el botón solo vuelve a descargar la misma
    // (no es irreversible) y no pide confirmación.
    const clicActaGrado = async (s) => {
        if (s.actaGenerada) await handleActaGrado(s);
        else setConfirmacion({ accion: 'grado', solicitud: s });
    };

    const etiquetaActaGrado = (s) => (s.actaGenerada ? 'Descargar acta de grado' : 'Acta de grado');

    // Los handlers ya muestran el error en `errorAccion`; el modal se cierra al terminar.
    const confirmarAccion = async () => {
        const { accion, solicitud } = confirmacion;
        if (accion === 'terminacion') await handleGenerar(solicitud);
        else await handleActaGrado(solicitud);
        setConfirmacion(null);
    };

    const puedeActaGrado = (s) =>
        tipo === 'grado' && s.estado === 'APROBADA' && Boolean(s.fechaGrado);

    const puedeGenerar = (s) =>
        tipo === 'terminacion' && (
            s.estado === 'APROBADA_DIRECTOR' ||
            (s.estado === 'APROBADA' && !s.actaGenerada)
        );

    const puedeRechazar = (s) =>
        s.estado !== 'RECHAZADA'
        && s.estado !== 'RECHAZADA_POSGRADOS'
        && s.estado !== 'APROBADA';

    const tipoLabel = tipo === 'terminacion' ? 'TERMINACIÓN DE MATERIAS' : 'PROCESO DE GRADO';

    const columnas = [
        {
            header: 'Estudiante',
            render: (s) => (
                <div className="flex items-center gap-3">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${cfg.colores.avatar}`}>
                        {(s.nombreEstudiante || '?').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <p className="font-medium text-gray-900">{s.nombreEstudiante || '—'}</p>
                        <p className="text-xs text-gray-500">CC {s.cedulaEstudiante} · Cód. {s.codigoEstudiante || '—'}</p>
                    </div>
                </div>
            ),
        },
        {
            header: 'Programa',
            render: (s) => <p className="text-sm text-gray-600">{s.programa || '—'}</p>,
        },
        {
            header: 'Fecha',
            render: (s) => <p className="text-sm text-gray-600">{formatFecha(s.fechaSolicitud)}</p>,
        },
        {
            header: 'Estado',
            render: (s) => <EstadoBadge estado={s.estado} />,
        },
        ...(tipo === 'grado' ? [{
            header: 'Proyecto',
            render: (s) => <p className="text-sm text-gray-600 max-w-xs truncate">{s.tituloProyecto || '—'}</p>,
        }] : []),
    ];

    const renderAcciones = (s) => (
        <>
            {puedeGenerar(s) && (
                <button
                    type="button"
                    disabled={generandoId === s.id}
                    onClick={() => setConfirmacion({ accion: 'terminacion', solicitud: s })}
                    className="rounded-lg bg-green-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {generandoId === s.id ? 'Generando…' : 'Generar acta'}
                </button>
            )}
            {puedeActaGrado(s) && (
                <button
                    type="button"
                    disabled={generandoId === s.id}
                    onClick={() => { void clicActaGrado(s); }}
                    className="rounded-lg bg-green-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {generandoId === s.id ? 'Generando…' : etiquetaActaGrado(s)}
                </button>
            )}
            {puedeRechazar(s) && (
                <button
                    type="button"
                    disabled={generandoId === s.id}
                    onClick={() => setSolicitudARechazar(s)}
                    className="rounded-lg bg-primario px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-primario-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Rechazar
                </button>
            )}
        </>
    );

    const renderMobileCard = (s) => (
        <div key={s.id} className="rounded-lg border border-gray-200 bg-white p-4 shadow">
            <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${cfg.colores.avatar}`}>
                        {(s.nombreEstudiante || '?').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <p className="font-medium text-gray-900">{s.nombreEstudiante || '—'}</p>
                        <p className="text-xs text-gray-500">{formatFecha(s.fechaSolicitud)}</p>
                    </div>
                </div>
                <EstadoBadge estado={s.estado} />
            </div>
            <div className="text-xs text-gray-500 mb-3">
                <p>{s.programa || '—'}</p>
                <p>CC {s.cedulaEstudiante}</p>
            </div>
            <div className="flex gap-2 flex-wrap">
                {puedeGenerar(s) && (
                    <button type="button" disabled={generandoId === s.id} onClick={() => setConfirmacion({ accion: 'terminacion', solicitud: s })}
                        className="flex-1 rounded-lg bg-green-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-800 disabled:opacity-50">
                        {generandoId === s.id ? 'Generando…' : 'Generar acta'}
                    </button>
                )}
                {puedeActaGrado(s) && (
                    <button type="button" disabled={generandoId === s.id} onClick={() => { void clicActaGrado(s); }}
                        className="flex-1 rounded-lg bg-green-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-800 disabled:opacity-50">
                        {generandoId === s.id ? 'Generando…' : etiquetaActaGrado(s)}
                    </button>
                )}
                {puedeRechazar(s) && (
                    <button type="button" disabled={generandoId === s.id} onClick={() => setSolicitudARechazar(s)}
                        className="flex-1 rounded-lg bg-primario px-3 py-1.5 text-xs font-semibold text-white hover:bg-primario-hover disabled:opacity-50">
                        Rechazar
                    </button>
                )}
            </div>
        </div>
    );

    return (
        <>
            <BandejaListadoLayout
                cfg={cfg}
                estado={estado}
                breadcrumb={`TRÁMITES / POSGRADOS / BANDEJA / ${tipoLabel}`}
                rutaVolver="/tramites"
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
                    onClose={() => setSolicitudARechazar(null)}
                    onExito={() => { setSolicitudARechazar(null); void cargar(); }}
                />
            )}

            {confirmacion && (
                <ModalConfirmacion
                    titulo={confirmacion.accion === 'terminacion'
                        ? 'Generar acta de terminación'
                        : 'Generar acta de grado'}
                    mensaje={confirmacion.accion === 'terminacion' ? (
                        <p>
                            ¿Generar el acta de terminación de materias de{' '}
                            <strong className="text-gray-900">{confirmacion.solicitud.nombreEstudiante}</strong>?
                            {' '}El acta se emite con código de verificación y no se puede deshacer.
                        </p>
                    ) : (
                        <p>
                            ¿Generar el acta de grado de{' '}
                            <strong className="text-gray-900">{confirmacion.solicitud.nombreEstudiante}</strong>?
                            {' '}El estudiante quedará registrado como GRADUADO. Esta acción no se puede deshacer.
                        </p>
                    )}
                    textoConfirmar="Sí, generar"
                    procesando={generandoId === confirmacion.solicitud.id}
                    onConfirmar={confirmarAccion}
                    onCancelar={() => setConfirmacion(null)}
                />
            )}
        </>
    );
};

export default ListaSolicitudesPosgrados;
