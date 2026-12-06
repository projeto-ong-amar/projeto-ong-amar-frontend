import App from './App.jsx'
import Login from './pages/Login.jsx'
import RecuperarSenha from './pages/RecuperarSenha.jsx'
import RedefinirSenha from './pages/RedefinirSenha.jsx'
import { useSessaoViewModel } from './viewmodels/auth/useSessaoViewModel.js'

export function Root() {
  const { usuario, view, verificandoSessao, setView, sair, entrarComSucesso } = useSessaoViewModel()

  if (verificandoSessao) {
    return <p role="status" aria-busy="true" style={{ padding: 24 }}>Verificando sessão...</p>
  }

  if (usuario) {
    return (
      <App
        usuario={usuario}
        onSair={sair}
      />
    )
  }

  if (view === 'recuperar-senha') {
    return <RecuperarSenha onVoltar={() => setView('login')} />
  }

  if (view === 'redefinir-senha') {
    return (
      <RedefinirSenha
        aoVoltar={() => {
          window.history.replaceState({}, '', '/')
          setView('login')
        }}
      />
    )
  }

  return (
    <Login
      aoLoginComSucesso={entrarComSucesso}
      aoEsquecerSenha={() => setView('recuperar-senha')}
    />
  )
}

export default Root
