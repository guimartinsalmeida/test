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
import { Badge } from './ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Checkbox } from './ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'
import { MoreHorizontal, Plus, Edit, Trash2, Search, Building2, Activity, Users, Grid3X3, List, CheckSquare, X, CheckCircle, Target, Star } from 'lucide-react'
import { PromoterDetail } from './PromoterDetail'

type ViewMode = 'cards' | 'list'

interface Promoter {
  id: string
  name: string
  hospital: string
  openCases: number
  completedCases: number
  performance?: number
}

// Datos de ejemplo
const mockPromoters: Promoter[] = [
  {
    id: '1',
    name: 'María García',
    hospital: 'Hospital Universitario Central',
    openCases: 18,
    completedCases: 107,
    performance: 88,
  },
  {
    id: '2',
    name: 'Carlos López',
    hospital: 'Centro Médico Metropolitano',
    openCases: 8,
    completedCases: 86,
    performance: 92,
  },
  {
    id: '3',
    name: 'Ana Rodríguez',
    hospital: 'Hospital Santa María',
    openCases: 22,
    completedCases: 134,
    performance: 95,
  },
  {
    id: '4',
    name: 'David Wilson',
    hospital: 'Centro Médico Universitario',
    openCases: 11,
    completedCases: 192,
    performance: 91,
  },
  {
    id: '5',
    name: 'Carmen Ruiz',
    hospital: 'Centro de Salud Regional',
    openCases: 5,
    completedCases: 73,
    performance: 85,
  },
  {
    id: '6',
    name: 'Pablo Jiménez',
    hospital: 'Clínica del Centro',
    openCases: 18,
    completedCases: 124,
    performance: 89,
  },
  {
    id: '7',
    name: 'Elena Martínez',
    hospital: 'Hospital Infantil',
    openCases: 9,
    completedCases: 80,
    performance: 87,
  },
  {
    id: '8',
    name: 'Juan Rodríguez',
    hospital: 'Hospital de Veteranos',
    openCases: 13,
    completedCases: 154,
    performance: 93,
  },
]

