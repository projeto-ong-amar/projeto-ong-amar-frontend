import { useEffect, useState } from 'react';
import {
  listarProdutos,
  cadastrarProduto,
  atualizarProduto,
  removerProduto,
} from '../../services/produtoService.js';

const formularioVazio = { nome: '', categoria: '', unidadeMedida: '' };

function obterUltimoProduto(lista) {
  if (!lista.length) return null;
  return lista.reduce((maisRecente, atual) => ((atual.id ?? 0) > (maisRecente.id ?? 0) ? atual : maisRecente));
}

export function useCadastroProdutosViewModel() {
  const [produtos, setProdutos] = useState([]);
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

  const ultimoProduto = obterUltimoProduto(produtos);

  useEffect(() => {
    carregarDados();
  }, []);

  useEffect(() => {
    if (menuAberto === null) return;
    function aoPressionarTecla(evento) {
      if (evento.key === 'Escape') {
        setMenuAberto(null);
      }
    }
    window.addEventListener('keydown', aoPressionarTecla);
    return () => window.removeEventListener('keydown', aoPressionarTecla);
  }, [menuAberto]);

  async function carregarDados() {
    setCarregando(true);
    setErro('');
    try {
      const resultadoProdutos = await listarProdutos();
      setProdutos(resultadoProdutos || []);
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
    setEnviando(true);
    try {
      await cadastrarProduto({
        nome: formulario.nome,
        categoria: formulario.categoria,
        unidadeMedida: formulario.unidadeMedida,
      });
      setSucesso('Produto cadastrado com sucesso!');
      setFormulario(formularioVazio);
      await carregarDados();
    } catch (e) {
      setErro(e.message || 'Não foi possível cadastrar o produto.');
    } finally {
      setEnviando(false);
    }
  }

  function abrirEdicao(item) {
    setFormularioEdicao({
      nome: item.nome,
      categoria: item.categoria || '',
      unidadeMedida: item.unidadeMedida,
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
    setEnviando(true);
    try {
      await atualizarProduto(linhaEdicao.id, {
        nome: formularioEdicao.nome,
        categoria: formularioEdicao.categoria,
        unidadeMedida: formularioEdicao.unidadeMedida,
      });
      setSucesso('Produto atualizado com sucesso!');
      setLinhaEdicao(null);
      await carregarDados();
    } catch (e) {
      setErro(e.message || 'Não foi possível atualizar o produto.');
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
      await removerProduto(linhaExclusao.id);
      setSucesso('Produto removido com sucesso!');
      setLinhaExclusao(null);
      await carregarDados();
    } catch (e) {
      setErroExclusao(e.message || 'Não foi possível remover o produto.');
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
    ultimoProduto,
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
