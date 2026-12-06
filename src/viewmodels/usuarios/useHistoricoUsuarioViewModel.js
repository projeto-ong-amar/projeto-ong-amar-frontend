import { useCallback, useState } from 'react';
import { listarUsuarios, atualizarUsuario, removerUsuario } from '../../services/usuarioService.js';

function usuarioEstaAtivo(status) {
  if (typeof status === 'boolean') return status;
  return String(status ?? '').trim().toLowerCase() === 'ativo';
}

export function formatarDataUsuario(valor) {
  if (!valor) return '-';
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? '-' : new Intl.DateTimeFormat('pt-BR').format(data);
}

export function useHistoricoUsuarioViewModel() {
  const [versao, setVersao] = useState(0);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [formularioEdicao, setFormularioEdicao] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [erroEdicao, setErroEdicao] = useState('');
  const [sucesso, setSucesso] = useState('');

  const carregarPagina = useCallback(async (pagina, tamanho) => {
    const todos = (await listarUsuarios()) || [];
    const totalPaginas = Math.max(1, Math.ceil(todos.length / tamanho));
    const inicio = pagina * tamanho;
    return { itens: todos.slice(inicio, inicio + tamanho), totalPaginas };
  }, [versao]);

  function abrirEdicao(usuario) {
    setSucesso('');
    setFormularioEdicao({
      nome: usuario.nome,
      email: usuario.email,
      tipoUsuario: usuario.tipoUsuario,
      status: usuarioEstaAtivo(usuario.status) ? 'Ativo' : 'Inativo',
    });
    setErroEdicao('');
    setUsuarioEditando(usuario);
  }

  function fecharEdicao() {
    if (salvando) return;
    setUsuarioEditando(null);
  }

  function alterarCampoEdicao(campo) {
    return (evento) => setFormularioEdicao((anterior) => ({ ...anterior, [campo]: evento.target.value }));
  }

  async function salvarEdicao(evento) {
    evento.preventDefault();
    setSalvando(true);
    setErroEdicao('');
    try {
      await atualizarUsuario(usuarioEditando.id, formularioEdicao);
      setUsuarioEditando(null);
      setSucesso('Usuário alterado com sucesso!');
      setVersao((v) => v + 1);
    } catch (e) {
      setErroEdicao(e.message || 'Não foi possível alterar o usuário.');
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(usuario) {
    setSucesso('');
    await removerUsuario(usuario.id);
    setSucesso('Usuário excluído com sucesso!');
  }

  return {
    sucesso,
    usuarioEditando,
    formularioEdicao,
    salvando,
    erroEdicao,
    carregarPagina,
    abrirEdicao,
    fecharEdicao,
    alterarCampoEdicao,
    salvarEdicao,
    excluir,
    setFormularioEdicao,
  };
}
