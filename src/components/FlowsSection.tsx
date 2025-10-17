'use client'

import { useState, useMemo } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader } from './ui/card'
import { Input } from './ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { Checkbox } from './ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'

import { MoreHorizontal, Plus, Edit, Trash2, Search, GitBranch, Calendar, Layers, Activity, Grid3X3, List, CheckSquare, X } from 'lucide-react'
import { FlowEditor } from './FlowEditor'

type ViewMode = 'cards' | 'list'

interface Flow {
  id: string
  name: string
  description: string
  nodes: number
  lastModified: string
}

// Datos específicos de flujos
const mockFlows: Flow[] = [
  {
    id: '1',
    name: 'Registro de Paciente',
    description: 'Proceso completo para el registro inicial de nuevos pacientes en el sistema hospitalario',
    nodes: 8,
    lastModified: '2024-01-15',
  },
  {
    id: '2',
    name: 'Admisión en Hospital',
    description: 'Flujo de trabajo para el proceso de admisión y asignación de camas a pacientes',
    nodes: 12,
    lastModified: '2024-01-14',
  },
  {
    id: '3',
    name: 'Seguimiento in-Hospital',
    description: 'Monitoreo continuo del estado del paciente durante su estancia hospitalaria',
    nodes: 15,
    lastModified: '2024-01-13',
  },
  {
    id: '4',
    name: 'Cierre y Postventa',
    description: 'Proceso de alta del paciente y seguimiento post-hospitalario',
    nodes: 10,
    lastModified: '2024-01-12',
  },
]

export function FlowsSection() {
  const [flows, setFlows] = useState<Flow[]>(mockFlows)
  const [selectedFlow, setSelectedFlow] = useState<Flow | null>(null)
  const [showCreateFlow, setShowCreateFlow] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [selectedFlows, setSelectedFlows] = useState<Set<string>>(new Set())

  // Filter flows based on search query
  const filteredFlows = useMemo(() => {
    if (!searchQuery) return flows
    
    const query = searchQuery.toLowerCase()
    return flows.filter(flow => 
      flow.name.toLowerCase().includes(query) ||
      flow.description.toLowerCase().includes(query)
    )
  }, [flows, searchQuery])

  const handleDelete = (id: string) => {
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
        <div className="text-sm font-medium text-muted-foreground">Flujo</div>
        <div className="text-sm font-medium text-muted-foreground">Descripción</div>
        <div className="text-sm font-medium text-muted-foreground">Nodos</div>
        <div className="text-sm font-medium text-muted-foreground">Última Modificación</div>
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
                    Editar
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(flow.id)
                    }}
                    className="text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Eliminar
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
                  <div className="text-sm font-medium text-muted-foreground mb-1">Nodos</div>
                  <div className="text-xl font-semibold text-foreground">{flow.nodes}</div>
                </div>
                
                <div className="bg-neutral-100 rounded-lg p-3">
                  <div className="text-sm font-medium text-muted-foreground mb-1">Modificado</div>
                  <div className="text-sm font-medium text-foreground">{formatDate(flow.lastModified)}</div>
                </div>
              </div>

              {/* Flow Visualization */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Complejidad del Flujo</span>
                  <span>{flow.nodes} pasos</span>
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
                  <span>Última modificación {formatDate(flow.lastModified)}</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-primary-600">
                  <Activity className="h-3 w-3" />
                  <span>Ver Flujo</span>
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
            setFlows(flows.map(f => f.id === flow.id ? flow : f))
          } else {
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
          <h1>Flujos</h1>
          <p className="text-muted-foreground">Diseña y gestiona tus procesos de flujo de trabajo</p>
        </div>
        <Button onClick={handleCreateFlow}>
          <Plus className="mr-2 h-4 w-4" />
          Crear Flujo
        </Button>
      </div>

      {/* Search, Stats and View Toggle */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar flujos por nombre o descripción..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
              <GitBranch className="h-4 w-4 text-primary-700" />
              <span className="text-sm font-medium text-primary-800">{filteredFlows.length} Flujos</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
              <Layers className="h-4 w-4 text-primary-700" />
              <span className="text-sm font-medium text-primary-800">
                {filteredFlows.reduce((sum, f) => sum + f.nodes, 0)} Nodos Totales
              </span>
            </div>
          </div>
        </div>

        {/* View Mode Toggle - Right side, same as Folios order */}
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
          {/* Left side - Action buttons */}
          <div className="flex items-center gap-2">
            <Button variant="default" size="sm" className="h-8">
              <Edit className="mr-2 h-3.5 w-3.5" />
              Editar Seleccionados
            </Button>
            <Button variant="destructive" size="sm" className="h-8">
              <Trash2 className="mr-2 h-3.5 w-3.5" />
              Eliminar Seleccionados
            </Button>
          </div>
          
          {/* Right side - Selection counter and close button */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-primary-600" />
              <span className="text-sm font-medium text-primary-800">
                {selectedFlows.size} flujo{selectedFlows.size !== 1 ? 's' : ''} seleccionado{selectedFlows.size !== 1 ? 's' : ''}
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
            {filteredFlows.length} flujo{filteredFlows.length !== 1 ? 's' : ''} encontrado{filteredFlows.length !== 1 ? 's' : ''}
            {filteredFlows.length !== flows.length && ` (${flows.length} total)`}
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
              <h3 className="text-lg font-medium mb-2">No se encontraron flujos</h3>
              <p className="text-muted-foreground">
                {searchQuery 
                  ? 'Intenta ajustar los términos de búsqueda'
                  : 'Comienza creando tu primer flujo de trabajo'
                }
              </p>
            </div>
            {!searchQuery && (
              <Button onClick={handleCreateFlow}>
                <Plus className="mr-2 h-4 w-4" />
                Crear Flujo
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