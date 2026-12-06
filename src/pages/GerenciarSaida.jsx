import { Formulario } from '../components/common/Formulario.jsx';
import { FeedbackToastSync } from '../components/common/FeedbackToastSync.jsx';
import { QUANTIDADE_MAXIMA } from '../utils/validacao.js';
import styles from './GerenciarSaida.module.css';
import {
  rotuloMotivoSaida,
  MOTIVOS_SAIDA,
  MOTIVO_OUTROS,
} from '../utils/motivoSaida';
import {
  dataLocalHojeIsoSaidaGerenciar as dataLocalHojeIso,
  paraBrSaidaGerenciar as paraBr,
  useGerenciarSaidaViewModel,
} from '../viewmodels/saidas/useGerenciarSaidaViewModel.js';

function CampoMotivoSaida({ idPrefixo, formulario, setFormulario, className = '', numero = 4 }) {
  function lidarComMotivo(evento) {
    const novo = evento.target.value;
    setFormulario((anterior) => {
      const proximo = { ...anterior, motivoSelecionado: novo };
      if (novo !== MOTIVO_OUTROS) proximo.motivoOutro = '';
      return proximo;
    });
  }

  return (
    <div className={`${styles.campo} ${className}`}>
      <label htmlFor={`${idPrefixo}motivo`}>
        {numero}. Motivo {!formulario.perda && <span className={styles.obrigatorio}>*</span>}
      </label>
      <select
        id={`${idPrefixo}motivo`}
        value={formulario.motivoSelecionado}
        onChange={lidarComMotivo}
        disabled={formulario.perda}
        required={!formulario.perda}
        aria-describedby={formulario.perda ? `${idPrefixo}motivo-ajuda` : undefined}
      >
        <option value="">Selecione um motivo</option>
        {MOTIVOS_SAIDA.map((item) => (
          <option key={item.valor} value={item.valor}>{item.valor}</option>
        ))}
        <option value={MOTIVO_OUTROS}>{MOTIVO_OUTROS}</option>
      </select>
      {formulario.perda && <small id={`${idPrefixo}motivo-ajuda`}>Perda já define o motivo da saída.</small>}
      {formulario.perda && (
        <>
          <label htmlFor={`${idPrefixo}motivo-perda`}>Motivo da perda (opcional)</label>
          <input
            id={`${idPrefixo}motivo-perda`}
            type="text"
            placeholder="Descreva o motivo da perda..."
            value={formulario.motivoOutro}
            onChange={(evento) => setFormulario((anterior) => ({ ...anterior, motivoOutro: evento.target.value }))}
            maxLength={233}
          />
        </>
      )}
      {!formulario.perda && formulario.motivoSelecionado === MOTIVO_OUTROS && (
        <input
          id={`${idPrefixo}motivo-outro`}
          type="text"
          style={{ marginTop: 8 }}
          placeholder="Digite o motivo..."
          value={formulario.motivoOutro}
          onChange={(evento) => setFormulario((anterior) => ({ ...anterior, motivoOutro: evento.target.value }))}
          minLength={3}
          maxLength={240}
          required
        />
      )}
      <label className={styles.linhaInterruptor}>
        <button
          type="button"
          role="switch"
          aria-checked={formulario.perda}
          className={`${styles.interruptor} ${formulario.perda ? styles.interruptorAtivo : ''}`}
          onClick={() => setFormulario((anterior) => ({
            ...anterior,
            perda: !anterior.perda,
            motivoSelecionado: '',
            motivoOutro: '',
          }))}
        >
          <span className={styles.interruptorBolinha} />
        </button>
        Perda
      </label>
    </div>
  );
}

