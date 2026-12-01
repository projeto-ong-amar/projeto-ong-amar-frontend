import { useMemo, useState } from 'react';
import { redefinirSenha } from '../../services/authService.js';

const REGRA_SENHA = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,25}$/;

export function useRedefinirSenhaViewModel() {
  const [senha, setSenha] = useState('');
  const [confirmacaoSenha, setConfirmacaoSenha] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [redefinida, setRedefinida] = useState(false);

  const token = useMemo(
    () => new URLSearchParams(window.location.search).get('token'),
    []
  );

  const [erro, setErro] = useState(() => (
    token ? '' : 'O link de recuperação é inválido ou está incompleto.'
  ));

  async function onSubmit(evento) {
    evento.preventDefault();

    if (!token) return;

    if (!REGRA_SENHA.test(senha)) {
      setErro('A senha deve ter de 8 a 25 caracteres, incluindo maiúscula, minúscula, número e caractere especial.');
      return;
    }

    if (senha !== confirmacaoSenha) {
      setErro('As senhas informadas não coincidem.');
      return;
    }

    setEnviando(true);
    setErro('');

    try {
      await redefinirSenha(token, senha);
      setRedefinida(true);
    } catch {
      setErro('Não foi possível redefinir a senha. O link pode estar expirado ou já ter sido utilizado.');
    } finally {
      setEnviando(false);
    }
  }

  return {
    senha,
    confirmacaoSenha,
    enviando,
    redefinida,
    erro,
    token,
    setSenha,
    setConfirmacaoSenha,
    setErro,
    onSubmit,
  };
}
