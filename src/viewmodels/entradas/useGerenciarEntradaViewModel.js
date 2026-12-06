import { useEffect, useRef, useState } from 'react';
import { listarProdutos } from '../../services/produtoService.js';
import { getUsuarioLogado } from '../../services/authService.js';
import {
  listarHistoricoEntrada,
  registrarEntrada,
  atualizarEntrada,
  removerEntrada,
} from '../../services/entradaService.js';

const MOTIVO_PADRAO = 'Entrada registrada no sistema';
const formularioVazio = { produto: '', quantidade: '', dataEntrada: '', dataValidade: '' };

function fkUsuarioAtual() {
  return getUsuarioLogado()?.id ?? null;
}

export function paraBrEntradaGerenciar(dataIso) {
  if (!dataIso) return '';
  const [ano, mes, dia] = dataIso.split('-');
  if (!ano || !mes || !dia) return dataIso;
  return `${dia}/${mes}/${ano}`;
}

export function dataLocalHojeIsoEntradaGerenciar() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function validadeNoPassado(dataValidade) {
  return Boolean(dataValidade) && dataValidade < dataLocalHojeIsoEntradaGerenciar();
}

function dataNoFuturo(dataIso) {
  return Boolean(dataIso) && dataIso > dataLocalHojeIsoEntradaGerenciar();
}

