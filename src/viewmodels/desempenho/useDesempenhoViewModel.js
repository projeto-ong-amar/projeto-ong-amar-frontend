import { useEffect, useState } from 'react';
import { todaysDate } from '../../utils/dateSelector.js';
import {
  getKPIDoacoesRecebidas,
  getKPIEstoque,
  getKPIItensDistribuidos,
  getKPIRiscoVencimento,
} from '../../services/desempenhoService.js';

const CHAVE_DATA_PROXIMA_DOACAO = 'dataProximaDoacao';

function lerDataProximaDoacaoSalva() {
  const salva = sessionStorage.getItem(CHAVE_DATA_PROXIMA_DOACAO);
  const hoje = new Date().toISOString().split('T')[0];
  return salva && salva >= hoje ? salva : '';
}

export function useDesempenhoViewModel() {
  const [dataProximaDoacao, setDataProximaDoacao] = useState(lerDataProximaDoacaoSalva);
  const [kpiEstoque, setKpiEstoque] = useState(0);
  const [kpiRiscoVencimento, setKpiRiscoVencimento] = useState(0);
  const [kpiDoacoesRecebidas, setKpiDoacoesRecebidas] = useState(0);
  const [kpiItensDistribuidos, setKpiItensDistribuidos] = useState(0);
  const [modalAberto, setModalAberto] = useState(null);

  async function getDadosKPIEstoque(data) {
    setKpiEstoque(await getKPIEstoque(data));
  }
  async function getDadosKPIRiscoVencimento(data) {
    setKpiRiscoVencimento(await getKPIRiscoVencimento(data));
  }
  async function getDadosKPIDoacoesRecebidas(data) {
    setKpiDoacoesRecebidas(await getKPIDoacoesRecebidas(data));
  }
  async function getDadosKpiItensDistribuidos(data) {
    setKpiItensDistribuidos(await getKPIItensDistribuidos(data));
  }

  function getDadosKPIs(data) {
    getDadosKPIEstoque(data);
    getDadosKPIDoacoesRecebidas(data);
    getDadosKpiItensDistribuidos(data);
  }

  function alterarDataProximaDoacao(data) {
    setDataProximaDoacao(data);
    if (data) {
      sessionStorage.setItem(CHAVE_DATA_PROXIMA_DOACAO, data);
      getDadosKPIs(data);
    } else {
      sessionStorage.removeItem(CHAVE_DATA_PROXIMA_DOACAO);
    }
  }

  useEffect(() => {
    todaysDate('dateInput');
    getDadosKPIRiscoVencimento();
    if (dataProximaDoacao) getDadosKPIs(dataProximaDoacao);
  }, []);

  return {
    dataProximaDoacao,
    kpiEstoque,
    kpiRiscoVencimento,
    kpiDoacoesRecebidas,
    kpiItensDistribuidos,
    modalAberto,
    setModalAberto,
    alterarDataProximaDoacao,
  };
}
