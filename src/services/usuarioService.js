import {
  atualizarUsuarioApi,
  listarUsuariosApi,
  removerUsuarioApi,
} from '../models/usuarios/usuarios.model.js';

export function listarUsuarios(tipoUsuario) {
  return listarUsuariosApi(tipoUsuario);
}

export function atualizarUsuario(id, { nome, email, senha, tipoUsuario, status }) {
  return atualizarUsuarioApi(id, { nome, email, senha, tipoUsuario, status });
}

export function removerUsuario(id) {
  return removerUsuarioApi(id);
}
