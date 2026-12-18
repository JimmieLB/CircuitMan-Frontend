import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import AuthProvider from './auth/AuthProvider.jsx'
import Root from './auth/Root.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider><Root /></AuthProvider>
  </StrictMode>,
)
