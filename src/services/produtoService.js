import {
  atualizarProdutoApi,
  cadastrarProdutoApi,
  listarProdutosApi,
  removerProdutoApi,
} from '../models/produtos/produtos.model.js';

export function listarProdutos() {
  return listarProdutosApi();
}

export function cadastrarProduto({ nome, categoria, unidadeMedida }) {
  return cadastrarProdutoApi({ nome, categoria, unidadeMedida });
}

export function atualizarProduto(id, { nome, categoria, unidadeMedida }) {
  return atualizarProdutoApi(id, { nome, categoria, unidadeMedida });
}

export function removerProduto(id) {
  return removerProdutoApi(id);
}
