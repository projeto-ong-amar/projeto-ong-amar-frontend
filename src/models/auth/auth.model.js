import { apiClient, inicializarCsrf } from '../../services/apiClient.js';
import { validarTexto } from '../../utils/validacao.js';

export function autenticar(email, senha) {
  return apiClient.post('/usuarios/login', { email, senha });
}

export function solicitarRecuperacaoSenhaApi(email) {
  return apiClient.post('/usuarios/recuperacao-senha', { email });
}

export function redefinirSenhaApi(token, novaSenha) {
  return apiClient.post('/usuarios/redefinir-senha', { token, novaSenha });
}

export function cadastrarUsuarioApi({ nome, email, senha, tipoUsuario, status }) {
  return apiClient.post('/usuarios/cadastrar', {
    nome: validarTexto(nome, 'O nome do usuário', 3, 255),
    email: email?.trim(),
    senha,
    tipoUsuario,
    status,
  });
}

export function buscarUsuarioDaSessao() {
  return apiClient.get('/usuarios/me');
}

export function logoutApi() {
  return apiClient.post('/usuarios/logout');
}

export function inicializarCsrfSessao() {
  return inicializarCsrf();
}
