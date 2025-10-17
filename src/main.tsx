import React from 'react'
import ReactDOM from 'react-dom/client'

// Import styles
import '@/styles/globals.css'

// Import i18n configuration
import '@/i18n'

import App from '@/App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)