import { useEffect, useState } from 'react';
import { cadastrarUsuario } from '../../services/authService.js';
import { listarUsuarios, atualizarUsuario, removerUsuario } from '../../services/usuarioService.js';

const formularioInicial = {
  nome: '',
  email: '',
  senha: '',
  confirmarSenha: '',
  tipoUsuario: 'VOLUNTARIO',
  status: 'Ativo',
};

const REGEX_SENHA = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
export const AJUDA_SENHA = 'Mínimo de 8 caracteres, com letra maiúscula, minúscula, número e caractere especial (@$!%*?&).';

function usuarioEstaAtivo(status) {
  if (typeof status === 'boolean') return status;
  return String(status ?? '').trim().toLowerCase() === 'ativo';
}

function formatarData(valor) {
  if (!valor) return '-';
  if (typeof valor === 'string') {
    const texto = valor.trim();
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(texto)) return texto;
    if (/^\d{2}-\d{2}-\d{4}$/.test(texto)) {
      const [dia, mes, ano] = texto.split('-');
      return `${dia}/${mes}/${ano}`;
    }
  }
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? '-' : new Intl.DateTimeFormat('pt-BR').format(data);
}

function obterDataCadastro(usuario) {
  return (
    usuario?.dataCadastro
    || usuario?.dataCriacao
    || usuario?.createdAt
    || usuario?.data_cadastro
    || usuario?.data_criacao
    || usuario?.created_at
    || null
  );
}

function obterUltimoUsuario(usuarios) {
  if (!Array.isArray(usuarios) || usuarios.length === 0) return null;
  const ultimo = usuarios.reduce((maisRecente, atual) => {
    const dataAtual = new Date(obterDataCadastro(atual)).getTime();
    const dataRecente = new Date(obterDataCadastro(maisRecente)).getTime();
    if (!Number.isNaN(dataAtual) && !Number.isNaN(dataRecente) && dataAtual !== dataRecente) {
      return dataAtual > dataRecente ? atual : maisRecente;
    }
    if (typeof atual.id === 'number' && typeof maisRecente.id === 'number') {
      return atual.id >= maisRecente.id ? atual : maisRecente;
    }
    return atual;
  });
  return {
    ...ultimo,
    status: usuarioEstaAtivo(ultimo.status) ? 'Ativo' : 'Inativo',
    dataCadastro: formatarData(obterDataCadastro(ultimo)),
  };
}

export function useCadastroUsuarioViewModel() {
  const [formulario, setFormulario] = useState(formularioInicial);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [ultimoUsuario, setUltimoUsuario] = useState(null);
  const [menuAberto, setMenuAberto] = useState(false);
  const [edicaoAberta, setEdicaoAberta] = useState(false);
  const [formularioEdicao, setFormularioEdicao] = useState(formularioInicial);
  const [exclusaoAberta, setExclusaoAberta] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erroModal, setErroModal] = useState('');

  async function carregarUltimoUsuario() {
    try {
      const usuarios = await listarUsuarios();
      setUltimoUsuario(obterUltimoUsuario(usuarios));
      return true;
    } catch {
      return false;
    }
  }

  useEffect(() => {
    carregarUltimoUsuario();
  }, []);

  useEffect(() => {
    if (!menuAberto) return;
    function aoPressionarTecla(evento) {
      if (evento.key === 'Escape') setMenuAberto(false);
    }
    window.addEventListener('keydown', aoPressionarTecla);
    return () => window.removeEventListener('keydown', aoPressionarTecla);
  }, [menuAberto]);

  function alterarCampo(campo) {
    return (evento) => {
      setFormulario((anterior) => ({ ...anterior, [campo]: evento.target.value }));
      setErro('');
    };
  }

  function limparFormulario() {
    setFormulario(formularioInicial);
    setErro('');
    setSucesso('');
  }

  async function cadastrar(evento) {
    evento.preventDefault();
    if (formulario.senha !== formulario.confirmarSenha) {
      setErro('As senhas não coincidem.');
      return;
    }
    if (!REGEX_SENHA.test(formulario.senha)) {
      setErro(`Senha inválida. ${AJUDA_SENHA}`);
      return;
    }

    setEnviando(true);
    setErro('');
    setSucesso('');
    try {
      await cadastrarUsuario(formulario);
      setSucesso('Usuário cadastrado com sucesso!');
      const recarregou = await carregarUltimoUsuario();
      if (!recarregou) {
        setUltimoUsuario({
          ...formulario,
          dataCadastro: new Intl.DateTimeFormat('pt-BR').format(new Date()),
        });
      }
      setFormulario(formularioInicial);
    } catch (error) {
      const mensagem = typeof error?.message === 'string' ? error.message.trim() : '';
      setErro(mensagem || 'Não foi possível cadastrar o usuário.');
    } finally {
      setEnviando(false);
    }
  }

  function abrirEdicao() {
    if (!ultimoUsuario) return;
    setErroModal('');
    setSucesso('');
    setFormularioEdicao({
      nome: ultimoUsuario.nome,
      email: ultimoUsuario.email,
      tipoUsuario: ultimoUsuario.tipoUsuario,
      status: ultimoUsuario.status,
    });
    setEdicaoAberta(true);
    setMenuAberto(false);
  }

  function alterarCampoEdicao(campo) {
    return (evento) => setFormularioEdicao((anterior) => ({ ...anterior, [campo]: evento.target.value }));
  }

  async function salvarEdicao(evento) {
    evento.preventDefault();
    setSalvando(true);
    setErroModal('');
    try {
      await atualizarUsuario(ultimoUsuario.id, formularioEdicao);
      setUltimoUsuario((anterior) => ({ ...anterior, ...formularioEdicao }));
      setEdicaoAberta(false);
      setSucesso('Usuário alterado com sucesso!');
      if (!await carregarUltimoUsuario()) {
        setErro('Usuário alterado, mas não foi possível atualizar a lista. Atualize a página.');
      }
    } catch (error) {
      const mensagem = typeof error?.message === 'string' ? error.message.trim() : '';
      setErroModal(mensagem || 'Não foi possível alterar o usuário.');
    } finally {
      setSalvando(false);
    }
  }

  function abrirExclusao() {
    setErroModal('');
    setSucesso('');
    setExclusaoAberta(true);
    setMenuAberto(false);
  }

  async function confirmarExclusao() {
    setSalvando(true);
    setErroModal('');
    try {
      await removerUsuario(ultimoUsuario.id);
      setUltimoUsuario(null);
      setExclusaoAberta(false);
      setSucesso('Usuário excluído com sucesso!');
      if (!await carregarUltimoUsuario()) {
        setErro('Usuário excluído, mas não foi possível atualizar a lista. Atualize a página.');
      }
    } catch (error) {
      const mensagem = typeof error?.message === 'string' ? error.message.trim() : '';
      setErroModal(mensagem || 'Não foi possível excluir o usuário.');
    } finally {
      setSalvando(false);
    }
  }

  return {
    formulario,
    enviando,
    erro,
    sucesso,
    ultimoUsuario,
    menuAberto,
    edicaoAberta,
    formularioEdicao,
    exclusaoAberta,
    salvando,
    erroModal,
    setFormulario,
    setMenuAberto,
    setEdicaoAberta,
    setFormularioEdicao,
    setExclusaoAberta,
    alterarCampo,
    limparFormulario,
    cadastrar,
    abrirEdicao,
    alterarCampoEdicao,
    salvarEdicao,
    abrirExclusao,
    confirmarExclusao,
  };
}
