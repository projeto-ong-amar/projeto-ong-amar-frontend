import { apiClient } from '../../services/apiClient.js';

export function getAlertasDashboardApi() {
  return apiClient.get('/dashboard/alertas');
}

export function getDadosGraficoBarraApi() {
  return apiClient.get('/dashboard/movimentacoes-por-mes');
}

export function getDadosGraficoPizzaApi() {
  return apiClient.get('/dashboard/estoque-por-tipo');
}

export function getDadosGraficoLinhaApi() {
  return apiClient.get('/dashboard/estoque-fechamento-por-mes');
}

export function getKPIEstoqueApi(dataProximaDoacao) {
  return apiClient.get('/dashboard/kpi-estoque-atual', { params: { dataProximaDoacao } });
}

export function getKPIRiscoVencimentoApi(dataProximaDoacao) {
  return apiClient.get('/dashboard/kpi-risco-vencimento', { params: { dataProximaDoacao } });
}

export function getListaRiscoVencimentoApi(dataProximaDoacao) {
  return apiClient.get('/dashboard/modal-kpi-risco-vencimento', { params: { dataProximaDoacao } });
}

export function getListaEstoqueAtualApi() {
  return apiClient.get('/dashboard/estoque-atual-por-produto');
}

export function getKPIDoacoesRecebidasApi(dataProximaDoacao) {
  return apiClient.get('/dashboard/kpi-doacoes-recebidas', { params: { dataProximaDoacao } });
}

export function getKPIItensDistribuidosApi(dataProximaDoacao) {
  return apiClient.get('/dashboard/kpi-itens-distribuidos', { params: { dataProximaDoacao } });
}