export function GerenciarSaida({ onNavigate, pageParams }) {
  const {
    produtos,
    historico,
    carregando,
    enviando,
    erro,
    erroEdicao,
    sucesso,
    formulario,
    menuAberto,
    linhaEdicao,
    formularioEdicao,
    linhaExclusao,
    erroExclusao,
    excluindo,
    inputDataSaidaRef,
    inputEditDataSaidaRef,
    setFormulario,
    setFormularioEdicao,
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
  } = useGerenciarSaidaViewModel(pageParams);

  return (
    <main className={styles.conteudo}>
      <div className={styles.cabecalhoPagina}>
        <div className={styles.iconeCabecalhoPagina}>
          <img src="https://img.icons8.com/ios/50/2563EB/open-box.png" alt="" />
        </div>
        <div>
          <h1>Registrar Saída de Produtos</h1>
          <p>Preencha os dados abaixo para registrar uma nova saída no estoque.</p>
        </div>
      </div>

      <FeedbackToastSync error={erro} success={sucesso} />

      <Formulario className={styles.cartaoFormulario} onSubmit={lidarComSalvar}>
        <div className={styles.gradeFormulario}>
          <div className={`${styles.campo} ${styles.campoGrande}`}>
            <label htmlFor="produto">
              1. Selecionar Produto <span className={styles.obrigatorio}>*</span>
            </label>
            <select id="produto" value={formulario.produto} onChange={lidarComMudanca('produto')} required>
              <option value="">Selecione um produto</option>
              {produtos.map((produto) => (
                <option key={produto.id} value={produto.id}>
                  {produto.nome} {produto.unidadeMedida ? `(${produto.unidadeMedida})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className={`${styles.campo} ${styles.campoPequeno}`}>
            <label htmlFor="quantidade">
              2. Quantidade <span className={styles.obrigatorio}>*</span>
            </label>
            <input
              id="quantidade"
              type="number"
              min="1"
              max={QUANTIDADE_MAXIMA}
              step="1"
              placeholder="Ex: 10"
              value={formulario.quantidade}
              onChange={lidarComMudanca('quantidade')}
              required
            />
          </div>

          <CampoMotivoSaida
            idPrefixo=""
            formulario={formulario}
            setFormulario={setFormulario}
            className={styles.campoGrande}
            numero={3}
          />

          <div className={`${styles.campo} ${styles.campoPequeno}`}>
            <label htmlFor="data-saida">
              4. Data de Saída <span className={styles.obrigatorio}>*</span>
            </label>
            <div className={styles.envoltorioData}>
              <input
                ref={inputDataSaidaRef}
                id="data-saida"
                data-erro-max="A data de saída não pode ser futura."
                type="date"
                max={dataLocalHojeIso()}
                value={formulario.dataSaida}
                onChange={lidarComMudanca('dataSaida')}
                required
              />
              <button
                type="button"
                className={styles.botaoCalendario}
                aria-label="Selecionar data"
                onClick={() => inputDataSaidaRef.current?.showPicker()}
              >
                <img src="https://img.icons8.com/ios/50/B45309/calendar--v1.png" alt="" />
              </button>
            </div>
          </div>

        </div>

        <div className={styles.linhaAcoes}>
          <button type="button" className={styles.botaoCancelar} onClick={lidarComCancelar}>
            <span className={styles.iconeAcao}>
              <img src="https://img.icons8.com/ios-filled/50/FFFFFF/multiply.png" alt="" />
            </span>
            <span className={styles.textoAcao}>
              <strong>Cancelar</strong>
              <small>Limpar os campos</small>
            </span>
          </button>

          <button type="submit" className={styles.botaoSalvar} disabled={enviando}>
            <span className={styles.iconeAcao}>
              <img src="https://img.icons8.com/ios-filled/50/FFFFFF/save.png" alt="" />
            </span>
            <span className={styles.textoAcao}>
              <strong>{enviando ? 'Salvando...' : 'Salvar Saída'}</strong>
              <small>Registrar no estoque</small>
            </span>
          </button>
        </div>
      </Formulario>

      <div className={styles.cabecalhoHistorico}>
        <div className={styles.tituloHistorico}>
          <img src="https://img.icons8.com/ios/50/6B7280/time-machine.png" alt="" />
          <div>
            <h2>Última Saída Realizada</h2>
            <p>Histórico de Saída</p>
          </div>
        </div>
        <button
          className={styles.botaoHistorico}
          type="button"
          onClick={() => onNavigate?.('historico-saida')}
        >
          Histórico
        </button>
      </div>

      <div className={styles.envoltorioTabela}>
        <table className={styles.tabela}>
          <thead>
            <tr>
              <th>Data</th>
              <th>Responsável</th>
              <th>Produto</th>
              <th>Quantidade</th>
              <th>Categoria</th>
              <th>Motivo</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {carregando && (
              <tr><td colSpan={7}>Carregando...</td></tr>
            )}
            {!carregando && historico.length === 0 && (
              <tr><td colSpan={7}>Nenhuma saída registrada.</td></tr>
            )}
            {!carregando && historico.map((item, indice) => (
              <tr key={item.id ?? indice}>
                <td>{paraBr(item.dataHora)}</td>
                <td>{item.responsavelNome}</td>
                <td>
                  {(() => {
                    const produtoEncontrado = produtos.find((p) => p.id === item.produtoId);
                    if (!produtoEncontrado) return item.produtoNome || '-';
                    return `${produtoEncontrado.nome} ${
                      produtoEncontrado.unidadeMedida ? `(${produtoEncontrado.unidadeMedida})` : ''
                    }`;
                  })()}
                </td>
                <td className={styles.quantidadeNegativa}>-{item.quantidade}</td>
                <td>
                  {produtos.find((p) => p.id === item.produtoId)?.categoria || '-'}
                </td>
                <td>{rotuloMotivoSaida(item.motivo)}</td>
                <td className={styles.celulaAcoes}>
                  <div className={styles.envoltorioAcoes}>
                    <button
                      className={styles.botaoMenuAcoes}
                      type="button"
                      aria-label="Mais ações"
                      onClick={() => setMenuAberto(menuAberto === indice ? null : indice)}
                    >
                      <img src="https://img.icons8.com/ios-filled/50/9CA3AF/more.png" alt="" />
                    </button>

                    {menuAberto === indice && (
                      <>
                        <div className={styles.fundoAcoes} onClick={() => setMenuAberto(null)} />
                        <div className={styles.menuAcoes}>
                          <button type="button" aria-label="Editar" onClick={() => abrirEdicao(item)}>
                            <img src="https://img.icons8.com/ios-filled/50/374151/edit--v1.png" alt="" />
                          </button>
                          <div className={styles.divisorMenu} />
                              <button
                                type="button"
                                className={styles.excluirMenu}
                                aria-label="Excluir"
                                onClick={() => selecionarExclusao(item)}
                              >
                                <img src="https://img.icons8.com/ios-filled/50/DC2626/trash--v1.png" alt="" />
                              </button>
                        </div>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.dica}>
        <img src="https://img.icons8.com/ios-filled/50/2563EB/info.png" alt="" />
        <span><strong>Dica:</strong> Revise os dados antes de salvar. Em caso de dúvida, clique em ChatBot.</span>
      </div>

      {linhaEdicao && (
        <div className={styles.fundoModal} onClick={() => setLinhaEdicao(null)}>
          <div className={styles.cartaoModal} role="dialog" aria-modal="true" aria-labelledby="titulo-editar-saida" onClick={(evento) => evento.stopPropagation()}>
            <div className={styles.cabecalhoModal}>
              <div className={styles.iconeCabecalhoModal}>
                <img src="https://img.icons8.com/ios-filled/50/CA8A04/edit--v1.png" alt="" />
              </div>
              <div className={styles.textoCabecalhoModal}>
                <h2 id="titulo-editar-saida">Editar Saída</h2>
                <p>Altere as informações da saída abaixo.</p>
              </div>
              <button type="button" className={styles.botaoFecharModal} aria-label="Fechar" onClick={() => setLinhaEdicao(null)}>
                <img src="https://img.icons8.com/ios-filled/50/FFFFFF/multiply.png" alt="" />
              </button>
            </div>

            <div className={styles.divisorModal} />

            <Formulario onSubmit={lidarComAlterar}>
              <FeedbackToastSync error={erroEdicao} />
              <div className={styles.gradeFormulario}>
                <div className={`${styles.campo} ${styles.campoGrande}`}>
                  <label htmlFor="edit-produto">
                    1. Selecionar Produto <span className={styles.obrigatorio}>*</span>
                  </label>
                  <select id="edit-produto" value={formularioEdicao.produto} onChange={lidarComMudancaEdicao('produto')} required>
                    <option value="">Selecione o Produto</option>
                    {produtos.map((produto) => (
                      <option key={produto.id} value={produto.id}>
                        {produto.nome} {produto.unidadeMedida ? `(${produto.unidadeMedida})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={`${styles.campo} ${styles.campoPequeno}`}>
                  <label htmlFor="edit-quantidade">
                    2. Quantidade <span className={styles.obrigatorio}>*</span>
                  </label>
                  <input
                    id="edit-quantidade"
                    type="number"
                    min="1"
                    max={QUANTIDADE_MAXIMA}
                    step="1"
                    placeholder="Ex: 10"
                    value={formularioEdicao.quantidade}
                    onChange={lidarComMudancaEdicao('quantidade')}
                    required
                  />
                </div>

                <CampoMotivoSaida
                  idPrefixo="edit-"
                  formulario={formularioEdicao}
                  setFormulario={setFormularioEdicao}
                  className={styles.campoInteiro}
                  numero={3}
                />

                <div className={`${styles.campo} ${styles.campoMetade}`}>
                  <label htmlFor="edit-data-saida">
                    4. Data de Saída <span className={styles.obrigatorio}>*</span>
                  </label>
                  <div className={styles.envoltorioData}>
                    <input
                      ref={inputEditDataSaidaRef}
                      id="edit-data-saida"
                      data-erro-max="A data de saída não pode ser futura."
                      type="date"
                      max={dataLocalHojeIso()}
                      value={formularioEdicao.dataSaida}
                      onChange={lidarComMudancaEdicao('dataSaida')}
                      required
                    />
                    <button
                      type="button"
                      className={styles.botaoCalendario}
                      aria-label="Selecionar data"
                      onClick={() => inputEditDataSaidaRef.current?.showPicker()}
                    >
                      <img src="https://img.icons8.com/ios/50/B45309/calendar--v1.png" alt="" />
                    </button>
                  </div>
                </div>
              </div>

              <div className={styles.linhaAcoes}>
                <button type="button" className={styles.botaoCancelar} onClick={() => setLinhaEdicao(null)}>
                  <span className={styles.iconeAcao}>
                    <img src="https://img.icons8.com/ios-filled/50/FFFFFF/multiply.png" alt="" />
                  </span>
                  <span className={styles.textoAcao}>
                    <strong>Cancelar</strong>
                    <small>Limpar os campos</small>
                  </span>
                </button>

                <button type="submit" className={styles.botaoSalvar} disabled={enviando}>
                  <span className={styles.iconeAcao}>
                    <img src="https://img.icons8.com/ios-filled/50/FFFFFF/save.png" alt="" />
                  </span>
                  <span className={styles.textoAcao}>
                    <strong>{enviando ? 'Salvando...' : 'Alterar Saída'}</strong>
                    <small>Alterar no estoque</small>
                  </span>
                </button>
              </div>
            </Formulario>
          </div>
        </div>
      )}

      {linhaExclusao && (
        <div className={styles.fundoModal} onClick={() => !excluindo && setLinhaExclusao(null)}>
          <div className={`${styles.cartaoModal} ${styles.cartaoModalPequeno}`} role="dialog" aria-modal="true" aria-label="Excluir Saída" onClick={(evento) => evento.stopPropagation()}>
            <div className={`${styles.cabecalhoModal} ${styles.cabecalhoModalExclusao}`}>
              <div className={`${styles.iconeCabecalhoModal} ${styles.iconeCabecalhoModalPerigo}`}>
                <img src="https://img.icons8.com/ios-filled/50/DC2626/trash--v1.png" alt="" />
              </div>
              <div className={styles.textoCabecalhoModal}>
                <h2>Excluir Saída</h2>
              </div>
              <button type="button" className={styles.botaoFecharModal} aria-label="Fechar" onClick={() => setLinhaExclusao(null)} disabled={excluindo}>
                <img src="https://img.icons8.com/ios-filled/50/FFFFFF/multiply.png" alt="" />
              </button>
            </div>

            <div className={styles.divisorModal} />

            <div className={styles.caixaPerigo}>
              <strong>Tem Certeza que Deseja Excluir esta Saída?</strong>
              <p>
                <strong className={styles.itemExclusaoDestaque}>
                  {linhaExclusao?.produtoNome || produtos.find((p) => p.id === linhaExclusao?.produtoId)?.nome || `ID ${linhaExclusao?.id}`}
                </strong>
              </p>
              <p>Esta ação não poderá ser desfeita.</p>
            </div>

            <FeedbackToastSync error={erroExclusao} />

            <div className={styles.linhaAcoes}>
              <button type="button" className={styles.botaoModalCancelar} onClick={() => setLinhaExclusao(null)} disabled={excluindo}>
                <span className={styles.iconeAcao}>
                  <img src="https://img.icons8.com/ios-filled/50/FFFFFF/multiply.png" alt="" />
                </span>
                Cancelar
              </button>

              <button type="button" className={styles.botaoModalExcluir} onClick={confirmarExclusao} disabled={excluindo}>
                <span className={styles.iconeAcao}>
                  <img src="https://img.icons8.com/ios-filled/50/FFFFFF/trash--v1.png" alt="" />
                </span>
                {excluindo ? 'Excluindo...' : 'Excluir Saída'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default GerenciarSaida;
