import {
  getAlertasDashboardApi,
  getDadosGraficoBarraApi,
  getDadosGraficoLinhaApi,
  getDadosGraficoPizzaApi,
  getKPIDoacoesRecebidasApi,
  getKPIEstoqueApi,
  getKPIItensDistribuidosApi,
  getKPIRiscoVencimentoApi,
  getListaEstoqueAtualApi,
  getListaRiscoVencimentoApi,
} from '../models/desempenho/desempenho.model.js';

export const getAlertasDashboard = getAlertasDashboardApi;
export const getDadosGraficoBarra = getDadosGraficoBarraApi;
export const getDadosGraficoPizza = getDadosGraficoPizzaApi;
export const getDadosGraficoLinha = getDadosGraficoLinhaApi;
export const getKPIEstoque = getKPIEstoqueApi;
export const getKPIRiscoVencimento = getKPIRiscoVencimentoApi;
export const getListaRiscoVencimento = getListaRiscoVencimentoApi;
export const getListaEstoqueAtual = getListaEstoqueAtualApi;
export const getKPIDoacoesRecebidas = getKPIDoacoesRecebidasApi;
export const getKPIItensDistribuidos = getKPIItensDistribuidosApi;
