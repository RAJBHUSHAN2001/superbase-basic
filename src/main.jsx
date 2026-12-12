import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import AuthGate from './AuthGate.jsx'

// Create the React root and mount the application into index.html.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Authentication is checked before the catalogue is shown. */}
    <AuthGate />
  </StrictMode>
)