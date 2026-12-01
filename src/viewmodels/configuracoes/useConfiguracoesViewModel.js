import { useEffect, useState } from 'react';
import {
  ALERTAS_PADRAO,
  alterarSenha,
  atualizarAlertasDashboard,
  atualizarMetricas,
  atualizarPreferenciasNotificacao,
  METRICAS_PADRAO,
  obterAlertasDashboard,
  obterMetricas,
  obterPerfil,
  obterPreferenciasNotificacao,
} from '../../services/configuracoesService.js';
import { podeConfigurarMetricas, podeVerNotificacoes } from '../../utils/permissoes.js';
import { EVENTO_SESSAO_ENCERRADA, limparSessaoLocal } from '../../services/authService.js';

const perfilVazio = { id: null, nome: '', email: '', nivelAcesso: '', status: 'Ativo' };
const senhaVazia = { senhaAtual: '', novaSenha: '', confirmarNovaSenha: '' };
const REGEX_SENHA = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,25}$/;
const notificacoesVazias = {
  estoqueBaixo: true, riscoVencimento: true, novasEntradas: true, novasSaidas: true, emailNotificacao: '',
};

const ABAS = [
  { id: 'metricas', rotulo: 'Métricas de Estoque', icone: 'chart' },
  { id: 'notificacoes', rotulo: 'Notificações e Alertas', icone: 'bell' },
  { id: 'senha', rotulo: 'Senha', icone: 'lock' },
];

