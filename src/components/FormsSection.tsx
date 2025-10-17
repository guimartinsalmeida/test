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
import { MoreHorizontal, Plus, Edit, Trash2, Search, FileText, Calendar, Users, BarChart3, Type, Mail, Phone, CalendarDays, CheckSquare, Radio, Upload, Camera, Clock, Shield, Grid3X3, List, X } from 'lucide-react'
import { FormBuilder } from './FormBuilder'

type ViewMode = 'cards' | 'list'

interface FormFieldType {
  type: 'text' | 'email' | 'phone' | 'date' | 'textarea' | 'checkbox' | 'radio' | 'file' | 'camera'
  label: string
  required: boolean
}

interface FormData {
  id: string
  name: string
  description: string
  fields: number
  submissions: number
  lastModified: string
  fieldTypes: string[]
  requiredFields: number
  estimatedTime: number // in minutes
}

// Enhanced mock data with detailed field information
const mockForms: FormData[] = [
  {
    id: '1',
    name: 'Registro de Paciente',
    description: 'Formulario de registro de nuevos pacientes con historial médico',
    fields: 12,
    submissions: 145,
    lastModified: '2024-01-15',
    fieldTypes: ['Texto', 'Email', 'Teléfono', 'Fecha', 'Subir Archivo', 'Cámara'],
    requiredFields: 8,
    estimatedTime: 5,
  },
  {
    id: '2',
    name: 'Encuesta de Satisfacción',
    description: 'Recolección de satisfacción y comentarios del paciente',
    fields: 8,
    submissions: 89,
    lastModified: '2024-01-14',
    fieldTypes: ['Radio', 'Checkbox', 'Área de Texto', 'Texto'],
    requiredFields: 3,
    estimatedTime: 3,
  },
  {
    id: '3',
    name: 'Solicitud de Cita',
    description: 'Formulario de reserva de citas en línea',
    fields: 6,
    submissions: 203,
    lastModified: '2024-01-13',
    fieldTypes: ['Texto', 'Email', 'Teléfono', 'Fecha', 'Radio'],
    requiredFields: 5,
    estimatedTime: 2,
  },
  {
    id: '4',
    name: 'Historial Médico',
    description: 'Historial médico completo e información de alergias',
    fields: 15,
    submissions: 67,
    lastModified: '2024-01-12',
    fieldTypes: ['Texto', 'Área de Texto', 'Checkbox', 'Fecha', 'Subir Archivo'],
    requiredFields: 6,
    estimatedTime: 8,
  },
  {
    id: '5',
    name: 'Verificación de Seguro',
    description: 'Información de seguro y verificación de cobertura',
    fields: 9,
    submissions: 124,
    lastModified: '2024-01-11',
    fieldTypes: ['Texto', 'Fecha', 'Subir Archivo', 'Cámara', 'Radio'],
    requiredFields: 7,
    estimatedTime: 4,
  },
  {
    id: '6',
    name: 'Contacto de Emergencia',
    description: 'Contacto de emergencia e información de familiares',
    fields: 7,
    submissions: 156,
    lastModified: '2024-01-10',
    fieldTypes: ['Texto', 'Teléfono', 'Email', 'Radio'],
    requiredFields: 5,
    estimatedTime: 3,
  },
  {
    id: '7',
    name: 'Solicitud de Receta',
    description: 'Formulario de renovación y solicitud de recetas en línea',
    fields: 5,
    submissions: 298,
    lastModified: '2024-01-09',
    fieldTypes: ['Texto', 'Fecha', 'Área de Texto', 'Checkbox'],
    requiredFields: 4,
    estimatedTime: 2,
  },
  {
    id: '8',
    name: 'Consentimiento de Resultados',
    description: 'Consentimiento del paciente para resultados de laboratorio y preferencias de comunicación',
    fields: 4,
    submissions: 178,
    lastModified: '2024-01-08',
    fieldTypes: ['Radio', 'Checkbox', 'Email'],
    requiredFields: 2,
    estimatedTime: 1,
  },
]