export function useGerenciarEntradaViewModel(pageParams) {
  const [produtos, setProdutos] = useState([]);
  const [historico, setHistorico] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [formulario, setFormulario] = useState(formularioVazio);
  const [menuAberto, setMenuAberto] = useState(null);
  const [linhaEdicao, setLinhaEdicao] = useState(null);
  const [formularioEdicao, setFormularioEdicao] = useState(formularioVazio);
  const [linhaExclusao, setLinhaExclusao] = useState(null);
  const [erroExclusao, setErroExclusao] = useState('');
  const [excluindo, setExcluindo] = useState(false);

  const inputDataEntradaRef = useRef(null);
  const inputDataValidadeRef = useRef(null);
  const inputEditDataEntradaRef = useRef(null);
  const inputEditDataValidadeRef = useRef(null);

  useEffect(() => {
    carregarDados();
  }, []);

  useEffect(() => {
    if (pageParams?.editItem) abrirEdicao(pageParams.editItem);
  }, [pageParams]);

  useEffect(() => {
    if (menuAberto === null) return;
    function aoPressionarTecla(evento) {
      if (evento.key === 'Escape') setMenuAberto(null);
    }
    window.addEventListener('keydown', aoPressionarTecla);
    return () => window.removeEventListener('keydown', aoPressionarTecla);
  }, [menuAberto]);

  async function carregarDados() {
    setCarregando(true);
    setErro('');
    try {
      const [resultadoProdutos, resultadoHistorico] = await Promise.allSettled([
        listarProdutos(),
        listarHistoricoEntrada(0, 1),
      ]);
      setProdutos(resultadoProdutos.status === 'fulfilled' ? (resultadoProdutos.value || []) : []);
      if (resultadoHistorico.status === 'fulfilled') {
        const pagina = resultadoHistorico.value;
        setHistorico(pagina?.content || []);
      } else {
        setHistorico([]);
      }
    } catch (e) {
      setErro(e.message || 'Não foi possível carregar os dados.');
    } finally {
      setCarregando(false);
    }
  }

  function lidarComMudanca(campo) {
    return (evento) => setFormulario((anterior) => ({ ...anterior, [campo]: evento.target.value }));
  }

  function lidarComCancelar() {
    setFormulario(formularioVazio);
    setErro('');
  }

  async function lidarComSalvar(evento) {
    evento.preventDefault();
    setErro('');
    setSucesso('');

    if (!formulario.produto) {
      setErro('Por favor, selecione um produto.');
      return;
    }
    if (formulario.dataValidade && formulario.dataEntrada && formulario.dataValidade < formulario.dataEntrada) {
      setErro('A data de validade não pode ser anterior à data de entrada.');
      return;
    }
    if (validadeNoPassado(formulario.dataValidade)) {
      setErro('A data de validade não pode ser anterior a hoje.');
      return;
    }
    if (dataNoFuturo(formulario.dataEntrada)) {
      setErro('A data de entrada não pode ser futura.');
      return;
    }

    setEnviando(true);
    try {
      await registrarEntrada({
        quantidade: Number(formulario.quantidade),
        dataEntrada: formulario.dataEntrada,
        dataValidade: formulario.dataValidade || null,
        motivo: MOTIVO_PADRAO,
        fkProduto: Number(formulario.produto),
        fkUsuario: fkUsuarioAtual(),
      });
      setSucesso('Entrada registrada com sucesso!');
      setFormulario(formularioVazio);
      await carregarDados();
    } catch (e) {
      setErro(e.message || 'Não foi possível registrar a entrada.');
    } finally {
      setEnviando(false);
    }
  }

  function abrirEdicao(item) {
    setFormularioEdicao({
      produto: String(item.produtoId ?? ''),
      quantidade: String(item.quantidade ?? ''),
      dataEntrada: item.dataHora ? item.dataHora.split('T')[0] : '',
      dataValidade: item.dataValidade ? item.dataValidade.split('T')[0] : '',
    });
    setLinhaEdicao(item);
    setMenuAberto(null);
    setErro('');
  }

  function lidarComMudancaEdicao(campo) {
    return (evento) => setFormularioEdicao((anterior) => ({ ...anterior, [campo]: evento.target.value }));
  }

  async function lidarComAlterar(evento) {
    evento.preventDefault();
    setErro('');
    setSucesso('');
    if (formularioEdicao.dataValidade && formularioEdicao.dataEntrada && formularioEdicao.dataValidade < formularioEdicao.dataEntrada) {
      setErro('A data de validade não pode ser anterior à data de entrada.');
      return;
    }
    if (validadeNoPassado(formularioEdicao.dataValidade)) {
      setErro('A data de validade não pode ser anterior a hoje.');
      return;
    }
    if (dataNoFuturo(formularioEdicao.dataEntrada)) {
      setErro('A data de entrada não pode ser futura.');
      return;
    }

    setEnviando(true);
    try {
      await atualizarEntrada(linhaEdicao.id, {
        quantidade: Number(formularioEdicao.quantidade),
        dataEntrada: formularioEdicao.dataEntrada,
        dataValidade: formularioEdicao.dataValidade || null,
        motivo: MOTIVO_PADRAO,
        fkProduto: Number(formularioEdicao.produto),
        fkUsuario: fkUsuarioAtual(),
      });
      setSucesso('Entrada atualizada com sucesso!');
      setLinhaEdicao(null);
      await carregarDados();
    } catch (e) {
      setErro(e.message || 'Não foi possível atualizar a entrada.');
    } finally {
      setEnviando(false);
    }
  }

  async function confirmarExclusao() {
    if (!linhaExclusao || excluindo) return;
    setErro('');
    setSucesso('');
    setErroExclusao('');
    setExcluindo(true);
    try {
      await removerEntrada(linhaExclusao.id);
      setSucesso('Entrada removida com sucesso!');
      setLinhaExclusao(null);
      await carregarDados();
    } catch (e) {
      setErroExclusao(e.message || 'Não foi possível remover a entrada.');
    } finally {
      setExcluindo(false);
    }
  }

  function selecionarExclusao(item) {
    setLinhaExclusao(item);
    setErroExclusao('');
    setSucesso('');
    setMenuAberto(null);
  }

  return {
    produtos,
    historico,
    carregando,
    enviando,
    erro,
    sucesso,
    formulario,
    menuAberto,
    linhaEdicao,
    formularioEdicao,
    linhaExclusao,
    erroExclusao,
    excluindo,
    inputDataEntradaRef,
    inputDataValidadeRef,
    inputEditDataEntradaRef,
    inputEditDataValidadeRef,
    setLinhaEdicao,
    setLinhaExclusao,
    setMenuAberto,
    lidarComMudanca,
    lidarComCancelar,
    lidarComSalvar,
    abrirEdicao,
    lidarComMudancaEdicao,
    lidarComAlterar,
    confirmarExclusao,
    selecionarExclusao,
  };
}
