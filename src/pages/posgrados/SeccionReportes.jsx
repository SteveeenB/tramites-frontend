import React, { useCallback, useEffect, useRef, useState } from 'react';
import PosgradosHeader from '../../components/posgrados/PosgradosHeader';
import { reportesApi } from '../../api/reportesApi';

const formatPesos = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n || 0);

const formatDias = (n) => Number(n || 0).toFixed(1);

// Fecha local en formato YYYY-MM-DD (toISOString usaría UTC y podría correr el día).
const aIsoLocal = (fecha) => {
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  const dd = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mm}-${dd}`;
};

const rangoMesActual = () => {
  const hoy = new Date();
  return {
    desde: aIsoLocal(new Date(hoy.getFullYear(), hoy.getMonth(), 1)),
    hasta: aIsoLocal(new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0)),
  };
};

const TARJETAS = [
  { clave: 'solicitudesActivas',   label: 'Solicitudes activas',   acento: 'border-t-blue-500' },
  { clave: 'certificadosEmitidos', label: 'Certificados emitidos', acento: 'border-t-emerald-500' },
  { clave: 'solicitudesGrado',     label: 'Solicitudes de grado',  acento: 'border-t-purple-500' },
  { clave: 'ingresos',             label: 'Ingresos del periodo',  acento: 'border-t-amber-500', moneda: true },
];

// ── CSV ────────────────────────────────────────────────────────────────────
const SEPARADOR = ';';

const celdaCsv = (valor) => {
  const texto = valor == null ? '' : String(valor);
  return /[";\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
};

const filaCsv = (celdas) => celdas.map(celdaCsv).join(SEPARADOR);

// Decimales con coma para que Excel en español los reconozca como número.
const decimalCsv = (n) => formatDias(n).replace('.', ',');

export const construirCsv = ({ desde, hasta, ingresosPorTramite = [], tiemposDirector = [] }) => {
  const totalCantidad = ingresosPorTramite.reduce((s, i) => s + (i.cantidad || 0), 0);
  const totalIngresos = ingresosPorTramite.reduce((s, i) => s + (i.total || 0), 0);

  const lineas = [
    filaCsv(['Reporte de Posgrados', `Desde ${desde}`, `Hasta ${hasta}`]),
    '',
    filaCsv(['Ingresos por trámite']),
    filaCsv(['Trámite', 'Cantidad', 'Total recaudado (COP)']),
    ...ingresosPorTramite.map((i) => filaCsv([i.tramite, i.cantidad ?? 0, i.total ?? 0])),
    filaCsv(['Total', totalCantidad, totalIngresos]),
    '',
    filaCsv(['Tiempo promedio de aprobación por Director']),
    filaCsv(['Director', 'Programa', 'Solicitudes', 'Promedio (días)']),
    ...tiemposDirector.map((t) => filaCsv([t.director, t.programa, t.solicitudes ?? 0, decimalCsv(t.promedioDias)])),
  ];

  return `﻿${lineas.join('\r\n')}\r\n`;
};

const descargarCsv = (contenido, nombre) => {
  const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
};

// ── Componente ─────────────────────────────────────────────────────────────
const SeccionReportes = () => {
  const [rangoInicial] = useState(rangoMesActual);
  const [desde, setDesde] = useState(rangoInicial.desde);
  const [hasta, setHasta] = useState(rangoInicial.hasta);
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const ultimaConsulta = useRef(0);

  const consultar = useCallback(async (d, h) => {
    if (!d || !h) {
      setError('Selecciona las fechas "Desde" y "Hasta".');
      return;
    }
    if (d > h) {
      setError('La fecha "Desde" no puede ser posterior a la fecha "Hasta".');
      return;
    }

    const id = ++ultimaConsulta.current;
    setCargando(true);
    setError(null);
    try {
      const resp = await reportesApi.getResumen(d, h);
      if (id !== ultimaConsulta.current) return;
      setDatos(resp ? { ...resp, desde: resp.desde || d, hasta: resp.hasta || h } : null);
    } catch (err) {
      if (id !== ultimaConsulta.current) return;
      setDatos(null);
      setError(`No se pudo cargar el reporte: ${err?.message || 'error desconocido'}.`);
    } finally {
      if (id === ultimaConsulta.current) setCargando(false);
    }
  }, []);

  useEffect(() => {
    void consultar(rangoInicial.desde, rangoInicial.hasta);
  }, [consultar, rangoInicial]);

  const onSubmit = (e) => {
    e.preventDefault();
    void consultar(desde, hasta);
  };

  const ingresos = datos?.ingresosPorTramite || [];
  const tiempos = datos?.tiemposDirector || [];
  const metricas = datos?.metricas || {};
  const sinMovimientos = !!datos && ingresos.length === 0 && tiempos.length === 0;
  const puedeExportar = !cargando && !error && !!datos && !sinMovimientos;

  const exportar = () => {
    if (!puedeExportar) return;
    descargarCsv(construirCsv(datos), `reportes_${datos.desde}_${datos.hasta}.csv`);
  };

  return (
    <div>
      <PosgradosHeader
        breadcrumb="Operación / Reportes"
        titulo="Reportes y Dashboard"
        descripcion="Indicadores clave de la gestión de posgrados en el rango de fechas seleccionado. Exporta las tablas a CSV."
        accion={
          <button type="button" onClick={exportar} disabled={!puedeExportar}
            className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50">
            Exportar CSV
          </button>
        }
      />

      {/* Filtro de fechas */}
      <form onSubmit={onSubmit}
        className="mb-6 flex flex-wrap items-end gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <label htmlFor="reportes-desde" className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">
            Desde
          </label>
          <input id="reportes-desde" type="date" value={desde} max={hasta || undefined}
            onChange={(e) => setDesde(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-slate-500 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="reportes-hasta" className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">
            Hasta
          </label>
          <input id="reportes-hasta" type="date" value={hasta} min={desde || undefined}
            onChange={(e) => setHasta(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-slate-500 focus:outline-none" />
        </div>
        <button type="submit" disabled={cargando}
          className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50">
          {cargando ? 'Consultando…' : 'Consultar'}
        </button>
      </form>

      {error && (
        <div role="alert" className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {cargando && !error && (
        <div role="status" className="mb-6 rounded-2xl border border-slate-200 bg-white px-5 py-8 text-center text-sm text-slate-500 shadow-sm">
          Cargando reporte…
        </div>
      )}

      {!cargando && !error && datos && (
        <>
          {/* Cards de métricas */}
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TARJETAS.map((m) => (
              <div key={m.clave} className={`rounded-2xl border border-slate-200 border-t-4 ${m.acento} bg-white p-5 shadow-sm`}>
                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400">{m.label}</p>
                <p className="text-2xl font-extrabold text-slate-900">
                  {m.moneda ? formatPesos(metricas[m.clave]) : (metricas[m.clave] ?? 0)}
                </p>
              </div>
            ))}
          </div>

          {sinMovimientos ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-sm text-slate-500">
              No hay movimientos en el periodo seleccionado
            </div>
          ) : (
            <>
              {/* Tiempos de aprobación por director */}
              <div className="mb-6 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="border-b border-slate-100 px-6 py-4">
                  <h3 className="text-base font-bold text-slate-900">Tiempo promedio de aprobación por Director</h3>
                  <p className="text-xs text-slate-500">Promedio de días desde que la solicitud entra a revisión (después del pago) hasta la decisión del Director.</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
                        <th className="px-4 py-3 text-left">Director</th>
                        <th className="px-4 py-3 text-left">Programa</th>
                        <th className="px-4 py-3 text-right">Solicitudes</th>
                        <th className="px-4 py-3 text-right">Promedio (días)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {tiempos.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-6 text-center text-xs text-slate-500">
                            Sin decisiones de directores en el periodo.
                          </td>
                        </tr>
                      ) : tiempos.map((t) => {
                        const dias = Number(t.promedioDias || 0);
                        return (
                          <tr key={`${t.director}-${t.programa}`} className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-slate-800">{t.director}</td>
                            <td className="px-4 py-3 text-xs text-slate-600">{t.programa}</td>
                            <td className="px-4 py-3 text-right text-slate-800">{t.solicitudes ?? 0}</td>
                            <td className="px-4 py-3 text-right">
                              <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                                dias <= 3 ? 'bg-emerald-100 text-emerald-700' :
                                dias <= 5 ? 'bg-amber-100 text-amber-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {formatDias(dias)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Ingresos por trámite */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="border-b border-slate-100 px-6 py-4">
                  <h3 className="text-base font-bold text-slate-900">Ingresos por trámite</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
                        <th className="px-4 py-3 text-left">Trámite</th>
                        <th className="px-4 py-3 text-right">Cantidad</th>
                        <th className="px-4 py-3 text-right">Total recaudado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {ingresos.map((i) => (
                        <tr key={i.tramite} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-medium text-slate-800">{i.tramite}</td>
                          <td className="px-4 py-3 text-right text-slate-700">{i.cantidad ?? 0}</td>
                          <td className="px-4 py-3 text-right font-semibold text-slate-900">{formatPesos(i.total)}</td>
                        </tr>
                      ))}
                      <tr className="bg-slate-50 font-bold">
                        <td className="px-4 py-3 text-slate-800">Total</td>
                        <td className="px-4 py-3 text-right text-slate-800">
                          {ingresos.reduce((s, i) => s + (i.cantidad || 0), 0)}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-900">
                          {formatPesos(ingresos.reduce((s, i) => s + (i.total || 0), 0))}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default SeccionReportes;
