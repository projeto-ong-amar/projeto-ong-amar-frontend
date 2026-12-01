import {
  baixarRelatorioIAApi,
  buscarRelatorioIAApi,
  fetchReportsApi,
} from '../models/reports/reports.model.js';

export const fetchReports = fetchReportsApi;
export const buscarRelatorioIA = buscarRelatorioIAApi;
export const baixarRelatorioIA = baixarRelatorioIAApi;
