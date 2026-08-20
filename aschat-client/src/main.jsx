import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { FrontendConfigProvider } from './frontendConfig.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FrontendConfigProvider>
      <App />
    </FrontendConfigProvider>
  </StrictMode>,
)

// Register service worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        console.log('Service worker registered.', reg);
      })
      .catch((err) => console.error('SW registration failed:', err));
  });
}
