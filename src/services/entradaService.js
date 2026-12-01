import {
  atualizarEntradaApi,
  listarHistoricoEntradaApi,
  registrarEntradaApi,
  removerEntradaApi,
} from '../models/entradas/entradas.model.js';

export function listarHistoricoEntrada(page = 0, size = 10, ordenacoes = []) {
  return listarHistoricoEntradaApi(page, size, ordenacoes);
}

export function registrarEntrada({ quantidade, dataEntrada, dataValidade, motivo, fkProduto, fkUsuario }) {
  return registrarEntradaApi({ quantidade, dataEntrada, dataValidade, motivo, fkProduto, fkUsuario });
}

export function atualizarEntrada(id, { quantidade, dataEntrada, dataValidade, motivo, fkProduto, fkUsuario }) {
  return atualizarEntradaApi(id, { quantidade, dataEntrada, dataValidade, motivo, fkProduto, fkUsuario });
}

export function removerEntrada(id) {
  return removerEntradaApi(id);
}
