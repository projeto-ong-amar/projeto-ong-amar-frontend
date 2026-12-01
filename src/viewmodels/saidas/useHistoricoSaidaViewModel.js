import { useCallback, useEffect, useRef, useState } from 'react';
import { getUsuarioLogado } from '../../services/authService.js';
import { listarProdutos } from '../../services/produtoService.js';
import { listarHistoricoSaida, atualizarSaida, removerSaida } from '../../services/saidaService.js';
import {
  formatarMotivoSaida,
  interpretarMotivoSaida,
  resolverMotivo,
  separarMotivo,
} from '../../utils/motivoSaida';

export function dataLocalHojeIsoSaida() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function paraBrSaida(dataIso) {
  if (!dataIso) return '';
  const [data] = dataIso.split('T');
  const [ano, mes, dia] = data.split('-');
  if (!ano || !mes || !dia) return dataIso;
  return `${dia}/${mes}/${ano}`;
}

export function useHistoricoSaidaViewModel() {
  const [produtos, setProdutos] = useState([]);
  const [versao, setVersao] = useState(0);
  const [itemEdicao, setItemEdicao] = useState(null);
  const [formularioEdicao, setFormularioEdicao] = useState({
    produto: '',
    quantidade: '',
    dataSaida: '',
    motivoSelecionado: '',
    motivoOutro: '',
    perda: false,
  });
  const [salvando, setSalvando] = useState(false);
  const [erroEdicao, setErroEdicao] = useState('');
  const inputEditDataSaidaRef = useRef(null);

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
    const paginaResultado = await listarHistoricoSaida(pagina, tamanho);
    return {
      itens: paginaResultado?.content || [],
      totalPaginas: paginaResultado?.totalPages ?? 0,
    };
  }, [versao]);

  function abrirEdicao(item) {
    const { perda, motivo } = interpretarMotivoSaida(item.motivo);
    setFormularioEdicao({
      produto: String(item.produtoId ?? ''),
      quantidade: String(item.quantidade ?? ''),
      dataSaida: item.dataHora ? item.dataHora.split('T')[0] : '',
      ...(perda
        ? { motivoSelecionado: '', motivoOutro: motivo }
        : separarMotivo(motivo)),
      perda,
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
    if (formularioEdicao.dataSaida && formularioEdicao.dataSaida > dataLocalHojeIsoSaida()) {
      setErroEdicao('A data de saída não pode ser futura.');
      return;
    }
    setSalvando(true);
    try {
      await atualizarSaida(itemEdicao.id, {
        quantidade: Number(formularioEdicao.quantidade),
        dataSaida: formularioEdicao.dataSaida,
        motivo: formatarMotivoSaida({ motivo: resolverMotivo(formularioEdicao), perda: formularioEdicao.perda }),
        fkProduto: Number(formularioEdicao.produto),
        fkUsuario: getUsuarioLogado()?.id ?? null,
      });
      setItemEdicao(null);
      setVersao((v) => v + 1);
    } catch (e) {
      setErroEdicao(e.message || 'Não foi possível atualizar a saída.');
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
    inputEditDataSaidaRef,
    carregarPagina,
    abrirEdicao,
    alterarCampoEdicao,
    salvarEdicao,
    setItemEdicao,
    setFormularioEdicao,
    nomeProduto,
    categoriaProduto,
    excluir: (item) => removerSaida(item.id),
  };
}
