import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import PanelLayout from '../components/layout/PanelLayout';
import FileSlot from '../components/proceso-grado/FileSlot';
import { solicitudesApi } from '../api/solicitudesApi';
import { TIPO_PROYECTO } from '../constants/procesodeGrado';

const TIPOS_PROYECTO = Object.entries(TIPO_PROYECTO).map(([value, label]) => ({ value, label }));

const SolicitudGradoPage = () => {
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const [tituloProyecto, setTituloProyecto]     = useState('');
  const [resumen, setResumen]                   = useState('');
  const [tipoProyecto, setTipoProyecto]         = useState('');
  const [foto, setFoto]                         = useState(null);
  const [actaSustentacion, setActaSustentacion] = useState(null);
  const [certificadoIngles, setCertificadoIngles] = useState(null);

  const [enviando, setEnviando] = useState(false);
  const [error, setError]       = useState('');

  // Hallazgo #26: al corregir cualquier campo o archivo se borra el error del envío anterior.
  const alCambiar = (setter) => (valor) => {
    setError('');
    setter(valor);
  };

  const camposInvalidos =
    !tituloProyecto.trim() ||
    !resumen.trim() ||
    !tipoProyecto ||
    !foto ||
    !actaSustentacion;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (camposInvalidos) return;

    setEnviando(true);
    setError('');
    try {
      await solicitudesApi.crearSolicitudGrado({
        tituloProyecto,
        resumen,
        tipoProyecto,
        foto,
        actaSustentacion,
        certificadoIngles,
      });
      navigate('/proceso-de-grado');
    } catch (err) {
      setError(err.message || 'No se pudo enviar la solicitud. Intenta de nuevo.');
      setEnviando(false);
    }
  };

  return (
    <PanelLayout usuario={usuario} selectedMenuId="proceso-de-grado">
      <button
        type="button"
        onClick={() => navigate('/proceso-de-grado')}
        className="mb-6 flex items-center gap-2 rounded text-sm font-semibold text-gray-600 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-primario-borde"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Volver al proceso de grado
      </button>

      <div className="mx-auto max-w-2xl">
        <div className="rounded-lg border border-gray-200 bg-white p-8 shadow">
          <h1 className="text-xl font-bold text-gray-900">Solicitud de Grado</h1>
          <p className="mt-1 text-sm text-red-700">
            Complete todos los campos requeridos para iniciar su proceso de grado
          </p>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-8">

            {/* ── Información del Proyecto ────────────────────────── */}
            <section>
              <h3 className="mb-5 text-base font-bold text-gray-900">Información del Proyecto</h3>

              <div className="flex flex-col gap-5">
                <div>
                  <label htmlFor="titulo-proyecto" className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Título del Proyecto/Tesis <span className="text-red-700">*</span>
                  </label>
                  <input
                    id="titulo-proyecto"
                    type="text"
                    value={tituloProyecto}
                    onChange={(e) => alCambiar(setTituloProyecto)(e.target.value)}
                    placeholder="Ingrese el título de su proyecto o tesis"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 outline-none transition focus:border-red-300 focus:ring-2 focus:ring-primario-borde"
                  />
                </div>

                <div>
                  <label htmlFor="resumen-proyecto" className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Resumen del Proyecto/Tesis <span className="text-red-700">*</span>
                  </label>
                  <textarea
                    id="resumen-proyecto"
                    value={resumen}
                    onChange={(e) => alCambiar(setResumen)(e.target.value)}
                    placeholder="Describa brevemente su proyecto o tesis"
                    rows={5}
                    className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 outline-none transition focus:border-red-300 focus:ring-2 focus:ring-primario-borde"
                  />
                </div>

                <div>
                  <label htmlFor="tipo-proyecto" className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Tipo de Proyecto <span className="text-red-700">*</span>
                  </label>
                  <select
                    id="tipo-proyecto"
                    value={tipoProyecto}
                    onChange={(e) => alCambiar(setTipoProyecto)(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-red-300 focus:ring-2 focus:ring-primario-borde"
                  >
                    <option value="">Seleccione el tipo de proyecto</option>
                    {TIPOS_PROYECTO.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* ── Carga de Archivos ───────────────────────────────── */}
            <section>
              <h3 className="mb-5 text-base font-bold text-gray-900">Carga de Archivos</h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <FileSlot
                  label="Fotografía Actualizada"
                  formats="PNG, JPG"
                  required
                  accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                  icon="image"
                  file={foto}
                  onChange={alCambiar(setFoto)}
                />
                <FileSlot
                  label="Acta de Sustentación"
                  formats="PDF, DOCX"
                  required
                  accept="application/pdf,.pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx"
                  icon="doc"
                  file={actaSustentacion}
                  onChange={alCambiar(setActaSustentacion)}
                />
                <FileSlot
                  label="Certificado de Inglés"
                  formats="PDF, DOCX, PNG, JPG"
                  required={false}
                  accept="application/pdf,.pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx,image/png,image/jpeg,.png,.jpg,.jpeg"
                  icon="upload"
                  file={certificadoIngles}
                  onChange={alCambiar(setCertificadoIngles)}
                />
              </div>
            </section>

            {error && (
              <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={camposInvalidos || enviando}
                className="inline-flex items-center gap-2 rounded-lg bg-primario px-6 py-3 text-sm font-semibold text-white transition hover:bg-primario-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {enviando ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Enviando…
                  </>
                ) : (
                  'Enviar Solicitud de Grado'
                )}
              </button>
            </div>

          </form>
        </div>
      </div>
    </PanelLayout>
  );
};

export default SolicitudGradoPage;
