import {
  ALERTAS_PADRAO,
  alterarSenhaApi,
  atualizarAlertasDashboardApi,
  atualizarMetricasApi,
  atualizarPerfilApi,
  atualizarPreferenciasNotificacaoApi,
  METRICAS_PADRAO,
  obterAlertasDashboardApi,
  obterMetricasApi,
  obterPerfilApi,
  obterPreferenciasNotificacaoApi,
} from '../models/configuracoes/configuracoes.model.js';

export { METRICAS_PADRAO, ALERTAS_PADRAO };

export function obterPerfil() {
  return obterPerfilApi();
}

export function atualizarPerfil({ id, nome, email, nivelAcesso, status }) {
  return atualizarPerfilApi({ id, nome, email, nivelAcesso, status });
}

export function alterarSenha({ senhaAtual, novaSenha }) {
  return alterarSenhaApi({ senhaAtual, novaSenha });
}

export function obterPreferenciasNotificacao() {
  return obterPreferenciasNotificacaoApi();
}

export function atualizarPreferenciasNotificacao(preferencias) {
  return atualizarPreferenciasNotificacaoApi(preferencias);
}

export function obterMetricas() {
  return obterMetricasApi();
}

export function atualizarMetricas(metricas) {
  return atualizarMetricasApi(metricas);
}

export function obterAlertasDashboard() {
  return obterAlertasDashboardApi();
}

export function atualizarAlertasDashboard(alertas) {
  return atualizarAlertasDashboardApi(alertas);
}
