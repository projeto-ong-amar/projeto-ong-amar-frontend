import { useCallback, useEffect, useRef, useState } from 'react';
import { listarProdutos } from '../../services/produtoService.js';
import { getUsuarioLogado } from '../../services/authService.js';
import { listarHistoricoEntrada, atualizarEntrada, removerEntrada } from '../../services/entradaService.js';

const MOTIVO_PADRAO = 'Entrada registrada no sistema';

export function dataLocalHojeIsoEntrada() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function paraBrEntrada(dataIso) {
  if (!dataIso) return '';
  const [data] = dataIso.split('T');
  const [ano, mes, dia] = data.split('-');
  if (!ano || !mes || !dia) return dataIso;
  return `${dia}/${mes}/${ano}`;
}

export function useHistoricoEntradaViewModel() {
  const [produtos, setProdutos] = useState([]);
  const [versao, setVersao] = useState(0);
  const [itemEdicao, setItemEdicao] = useState(null);
  const [formularioEdicao, setFormularioEdicao] = useState({ produto: '', quantidade: '', dataEntrada: '', dataValidade: '' });
  const [salvando, setSalvando] = useState(false);
  const [erroEdicao, setErroEdicao] = useState('');
  const inputEditDataEntradaRef = useRef(null);
  const inputEditDataValidadeRef = useRef(null);

  useEffect(() => {
    listarProdutos()
      .then((lista) => setProdutos(lista || []))
      .catch(() => setProdutos([]));
  }, []);

  function nomeProduto(item) {
    const encontrado = produtos.find((p) => p.id === item.produtoId);
    if (!encontrado) return item.produtoNome || '-';
    return `${encontrado.nome}${encontrado.unidadeMedida ? ` (${encontrado.unidadeMedida})` : ''}`;
  }

  function categoriaProduto(item) {
    return produtos.find((p) => p.id === item.produtoId)?.categoria || '-';
  }

  const carregarPagina = useCallback(async (pagina, tamanho) => {
    const paginaResultado = await listarHistoricoEntrada(pagina, tamanho);
    return {
      itens: paginaResultado?.content || [],
      totalPaginas: paginaResultado?.totalPages ?? 0,
    };
  }, [versao]);

  function abrirEdicao(item) {
    setFormularioEdicao({
      produto: String(item.produtoId ?? ''),
      quantidade: String(item.quantidade ?? ''),
      dataEntrada: item.dataHora ? item.dataHora.split('T')[0] : '',
      dataValidade: item.dataValidade ? item.dataValidade.split('T')[0] : '',
    });
    setErroEdicao('');
    setItemEdicao(item);
  }

  function alterarCampoEdicao(campo) {
    return (evento) => setFormularioEdicao((anterior) => ({ ...anterior, [campo]: evento.target.value }));
  }

  async function salvarEdicao(evento) {
    evento.preventDefault();
    setErroEdicao('');
    if (formularioEdicao.dataEntrada && formularioEdicao.dataEntrada > dataLocalHojeIsoEntrada()) {
      setErroEdicao('A data de entrada não pode ser futura.');
      return;
    }
    if (formularioEdicao.dataValidade && formularioEdicao.dataValidade < dataLocalHojeIsoEntrada()) {
      setErroEdicao('A data de validade não pode ser anterior a hoje.');
      return;
    }
    if (formularioEdicao.dataValidade && formularioEdicao.dataEntrada && formularioEdicao.dataValidade < formularioEdicao.dataEntrada) {
      setErroEdicao('A data de validade não pode ser anterior à data de entrada.');
      return;
    }
    setSalvando(true);
    try {
      await atualizarEntrada(itemEdicao.id, {
        quantidade: Number(formularioEdicao.quantidade),
        dataEntrada: formularioEdicao.dataEntrada,
        dataValidade: formularioEdicao.dataValidade || null,
        motivo: MOTIVO_PADRAO,
        fkProduto: Number(formularioEdicao.produto),
        fkUsuario: getUsuarioLogado()?.id ?? null,
      });
      setItemEdicao(null);
      setVersao((v) => v + 1);
    } catch (e) {
      setErroEdicao(e.message || 'Não foi possível atualizar a entrada.');
    } finally {
      setSalvando(false);
    }
  }

  return {
    produtos,
    itemEdicao,
    formularioEdicao,
    salvando,
    erroEdicao,
    inputEditDataEntradaRef,
    inputEditDataValidadeRef,
    carregarPagina,
    abrirEdicao,
    alterarCampoEdicao,
    salvarEdicao,
    setItemEdicao,
    nomeProduto,
    categoriaProduto,
    excluir: (item) => removerEntrada(item.id),
  };
}
