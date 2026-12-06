import { useState } from 'react';
import { solicitarRecuperacaoSenha } from '../../services/authService.js';

export function useRecuperarSenhaViewModel() {
  const [email, setEmail] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  async function onSubmit(evento) {
    evento.preventDefault();
    const emailNormalizado = email.trim();

    if (!emailNormalizado) {
      setErro('Digite seu e-mail.');
      return;
    }

    setEnviando(true);
    setErro('');

    try {
      await solicitarRecuperacaoSenha(emailNormalizado);
      setEnviado(true);
    } catch (error) {
      setEnviado(false);
      setErro(error.message || 'Não foi possível enviar o e-mail de recuperação.');
    } finally {
      setEnviando(false);
    }
  }

  return {
    email,
    enviado,
    enviando,
    erro,
    setEmail,
    setErro,
    onSubmit,
  };
}
