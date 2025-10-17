import React from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import {
  Users,
  GitBranch,
  FileText,
  Menu,
  X,
  Sparkles,
  BarChart3,
  Receipt,
  Globe,
  icons
} from 'lucide-react'
import { useSidebarStore } from '@/stores/useSidebarStore'
import { useAppStore } from '@/stores/useAppStore'

// Import Views
import { AnalyticsView } from '@/views/AnalyticsView'
import { PromotersView } from '@/views/PromotersView'
import { FlowsView } from '@/views/FlowsView'
import { FormsView } from '@/views/FormsView'
import { FoliosView } from '@/views/FoliosView'
import path from 'path'
import { KPIsView } from '@/views/KpisView'

export function StandaloneLayout() {
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const { isOpen: sidebarOpen, close: closeSidebar, open: openSidebar } = useSidebarStore()
  const { user } = useAppStore()

  const navigation = [
    {
      name: t('navigation.analytics'),
      icon: BarChart3,
      path: '/',
    },
    {
      name: "Kpis's",
      icon: BarChart3,
      path: '/kpis'
    },
    {
      name: t('navigation.promoters'),
      icon: Users,
      path: '/promoters',
    },
    // {
    //   name: t('navigation.flows'),
    //   icon: GitBranch,
    //   path: '/flows',
    // },
    {
      name: t('navigation.forms'),
      icon: FileText,
      path: '/forms',
    },
    {
      name: t('navigation.folios'),
      icon: Receipt,
      path: '/folios',
    },
  ]

  const toggleLanguage = () => {
    const newLang = i18n.language === 'es' ? 'en' : 'es'
    i18n.changeLanguage(newLang)
  }

  const isActivePath = (path: string) => {
    if (path === '/') {
      return location.pathname === '/'
    }
    return location.pathname.startsWith(path)
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-0'} transition-all duration-300 overflow-hidden bg-sidebar border-r border-sidebar-border`}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="p-4 border-b border-sidebar-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-primary-600 rounded flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <span className="text-sidebar-foreground font-medium">{t('navigation.dashboard')}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={closeSidebar}
                className="text-sidebar-foreground hover:bg-sidebar-accent"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4">
            <ul className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon
                const isActive = isActivePath(item.path)
                return (
                  <li key={item.path}>
                    <Button
                      variant={isActive ? "default" : "ghost"}
                      className={`w-full justify-start ${
                        isActive
                          ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                          : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                      }`}
                      onClick={() => navigate(item.path)}
                    >
                      <Icon className="mr-2 h-4 w-4" />
                      {item.name}
                    </Button>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* Language Toggle */}
          <div className="p-4 border-t border-sidebar-border">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
            >
              <Globe className="mr-2 h-4 w-4" />
              {i18n.language === 'es' ? 'English' : 'Español'}
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Main Header */}
        <div className="h-16 border-b border-border bg-background px-6 flex items-center justify-between">
          {/* Left side - Logo/Brand + Menu if sidebar closed */}
          <div className="flex items-center gap-4">
            {!sidebarOpen && (
              <Button
                variant="ghost"
                size="sm"
                onClick={openSidebar}
              >
                <Menu className="h-4 w-4" />
              </Button>
            )}
            <div className="flex items-center gap-2">
              <span className="font-medium text-foreground">
                {t('header.welcome', { name: user?.name || 'Usuario' })}
              </span>
              <span>😊</span>
            </div>
          </div>

          {/* Right side - Actions and user */}
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              className="text-muted-foreground hover:text-foreground"
            >
              <Globe className="h-4 w-4 mr-2" />
              {i18n.language === 'es' ? 'EN' : 'ES'}
            </Button>

            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.avatar || "/placeholder-avatar.jpg"} alt={user?.name || "User"} />
              <AvatarFallback>{user?.name?.[0] || "U"}</AvatarFallback>
            </Avatar>
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 overflow-auto">
          <Routes>
            <Route path="/" element={<AnalyticsView />} />
            <Route path="/promoters" element={<PromotersView />} />
            <Route path="/kpis" element={<KPIsView />} />
            <Route path="/flows" element={<FlowsView />} />
            <Route path="/forms" element={<FormsView />} />
            <Route path="/folios" element={<FoliosView />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}