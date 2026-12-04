// TP-156: Posgrados puede generar el acta de grado desde su bandeja cuando la
// solicitud de grado está aprobada y el estudiante ya eligió la fecha.
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ListaSolicitudesPosgrados from './ListaSolicitudesPosgrados';
import { solicitudesApi } from '../api/solicitudesApi';

jest.mock('../api/solicitudesApi', () => ({
  solicitudesApi: {
    getBandejaPosgrados: jest.fn(),
    descargarActa: jest.fn(),
    descargarCertificadoPdf: jest.fn(),
    aprobarPosgrados: jest.fn(),
    rechazarPosgrados: jest.fn(),
  },
}));

const grado = (extra) => ({
  id: 13,
  radicado: 'UFPS-2026-GR-00013',
  tipo: 'GRADO',
  estado: 'APROBADA',
  nombreEstudiante: 'Israel Bulla Rey',
  cedulaEstudiante: '1127339958',
  codigoEstudiante: '22070000',
  programa: 'Maestría en TIC aplicadas a la Educación',
  fechaSolicitud: '2026-11-17',
  fechaGrado: '2026-11-18',
  ...extra,
});

const renderEn = (ruta) =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/tramites/bandeja-posgrados/:tipo/:estado" element={<ListaSolicitudesPosgrados />} />
      </Routes>
    </MemoryRouter>
  );

