'use client'

import { useState, useMemo } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader } from './ui/card'
import { Input } from './ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Badge } from './ui/badge'
import { Checkbox } from './ui/checkbox'
import { 
  Plus, 
  Search, 
  FileText, 
  Calendar, 
  Clock, 
  User, 
  Building2, 
  Stethoscope,
  Pill,
  Activity,
  FileCheck,
  CheckCircle,
  Grid3X3,
  List,
  MoreHorizontal,
  Edit,
  Trash2,
  X,
  UserX,
  UserCheck,
  ArrowRightLeft,
  Download,
  RotateCcw,
  CheckSquare
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'

interface Folio {
  id: string
  codigo: string
  fechaHora: string
  estado: 'Registrado' | 'Admitido' | 'Hospitalizado' | 'Dado de alta'
  hospital: string
  medico: string
  paciente: string
  diagnostico: string
  tratamiento: string
  observaciones: string
}

// Datos de ejemplo de folios médicos
const mockFolios: Folio[] = [
  {
    id: '1',
    codigo: 'AHHS-2025-072JB56',
    fechaHora: '05 feb 2024 — 11:00 a.m.',
    estado: 'Dado de alta',
    hospital: 'Hospital Ángeles Pedregal',
    medico: 'Dra. María García',
    paciente: 'Carlos Mendoza Ruiz',
    diagnostico: 'Recuperación completa',
    tratamiento: 'Observación Médica',
    observaciones: 'Revisión final, alta médica definitiva'
  },
  {
    id: '2',
    codigo: 'HGMC-2025-084KL92',
    fechaHora: '04 feb 2024 — 3:30 p.m.',
    estado: 'Admitido',
    hospital: 'Hospital General de México',
    medico: 'Dr. Carlos López',
    paciente: 'Ana Patricia Silva',
    diagnostico: 'Control postoperatorio',
    tratamiento: 'Cirugía Menor',
    observaciones: 'Seguimiento programado según protocolo'
  },
  {
    id: '3',
    codigo: 'INCN-2025-056MN78',
    fechaHora: '03 feb 2024 — 9:15 a.m.',
    estado: 'Hospitalizado',
    hospital: 'Instituto Nacional de Cardiología',
    medico: 'Dr. Roberto Mendoza',
    paciente: 'Miguel Ángel Torres',
    diagnostico: 'Evaluación cardiológica',
    tratamiento: 'Estudios Diagnósticos',
    observaciones: 'Pendiente de resultados de laboratorio'
  },
  {
    id: '4',
    codigo: 'HSM-2025-091OP34',
    fechaHora: '02 feb 2024 — 2:45 p.m.',
    estado: 'Registrado',
    hospital: 'Hospital Santa María',
    medico: 'Dra. Ana Rodríguez',
    paciente: 'Laura Beatriz Hernández',
    diagnostico: 'Consulta general',
    tratamiento: 'Consulta Externa',
    observaciones: 'Registro inicial completado'
  },
  {
    id: '5',
    codigo: 'CMN-2025-067QR12',
    fechaHora: '01 feb 2024 — 10:00 a.m.',
    estado: 'Admitido',
    hospital: 'Centro Médico Nacional',
    medico: 'Dr. David Wilson',
    paciente: 'Roberto Carlos Vega',
    diagnostico: 'Revisión médica',
    tratamiento: 'Consulta Especializada',
    observaciones: 'Admisión confirmada, esperando especialista'
  },
  {
    id: '6',
    codigo: 'HAP-2025-123ST89',
    fechaHora: '31 ene 2024 — 4:20 p.m.',
    estado: 'Dado de alta',
    hospital: 'Hospital Ángeles Pedregal',
    medico: 'Dra. Carmen Ruiz',
    paciente: 'Sofía Elena Morales',
    diagnostico: 'Tratamiento completado',
    tratamiento: 'Terapia Física',
    observaciones: 'Evolución satisfactoria, alta definitiva'
  },
  {
    id: '7',
    codigo: 'INER-2025-045UV67',
    fechaHora: '30 ene 2024 — 8:30 a.m.',
    estado: 'Hospitalizado',
    hospital: 'Instituto Nacional de Enfermedades Respiratorias',
    medico: 'Dr. Pablo Jiménez',
    paciente: 'Fernando José Ramírez',
    diagnostico: 'Evaluación respiratoria',
    tratamiento: 'Hospitalización',
    observaciones: 'En observación, evolución estable'
  },
  {
    id: '8',
    codigo: 'HI-2025-078WX45',
    fechaHora: '29 ene 2024 — 11:45 a.m.',
    estado: 'Registrado',
    hospital: 'Hospital Infantil',
    medico: 'Dra. Elena Martínez',
    paciente: 'Isabella García López',
    diagnostico: 'Control pediátrico',
    tratamiento: 'Consulta Pediátrica',
    observaciones: 'Registro pediátrico en proceso'
  }
]

type ViewMode = 'list' | 'cards'

export function FoliosSection() {
  const [folios, setFolios] = useState<Folio[]>(mockFolios)
  const [searchQuery, setSearchQuery] = useState('')
  const [estadoFilter, setEstadoFilter] = useState('todos')
  const [fechaDesde, setFechaDesde] = useState('')
  const [fechaHasta, setFechaHasta] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [selectedFolios, setSelectedFolios] = useState<Set<string>>(new Set())

  // Filter folios based on search query and filters
  const filteredFolios = useMemo(() => {
    let filtered = folios

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(folio => 
        folio.codigo.toLowerCase().includes(query) ||
        folio.diagnostico.toLowerCase().includes(query) ||
        folio.hospital.toLowerCase().includes(query) ||
        folio.medico.toLowerCase().includes(query) ||
        (folio.patientFullName || folio.paciente).toLowerCase().includes(query) ||
        folio.tratamiento.toLowerCase().includes(query)
      )
    }

    // Estado filter
    if (estadoFilter !== 'todos') {
      filtered = filtered.filter(folio => folio.estado === estadoFilter)
    }

    return filtered
  }, [folios, searchQuery, estadoFilter])

  // Get contextual actions based on selected folios
  const contextualActions = useMemo(() => {
    if (selectedFolios.size === 0) return []

    const selectedItems = folios.filter(f => selectedFolios.has(f.id))
    const estados = new Set(selectedItems.map(f => f.estado))
    const actions = []

    // Estado-specific actions (except Rechazar which goes last)
    if (estados.has('Registrado')) {
      actions.push({
        label: 'Aprobar Registros',
        icon: UserCheck,
        action: () => handleBulkAction('aprobar-registro'),
        variant: 'default' as const
      })
    }

    if (estados.has('Hospitalizado')) {
      actions.push({
        label: 'Dar de Alta',
        icon: CheckSquare,
        action: () => handleBulkAction('dar-alta'),
        variant: 'default' as const
      })
    }

    if (estados.has('Dado de alta')) {
      actions.push({
        label: 'Reabrir Casos',
        icon: RotateCcw,
        action: () => handleBulkAction('reabrir-caso'),
        variant: 'default' as const
      })
    }

    // Rechazar Admisiones always goes last
    if (estados.has('Admitido')) {
      actions.push({
        label: 'Rechazar Admisiones',
        icon: UserX,
        action: () => handleBulkAction('rechazar-admision'),
        variant: 'destructive' as const
      })
    }

    return actions
  }, [selectedFolios, folios])

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedFolios(new Set(filteredFolios.map(f => f.id)))
    } else {
      setSelectedFolios(new Set())
    }
  }

  const handleSelectFolio = (folioId: string, checked: boolean) => {
    const newSelected = new Set(selectedFolios)
    if (checked) {
      newSelected.add(folioId)
    } else {
      newSelected.delete(folioId)
    }
    setSelectedFolios(newSelected)
  }

  const handleBulkAction = (action: string) => {
    console.log(`Acción: ${action} para folios:`, Array.from(selectedFolios))
    // Aquí implementarías la lógica específica para cada acción
    
    // Para demo, limpiamos la selección después de la acción
    setSelectedFolios(new Set())
  }

  const handleClearSelection = () => {
    setSelectedFolios(new Set())
  }

  const handleDelete = (id: string) => {
    setFolios(folios.filter(f => f.id !== id))
  }

  const handleEdit = (folio: Folio) => {
    // Placeholder para edición
    console.log('Editando folio:', folio)
  }

  const handleCardClick = (folio: Folio) => {
    // Placeholder para ver detalles
    console.log('Ver detalles de folio:', folio)
  }

  const handleCreateFolio = () => {
    // Placeholder para crear nuevo folio
    console.log('Crear nuevo folio')
  }

  const getEstadoBadge = (estado: Folio['estado']) => {
    switch (estado) {
      case 'Registrado':
        return { variant: 'secondary' as const, className: 'bg-blue-100 text-blue-700', icon: FileCheck }
      case 'Admitido':
        return { variant: 'secondary' as const, className: 'bg-yellow-100 text-yellow-700', icon: Calendar }
      case 'Hospitalizado':
        return { variant: 'secondary' as const, className: 'bg-red-100 text-red-700', icon: Activity }
      case 'Dado de alta':
        return { variant: 'secondary' as const, className: 'bg-green-100 text-green-700', icon: CheckCircle }
      default:
        return { variant: 'secondary' as const, className: 'bg-neutral-100 text-neutral-700', icon: FileCheck }
    }
  }

  const estadoOptions = [
    { value: 'todos', label: 'Todos los estados' },
    { value: 'Registrado', label: 'Registrado' },
    { value: 'Admitido', label: 'Admitido' },
    { value: 'Hospitalizado', label: 'Hospitalizado' },
    { value: 'Dado de alta', label: 'Dado de alta' }
  ]

  const isAllSelected = filteredFolios.length > 0 && filteredFolios.every(f => selectedFolios.has(f.id))
  const isIndeterminate = selectedFolios.size > 0 && !isAllSelected

  const renderListView = () => (
    <div className="bg-card rounded-lg border">
      {/* Table Header */}
      <div className="grid gap-4 p-4 border-b bg-muted/50 rounded-t-lg" style={{ gridTemplateColumns: 'auto 1.5fr 1.5fr 1.5fr 1.2fr 1.8fr 1fr' }}>
        <div className="flex items-center">
          <Checkbox
            checked={isAllSelected}
            onCheckedChange={handleSelectAll}
            className="data-[state=indeterminate]:bg-primary-600 data-[state=indeterminate]:text-white"
            {...(isIndeterminate && { 'data-state': 'indeterminate' })}
          />
        </div>
        <div className="text-sm font-medium text-muted-foreground">Código</div>
        <div className="text-sm font-medium text-muted-foreground">Paciente</div>
        <div className="text-sm font-medium text-muted-foreground">Hospital</div>
        <div className="text-sm font-medium text-muted-foreground">Médico</div>
        <div className="text-sm font-medium text-muted-foreground">Diagnóstico</div>
        <div className="text-sm font-medium text-muted-foreground">Estado</div>
      </div>

      {/* Table Body */}
      <div className="divide-y">
        {filteredFolios.map((folio) => {
          const estadoBadge = getEstadoBadge(folio.estado)
          const EstadoIcon = estadoBadge.icon
          const isSelected = selectedFolios.has(folio.id)
          
          return (
            <div 
              key={folio.id} 
              className={`grid gap-4 p-4 hover:bg-muted/30 cursor-pointer transition-colors group ${
                isSelected ? 'bg-primary-50 border-l-4 border-primary-600' : ''
              }`}
              style={{ gridTemplateColumns: 'auto 1.5fr 1.5fr 1.5fr 1.2fr 1.8fr 1fr' }}
              onClick={() => handleCardClick(folio)}
            >
              <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={(checked) => handleSelectFolio(folio.id, checked as boolean)}
                />
              </div>
              
              <div>
                <div className="font-medium text-foreground group-hover:text-primary-600 transition-colors">{folio.codigo}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                  <Clock className="h-3 w-3" />
                  {folio.fechaHora}
                </div>
              </div>
              
              <div>
                <div className="flex items-start gap-2">
                  <User className="h-3.5 w-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-foreground line-clamp-2">{folio.patientFullName || folio.paciente}</span>
                </div>
              </div>
              
              <div>
                <div className="flex items-start gap-2">
                  <Building2 className="h-3.5 w-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-foreground line-clamp-2">{folio.hospital}</span>
                </div>
              </div>
              
              <div>
                <div className="flex items-start gap-2">
                  <Stethoscope className="h-3.5 w-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-foreground line-clamp-2">{folio.medico}</span>
                </div>
              </div>
              
              <div>
                <div className="text-sm text-foreground line-clamp-2">{folio.diagnostico}</div>
                <div className="text-xs text-muted-foreground mt-1 line-clamp-1">{folio.tratamiento}</div>
              </div>
              
              <div>
                <Badge variant={estadoBadge.variant} className={estadoBadge.className}>
                  <EstadoIcon className="mr-1 h-3 w-3" />
                  {folio.estado}
                </Badge>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )

  const renderCardsView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filteredFolios.map((folio) => {
        const estadoBadge = getEstadoBadge(folio.estado)
        const EstadoIcon = estadoBadge.icon
        
        return (
          <Card 
            key={folio.id} 
            className="cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-[1.02] group m-[0px]"
            onClick={() => handleCardClick(folio)}
          >
            <CardHeader className="pb-0">
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                      <FileText className="h-4 w-4 text-primary-600" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-medium truncate group-hover:text-primary-600 transition-colors">
                        {folio.codigo}
                      </h3>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{folio.fechaHora}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Estado Badge en esquina superior derecha */}
                <div className="flex-shrink-0">
                  <Badge variant={estadoBadge.variant} className={estadoBadge.className}>
                    <EstadoIcon className="mr-1 h-3 w-3" />
                    {folio.estado}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="pt-0 -mt-2">
              <div className="space-y-3">
                {/* Paciente, Hospital y Médico */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm text-foreground">{folio.patientFullName || folio.paciente}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm text-foreground truncate">{folio.hospital}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Stethoscope className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm text-foreground">{folio.medico}</span>
                  </div>
                </div>

                {/* Diagnóstico y Tratamiento */}
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <FileText className="h-3.5 w-3.5 text-muted-foreground mt-0.5" />
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wide">Diagnóstico</div>
                      <div className="text-sm text-foreground">{folio.diagnostico}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Pill className="h-3.5 w-3.5 text-muted-foreground mt-0.5" />
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wide">Tratamiento</div>
                      <div className="text-sm text-foreground">{folio.tratamiento}</div>
                    </div>
                  </div>
                </div>

                {/* Observaciones */}
                <div className="pt-2 border-t border-neutral-200">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Observaciones</div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {folio.observaciones}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )

  const renderFiltersOrActions = () => {
    if (selectedFolios.size > 0) {
      // Render contextual actions bar
      return (
        <div className="flex items-center justify-between bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6">
          {/* Left side - Action buttons */}
          <div className="flex items-center gap-2">
            {contextualActions.map((action, index) => (
              <Button
                key={index}
                variant={action.variant}
                size="sm"
                onClick={action.action}
                className="h-8"
              >
                <action.icon className="mr-2 h-3.5 w-3.5" />
                {action.label}
              </Button>
            ))}
          </div>
          
          {/* Right side - Selection counter and close button */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-primary-600" />
              <span className="text-sm font-medium text-primary-800">
                {selectedFolios.size} folio{selectedFolios.size !== 1 ? 's' : ''} seleccionado{selectedFolios.size !== 1 ? 's' : ''}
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
      )
    }

    // Render normal filters
    return (
      <div className="flex flex-col lg:flex-row gap-3 mb-6 items-start lg:items-center justify-between">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Desde:</span>
            <div className="relative">
              <Input
                type="date"
                placeholder="dd/mm/aaaa"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
                className="w-40 pr-10 [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
              />
              <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Hasta:</span>
            <div className="relative">
              <Input
                type="date"
                placeholder="dd/mm/aaaa"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
                className="w-40 pr-10 [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
              />
              <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>
          
          <Select value={estadoFilter} onValueChange={setEstadoFilter}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {estadoOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1>Folios</h1>
          <p className="text-muted-foreground">Gestiona y supervisa todos los folios médicos</p>
        </div>
        <Button onClick={handleCreateFolio}>
          <Plus className="mr-2 h-4 w-4" />
          Crear Folio
        </Button>
      </div>

      {/* Search and Stats */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por código de folio, diagnóstico, hospital, médico, paciente…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="flex gap-4">
          <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
            <FileText className="h-4 w-4 text-primary-700" />
            <span className="text-sm font-medium text-primary-800">{filteredFolios.length} Folios</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
            <CheckCircle className="h-4 w-4 text-primary-700" />
            <span className="text-sm font-medium text-primary-800">
              {filteredFolios.filter(f => f.estado === 'Dado de alta').length} Dados de Alta
            </span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
            <Activity className="h-4 w-4 text-primary-700" />
            <span className="text-sm font-medium text-primary-800">
              {filteredFolios.filter(f => f.estado === 'Hospitalizado').length} Hospitalizados
            </span>
          </div>
        </div>
      </div>

      {/* Filters or Actions */}
      {renderFiltersOrActions()}

      {/* Results count */}
      {searchQuery && (
        <div className="mb-4">
          <p className="text-sm text-muted-foreground">
            {filteredFolios.length} folio{filteredFolios.length !== 1 ? 's' : ''} encontrado{filteredFolios.length !== 1 ? 's' : ''}
            {filteredFolios.length !== folios.length && ` (${folios.length} total)`}
          </p>
        </div>
      )}

      {/* Content */}
      {filteredFolios.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-medium mb-2">No se encontraron folios</h3>
              <p className="text-muted-foreground">
                {searchQuery 
                  ? 'Intenta ajustar los términos de búsqueda o filtros'
                  : 'Comienza creando tu primer folio'
                }
              </p>
            </div>
            {!searchQuery && (
              <Button onClick={handleCreateFolio}>
                <Plus className="mr-2 h-4 w-4" />
                Crear Folio
              </Button>
            )}
          </div>
        </Card>
      ) : (
        viewMode === 'list' ? renderListView() : renderCardsView()
      )}
    </div>
  )
}