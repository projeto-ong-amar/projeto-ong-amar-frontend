import { apiClient } from '../../services/apiClient.js';
import { validarQuantidade } from '../../utils/validacao.js';

export function listarHistoricoEntradaApi(page = 0, size = 10, ordenacoes = []) {
  const parametros = new URLSearchParams({ page: String(page), size: String(size) });
  ordenacoes.forEach((ordenacao) => parametros.append('sort', ordenacao));
  return apiClient.get(`/movimentacao/entrada/historico?${parametros}`);
}

export function registrarEntradaApi({ quantidade, dataEntrada, dataValidade, motivo, fkProduto, fkUsuario }) {
  return apiClient.post('/movimentacao/entrada', {
    quantidade: validarQuantidade(quantidade),
    dataEntrada,
    dataValidade,
    motivo,
    fkProduto,
    fkUsuario,
  });
}

export function atualizarEntradaApi(id, { quantidade, dataEntrada, dataValidade, motivo, fkProduto, fkUsuario }) {
  return apiClient.put(`/movimentacao/entrada/${id}`, {
    quantidade: validarQuantidade(quantidade),
    dataEntrada,
    dataValidade,
    motivo,
    fkProduto,
    fkUsuario,
  });
}

export function removerEntradaApi(id) {
  return apiClient.delete(`/movimentacao/entrada/${id}`);
}
