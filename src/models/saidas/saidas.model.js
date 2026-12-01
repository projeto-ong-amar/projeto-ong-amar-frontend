import { apiClient } from '../../services/apiClient.js';
import { validarQuantidade } from '../../utils/validacao.js';

export function listarHistoricoSaidaApi(page = 0, size = 10) {
  return apiClient.get(`/movimentacao/saida/historico?page=${page}&size=${size}`);
}

export function registrarSaidaApi({ quantidade, dataSaida, motivo, fkProduto, fkUsuario }) {
  return apiClient.post('/movimentacao/saida', {
    quantidade: validarQuantidade(quantidade),
    dataSaida,
    motivo,
    fkProduto,
    fkUsuario,
  });
}

export function atualizarSaidaApi(id, { quantidade, dataSaida, motivo, fkProduto, fkUsuario }) {
  return apiClient.put(`/movimentacao/saida/${id}`, {
    quantidade: validarQuantidade(quantidade),
    dataSaida,
    motivo,
    fkProduto,
    fkUsuario,
  });
}

export function removerSaidaApi(id) {
  return apiClient.delete(`/movimentacao/saida/${id}`);
}
