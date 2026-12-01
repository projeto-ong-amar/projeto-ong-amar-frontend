export const CHAVE_USUARIO = 'usuarioLogado';
export const EVENTO_SESSAO_ENCERRADA = 'sessao-encerrada';

export function normalizarUsuario(usuario) {
  return {
    id: usuario.id ?? usuario.userId,
    nome: usuario.nome,
    email: usuario.email,
    tipoUsuario: usuario.tipoUsuario,
  };
}

export function salvarSessaoLocal(usuario) {
  const usuarioParaExibicao = normalizarUsuario(usuario);
  localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuarioParaExibicao));
  localStorage.setItem('loggedIn', 'true');
  return usuarioParaExibicao;
}

export function limparSessaoLocalModel() {
  localStorage.removeItem(CHAVE_USUARIO);
  localStorage.removeItem('loggedIn');
  sessionStorage.removeItem('dataProximaDoacao');
}

export function obterUsuarioLocal() {
  try {
    const bruto = localStorage.getItem(CHAVE_USUARIO);
    return bruto ? normalizarUsuario(JSON.parse(bruto)) : null;
  } catch {
    limparSessaoLocalModel();
    return null;
  }
}
