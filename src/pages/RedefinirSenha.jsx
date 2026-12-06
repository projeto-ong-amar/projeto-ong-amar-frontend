import { useState } from 'react';
import { Formulario } from '../components/common/Formulario.jsx';
import logo from '../assets/img/pca-1.png';
import { useAltoContraste } from '../hooks/useAltoContraste.js';
import { IconeAltoContraste } from '../components/common/IconeAltoContraste.jsx';
import { InputPasswordToggle } from '../components/common/InputPasswordToggle.jsx';
import { FeedbackToastSync } from '../components/common/FeedbackToastSync.jsx';
import { useRedefinirSenhaViewModel } from '../viewmodels/auth/useRedefinirSenhaViewModel.js';
import styles from './RecuperarSenha.module.css';

export function RedefinirSenha({ aoVoltar }) {
  const {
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
  } = useRedefinirSenhaViewModel();

  const { ativo: altoContraste, alternar: alternarAltoContraste } = useAltoContraste();

  const [escala, setEscala] = useState(1);

  function aumentarTamanhoFonte() {
    setEscala((atual) => Math.min(Number((atual + 0.1).toFixed(1)), 1.4));
  }

  function diminuirTamanhoFonte() {
    setEscala((atual) => Math.max(Number((atual - 0.1).toFixed(1)), 0.8));
  }

  return (
    <div className={styles.corpoLogin} style={{ '--escala-fonte': escala }}>
      <button className={`${styles.botaoVoltar} ${styles.botaoVoltarRecuperar}`} type="button" onClick={aoVoltar}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        Voltar
      </button>

      <div className={styles.cartaoLogin}>
        <div className={styles.envoltorioLogo}>
          <img src={logo} alt="Logo ONG PCA" className={styles.imagemLogo} />
          <div className={styles.tituloMarca}>Sistema de Gerenciamento de Estoque</div>
          <div className={styles.subtituloMarca}>Alimentos e Produtos de Higiene</div>
        </div>

        <h1 className={styles.tituloRecuperar}>Definir Nova Senha</h1>
        <p className={styles.descricaoRecuperar}>
          Crie uma nova senha para acessar sua conta.
        </p>

        {redefinida ? (
          <div className={styles.formularioLogin}>
            <FeedbackToastSync success="Senha redefinida com sucesso." />
            <button className={styles.botaoEntrar} type="button" onClick={aoVoltar}>
              Ir para o login
            </button>
          </div>
        ) : (
          <Formulario className={styles.formularioLogin} onSubmit={onSubmit}>
            <InputPasswordToggle
              id="nova-senha"
              className={styles.campoSenha}
              labelClassName={styles.rotuloCampo}
              label="Digite sua nova senha"
              autoComplete="new-password"
              value={senha}
              onChange={(evento) => {
                setSenha(evento.target.value);
                setErro('');
              }}
              disabled={enviando || !token}
              required
            />

            <InputPasswordToggle
              id="confirmar-nova-senha"
              className={styles.campoSenha}
              labelClassName={`${styles.rotuloCampo} ${styles.espacado}`}
              label="Confirme sua nova senha"
              autoComplete="new-password"
              value={confirmacaoSenha}
              onChange={(evento) => {
                setConfirmacaoSenha(evento.target.value);
                setErro('');
              }}
              disabled={enviando || !token}
              required
            />

            <FeedbackToastSync error={erro} />

            <button className={styles.botaoEntrar} type="submit" disabled={enviando || !token}>
              {enviando ? 'Redefinindo...' : 'Redefinir senha'}
            </button>
          </Formulario>
        )}
      </div>

      <div className={styles.caixaAcessibilidade}>
        <div className={styles.tituloAcessibilidade}>Acessibilidade</div>
        <div className={styles.pilulaAcessibilidade}>
          <button className={styles.botaoAcessibilidade} type="button" onClick={aumentarTamanhoFonte}>A+</button>
          <button className={styles.botaoAcessibilidade} type="button" onClick={diminuirTamanhoFonte}>a-</button>
          <button
            className={`${styles.botaoAcessibilidade} ${styles.iconeBotaoAcessibilidade}`}
            type="button"
            onClick={alternarAltoContraste}
            aria-pressed={altoContraste}
            aria-label={altoContraste ? 'Desativar alto contraste' : 'Ativar alto contraste'}
            title="Alto contraste"
          >
            <IconeAltoContraste />
          </button>
        </div>
      </div>
    </div>
  );
}

export default RedefinirSenha;
