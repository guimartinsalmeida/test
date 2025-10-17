import React, { createContext, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/stores/useAppStore'

export type AppMode = 'standalone' | 'embedded'

interface AppModeContextType {
  mode: AppMode
  isEmbedded: boolean
}

interface PostMessage {
  type?: string
  path?: string
  user?: any
  token?: string
  config?: any
}

const AppModeContext = createContext<AppModeContextType | undefined>(undefined)

export function useAppMode() {
  const context = useContext(AppModeContext)
  if (!context) {
    throw new Error('useAppMode must be used within an AppModeProvider')
  }
  return context
}

interface AppModeProviderProps {
  children: React.ReactNode
}

export function AppModeProvider({ children }: AppModeProviderProps) {
  const [mode, setMode] = useState<AppMode>('standalone')
  const navigate = useNavigate()
  const { setUser, setAuthToken, setEmbeddedMode, initializeFromJWT } = useAppStore()

  useEffect(() => {
    // Detect if running in iframe
    const isInIframe = window !== window.parent

    // Check for test mode via URL parameter
    const urlParams = new URLSearchParams(window.location.search)
    const testMode = urlParams.get('mode')
    const jwtParam = urlParams.get('jwt')

    // Determine mode
    const detectedMode: AppMode = testMode === 'embedded' || isInIframe ? 'embedded' : 'standalone'
    setMode(detectedMode)
    setEmbeddedMode(detectedMode === 'embedded')

    // Handle JWT authentication in embedded mode
    if (detectedMode === 'embedded' && jwtParam) {
      initializeFromJWT(jwtParam)
    }

    // Set up postMessage listener for embedded mode
    if (detectedMode === 'embedded') {
      const handlePostMessage = (event: MessageEvent<PostMessage>) => {
        // TODO: Add origin validation for security in production
        // const allowedOrigins = ['http://localhost:9000', 'https://your-parent-domain.com']
        // if (!allowedOrigins.includes(event.origin)) return

        const { type, path, user, token, config } = event.data

        switch (type) {
          case 'NAVIGATE':
            if (path) {
              navigate(path)
            }
            break
          case 'SET_USER':
            if (user) {
              setUser(user)
            }
            break
          case 'SET_TOKEN':
            if (token) {
              setAuthToken(token)
              initializeFromJWT(token)
            }
            break
          case 'SET_CONFIG':
            if (config) {
              console.log('Setting config from parent:', config)
            }
            break
          case 'LOGOUT':
            setUser(null)
            setAuthToken(null)
            break
          default:
            // Handle navigation messages without type (legacy support)
            if (path && !type) {
              navigate(path)
            }
            break
        }
      }

      window.addEventListener('message', handlePostMessage)

      // Notify parent that addon is ready
      if (window.parent !== window) {
        window.parent.postMessage({ type: 'ADDON_READY' }, '*')
      }

      return () => {
        window.removeEventListener('message', handlePostMessage)
      }
    }
  }, [navigate, setUser, setAuthToken, setEmbeddedMode, initializeFromJWT])

  // Notify parent of route changes in embedded mode
  useEffect(() => {
    if (mode === 'embedded' && window.parent !== window) {
      const currentPath = window.location.pathname
      window.parent.postMessage({
        type: 'ROUTE_CHANGED',
        path: currentPath
      }, '*')
    }
  }, [mode, window.location.pathname])

  const isEmbedded = mode === 'embedded'

  return (
    <AppModeContext.Provider value={{ mode, isEmbedded }}>
      {children}
    </AppModeContext.Provider>
  )
}