import { useEffect, useRef, useState } from 'react';
import { listarProdutos } from '../../services/produtoService.js';
import { getUsuarioLogado } from '../../services/authService.js';
import {
  listarHistoricoSaida,
  registrarSaida,
  atualizarSaida,
  removerSaida,
} from '../../services/saidaService.js';
import {
  formatarMotivoSaida,
  interpretarMotivoSaida,
  resolverMotivo,
  separarMotivo,
} from '../../utils/motivoSaida.js';

const formularioVazio = {
  produto: '',
  quantidade: '',
  dataSaida: '',
  motivoSelecionado: '',
  motivoOutro: '',
  perda: false,
};

function fkUsuarioAtual() {
  return getUsuarioLogado()?.id ?? null;
}

export function paraBrSaidaGerenciar(dataIso) {
  if (!dataIso) return '';
  const [ano, mes, dia] = dataIso.split('-');
  if (!ano || !mes || !dia) return dataIso;
  return `${dia}/${mes}/${ano}`;
}

export function dataLocalHojeIsoSaidaGerenciar() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function dataNoFuturo(dataIso) {
  return Boolean(dataIso) && dataIso > dataLocalHojeIsoSaidaGerenciar();
}

function compararSaidasRecentes(saidaA, saidaB) {
  const dataA = Date.parse(saidaA.dataHora);
  const dataB = Date.parse(saidaB.dataHora);
  if (Number.isFinite(dataA) && Number.isFinite(dataB) && dataA !== dataB) return dataB - dataA;
  return Number(saidaB.id) - Number(saidaA.id);
}

async function buscarSaidaMaisRecente() {
  const paginaInicial = await listarHistoricoSaida(0, 10);
  const saidasIniciais = paginaInicial?.content || [];
  const totalSaidas = paginaInicial?.totalElements ?? saidasIniciais.length;
  const paginaCompleta = totalSaidas > saidasIniciais.length
    ? await listarHistoricoSaida(0, totalSaidas)
    : paginaInicial;

  return [...(paginaCompleta?.content || [])].sort(compararSaidasRecentes).slice(0, 1);
}

export function useGerenciarSaidaViewModel(pageParams) {
  const [produtos, setProdutos] = useState([]);
  const [historico, setHistorico] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [erroEdicao, setErroEdicao] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [formulario, setFormulario] = useState(formularioVazio);
  const [menuAberto, setMenuAberto] = useState(null);
  const [linhaEdicao, setLinhaEdicao] = useState(null);
  const [formularioEdicao, setFormularioEdicao] = useState(formularioVazio);
  const [linhaExclusao, setLinhaExclusao] = useState(null);
  const [erroExclusao, setErroExclusao] = useState('');
  const [excluindo, setExcluindo] = useState(false);
  const inputDataSaidaRef = useRef(null);
  const inputEditDataSaidaRef = useRef(null);
  const salvandoSaidaRef = useRef(false);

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
        buscarSaidaMaisRecente(),
      ]);
      setProdutos(resultadoProdutos.status === 'fulfilled' ? (resultadoProdutos.value || []) : []);
      if (resultadoHistorico.status === 'fulfilled') {
        setHistorico(resultadoHistorico.value || []);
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
    if (salvandoSaidaRef.current || enviando) return;
    salvandoSaidaRef.current = true;
    try {
      setErro('');
      setSucesso('');
      if (!formulario.produto) {
        setErro('Por favor, selecione um produto.');
        return;
      }
      if (dataNoFuturo(formulario.dataSaida)) {
        setErro('A data de saída não pode ser futura.');
        return;
      }

      setEnviando(true);
      await registrarSaida({
        quantidade: Number(formulario.quantidade),
        dataSaida: formulario.dataSaida,
        motivo: formatarMotivoSaida({ motivo: resolverMotivo(formulario), perda: formulario.perda }),
        fkProduto: Number(formulario.produto),
        fkUsuario: fkUsuarioAtual(),
      });
      setSucesso('Saída registrada com sucesso!');
      setFormulario(formularioVazio);
      await carregarDados();
    } catch (e) {
      setErro(e.message || 'Não foi possível registrar a saída.');
    } finally {
      salvandoSaidaRef.current = false;
      setEnviando(false);
    }
  }

  function abrirEdicao(item) {
    const { perda, motivo } = interpretarMotivoSaida(item.motivo);
    setFormularioEdicao({
      produto: String(item.produtoId ?? ''),
      quantidade: String(item.quantidade ?? ''),
      dataSaida: item.dataHora ? item.dataHora.split('T')[0] : '',
      ...(perda ? { motivoSelecionado: '', motivoOutro: motivo } : separarMotivo(motivo)),
      perda,
    });
    setLinhaEdicao(item);
    setMenuAberto(null);
    setErro('');
    setErroEdicao('');
  }

  function lidarComMudancaEdicao(campo) {
    return (evento) => setFormularioEdicao((anterior) => ({ ...anterior, [campo]: evento.target.value }));
  }

  async function lidarComAlterar(evento) {
    evento.preventDefault();
    setErroEdicao('');
    setSucesso('');
    if (dataNoFuturo(formularioEdicao.dataSaida)) {
      setErroEdicao('A data de saída não pode ser futura.');
      return;
    }
    setEnviando(true);
    try {
      await atualizarSaida(linhaEdicao.id, {
        quantidade: Number(formularioEdicao.quantidade),
        dataSaida: formularioEdicao.dataSaida,
        motivo: formatarMotivoSaida({ motivo: resolverMotivo(formularioEdicao), perda: formularioEdicao.perda }),
        fkProduto: Number(formularioEdicao.produto),
        fkUsuario: fkUsuarioAtual(),
      });
      setSucesso('Saída atualizada com sucesso!');
      setLinhaEdicao(null);
      await carregarDados();
    } catch (e) {
      setErroEdicao(e.message || 'Não foi possível atualizar a saída.');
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
      await removerSaida(linhaExclusao.id);
      setSucesso('Saída removida com sucesso!');
      setLinhaExclusao(null);
      await carregarDados();
    } catch (e) {
      setErroExclusao(e.message || 'Não foi possível remover a saída.');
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
    erroEdicao,
    sucesso,
    formulario,
    menuAberto,
    linhaEdicao,
    formularioEdicao,
    linhaExclusao,
    erroExclusao,
    excluindo,
    inputDataSaidaRef,
    inputEditDataSaidaRef,
    setFormulario,
    setFormularioEdicao,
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
