import React, { useState, useEffect } from 'react'
import i18n from '../i18n'

interface I18nProviderProps {
  children: React.ReactNode
}

export function I18nProvider({ children }: I18nProviderProps) {
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    // Simple check - just wait for i18n to be initialized
    const checkReady = () => {
      if (i18n.isInitialized) {
        console.log('✅ I18nProvider: i18n is ready')
        setIsReady(true)
      } else {
        console.log('⏳ I18nProvider: waiting for i18n...')
        setTimeout(checkReady, 100)
      }
    }

    // Start checking immediately
    checkReady()
  }, [])

  if (!isReady) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}