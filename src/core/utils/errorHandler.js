export function extrairMensagemDeErro(corpo, status) {
  if (status === 401) return 'Sua sessão expirou. Entre novamente.';
  if (status === 403) return 'Você não tem permissão para realizar esta ação.';
  if (status >= 500) return 'Não foi possível concluir a operação. Tente novamente mais tarde.';

  const candidatos = typeof corpo === 'string' ? [corpo] : [corpo?.mensagem, corpo?.message, corpo?.error];
  for (const mensagem of candidatos) {
    if (typeof mensagem !== 'string') continue;
    if (status === 409 && mensagem === 'Este e-mail já está em uso por outra conta ativa.') {
      return mensagem;
    }
    const estoqueInsuficiente = mensagem.match(/^Estoque insuficiente(?:\. Disponível: (\d+))?\.?$/i);
    if (estoqueInsuficiente) {
      const saldo = estoqueInsuficiente[1];
      return `Estoque insuficiente para esta movimentação.${saldo !== undefined ? ` Disponível: ${saldo}.` : ''}`;
    }
    if (/^Senha atual incorreta\.?$/i.test(mensagem)) return 'A senha atual está incorreta.';
    if (/^Token de recuperação inválido ou expirado\.?$/i.test(mensagem)) {
      return 'O link de recuperação é inválido ou expirou. Solicite um novo link.';
    }
  }
  if (status === 404) return 'O registro solicitado não foi encontrado.';
  if (status === 409) return 'Não foi possível salvar. Verifique se o registro já existe ou está em uso.';
  if (status === 429) return 'Muitas tentativas. Aguarde um pouco antes de tentar novamente.';
  return 'Confira os dados informados e tente novamente.';
}
