import { apiClient } from './apiClient';

export const reportesApi = {
  getResumen: (desde, hasta) => {
    const params = new URLSearchParams({ desde, hasta });
    return apiClient(`/reportes/resumen?${params.toString()}`);
  },
};
