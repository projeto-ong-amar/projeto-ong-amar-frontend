import { apiClient } from '../../services/apiClient.js';
import { validarTexto } from '../../utils/validacao.js';

function validarIdUsuario(id) {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error('Usuário sem identificador válido. Atualize a página e tente novamente.');
  }
}

export function listarUsuariosApi(tipoUsuario) {
  const query = tipoUsuario ? `?tipoUsuario=${encodeURIComponent(tipoUsuario)}` : '';
  return apiClient.get(`/usuarios${query}`);
}

export function atualizarUsuarioApi(id, { nome, email, senha, tipoUsuario, status }) {
  validarIdUsuario(id);
  return apiClient.put(`/usuarios/${id}`, {
    nome: validarTexto(nome, 'O nome do usuário', 3, 255),
    email: email?.trim(),
    senha,
    tipoUsuario,
    status,
  });
}

export function removerUsuarioApi(id) {
  validarIdUsuario(id);
  return apiClient.delete(`/usuarios/${id}`);
}
