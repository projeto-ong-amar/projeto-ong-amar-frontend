import { useState } from 'react';
import { login } from '../../services/authService.js';

export function useLoginViewModel({ aoLoginComSucesso }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function onSubmit(evento) {
    evento.preventDefault();
    setErro('');
    setEnviando(true);

    try {
      const usuario = await login(email, senha);
      aoLoginComSucesso?.(usuario);
    } catch {
      setErro('Não foi possível realizar o login. Verifique suas credenciais e tente novamente.');
    } finally {
      setEnviando(false);
    }
  }

  return {
    email,
    senha,
    erro,
    enviando,
    setEmail,
    setSenha,
    onSubmit,
  };
}
