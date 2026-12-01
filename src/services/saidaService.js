import {
  atualizarSaidaApi,
  listarHistoricoSaidaApi,
  registrarSaidaApi,
  removerSaidaApi,
} from '../models/saidas/saidas.model.js';

export function listarHistoricoSaida(page = 0, size = 10) {
  return listarHistoricoSaidaApi(page, size);
}

export function registrarSaida({ quantidade, dataSaida, motivo, fkProduto, fkUsuario }) {
  return registrarSaidaApi({ quantidade, dataSaida, motivo, fkProduto, fkUsuario });
}

export function atualizarSaida(id, { quantidade, dataSaida, motivo, fkProduto, fkUsuario }) {
  return atualizarSaidaApi(id, { quantidade, dataSaida, motivo, fkProduto, fkUsuario });
}

export function removerSaida(id) {
  return removerSaidaApi(id);
}