export function FormsSection() {
  const [forms, setForms] = useState<FormData[]>(mockForms)
  const [selectedForm, setSelectedForm] = useState<FormData | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [selectedForms, setSelectedForms] = useState<Set<string>>(new Set())

  // Filter forms based on search query
  const filteredForms = useMemo(() => {
    if (!searchQuery) return forms
    
    const query = searchQuery.toLowerCase()
    return forms.filter(form => 
      form.name.toLowerCase().includes(query) ||
      form.description.toLowerCase().includes(query)
    )
  }, [forms, searchQuery])

  const handleDelete = (id: string) => {
    setForms(forms.filter(f => f.id !== id))
  }

  const handleEdit = (form: FormData) => {
    setSelectedForm(form)
  }

  const handleCardClick = (form: FormData) => {
    setSelectedForm(form)
  }

  const handleCreateForm = () => {
    setShowCreateForm(true)
    setSelectedForm(null)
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

  const getFieldTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'texto': return Type
      case 'email': return Mail
      case 'teléfono': return Phone
      case 'fecha': return CalendarDays
      case 'checkbox': return CheckSquare
      case 'radio': return Radio
      case 'subir archivo': return Upload
      case 'cámara': return Camera
      case 'área de texto': return FileText
      default: return Type
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedForms(new Set(filteredForms.map(f => f.id)))
    } else {
      setSelectedForms(new Set())
    }
  }

  const handleSelectForm = (formId: string, checked: boolean) => {
    const newSelected = new Set(selectedForms)
    if (checked) {
      newSelected.add(formId)
    } else {
      newSelected.delete(formId)
    }
    setSelectedForms(newSelected)
  }

  const handleClearSelection = () => {
    setSelectedForms(new Set())
  }

  const isAllSelected = filteredForms.length > 0 && filteredForms.every(f => selectedForms.has(f.id))
  const isIndeterminate = selectedForms.size > 0 && !isAllSelected

  const renderListView = () => (
    <div className="bg-card rounded-lg border">
      {/* Table Header */}
      <div className="grid gap-4 p-4 border-b bg-muted/50 rounded-t-lg" style={{ gridTemplateColumns: 'auto 1.5fr 2fr 1fr 1fr 1fr' }}>
        <div className="flex items-center">
          <Checkbox
            checked={isAllSelected}
            onCheckedChange={handleSelectAll}
            className="data-[state=indeterminate]:bg-primary-600 data-[state=indeterminate]:text-white"
            {...(isIndeterminate && { 'data-state': 'indeterminate' })}
          />
        </div>
        <div className="text-sm font-medium text-muted-foreground">Formulario</div>
        <div className="text-sm font-medium text-muted-foreground">Descripción</div>
        <div className="text-sm font-medium text-muted-foreground">Campos</div>
        <div className="text-sm font-medium text-muted-foreground">Respuestas</div>
        <div className="text-sm font-medium text-muted-foreground">Tiempo Est.</div>
      </div>

      {/* Table Body */}
      <div className="divide-y">
        {filteredForms.map((form) => {
          const isSelected = selectedForms.has(form.id)
          
          return (
            <div 
              key={form.id} 
              className={`grid gap-4 p-4 hover:bg-muted/30 cursor-pointer transition-colors group ${
                isSelected ? 'bg-primary-50 border-l-4 border-primary-600' : ''
              }`}
              style={{ gridTemplateColumns: 'auto 1.5fr 2fr 1fr 1fr 1fr' }}
              onClick={() => handleCardClick(form)}
            >
              <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={(checked) => handleSelectForm(form.id, checked as boolean)}
                />
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                  <FileText className="h-4 w-4 text-primary-600" />
                </div>
                <div>
                  <div className="font-medium text-foreground group-hover:text-primary-600 transition-colors">{form.name}</div>
                </div>
              </div>
              
              <div>
                <span className="text-sm text-foreground line-clamp-2">{form.description}</span>
              </div>
              
              <div>
                <span className="text-lg font-semibold text-foreground">{form.fields}</span>
              </div>
              
              <div>
                <span className="text-lg font-semibold text-foreground">{form.submissions}</span>
              </div>
              
              <div>
                <span className="text-sm text-foreground">~{form.estimatedTime} min</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )

  const renderCardsView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filteredForms.map((form) => (
        <Card 
          key={form.id} 
          className="cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-[1.02] group m-[0px]"
          onClick={() => handleCardClick(form)}
        >
          <CardHeader className="pb-0">
            <div className="flex items-start justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                    <FileText className="h-4 w-4 text-primary-600" />
                  </div>
                  <h3 className="font-medium truncate group-hover:text-primary-600 transition-colors">
                    {form.name}
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {form.description}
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
                    handleEdit(form)
                  }}>
                    <Edit className="mr-2 h-4 w-4" />
                    Editar
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(form.id)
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
          
          <CardContent className="pt-0 -mt-2">
            <div className="space-y-2">
              {/* PRIMARY METRICS - Most Important */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-neutral-100 rounded-lg p-3">
                  <div className="text-sm font-medium text-muted-foreground mb-1">Campos</div>
                  <div className="text-xl font-semibold text-foreground">{form.fields}</div>
                </div>
                <div className="bg-neutral-100 rounded-lg p-3">
                  <div className="text-sm font-medium text-muted-foreground mb-1">Respuestas</div>
                  <div className="text-xl font-semibold text-foreground">{form.submissions}</div>
                </div>
              </div>

              {/* SECONDARY METRICS */}
              <div className="flex items-center gap-8 px-1 py-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Shield className="h-3.5 w-3.5 text-primary-600" />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-foreground">{form.requiredFields}</span>
                    <span className="text-sm text-muted-foreground ml-1">requeridos</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Clock className="h-3.5 w-3.5 text-primary-600" />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-foreground">~{form.estimatedTime}</span>
                    <span className="text-sm text-muted-foreground ml-1">min</span>
                  </div>
                </div>
              </div>

              {/* FIELD TYPES - Secondary Information */}
              <div>
                <div className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Tipos de Campo</div>
                <div className="flex flex-wrap gap-1">
                  {(form.fieldTypes || []).slice(0, 3).map((fieldType, index) => {
                    const Icon = getFieldTypeIcon(fieldType)
                    return (
                      <div
                        key={index}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-primary-100 rounded text-xs text-primary-700"
                      >
                        <Icon className="h-3 w-3" />
                        <span>{fieldType}</span>
                      </div>
                    )
                  })}
                  {(form.fieldTypes || []).length > 3 && (
                    <div className="inline-flex items-center px-2 py-1 bg-primary-100 rounded text-xs text-primary-600">
                      +{(form.fieldTypes || []).length - 3}
                    </div>
                  )}
                </div>
              </div>

              {/* TERTIARY INFO - Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-neutral-200 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>Modificado {formatDate(form.lastModified)}</span>
                </div>
                <div>
                  {form.requiredFields}/{form.fields} requeridos
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )

  if (selectedForm || showCreateForm) {
    return (
      <FormBuilder
        form={selectedForm}
        onBack={() => {
          setSelectedForm(null)
          setShowCreateForm(false)
        }}
        startInPreviewMode={!!selectedForm}
        onSave={(form) => {
          const generateFormJSON = (formData: FormData) => {
            return {
              id: formData.id || Date.now().toString(),
              name: formData.name,
              description: formData.description,
              fields: formData.fields?.map(field => ({
                id: field.id,
                type: field.type,
                label: field.label,
                placeholder: field.placeholder,
                required: field.required,
                description: field.description,
                order: field.order,
                options: field.options,
                validation_rules: field.validation_rules
              })) || [],
              metadata: {
                createdAt: new Date().toISOString(),
                lastModified: formData.lastModified,
                totalFields: formData.fields?.length || 0,
                requiredFields: formData.fields?.filter(f => f.required).length || 0,
                fieldTypes: formData.fieldTypes,
                estimatedTime: formData.estimatedTime,
                submissions: formData.submissions
              }
            };
          };
          
          const formJSON = generateFormJSON(form);
          console.log('📋 FORMS SECTION JSON EXPORT:', {
            action: selectedForm ? 'EDIT' : 'CREATE',
            formName: form.name,
            formId: form.id,
            json: JSON.stringify(formJSON, null, 2)
          });
          console.log('📋 FORMS SECTION JSON (Parsed):', formJSON);
          
          if (selectedForm) {
            setForms(forms.map(f => f.id === form.id ? form : f))
          } else {
            const newForm = { ...form, id: Date.now().toString() }
            setForms([...forms, newForm])
          }
          setSelectedForm(null)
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
          <h1>Formularios</h1>
          <p className="text-muted-foreground">Crea y gestiona formularios de recolección de datos</p>
        </div>
        <Button onClick={handleCreateForm}>
          <Plus className="mr-2 h-4 w-4" />
          Crear Formulario
        </Button>
      </div>

      {/* Search, Stats and View Toggle */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar formularios por nombre o descripción..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
              <FileText className="h-4 w-4 text-primary-700" />
              <span className="text-sm font-medium text-primary-800">{filteredForms.length} Formularios</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
              <BarChart3 className="h-4 w-4 text-primary-700" />
              <span className="text-sm font-medium text-primary-800">
                {filteredForms.reduce((sum, f) => sum + f.submissions, 0)} Respuestas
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
      {selectedForms.size > 0 && (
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
                {selectedForms.size} formulario{selectedForms.size !== 1 ? 's' : ''} seleccionado{selectedForms.size !== 1 ? 's' : ''}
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
            {filteredForms.length} formulario{filteredForms.length !== 1 ? 's' : ''} encontrado{filteredForms.length !== 1 ? 's' : ''}
            {filteredForms.length !== forms.length && ` (${forms.length} total)`}
          </p>
        </div>
      )}

      {/* Content */}
      {filteredForms.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-medium mb-2">No se encontraron formularios</h3>
              <p className="text-muted-foreground">
                {searchQuery 
                  ? 'Intenta ajustar los términos de búsqueda'
                  : 'Comienza creando tu primer formulario'
                }
              </p>
            </div>
            {!searchQuery && (
              <Button onClick={handleCreateForm}>
                <Plus className="mr-2 h-4 w-4" />
                Crear Formulario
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