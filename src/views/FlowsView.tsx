import { useState, useMemo, useEffect } from 'react'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader } from '../components/ui/card'
import { Input } from '../components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu'
import { Checkbox } from '../components/ui/checkbox'
import { MoreHorizontal, Plus, Edit, Trash2, Search, GitBranch, Calendar, Layers, Activity, Grid3X3, List, CheckSquare, X } from 'lucide-react'
import { FlowEditor } from '../components/FlowEditor'
import { useTranslation } from 'react-i18next'
import { getFlowsList, Flow as ApiFlow } from '@/api/api_im_outh/addons'

type ViewMode = 'cards' | 'list'

interface Flow {
  id: string
  name: string
  description: string
  nodes: number
  lastModified: string
}

export function FlowsView() {
  const { t } = useTranslation()
  const [flows, setFlows] = useState<Flow[]>([])
  const [selectedFlow, setSelectedFlow] = useState<Flow | null>(null)
  const [showCreateFlow, setShowCreateFlow] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [selectedFlows, setSelectedFlows] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadFlows = async () => {
      try {
        setLoading(true)
        setError(null)
        const result = await getFlowsList()
        
        if (result && result.success) {
          setFlows(result.flows)
        } else {
          setError(t('flows.loadError') || 'Error al cargar los flujos')
        }
      } catch (err) {
        setError(t('flows.loadError') || 'Error al cargar los flujos')
        console.error('Error loading flows:', err)
      } finally {
        setLoading(false)
      }
    }

    loadFlows()
  }, [t])

  // Filter flows based on search query
  const filteredFlows = useMemo(() => {
    if (!searchQuery) return flows
    
    const query = searchQuery.toLowerCase()
    return flows.filter(flow => 
      flow.name.toLowerCase().includes(query) ||
      flow.description.toLowerCase().includes(query)
    )
  }, [flows, searchQuery])

  const handleDelete = async (id: string) => {
    // TODO: Implementar llamada DELETE a la API
    setFlows(flows.filter(f => f.id !== id))
  }

  const handleEdit = (flow: Flow) => {
    setSelectedFlow(flow)
  }

  const handleCardClick = (flow: Flow) => {
    setSelectedFlow(flow)
  }

  const handleCreateFlow = () => {
    setShowCreateFlow(true)
    setSelectedFlow(null)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) return 'Ayer'
    if (diffDays <= 7) return `hace ${diffDays} días`
    return date.toLocaleDateString()
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedFlows(new Set(filteredFlows.map(f => f.id)))
    } else {
      setSelectedFlows(new Set())
    }
  }

  const handleSelectFlow = (flowId: string, checked: boolean) => {
    const newSelected = new Set(selectedFlows)
    if (checked) {
      newSelected.add(flowId)
    } else {
      newSelected.delete(flowId)
    }
    setSelectedFlows(newSelected)
  }

  const handleClearSelection = () => {
    setSelectedFlows(new Set())
  }

  const isAllSelected = filteredFlows.length > 0 && filteredFlows.every(f => selectedFlows.has(f.id))
  const isIndeterminate = selectedFlows.size > 0 && !isAllSelected

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('flows.loading') || 'Cargando flujos...'}</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <Card className="p-12 text-center border-destructive/50">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
              <X className="h-8 w-8 text-destructive" />
            </div>
            <div>
              <h3 className="text-lg font-medium mb-2 text-destructive">{t('flows.errorTitle') || 'Error'}</h3>
              <p className="text-muted-foreground">{error}</p>
            </div>
            <Button 
              onClick={() => window.location.reload()} 
              variant="outline"
            >
              {t('flows.retry') || 'Reintentar'}
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  const renderListView = () => (
    <div className="bg-card rounded-lg border">
      {/* Table Header */}
      <div className="grid gap-4 p-4 border-b bg-muted/50 rounded-t-lg" style={{ gridTemplateColumns: 'auto 1.5fr 2fr 1fr 1fr' }}>
        <div className="flex items-center">
          <Checkbox
            checked={isAllSelected}
            onCheckedChange={handleSelectAll}
            className="data-[state=indeterminate]:bg-primary-600 data-[state=indeterminate]:text-white"
            {...(isIndeterminate && { 'data-state': 'indeterminate' })}
          />
        </div>
        <div className="text-sm font-medium text-muted-foreground">{t('flows.table.flow')}</div>
        <div className="text-sm font-medium text-muted-foreground">{t('flows.table.description')}</div>
        <div className="text-sm font-medium text-muted-foreground">{t('flows.table.nodes')}</div>
        <div className="text-sm font-medium text-muted-foreground">{t('flows.table.lastModified')}</div>
      </div>

      {/* Table Body */}
      <div className="divide-y">
        {filteredFlows.map((flow) => {
          const isSelected = selectedFlows.has(flow.id)
          
          return (
            <div 
              key={flow.id} 
              className={`grid gap-4 p-4 hover:bg-muted/30 cursor-pointer transition-colors group ${
                isSelected ? 'bg-primary-50 border-l-4 border-primary-600' : ''
              }`}
              style={{ gridTemplateColumns: 'auto 1.5fr 2fr 1fr 1fr' }}
              onClick={() => handleCardClick(flow)}
            >
              <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={(checked) => handleSelectFlow(flow.id, checked as boolean)}
                />
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                  <GitBranch className="h-4 w-4 text-primary-600" />
                </div>
                <div>
                  <div className="font-medium text-foreground group-hover:text-primary-600 transition-colors">{flow.name}</div>
                </div>
              </div>
              
              <div>
                <span className="text-sm text-foreground line-clamp-2">{flow.description}</span>
              </div>
              
              <div>
                <span className="text-lg font-semibold text-foreground">{flow.nodes}</span>
              </div>
              
              <div>
                <span className="text-sm text-foreground">{formatDate(flow.lastModified)}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )

  const renderCardsView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filteredFlows.map((flow) => (
        <Card 
          key={flow.id} 
          className="cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-[1.02] group"
          onClick={() => handleCardClick(flow)}
        >
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                    <GitBranch className="h-4 w-4 text-primary-600" />
                  </div>
                  <h3 className="font-medium truncate group-hover:text-primary-600 transition-colors">
                    {flow.name}
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                  {flow.description}
                </p>
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={(e) => {
                    e.stopPropagation()
                    handleEdit(flow)
                  }}>
                    <Edit className="mr-2 h-4 w-4" />
                    {t('common.edit')}
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(flow.id)
                    }}
                    className="text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    {t('common.delete')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardHeader>
          
          <CardContent className="pt-0">
            <div className="space-y-4">
              {/* Flow Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-neutral-100 rounded-lg p-3">
                  <div className="text-sm font-medium text-muted-foreground mb-1">{t('flows.metrics.nodes')}</div>
                  <div className="text-xl font-semibold text-foreground">{flow.nodes}</div>
                </div>
                
                <div className="bg-neutral-100 rounded-lg p-3">
                  <div className="text-sm font-medium text-muted-foreground mb-1">{t('flows.metrics.modified')}</div>
                  <div className="text-sm font-medium text-foreground">{formatDate(flow.lastModified)}</div>
                </div>
              </div>

              {/* Flow Visualization */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{t('flows.complexity')}</span>
                  <span>{flow.nodes} {t('flows.steps')}</span>
                </div>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(flow.nodes, 8) }).map((_, i) => (
                    <div 
                      key={i} 
                      className="h-2 flex-1 bg-primary-200 rounded-full"
                      style={{ 
                        backgroundColor: i < flow.nodes / 2 ? 'var(--primary-600)' : 'var(--neutral-300)' 
                      }}
                    />
                  ))}
                  {flow.nodes > 8 && (
                    <span className="text-xs text-muted-foreground ml-1">+{flow.nodes - 8}</span>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-2 border-t border-neutral-200">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span>{t('flows.lastModified')} {formatDate(flow.lastModified)}</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-primary-600">
                  <Activity className="h-3 w-3" />
                  <span>{t('flows.viewFlow')}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )

  if (selectedFlow || showCreateFlow) {
    return (
      <FlowEditor
        flow={selectedFlow}
        isFullScreen={true}
        onBack={() => {
          setSelectedFlow(null)
          setShowCreateFlow(false)
        }}
        onSave={(flow) => {
          if (selectedFlow) {
            // TODO: Implementar PUT a la API
            setFlows(flows.map(f => f.id === flow.id ? flow : f))
          } else {
            // TODO: Implementar POST a la API
            const newFlow = { ...flow, id: Date.now().toString() }
            setFlows([...flows, newFlow])
          }
          setSelectedFlow(null)
          setShowCreateFlow(false)
        }}
      />
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1>{t('flows.title')}</h1>
          <p className="text-muted-foreground">{t('flows.subtitle')}</p>
        </div>
        <Button onClick={handleCreateFlow}>
          <Plus className="mr-2 h-4 w-4" />
          {t('flows.createFlow')}
        </Button>
      </div>

      {/* Search, Stats and View Toggle */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('flows.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
              <GitBranch className="h-4 w-4 text-primary-700" />
              <span className="text-sm font-medium text-primary-800">{filteredFlows.length} {t('flows.flowsCount')}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
              <Layers className="h-4 w-4 text-primary-700" />
              <span className="text-sm font-medium text-primary-800">
                {filteredFlows.reduce((sum, f) => sum + f.nodes, 0)} {t('flows.totalNodes')}
              </span>
            </div>
          </div>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center bg-muted rounded-lg p-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewMode('list')}
            className={`h-8 px-3 ${viewMode === 'list' ? 'bg-primary-600 text-white shadow-sm' : 'hover:bg-muted-foreground/10'}`}
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewMode('cards')}
            className={`h-8 px-3 ${viewMode === 'cards' ? 'bg-primary-600 text-white shadow-sm' : 'hover:bg-muted-foreground/10'}`}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Actions for selected items */}
      {selectedFlows.size > 0 && (
        <div className="flex items-center justify-between bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2">
            <Button variant="default" size="sm" className="h-8">
              <Edit className="mr-2 h-3.5 w-3.5" />
              {t('flows.editSelected')}
            </Button>
            <Button variant="destructive" size="sm" className="h-8">
              <Trash2 className="mr-2 h-3.5 w-3.5" />
              {t('flows.deleteSelected')}
            </Button>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-primary-600" />
              <span className="text-sm font-medium text-primary-800">
                {selectedFlows.size} {t('flows.selectedCount', { count: selectedFlows.size })}
              </span>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearSelection}
              className="h-8 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Results count */}
      {searchQuery && (
        <div className="mb-4">
          <p className="text-sm text-muted-foreground">
            {t('flows.searchResults', { count: filteredFlows.length, total: flows.length })}
          </p>
        </div>
      )}

      {/* Content */}
      {filteredFlows.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-medium mb-2">{t('flows.noFlowsFound')}</h3>
              <p className="text-muted-foreground">
                {searchQuery 
                  ? t('flows.adjustSearch')
                  : t('flows.createFirstFlow')
                }
              </p>
            </div>
            {!searchQuery && (
              <Button onClick={handleCreateFlow}>
                <Plus className="mr-2 h-4 w-4" />
                {t('flows.createFlow')}
              </Button>
            )}
          </div>
        </Card>
      ) : (
        viewMode === 'cards' ? renderCardsView() : renderListView()
      )}
    </div>
  )
}