import { useEffect, useState } from 'react';
import {
  EVENTO_SESSAO_ENCERRADA,
  limparSessaoLocal,
  logout,
  validarSessao,
} from '../../services/authService.js';

function viewInicial() {
  return window.location.pathname === '/redefinir-senha' ? 'redefinir-senha' : 'login';
}

export function useSessaoViewModel() {
  const [usuario, setUsuario] = useState(null);
  const [view, setView] = useState(viewInicial);
  const [verificandoSessao, setVerificandoSessao] = useState(() => viewInicial() === 'login');

  useEffect(() => {
    let ativo = true;

    if (viewInicial() === 'login') {
      validarSessao()
        .then((usuarioDaSessao) => {
          if (ativo) setUsuario(usuarioDaSessao);
        })
        .catch(() => {
          if (ativo) limparSessaoLocal();
        })
        .finally(() => {
          if (ativo) setVerificandoSessao(false);
        });
    }

    function encerrarSessao() {
      setUsuario(null);
    }

    function sincronizarLogout(evento) {
      if (evento.key === 'loggedIn' && evento.newValue !== 'true') {
        encerrarSessao();
      }
    }

    window.addEventListener(EVENTO_SESSAO_ENCERRADA, encerrarSessao);
    window.addEventListener('storage', sincronizarLogout);

    return () => {
      ativo = false;
      window.removeEventListener(EVENTO_SESSAO_ENCERRADA, encerrarSessao);
      window.removeEventListener('storage', sincronizarLogout);
    };
  }, []);

  function sair() {
    limparSessaoLocal();
    setUsuario(null);
    void logout().catch(() => {});
  }

  function entrarComSucesso(usuarioAutenticado) {
    setUsuario(usuarioAutenticado);
  }

  return {
    usuario,
    view,
    verificandoSessao,
    setView,
    sair,
    entrarComSucesso,
  };
}
