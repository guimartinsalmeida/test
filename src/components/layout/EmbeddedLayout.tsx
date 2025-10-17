import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { useParentRouteListener } from '@/hooks/useParentRouteListener'

// Import Views
import { AnalyticsView } from '@/views/AnalyticsView'
import { KPIsView } from '@/views/KpisView'
import { PromotersView } from '@/views/PromotersView'
import { FlowsView } from '@/views/FlowsView'
import { FormsView } from '@/views/FormsView'
import { FoliosView } from '@/views/FoliosView'

export function EmbeddedLayout() {
  useParentRouteListener();

  return (
    <div className="h-screen w-full bg-background">
      {/* Content area - takes full available space */}
      <div className="flex-1 h-full overflow-auto">
        <Routes>
          <Route path="/" element={<AnalyticsView />} />
          <Route path="/analytics" element={<AnalyticsView />} />
          <Route path="/kpis" element={<KPIsView />} />
          <Route path="/promoters" element={<PromotersView />} />
          <Route path="/flows" element={<FlowsView />} />
          <Route path="/forms" element={<FormsView />} />
          <Route path="/folios" element={<FoliosView />} />
        </Routes>
      </div>
    </div>
  )
}