describe('ListaSolicitudesPosgrados — acta de grado', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.URL.createObjectURL = jest.fn(() => 'blob:acta');
    global.URL.revokeObjectURL = jest.fn();
    // jsdom no implementa la navegación del <a download>
    jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  });

  afterEach(() => jest.restoreAllMocks());

  test('una solicitud de grado aprobada con fecha muestra el botón y descarga el acta', async () => {
    solicitudesApi.getBandejaPosgrados.mockResolvedValue({ terminacion: [], grado: [grado()] });
    solicitudesApi.descargarActa.mockResolvedValue({ blob: new Blob(['%PDF']) });

    renderEn('/tramites/bandeja-posgrados/grado/aprobadas');

    const botones = await screen.findAllByRole('button', { name: 'Acta de grado' });
    fireEvent.click(botones[0]);
    // Hallazgo #31: ahora se confirma antes de generar.
    fireEvent.click(screen.getByRole('button', { name: 'Sí, generar' }));

    await waitFor(() => expect(solicitudesApi.descargarActa).toHaveBeenCalledWith(13));
    expect(URL.createObjectURL).toHaveBeenCalled();
    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalled();
  });

  test('sin fecha de grado elegida no muestra el botón', async () => {
    solicitudesApi.getBandejaPosgrados.mockResolvedValue({
      terminacion: [],
      grado: [grado({ fechaGrado: null })],
    });

    renderEn('/tramites/bandeja-posgrados/grado/aprobadas');

    await screen.findAllByText('Israel Bulla Rey');
    expect(screen.queryByRole('button', { name: 'Acta de grado' })).not.toBeInTheDocument();
  });

  test('si el backend falla muestra un mensaje claro', async () => {
    solicitudesApi.getBandejaPosgrados.mockResolvedValue({ terminacion: [], grado: [grado()] });
    solicitudesApi.descargarActa.mockRejectedValue(new Error('No se puede generar el acta'));

    renderEn('/tramites/bandeja-posgrados/grado/aprobadas');

    const botones = await screen.findAllByRole('button', { name: 'Acta de grado' });
    fireEvent.click(botones[0]);
    // Hallazgo #31: ahora se confirma antes de generar.
    fireEvent.click(screen.getByRole('button', { name: 'Sí, generar' }));

    expect(await screen.findByText(/No se pudo generar el acta de grado/)).toBeInTheDocument();
    // El modal se cierra también cuando falla.
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('sin acta generada pide confirmación y no llama a la API hasta confirmar', async () => {
    solicitudesApi.getBandejaPosgrados.mockResolvedValue({
      terminacion: [],
      grado: [grado({ actaGenerada: false })],
    });
    solicitudesApi.descargarActa.mockResolvedValue({ blob: new Blob(['%PDF']) });

    renderEn('/tramites/bandeja-posgrados/grado/aprobadas');

    const botones = await screen.findAllByRole('button', { name: 'Acta de grado' });
    fireEvent.click(botones[0]);

    const dialogo = screen.getByRole('dialog', { name: 'Generar acta de grado' });
    expect(dialogo).toHaveTextContent(
      '¿Generar el acta de grado de Israel Bulla Rey? El estudiante quedará registrado como GRADUADO. Esta acción no se puede deshacer.',
    );
    expect(solicitudesApi.descargarActa).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(solicitudesApi.descargarActa).not.toHaveBeenCalled();

    fireEvent.click(botones[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Sí, generar' }));
    await waitFor(() => expect(solicitudesApi.descargarActa).toHaveBeenCalledWith(13));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  test('con el acta ya generada descarga directo, sin confirmación', async () => {
    solicitudesApi.getBandejaPosgrados.mockResolvedValue({
      terminacion: [],
      grado: [grado({ actaGenerada: true })],
    });
    solicitudesApi.descargarActa.mockResolvedValue({ blob: new Blob(['%PDF']) });

    renderEn('/tramites/bandeja-posgrados/grado/aprobadas');

    const botones = await screen.findAllByRole('button', { name: 'Descargar acta de grado' });
    fireEvent.click(botones[0]);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(solicitudesApi.descargarActa).toHaveBeenCalledWith(13));
  });
});

describe('ListaSolicitudesPosgrados — acta de terminación', () => {
  const terminacion = {
    id: 21,
    radicado: 'UFPS-2026-TM-00021',
    tipo: 'TERMINACION_MATERIAS',
    estado: 'APROBADA_DIRECTOR',
    nombreEstudiante: 'Laura Gómez',
    cedulaEstudiante: '1090000000',
    codigoEstudiante: '22070001',
    programa: 'Maestría en Educación',
    fechaSolicitud: '2026-11-20',
    actaGenerada: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    global.URL.createObjectURL = jest.fn(() => 'blob:acta');
    global.URL.revokeObjectURL = jest.fn();
    jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  });

  afterEach(() => jest.restoreAllMocks());

  test('«Generar acta» pide confirmación antes de llamar a la API', async () => {
    solicitudesApi.getBandejaPosgrados.mockResolvedValue({ terminacion: [terminacion], grado: [] });
    solicitudesApi.aprobarPosgrados.mockResolvedValue({ ok: true });
    solicitudesApi.descargarCertificadoPdf.mockResolvedValue({ blob: new Blob(['%PDF']) });

    renderEn('/tramites/bandeja-posgrados/terminacion/pendientes');

    const botones = await screen.findAllByRole('button', { name: 'Generar acta' });
    fireEvent.click(botones[0]);

    const dialogo = screen.getByRole('dialog', { name: 'Generar acta de terminación' });
    expect(dialogo).toHaveTextContent(
      '¿Generar el acta de terminación de materias de Laura Gómez? El acta se emite con código de verificación y no se puede deshacer.',
    );
    expect(solicitudesApi.aprobarPosgrados).not.toHaveBeenCalled();
    expect(solicitudesApi.descargarCertificadoPdf).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Sí, generar' }));

    await waitFor(() => expect(solicitudesApi.aprobarPosgrados).toHaveBeenCalledWith(21));
    await waitFor(() => expect(solicitudesApi.descargarCertificadoPdf).toHaveBeenCalledWith(21));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});

// Las listas detalladas usan los mismos grupos que la tarjeta de la bandeja.
describe('ListaSolicitudesPosgrados — grupos de la bandeja', () => {
  const conEstado = (id, estado) => ({
    id,
    radicado: `UFPS-2026-TM-${id}`,
    tipo: 'TERMINACION_MATERIAS',
    estado,
    nombreEstudiante: `Estudiante ${estado}`,
    cedulaEstudiante: `10${id}`,
    programa: 'Maestría en Educación',
    fechaSolicitud: '2026-11-20',
  });

  beforeEach(() => jest.clearAllMocks());

  test('APROBADA_POSGRADOS aparece en la lista de aprobadas', async () => {
    solicitudesApi.getBandejaPosgrados.mockResolvedValue({
      terminacion: [conEstado(31, 'APROBADA_POSGRADOS')],
      grado: [],
    });

    renderEn('/tramites/bandeja-posgrados/terminacion/aprobadas');

    expect((await screen.findAllByText('Estudiante APROBADA_POSGRADOS')).length).toBeGreaterThan(0);
  });

  test('EN_REVISION aparece en la lista de pendientes', async () => {
    solicitudesApi.getBandejaPosgrados.mockResolvedValue({
      terminacion: [conEstado(32, 'EN_REVISION')],
      grado: [],
    });

    renderEn('/tramites/bandeja-posgrados/terminacion/pendientes');

    expect((await screen.findAllByText('Estudiante EN_REVISION')).length).toBeGreaterThan(0);
  });
});
