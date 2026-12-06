import { useCallback, useState } from 'react';
import { listarProdutos, atualizarProduto, removerProduto } from '../../services/produtoService.js';

export function useHistoricoProdutosViewModel() {
  const [versao, setVersao] = useState(0);
  const [itemEdicao, setItemEdicao] = useState(null);
  const [formularioEdicao, setFormularioEdicao] = useState({ nome: '', categoria: '', unidadeMedida: '' });
  const [salvando, setSalvando] = useState(false);
  const [erroEdicao, setErroEdicao] = useState('');

  const carregarPagina = useCallback(async (pagina, tamanho) => {
    const todos = (await listarProdutos()) || [];
    const totalPaginas = Math.max(1, Math.ceil(todos.length / tamanho));
    const inicio = pagina * tamanho;
    return {
      itens: todos.slice(inicio, inicio + tamanho),
      totalPaginas,
    };
  }, [versao]);

  function abrirEdicao(item) {
    setFormularioEdicao({
      nome: item.nome || '',
      categoria: item.categoria || '',
      unidadeMedida: item.unidadeMedida || '',
    });
    setErroEdicao('');
    setItemEdicao(item);
  }

  function alterarCampoEdicao(campo) {
    return (evento) => setFormularioEdicao((anterior) => ({ ...anterior, [campo]: evento.target.value }));
  }

  async function salvarEdicao(evento) {
    evento.preventDefault();
    setSalvando(true);
    setErroEdicao('');
    try {
      await atualizarProduto(itemEdicao.id, formularioEdicao);
      setItemEdicao(null);
      setVersao((v) => v + 1);
    } catch (e) {
      setErroEdicao(e.message || 'Não foi possível atualizar o produto.');
    } finally {
      setSalvando(false);
    }
  }

  return {
    itemEdicao,
    formularioEdicao,
    salvando,
    erroEdicao,
    carregarPagina,
    abrirEdicao,
    alterarCampoEdicao,
    salvarEdicao,
    setItemEdicao,
    excluir: (item) => removerProduto(item.id),
  };
}
