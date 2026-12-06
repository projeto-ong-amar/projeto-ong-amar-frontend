import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/variables.css'
import './styles/global.css'
import './styles/alto-contraste.css'
import Root from './Root.jsx'
import { iniciarAltoContraste } from './utils/altoContraste.js'
import { ToastProvider } from './components/common/ToastProvider.jsx'

iniciarAltoContraste()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ToastProvider>
      <Root />
    </ToastProvider>
  </StrictMode>,
)