export function PromotersSection() {
  const [promoters, setPromoters] = useState<Promoter[]>(mockPromoters)
  const [selectedPromoter, setSelectedPromoter] = useState<Promoter | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [selectedPromoters, setSelectedPromoters] = useState<Set<string>>(new Set())

  // Filter promoters based on search query
  const filteredPromoters = useMemo(() => {
    if (!searchQuery) return promoters
    
    const query = searchQuery.toLowerCase()
    return promoters.filter(promoter => 
      promoter.name.toLowerCase().includes(query) ||
      promoter.hospital.toLowerCase().includes(query)
    )
  }, [promoters, searchQuery])

  const handleDelete = (id: string) => {
    setPromoters(promoters.filter(p => p.id !== id))
  }

  const handleEdit = (promoter: Promoter) => {
    setSelectedPromoter(promoter)
  }

  const handleCardClick = (promoter: Promoter) => {
    setSelectedPromoter(promoter)
  }

  const handleCreatePromoter = () => {
    setShowCreateForm(true)
    setSelectedPromoter(null)
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  const getStatusColor = (openCases: number, completedCases: number) => {
    const total = openCases + completedCases
    if (total === 0) return 'bg-neutral-100 text-neutral-700'
    const ratio = openCases / total
    if (ratio > 0.3) return 'bg-red-100 text-red-700'
    if (ratio > 0.15) return 'bg-yellow-100 text-yellow-700'
    return 'bg-green-100 text-green-700'
  }

  const getCompletionRate = (openCases: number, completedCases: number) => {
    const total = openCases + completedCases
    if (total === 0) return 0
    return Math.round((completedCases / total) * 100)
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedPromoters(new Set(filteredPromoters.map(p => p.id)))
    } else {
      setSelectedPromoters(new Set())
    }
  }

  const handleSelectPromoter = (promoterId: string, checked: boolean) => {
    const newSelected = new Set(selectedPromoters)
    if (checked) {
      newSelected.add(promoterId)
    } else {
      newSelected.delete(promoterId)
    }
    setSelectedPromoters(newSelected)
  }

  const handleClearSelection = () => {
    setSelectedPromoters(new Set())
  }

  const isAllSelected = filteredPromoters.length > 0 && filteredPromoters.every(p => selectedPromoters.has(p.id))
  const isIndeterminate = selectedPromoters.size > 0 && !isAllSelected

  const renderListView = () => (
    <div className="bg-card rounded-lg border">
      {/* Table Header */}
      <div className="grid gap-4 p-4 border-b bg-muted/50 rounded-t-lg" style={{ gridTemplateColumns: 'auto 1fr 1.5fr 120px 120px 100px 80px' }}>
        <div className="flex items-center">
          <Checkbox
            checked={isAllSelected}
            onCheckedChange={handleSelectAll}
            className="data-[state=indeterminate]:bg-primary-600 data-[state=indeterminate]:text-white"
            {...(isIndeterminate && { 'data-state': 'indeterminate' })}
          />
        </div>
        <div className="text-sm font-medium text-muted-foreground">Promotor</div>
        <div className="text-sm font-medium text-muted-foreground">Hospital</div>
        <div className="text-sm font-medium text-muted-foreground text-center">Abiertos</div>
        <div className="text-sm font-medium text-muted-foreground text-center">Completados</div>
        <div className="text-sm font-medium text-muted-foreground text-center">Completitud</div>
        <div className="text-sm font-medium text-muted-foreground text-center">Calificación</div>
      </div>

      {/* Table Body */}
      <div className="divide-y">
        {filteredPromoters.map((promoter) => {
          const isSelected = selectedPromoters.has(promoter.id)
          
          return (
            <div 
              key={promoter.id} 
              className={`grid gap-4 p-4 hover:bg-muted/30 cursor-pointer transition-colors group ${
                isSelected ? 'bg-primary-50 border-l-4 border-primary-600' : ''
              }`}
              style={{ gridTemplateColumns: 'auto 1fr 1.5fr 120px 120px 100px 80px' }}
              onClick={() => handleCardClick(promoter)}
            >
              <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={(checked) => handleSelectPromoter(promoter.id, checked as boolean)}
                />
              </div>
              
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={`/api/placeholder/32/32?seed=${promoter.id}`} />
                  <AvatarFallback className="bg-primary-100 text-primary-700 text-sm">
                    {getInitials(promoter.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium text-foreground group-hover:text-primary-600 transition-colors">{promoter.name}</div>
                </div>
              </div>
              
              <div>
                <div className="flex items-start gap-2">
                  <Building2 className="h-3.5 w-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-foreground line-clamp-2">{promoter.hospital}</span>
                </div>
              </div>
              
              <div className="flex justify-center">
                <div className="flex items-center gap-1 px-2 py-1 bg-neutral-100 rounded-lg">
                  <Activity className="h-3 w-3 text-orange-600" />
                  <span className="text-sm font-medium text-foreground">{promoter.openCases}</span>
                </div>
              </div>
              
              <div className="flex justify-center">
                <div className="flex items-center gap-1 px-2 py-1 bg-neutral-100 rounded-lg">
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  <span className="text-sm font-medium text-foreground">{promoter.completedCases}</span>
                </div>
              </div>

              <div className="flex justify-center">
                <div className="flex items-center gap-1 px-2 py-1 bg-neutral-100 rounded-lg">
                  <Target className="h-3 w-3 text-primary-600" />
                  <span className="text-sm font-medium text-foreground">{getCompletionRate(promoter.openCases, promoter.completedCases)}%</span>
                </div>
              </div>

              <div className="flex justify-center">
                <div className="flex items-center gap-1 px-2 py-1 bg-neutral-100 rounded-lg">
                  <Star className="h-3 w-3 text-yellow-600" />
                  <span className="text-sm font-medium text-foreground">{promoter.performance || 0}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )

  const renderCardsView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {filteredPromoters.map((promoter) => (
        <Card 
          key={promoter.id} 
          className="cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-[1.02] group"
          onClick={() => handleCardClick(promoter)}
        >
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={`/api/placeholder/40/40?seed=${promoter.id}`} />
                  <AvatarFallback className="bg-primary-100 text-primary-700">
                    {getInitials(promoter.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium truncate group-hover:text-primary-600 transition-colors">
                    {promoter.name}
                  </h3>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Building2 className="h-3 w-3" />
                    <span className="truncate">{promoter.hospital}</span>
                  </div>
                </div>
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
                    handleEdit(promoter)
                  }}>
                    <Edit className="mr-2 h-4 w-4" />
                    Editar
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(promoter.id)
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
            {/* Compact KPIs - Matching PromoterDetail */}
            <div className="grid grid-cols-2 gap-2">
              {/* Casos Abiertos */}
              <div className="flex items-center gap-2 p-2 bg-neutral-100 rounded-lg">
                <div className="flex items-center justify-center w-6 h-6 bg-orange-100 rounded-lg">
                  <Activity className="h-3 w-3 text-orange-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-foreground font-medium">{promoter.openCases}</div>
                  <div className="text-xs text-muted-foreground">Abiertos</div>
                </div>
              </div>

              {/* Casos Completados */}
              <div className="flex items-center gap-2 p-2 bg-neutral-100 rounded-lg">
                <div className="flex items-center justify-center w-6 h-6 bg-green-100 rounded-lg">
                  <CheckCircle className="h-3 w-3 text-green-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-foreground font-medium">{promoter.completedCases}</div>
                  <div className="text-xs text-muted-foreground">Completados</div>
                </div>
              </div>

              {/* Tasa de Completitud */}
              <div className="flex items-center gap-2 p-2 bg-neutral-100 rounded-lg">
                <div className="flex items-center justify-center w-6 h-6 bg-primary-100 rounded-lg">
                  <Target className="h-3 w-3 text-primary-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-foreground font-medium">{getCompletionRate(promoter.openCases, promoter.completedCases)}%</div>
                  <div className="text-xs text-muted-foreground">Completitud</div>
                </div>
              </div>

              {/* Calificación */}
              <div className="flex items-center gap-2 p-2 bg-neutral-100 rounded-lg">
                <div className="flex items-center justify-center w-6 h-6 bg-yellow-100 rounded-lg">
                  <Star className="h-3 w-3 text-yellow-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-foreground font-medium">{promoter.performance || 0}</div>
                  <div className="text-xs text-muted-foreground">Calificación</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )

  if (selectedPromoter || showCreateForm) {
    return (
      <PromoterDetail
        promoter={selectedPromoter}
        onBack={() => {
          setSelectedPromoter(null)
          setShowCreateForm(false)
        }}
        onSave={(promoter) => {
          if (selectedPromoter) {
            // Update existing
            setPromoters(promoters.map(p => p.id === promoter.id ? promoter : p))
          } else {
            // Create new
            const newPromoter = { ...promoter, id: Date.now().toString() }
            setPromoters([...promoters, newPromoter])
          }
          setSelectedPromoter(null)
          setShowCreateForm(false)
        }}
      />
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1>Promotores</h1>
          <p className="text-muted-foreground">Gestiona tus promotores médicos y sus cargas de casos</p>
        </div>
        <Button onClick={handleCreatePromoter}>
          <Plus className="mr-2 h-4 w-4" />
          Crear Promotor
        </Button>
      </div>

      {/* Search, Stats and View Toggle */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre o hospital..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
              <Users className="h-4 w-4 text-primary-700" />
              <span className="text-sm font-medium text-primary-800">{filteredPromoters.length} Promotores</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
              <Activity className="h-4 w-4 text-primary-700" />
              <span className="text-sm font-medium text-primary-800">
                {filteredPromoters.reduce((sum, p) => sum + p.openCases, 0)} Casos Activos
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
      {selectedPromoters.size > 0 && (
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
                {selectedPromoters.size} promotor{selectedPromoters.size !== 1 ? 'es' : ''} seleccionado{selectedPromoters.size !== 1 ? 's' : ''}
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
            {filteredPromoters.length} promotor{filteredPromoters.length !== 1 ? 'es' : ''} encontrado{filteredPromoters.length !== 1 ? 's' : ''}
            {filteredPromoters.length !== promoters.length && ` (${promoters.length} total)`}
          </p>
        </div>
      )}

      {/* Content */}
      {filteredPromoters.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-medium mb-2">No se encontraron promotores</h3>
              <p className="text-muted-foreground">
                {searchQuery 
                  ? 'Intenta ajustar los términos de búsqueda'
                  : 'Comienza creando tu primer promotor'
                }
              </p>
            </div>
            {!searchQuery && (
              <Button onClick={handleCreatePromoter}>
                <Plus className="mr-2 h-4 w-4" />
                Crear Promotor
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