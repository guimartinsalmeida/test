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
import { MoreHorizontal, Plus, Edit, Trash2, Search, FileText, Calendar, BarChart3, Type, Mail, Phone, CalendarDays, CheckSquare, Radio, Upload, Camera, Clock, Shield, Grid3X3, List, X } from 'lucide-react'
import { FormBuilder } from '../components/FormBuilder'
import { useTranslation } from 'react-i18next'
import { getFormsList, deleteForm, FormData, createForm, updateForm, getFormDetail } from '@/api/api_im_outh/addons'

type ViewMode = 'cards' | 'list'

export function FormsView() {
  const { t } = useTranslation()
  const [forms, setForms] = useState<FormData[]>([])
  const [selectedForm, setSelectedForm] = useState<FormData | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [selectedForms, setSelectedForms] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadForms()
  }, [])

  const loadForms = async () => {
    try {
      setLoading(true)
      setError(null)
      const result = await getFormsList()
      if (result && result.success) {
        setForms(result.forms)
      } else {
        setError('Error al cargar la lista de formularios')
      }
    } catch (error) {
      console.error('Error loading forms:', error)
      setError('Error de conexión al cargar formularios')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const result = await deleteForm(id)
      if (result && result.success) {
        // Actualizar estado local
        setForms(forms.filter(f => f.id !== id))
        // Limpiar selección si el formulario eliminado estaba seleccionado
        if (selectedForms.has(id)) {
          const newSelected = new Set(selectedForms)
          newSelected.delete(id)
          setSelectedForms(newSelected)
        }
      } else {
        setError('Error al eliminar el formulario')
      }
    } catch (error) {
      console.error('Error deleting form:', error)
      setError('Error de conexión al eliminar formulario')
    }
  }

  const handleEdit = async (form: FormData) => {
    try {
      setError(null)
      // Cargar los detalles completos del formulario
      const result = await getFormDetail(form.id)
      if (result && result.success) {
        setSelectedForm(result.form)
      } else {
        setError('Error al cargar los detalles del formulario')
      }
    } catch (error) {
      console.error('Error loading form details:', error)
      setError('Error de conexión al cargar formulario')
    }
  }

  const handleCardClick = async (form: FormData) => {
    await handleEdit(form)
  }

  const handleCreateForm = () => {
    setShowCreateForm(true)
    setSelectedForm(null)
  }

  // Function to generate JSON structure for form export (same as FormBuilder)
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

  const handleSave = async (formData: FormData) => {
    try {
      setError(null)
      
      // Generate and log JSON for form export
      const formJSON = generateFormJSON(formData);
      console.log('📋 FORMS VIEW JSON EXPORT:', {
        action: selectedForm ? 'EDIT' : 'CREATE',
        formName: formData.name,
        formId: formData.id,
        json: JSON.stringify(formJSON, null, 2)
      });
      console.log('📋 FORMS VIEW JSON (Parsed):', formJSON);
      
      if (selectedForm) {
        // Update existing form
        const result = await updateForm(formData)
        if (result && result.success) {
          // Actualizar lista local
          setForms(forms.map(f => f.id === formData.id ? result.form : f))
          setSelectedForm(null)
          setShowCreateForm(false)
          // Recargar la lista para asegurar consistencia
          await loadForms()
        } else {
          setError('Error al actualizar el formulario')
        }
      } else {
        // Create new form
        const result = await createForm(formData)
        if (result && result.success) {
          // Agregar a lista local y recargar
          await loadForms()
          setSelectedForm(null)
          setShowCreateForm(false)
        } else {
          setError('Error al crear el formulario')
        }
      }
    } catch (error) {
      console.error('Error saving form:', error)
      setError('Error de conexión al guardar formulario')
    }
  }

  // Filter forms based on search query
  const filteredForms = useMemo(() => {
    if (!searchQuery) return forms
    
    const query = searchQuery.toLowerCase()
    return forms.filter(form => 
      form.name.toLowerCase().includes(query) ||
      form.description.toLowerCase().includes(query)
    )
  }, [forms, searchQuery])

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
                    {t('common.edit')}
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(form.id)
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

  // Loading state
  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Cargando formularios...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="p-6">
        <Card className="p-6 text-center">
          <div className="text-destructive mb-4">{error}</div>
          <Button onClick={loadForms}>Reintentar</Button>
        </Card>
      </div>
    )
  }

  if (selectedForm || showCreateForm) {
    return (
      <FormBuilder
        form={selectedForm}
        onBack={() => {
          setSelectedForm(null)
          setShowCreateForm(false)
        }}
        onSave={handleSave}
        startInPreviewMode={!!selectedForm}
      />
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1>{t('forms.title')}</h1>
          <p className="text-muted-foreground">{t('forms.subtitle')}</p>
        </div>
        <Button onClick={handleCreateForm}>
          <Plus className="mr-2 h-4 w-4" />
          {t('forms.createForm')}
        </Button>
      </div>

      {/* Search, Stats and View Toggle */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('forms.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
              <FileText className="h-4 w-4 text-primary-700" />
              <span className="text-sm font-medium text-primary-800">{filteredForms.length} {t('forms.formsCount')}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
              <BarChart3 className="h-4 w-4 text-primary-700" />
              <span className="text-sm font-medium text-primary-800">
                {filteredForms.reduce((sum, f) => sum + f.submissions, 0)} {t('forms.totalResponses')}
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
      {selectedForms.size > 0 && (
        <div className="flex items-center justify-between bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2">
            <Button variant="default" size="sm" className="h-8">
              <Edit className="mr-2 h-3.5 w-3.5" />
              {t('forms.editSelected')}
            </Button>
            <Button variant="destructive" size="sm" className="h-8">
              <Trash2 className="mr-2 h-3.5 w-3.5" />
              {t('forms.deleteSelected')}
            </Button>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-primary-600" />
              <span className="text-sm font-medium text-primary-800">
                {selectedForms.size} {t('forms.selectedCount', { count: selectedForms.size })}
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
            {t('forms.searchResults', { count: filteredForms.length, total: forms.length })}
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
              <h3 className="text-lg font-medium mb-2">{t('forms.noFormsFound')}</h3>
              <p className="text-muted-foreground">
                {searchQuery 
                  ? t('forms.adjustSearch')
                  : t('forms.createFirstForm')
                }
              </p>
            </div>
            {!searchQuery && (
              <Button onClick={handleCreateForm}>
                <Plus className="mr-2 h-4 w-4" />
                {t('forms.createForm')}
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