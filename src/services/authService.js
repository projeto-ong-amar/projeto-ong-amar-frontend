import {
  autenticar,
  buscarUsuarioDaSessao,
  cadastrarUsuarioApi,
  inicializarCsrfSessao,
  logoutApi,
  redefinirSenhaApi,
  solicitarRecuperacaoSenhaApi,
} from '../models/auth/auth.model.js';
import {
  EVENTO_SESSAO_ENCERRADA,
  limparSessaoLocalModel,
  obterUsuarioLocal,
  salvarSessaoLocal,
} from '../models/auth/authSession.model.js';

export { EVENTO_SESSAO_ENCERRADA };

export async function login(email, senha) {
  await autenticar(email, senha);
  return validarSessao();
}

export async function solicitarRecuperacaoSenha(email) {
  await solicitarRecuperacaoSenhaApi(email);
}

export async function redefinirSenha(token, novaSenha) {
  await redefinirSenhaApi(token, novaSenha);
}

export function cadastrarUsuario({ nome, email, senha, tipoUsuario, status }) {
  return cadastrarUsuarioApi({ nome, email, senha, tipoUsuario, status });
}

export async function logout() {
  limparSessaoLocal();
  await logoutApi();
}

export async function validarSessao() {
  const usuario = await buscarUsuarioDaSessao();
  await inicializarCsrfSessao();
  return salvarSessaoLocal(usuario);
}

export function limparSessaoLocal() {
  limparSessaoLocalModel();
}

export function getUsuarioLogado() {
  return obterUsuarioLocal();
}
