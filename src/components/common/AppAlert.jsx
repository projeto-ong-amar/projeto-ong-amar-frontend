import styles from './AppAlert.module.css';

const ICONES_PADRAO = {
  error: '✖',
  success: '✓',
  warning: '⚠',
  info: 'i',
};

export function AppAlert({ type = 'info', title, message, description, className = '' }) {
  const texto = description ?? message ?? '';
  if (!texto) return null;

  const tipo = ICONES_PADRAO[type] ? type : 'info';
  const role = tipo === 'error' || tipo === 'warning' ? 'alert' : 'status';

  return (
    <div className={`${styles.alerta} ${styles[tipo]} ${className}`.trim()} role={role}>
      <span className={styles.icone} aria-hidden="true">{ICONES_PADRAO[tipo]}</span>
      <div className={styles.conteudo}>
        {title ? <p className={styles.titulo}>{title}</p> : null}
        <p className={styles.descricao}>{texto}</p>
      </div>
    </div>
  );
}

export default AppAlert;