export function useConfiguracoesViewModel(usuario) {
  const mostrarMetricas = podeConfigurarMetricas(usuario);
  const mostrarNotificacoes = podeVerNotificacoes(usuario);
  const abasVisiveis = ABAS.filter((item) => {
    if (item.id === 'metricas') return mostrarMetricas;
    if (item.id === 'notificacoes') return mostrarNotificacoes;
    return true;
  });

  const [perfil, setPerfil] = useState(perfilVazio);
  const [senha, setSenha] = useState(senhaVazia);
  const [notificacoes, setNotificacoes] = useState(notificacoesVazias);
  const [aba, setAba] = useState(abasVisiveis[0].id);
  const [metricas, setMetricas] = useState(METRICAS_PADRAO);
  const [alertas, setAlertas] = useState(ALERTAS_PADRAO);
  const [alertasCarregados, setAlertasCarregados] = useState(false);
  const emailAdministrador = perfil.email || usuario?.email || '';
  const [enviandoSenha, setEnviandoSenha] = useState(false);
  const [senhaAlterada, setSenhaAlterada] = useState(false);
  const [enviandoNotificacoes, setEnviandoNotificacoes] = useState(false);
  const [enviandoAlertas, setEnviandoAlertas] = useState(false);
  const [enviandoMetricas, setEnviandoMetricas] = useState(false);
  const [erroSenha, setErroSenha] = useState('');
  const [sucessoSenha, setSucessoSenha] = useState('');
  const [erroNotificacoes, setErroNotificacoes] = useState('');
  const [sucessoNotificacoes, setSucessoNotificacoes] = useState('');
  const [erroAlertas, setErroAlertas] = useState('');
  const [sucessoAlertas, setSucessoAlertas] = useState('');
  const [erroMetricas, setErroMetricas] = useState('');
  const [sucessoMetricas, setSucessoMetricas] = useState('');

  useEffect(() => { carregarDados(); }, []);

  async function carregarDados() {
    try {
      const dadosPerfil = await obterPerfil();
      if (dadosPerfil) {
        setPerfil({
          id: dadosPerfil.id ?? null,
          nome: dadosPerfil.nome ?? '',
          email: dadosPerfil.email ?? '',
          nivelAcesso: dadosPerfil.nivelAcesso ?? '',
          status: dadosPerfil.status ?? 'Ativo',
        });
      }
    } catch {}
    if (!mostrarNotificacoes) return;

    try {
      const preferencias = await obterPreferenciasNotificacao();
      if (preferencias) {
        setNotificacoes({
          estoqueBaixo: preferencias.estoqueBaixo ?? true,
          riscoVencimento: preferencias.riscoVencimento ?? true,
          novasEntradas: preferencias.novasEntradas ?? true,
          novasSaidas: preferencias.novasSaidas ?? true,
        });
      }
    } catch (error) {
      setErroNotificacoes(error.message || 'Não foi possível carregar as notificações.');
    }

    try { setMetricas(await obterMetricas()); }
    catch (error) { setErroMetricas(error.message || 'Não foi possível carregar as métricas.'); }

    try {
      setAlertas(await obterAlertasDashboard());
      setAlertasCarregados(true);
    } catch (error) {
      setErroAlertas(error.message || 'Não foi possível carregar os alertas.');
    }
  }

  function alterarCampoSenha(campo) {
    return (evento) => {
      setSenha((anterior) => ({ ...anterior, [campo]: evento.target.value }));
      setErroSenha('');
    };
  }
  function alterarMetrica(campo) {
    return (evento) => {
      setMetricas((anterior) => ({ ...anterior, [campo]: evento.target.value }));
      setErroMetricas('');
      setSucessoMetricas('');
    };
  }
  function alternarAlerta(chave) {
    setAlertas((anterior) => ({ ...anterior, [chave]: !anterior[chave] }));
    setErroAlertas('');
    setSucessoAlertas('');
  }
  function alternarNotificacao(chave) {
    setNotificacoes((anterior) => ({ ...anterior, [chave]: !anterior[chave] }));
    setErroNotificacoes('');
    setSucessoNotificacoes('');
  }

  async function salvarMetricas(evento) {
    evento.preventDefault();
    setErroMetricas('');
    setSucessoMetricas('');
    setEnviandoMetricas(true);
    try {
      const numericas = Object.fromEntries(Object.entries(metricas).map(([chave, valor]) => [chave, Number(valor)]));
      await atualizarMetricas(numericas);
      setMetricas(numericas);
      setSucessoMetricas('Métricas salvas com sucesso!');
    } catch (error) {
      setErroMetricas(error.message || 'Não foi possível salvar as métricas.');
    } finally {
      setEnviandoMetricas(false);
    }
  }

  async function salvarSenha(evento) {
    evento.preventDefault();
    setErroSenha('');
    setSucessoSenha('');
    if (senha.novaSenha !== senha.confirmarNovaSenha) return setErroSenha('As senhas informadas não coincidem.');
    if (!REGEX_SENHA.test(senha.novaSenha)) {
      return setErroSenha('A nova senha deve ter de 8 a 25 caracteres, com letra maiúscula, minúscula, número e caractere especial (@$!%*?&).');
    }
    setEnviandoSenha(true);
    try {
      await alterarSenha({ senhaAtual: senha.senhaAtual, novaSenha: senha.novaSenha });
      setSenha(senhaVazia);
      setSenhaAlterada(true);
      setSucessoSenha('Senha alterada com sucesso! Por segurança, entre novamente com a nova senha.');
    } catch (error) {
      setErroSenha(error.message || 'Não foi possível alterar a senha.');
    } finally {
      setEnviandoSenha(false);
    }
  }

  function entrarNovamente() {
    limparSessaoLocal();
    window.dispatchEvent(new Event(EVENTO_SESSAO_ENCERRADA));
  }

  async function salvarAlertas(evento) {
    evento.preventDefault();
    setErroAlertas('');
    setSucessoAlertas('');
    setEnviandoAlertas(true);
    try {
      setAlertas(await atualizarAlertasDashboard(alertas));
      setSucessoAlertas('Alertas salvos com sucesso!');
    } catch (error) {
      setErroAlertas(error.message || 'Não foi possível salvar os alertas.');
    } finally {
      setEnviandoAlertas(false);
    }
  }

  async function salvarNotificacoes(evento) {
    evento.preventDefault();
    setErroNotificacoes('');
    setSucessoNotificacoes('');
    setEnviandoNotificacoes(true);
    try {
      await atualizarPreferenciasNotificacao({ ...notificacoes, emailNotificacao: emailAdministrador });
      setSucessoNotificacoes('Notificações salvas com sucesso!');
    } catch (error) {
      setErroNotificacoes(error.message || 'Não foi possível salvar as notificações.');
    } finally {
      setEnviandoNotificacoes(false);
    }
  }

  return {
    METRICAS_PADRAO,
    abasVisiveis,
    mostrarMetricas,
    mostrarNotificacoes,
    aba,
    setAba,
    perfil,
    senha,
    notificacoes,
    metricas,
    alertas,
    alertasCarregados,
    emailAdministrador,
    enviandoSenha,
    senhaAlterada,
    enviandoNotificacoes,
    enviandoAlertas,
    enviandoMetricas,
    erroSenha,
    sucessoSenha,
    erroNotificacoes,
    sucessoNotificacoes,
    erroAlertas,
    sucessoAlertas,
    erroMetricas,
    sucessoMetricas,
    alterarCampoSenha,
    alterarMetrica,
    alternarAlerta,
    alternarNotificacao,
    salvarMetricas,
    salvarSenha,
    entrarNovamente,
    salvarAlertas,
    salvarNotificacoes,
  };
}
