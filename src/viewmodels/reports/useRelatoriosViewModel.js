import { useRef, useState } from 'react';
import { useReports } from '../../hooks/useReports.js';
import { baixarRelatorioIA, buscarRelatorioIA } from '../../services/reportsService.js';
import { getPeriodRange } from '../../utils/formatDate.js';

const PREVIEW_INICIAL = { open: false, reportId: null, data: null, loading: false, error: null };
const TEMPO_LIMITE_IA_MS = 90000;

export function useRelatoriosViewModel() {
  const { reports, loading, error, period, setPeriod } = useReports();
  const [downloadingId, setDownloadingId] = useState(null);
  const [preview, setPreview] = useState(PREVIEW_INICIAL);
  const [feedback, setFeedback] = useState(null);
  const controladorRef = useRef(null);
  const previewControladorRef = useRef(null);
  const periodRange = getPeriodRange(period);
  const reportPreview = reports.find((report) => report.id === preview.reportId) || null;

  async function handleBaixar(id) {
    setDownloadingId(id);
    setFeedback({ type: 'info', message: 'Gerando relatório...' });
    const controlador = new AbortController();
    controladorRef.current = controlador;
    let tempoEsgotado = false;
    const temporizador = setTimeout(() => { tempoEsgotado = true; controlador.abort(); }, TEMPO_LIMITE_IA_MS);
    try {
      const { blob, filename } = await baixarRelatorioIA(id, periodRange, controlador.signal);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setFeedback({ type: 'success', message: 'Download do relatório iniciado com sucesso.' });
    } catch (err) {
      if (tempoEsgotado) {
        setFeedback({ type: 'warning', message: 'A geração do relatório demorou demais. Tente novamente.' });
      } else if (err.name !== 'AbortError') {
        setFeedback({ type: 'error', message: 'Não foi possível baixar o relatório. Verifique se o servidor está disponível.' });
        console.error(err);
      }
    } finally {
      clearTimeout(temporizador);
      setDownloadingId(null);
      controladorRef.current = null;
    }
  }

  function handleCancelarDownload() {
    controladorRef.current?.abort();
    setDownloadingId(null);
  }

  async function handleVisualizar(id) {
    previewControladorRef.current?.abort();
    const controlador = new AbortController();
    previewControladorRef.current = controlador;
    let tempoEsgotado = false;
    const temporizador = setTimeout(() => { tempoEsgotado = true; controlador.abort(); }, TEMPO_LIMITE_IA_MS);
    setPreview({ open: true, reportId: id, data: null, loading: true, error: null });
    try {
      const data = await buscarRelatorioIA(id, periodRange, controlador.signal);
      if (!controlador.signal.aborted) setPreview((atual) => ({ ...atual, data, loading: false }));
    } catch (err) {
      if (tempoEsgotado) {
        setPreview((atual) => ({ ...atual, loading: false, error: 'A geração do relatório demorou demais. Tente novamente.' }));
      } else if (err.name !== 'AbortError') {
        setPreview((atual) => ({ ...atual, loading: false, error: err.message }));
      }
    } finally {
      clearTimeout(temporizador);
      if (previewControladorRef.current === controlador) previewControladorRef.current = null;
    }
  }

  function handleFecharPreview() {
    previewControladorRef.current?.abort();
    previewControladorRef.current = null;
    setPreview(PREVIEW_INICIAL);
  }

  return {
    reports,
    loading,
    error,
    period,
    setPeriod,
    downloadingId,
    preview,
    reportPreview,
    feedback,
    handleBaixar,
    handleCancelarDownload,
    handleVisualizar,
    handleFecharPreview,
  };
}
