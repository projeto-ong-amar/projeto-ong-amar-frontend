import { PaginaListaProdutos } from '../components/common/PaginaListaProdutos'
import { useEstoqueAtualViewModel } from '../viewmodels/desempenho/useEstoqueAtualViewModel.js'

export function EstoqueAtual() {
  const vm = useEstoqueAtualViewModel()
  return (
    <PaginaListaProdutos
      icone={ vm.icone }
      titulo={ vm.titulo }
      subtitulo={ vm.subtitulo }
      tituloTabela={ vm.tituloTabela }
      colunas={ vm.colunas }
      carregar={ vm.carregar }
      arquivoCsv={ vm.arquivoCsv }
    />
  )
}

export default EstoqueAtual
