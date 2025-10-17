import { create } from 'zustand'

interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

interface AppState {
  user: User | null
  isLoading: boolean
  isEmbeddedMode: boolean
  authToken: string | null
  setUser: (user: User | null) => void
  setLoading: (loading: boolean) => void
  setEmbeddedMode: (embedded: boolean) => void
  setAuthToken: (token: string | null) => void
  initializeFromJWT: (token: string) => void
}

// Helper function to decode JWT and extract user info
function decodeJWT(token: string): User | null {
  try {
    // Simple JWT decode - in production, use a proper JWT library
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
    }).join(''))

    const payload = JSON.parse(jsonPayload)

    // Extract user info from JWT payload
    // Adjust these fields based on your JWT structure
    return {
      id: payload.sub || payload.user_id || '1',
      name: payload.name || payload.username || 'Embedded User',
      email: payload.email || 'vinculacion.promo.hwm@sociallabs.mx',
      avatar: payload.avatar || '/placeholder-avatar.jpg'
    }
  } catch (error) {
    console.error('Error decoding JWT:', error)
    return null
  }
}

export const useAppStore = create<AppState>((set, get) => {
  // Log initial user state
  console.log('🏪 Store inicializado con usuario:', {
    id: '1',
    name: 'Andres Riano',
    email: 'andres.riano+01@sociallabs.mx',
    avatar: '/placeholder-avatar.jpg'
  });

  return {
    user: {
      id: '1',
      name: 'Andres Riano',
      email: 'andres.riano+01@sociallabs.mx',
      avatar: '/placeholder-avatar.jpg'
    },
    isLoading: false,
    isEmbeddedMode: false,
    authToken: 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOm51bGwsImlzcyI6Imh0dHBzOi8vc3RjbS5zb2NpYWxsYWJzLmJpei9hdXRoZW50aWNhdGUiLCJpYXQiOjE3NjA2MzM4NDQsImV4cCI6MTc2MDYzNzQ0NCwibmJmIjoxNzYwNjMzODQ0LCJqdGkiOiJZQTBweE1nM3MxTU5WejI5In0.aHLptJaof7K82Uxjq7lHNM686pYbovLrhw50L1C8ejs',
  setUser: (user) => {
    console.log('👤 Usuario actualizado en store:', user);
    set({ user });
  },
  setLoading: (isLoading) => set({ isLoading }),
  setEmbeddedMode: (isEmbeddedMode) => set({ isEmbeddedMode }),
  setAuthToken: (authToken) => set({ authToken }),
  initializeFromJWT: (token: string) => {
    console.log('🔐 Inicializando usuario desde JWT:', token);
    const user = decodeJWT(token)
    if (user) {
      console.log('✅ Usuario decodificado desde JWT:', user);
      set({
        user,
        authToken: token,
        isEmbeddedMode: true,
        isLoading: false
      })
    } else {
      console.error('❌ Failed to decode JWT token')
      set({ isLoading: false })
    }
  },
  }
})