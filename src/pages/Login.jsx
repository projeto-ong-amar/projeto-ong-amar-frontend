import { useState, useEffect } from 'react';
import { Formulario } from '../components/common/Formulario.jsx';

import logo from '../assets/img/pca-1.png';
import { useAltoContraste } from '../hooks/useAltoContraste.js';
import { IconeAltoContraste } from '../components/common/IconeAltoContraste.jsx';
import { InputPasswordToggle } from '../components/common/InputPasswordToggle.jsx';
import { FeedbackToastSync } from '../components/common/FeedbackToastSync.jsx';
import { useLoginViewModel } from '../viewmodels/auth/useLoginViewModel.js';
import styles from './Login.module.css';

export function Login({ aoLoginComSucesso, aoEsquecerSenha }) {
  const {
    email,
    senha,
    erro,
    enviando,
    setEmail,
    setSenha,
    onSubmit,
  } = useLoginViewModel({ aoLoginComSucesso });
  const { ativo: altoContraste, alternar: alternarAltoContraste } = useAltoContraste();
  
  const [tamanhoFonte, setTamanhoFonte] = useState(100);

  useEffect(() => {
    document.documentElement.style.fontSize = `${tamanhoFonte}%`;
  }, [tamanhoFonte]);

  function aumentarTamanhoFonte() {
    setTamanhoFonte((tamanhoAtual) => Math.min(tamanhoAtual + 5, 130)); 
  }

  function diminuirTamanhoFonte() {
    setTamanhoFonte((tamanhoAtual) => Math.max(tamanhoAtual - 5, 85));
  }

  return (
    <div className={styles.corpoLogin}>
      <div className={styles.cartaoLogin}>
        <div className={styles.envoltorioLogo}>
          <img
            src={logo}
            alt="Logo ONG PCA"
            className={styles.imagemLogo}
          />

          <div className={styles.tituloMarca}>
            Sistema de Gerenciamento de Estoque
          </div>

          <div className={styles.subtituloMarca}>
            Alimentos e Produtos de Higiene
          </div>
        </div>

        <Formulario className={styles.formularioLogin} onSubmit={onSubmit}>
          <div className={styles.campo}>
            <label className={styles.rotuloCampo} htmlFor="email">
              Digite seu E-mail
            </label>

            <input
              type="email"
              id="email"
              placeholder="exemplo@email.com"
              autoComplete="email"
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
              required
            />
          </div>

          <InputPasswordToggle
            id="senha"
            className={styles.campoSenha}
            labelClassName={styles.rotuloCampo}
            label="Digite sua Senha"
            placeholder="1234"
            autoComplete="current-password"
            value={senha}
            onChange={(evento) => setSenha(evento.target.value)}
            required
          />

          <FeedbackToastSync error={erro} />

          <div className={styles.linkEsqueciSenha}>
            <button
              type="button"
              onClick={(evento) => {
                evento.preventDefault();
                aoEsquecerSenha?.();
              }}
            >
              Esqueceu sua senha?
            </button>{' '}
            ← Clique aqui
          </div>

          <button className={styles.botaoEntrar} type="submit" disabled={enviando}>
            {enviando ? 'Entrando...' : 'Entrar'}
          </button>
        </Formulario>
      </div>

      <div className={styles.caixaAcessibilidade}>
        <div className={styles.tituloAcessibilidade}>
          Acessibilidade
        </div>

        <div className={styles.pilulaAcessibilidade}>
          <button
            className={styles.botaoAcessibilidade}
            type="button"
            onClick={aumentarTamanhoFonte}
            aria-label="Aumentar tamanho da fonte"
          >
            A+
          </button>

          <button
            className={styles.botaoAcessibilidade}
            type="button"
            onClick={diminuirTamanhoFonte}
            aria-label="Diminuir tamanho da fonte"
          >
            a-
          </button>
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

export default Login;
