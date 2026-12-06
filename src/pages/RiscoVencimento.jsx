import { PaginaListaProdutos } from '../components/common/PaginaListaProdutos'
import { useRiscoVencimentoViewModel } from '../viewmodels/desempenho/useRiscoVencimentoViewModel.js'

export function RiscoVencimento() {
  const vm = useRiscoVencimentoViewModel()
  return (
    <PaginaListaProdutos
      icone={ vm.icone }
      corIcone={ vm.corIcone }
      variante={ vm.variante }
      titulo={ vm.titulo }
      subtitulo={ vm.subtitulo }
      tituloTabela={ vm.tituloTabela }
      colunas={ vm.colunas }
      carregar={ vm.carregar }
      arquivoCsv={ vm.arquivoCsv }
      mensagemVazio={ vm.mensagemVazio }
    />
  )
}

export default RiscoVencimento
