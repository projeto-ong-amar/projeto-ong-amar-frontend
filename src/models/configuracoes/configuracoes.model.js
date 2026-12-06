import { apiClient } from '../../services/apiClient.js';
import { validarTexto } from '../../utils/validacao.js';

export const METRICAS_PADRAO = {
  estoqueBaixo: 10,
  riscoVencimentoDias: 30,
  vencimentoProximoDias: 7,
  semMovimentacaoDias: 60,
  periodoIndicadoresDias: 30,
};

export const ALERTAS_PADRAO = {
  vencimentoProximo: true,
  estoqueBaixo: true,
  semDoacoes: true,
  semMovimentacao: true,
};

export async function obterPerfilApi() {
  const sessao = await apiClient.get('/usuarios/me');
  return {
    id: sessao.id,
    nome: sessao.nome,
    email: sessao.email,
    nivelAcesso: sessao.tipoUsuario ?? '',
    status: sessao.status ?? 'Ativo',
  };
}

export function atualizarPerfilApi({ id, nome, email, nivelAcesso, status }) {
  return apiClient.put(`/usuarios/${id}`, {
    nome: validarTexto(nome, 'O nome do usuário', 3, 255),
    email: email?.trim(),
    tipoUsuario: nivelAcesso || 'VOLUNTARIO',
    status: status || 'Ativo',
  });
}

export function alterarSenhaApi({ senhaAtual, novaSenha }) {
  return apiClient.patch('/usuarios/me/senha', { senhaAtual, novaSenha });
}

export function obterPreferenciasNotificacaoApi() {
  return apiClient.get('/configuracoes/preferencias-notificacao');
}

export function atualizarPreferenciasNotificacaoApi(preferencias) {
  return apiClient.put('/configuracoes/preferencias-notificacao', preferencias);
}

export function obterMetricasApi() {
  return apiClient.get('/configuracoes/metricas');
}

export function atualizarMetricasApi(metricas) {
  return apiClient.put('/configuracoes/metricas', metricas);
}

export function obterAlertasDashboardApi() {
  return apiClient.get('/configuracoes/alertas-dashboard');
}

export function atualizarAlertasDashboardApi(alertas) {
  return apiClient.put('/configuracoes/alertas-dashboard', alertas);
}
