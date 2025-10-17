import React from 'react'
import { BrowserRouter } from 'react-router-dom'

import { AppModeProvider, useAppMode } from '@/providers/AppModeProvider'
import { EmbeddedLayout } from '@/components/layout/EmbeddedLayout'
import { StandaloneLayout } from '@/components/layout/StandaloneLayout'

// Import global styles
import '@/styles/globals.css'

function AppContent() {
  const { isEmbedded } = useAppMode()

  return isEmbedded ? <EmbeddedLayout /> : <StandaloneLayout />
}

export default function App() {
  return (
    <BrowserRouter basename="/addons/hwm">
      <AppModeProvider>
        <AppContent />
      </AppModeProvider>
    </BrowserRouter>
  )
}