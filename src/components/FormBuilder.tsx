import { useState, useEffect, useRef } from 'react'
import { DndProvider, useDrag, useDrop } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { Switch } from './ui/switch'
import { Badge } from './ui/badge'
import { Alert, AlertDescription } from './ui/alert'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog'
import { ArrowLeft, Save, Plus, GripVertical, Trash2, Type, Mail, Phone, Calendar, CheckSquare, Radio, Upload, Camera, X, CalendarDays, FileText, Copy, AlertCircle } from 'lucide-react'
import { FormData, FormField, getFormDetail } from '@/api/api_im_outh/addons'

interface FormBuilderProps {
  form: FormData | null
  onBack: () => void
  onSave: (form: FormData) => void
  startInPreviewMode?: boolean // Nuevo prop para empezar en vista previa
}

const fieldTypes = [
  { type: 'text', label: 'Entrada de Texto', icon: Type, description: 'Campo de texto de una línea' },
  { type: 'email', label: 'Email', icon: Mail, description: 'Campo para dirección de email' },
  { type: 'phone', label: 'Teléfono', icon: Phone, description: 'Campo para número de teléfono' },
  { type: 'date', label: 'Fecha', icon: CalendarDays, description: 'Selector de fecha' },
  { type: 'textarea', label: 'Área de Texto', icon: FileText, description: 'Campo de texto multilínea' },
  { type: 'checkbox', label: 'Casilla de Verificación', icon: CheckSquare, description: 'Opciones de múltiple selección' },
  { type: 'radio', label: 'Botón de Opción', icon: Radio, description: 'Selección de única opción' },
  { type: 'file', label: 'Subir Archivo', icon: Upload, description: 'Campo para subir documentos' },
  { type: 'camera', label: 'Escanear con Cámara', icon: Camera, description: 'Escanear documentos con la cámara' },
]

// Drag and Drop Types
const ItemTypes = {
  FIELD: 'field',
  FIELD_TYPE: 'fieldType'
}

// Draggable Field Type from Sidebar
interface DraggableFieldTypeProps {
  fieldType: any
  onAdd: (type: string) => void
}

function DraggableFieldType({ fieldType, onAdd }: DraggableFieldTypeProps) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ItemTypes.FIELD_TYPE,
    item: { fieldType: fieldType.type },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }))

  const Icon = fieldType.icon

  return (
    <div ref={drag} style={{ opacity: isDragging ? 0.5 : 1 }}>
      <Button
        variant="outline"
        className="w-full justify-start h-auto p-4 hover:border-primary-300 hover:bg-primary-50 cursor-grab active:cursor-grabbing"
        onClick={() => onAdd(fieldType.type)}
      >
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center">
            <Icon className="h-4 w-4 text-neutral-600" />
          </div>
          <div className="text-left">
            <div className="font-medium text-sm">{fieldType.label}</div>
            <div className="text-xs text-neutral-500">{fieldType.description}</div>
          </div>
        </div>
      </Button>
    </div>
  )
}

// Draggable Field Component for reordering
interface DraggableFieldProps {
  field: FormField
  index: number
  moveField: (dragIndex: number, hoverIndex: number) => void
  onUpdate: (id: string, updates: Partial<FormField>) => void
  onDelete: (id: string) => void
  onDuplicate: (field: FormField) => void
  children: React.ReactNode
  isPreviewMode: boolean
}

function DraggableField({ field, index, moveField, onUpdate, onDelete, onDuplicate, children, isPreviewMode }: DraggableFieldProps) {
  const ref = useRef<HTMLDivElement>(null)
  
  const [{ handlerId }, drop] = useDrop({
    accept: ItemTypes.FIELD,
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      }
    },
    hover(item: any, monitor) {
      if (!ref.current) {
        return
      }
      const dragIndex = item.index
      const hoverIndex = index

      // Don't replace items with themselves
      if (dragIndex === hoverIndex) {
        return
      }

      // Determine rectangle on screen
      const hoverBoundingRect = ref.current?.getBoundingClientRect()

      // Get vertical middle
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2

      // Determine mouse position
      const clientOffset = monitor.getClientOffset()

      // Get pixels to the top
      const hoverClientY = clientOffset!.y - hoverBoundingRect.top

      // Only perform the move when the mouse has crossed half of the items height
      // When dragging downwards, only move when the cursor is below 50%
      // When dragging upwards, only move when the cursor is above 50%

      // Dragging downwards
      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return
      }

      // Dragging upwards
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return
      }

      // Time to actually perform the action
      moveField(dragIndex, hoverIndex)

      // Note: we're mutating the monitor item here!
      // Generally it's better to avoid mutations,
      // but it's good here for the sake of performance
      // to avoid expensive index searches.
      item.index = hoverIndex
    },
  })

  const [{ isDragging }, drag, preview] = useDrag({
    type: ItemTypes.FIELD,
    item: () => {
      return { id: field.id, index }
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  })

  drag(drop(ref))

  return (
    <div
      ref={ref}
      data-handler-id={handlerId}
      className={`${isDragging ? 'opacity-50' : 'opacity-100'}`}
    >
      {children}
    </div>
  )
}

// Drop Zone for adding fields from sidebar
interface FieldDropZoneProps {
  onDrop: (fieldType: string) => void
  children: React.ReactNode
}

function FieldDropZone({ onDrop, children }: FieldDropZoneProps) {
  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: ItemTypes.FIELD_TYPE,
    drop: (item: { fieldType: string }) => {
      onDrop(item.fieldType)
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }))

  return (
    <div 
      ref={drop}
      className={`transition-all duration-200 ${
        isOver && canDrop 
          ? 'bg-primary-50 ring-2 ring-primary-300 ring-opacity-50' 
          : ''
      }`}
    >
      {children}
    </div>
  )
}

export function FormBuilder({ form, onBack, onSave, startInPreviewMode = false }: FormBuilderProps) {
  const [formName, setFormName] = useState(form?.name || '')
  const [formDescription, setFormDescription] = useState(form?.description || '')
  const [formFields, setFormFields] = useState<FormField[]>([])
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false)
  const [formNameError, setFormNameError] = useState('')
  const [isPreviewMode, setIsPreviewMode] = useState(startInPreviewMode) // Usar el prop
  const [loading, setLoading] = useState(false)
  
  // Refs for auto-scrolling
  const fieldRefs = useRef<{ [key: string]: HTMLDivElement | null }>({})
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  
  // Track original state for change detection
  const originalState = useRef({
    name: form?.name || '',
    description: form?.description || '',
    fields: [] as FormField[]
  })

  // Load form fields from backend when editing
  useEffect(() => {
    const loadFormData = async () => {
      if (form?.id && (!form.fields || form.fields.length === 0)) {
        try {
          setLoading(true)
          const result = await getFormDetail(form.id)
          if (result && result.success && result.form.fields) {
            setFormFields(result.form.fields)
            originalState.current.fields = result.form.fields
          }
        } catch (error) {
          console.error('Error loading form fields:', error)
        } finally {
          setLoading(false)
        }
      } else if (form?.fields) {
        // If form already has fields, use them directly
        setFormFields(form.fields)
        originalState.current.fields = form.fields
      }
    }

    loadFormData()
  }, [form])

  // Track changes
  useEffect(() => {
    const hasChanges = 
      formName !== originalState.current.name ||
      formDescription !== originalState.current.description ||
      JSON.stringify(formFields) !== JSON.stringify(originalState.current.fields)
    
    setHasUnsavedChanges(hasChanges)
  }, [formName, formDescription, formFields])

  // Validate form name
  useEffect(() => {
    if (formName.length === 0) {
      setFormNameError('El nombre del formulario es requerido')
    } else if (formName.length < 3) {
      setFormNameError('El nombre del formulario debe tener al menos 3 caracteres')
    } else {
      setFormNameError('')
    }
  }, [formName])

  // Auto-scroll to newly added field
  const scrollToField = (fieldId: string) => {
    setTimeout(() => {
      const fieldElement = fieldRefs.current[fieldId]
      if (fieldElement && scrollContainerRef.current) {
        fieldElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
          inline: 'nearest'
        })
        
        // Add a subtle highlight effect
        fieldElement.style.transition = 'box-shadow 0.3s ease'
        fieldElement.style.boxShadow = '0 0 0 2px var(--primary-300)'
        setTimeout(() => {
          fieldElement.style.boxShadow = ''
        }, 2000)
      }
    }, 100)
  }

  const addField = (type: FormField['type']) => {
    const newField: FormField = {
      id: Date.now().toString(),
      type,
      label: `Nuevo campo ${type}`,
      placeholder: type === 'textarea' ? 'Ingresa tu respuesta...' : `Ingresa ${type}...`,
      required: false,
      options: type === 'radio' || type === 'checkbox' ? ['Opción 1', 'Opción 2'] : undefined,
      description: `Descripción para el campo ${type}`,
      order: formFields.length + 1
    }
    setFormFields(prev => [...prev, newField])
    
    // Auto-scroll to the new field
    scrollToField(newField.id)
  }

  const updateField = (id: string, updates: Partial<FormField>) => {
    setFormFields(formFields.map(field => 
      field.id === id ? { ...field, ...updates } : field
    ))
  }

  const deleteField = (id: string) => {
    setFormFields(formFields.filter(field => field.id !== id))
    delete fieldRefs.current[id]
  }

  const duplicateField = (field: FormField) => {
    const newField = { 
      ...field, 
      id: Date.now().toString(), 
      label: `${field.label} (Copia)`,
      order: field.order + 0.5 // Insert after the original field
    }
    
    // Reorder all fields to maintain proper order
    const updatedFields = [...formFields]
    const fieldIndex = updatedFields.findIndex(f => f.id === field.id)
    updatedFields.splice(fieldIndex + 1, 0, newField)
    
    // Reassign order values
    const reorderedFields = updatedFields.map((f, index) => ({
      ...f,
      order: index + 1
    }))
    
    setFormFields(reorderedFields)
    
    // Auto-scroll to the duplicated field
    scrollToField(newField.id)
  }

  const moveField = (dragIndex: number, hoverIndex: number) => {
    const draggedField = formFields[dragIndex]
    const newFields = [...formFields]
    newFields.splice(dragIndex, 1)
    newFields.splice(hoverIndex, 0, draggedField)
    
    // Reassign order values
    const reorderedFields = newFields.map((field, index) => ({
      ...field,
      order: index + 1
    }))
    
    setFormFields(reorderedFields)
  }

  const addOption = (fieldId: string) => {
    const field = formFields.find(f => f.id === fieldId)
    if (field && (field.type === 'radio' || field.type === 'checkbox')) {
      const newOptions = [...(field.options || []), `Opción ${(field.options?.length || 0) + 1}`]
      updateField(fieldId, { options: newOptions })
    }
  }

  const updateOption = (fieldId: string, optionIndex: number, value: string) => {
    const field = formFields.find(f => f.id === fieldId)
    if (field && field.options) {
      const newOptions = [...field.options]
      newOptions[optionIndex] = value
      updateField(fieldId, { options: newOptions })
    }
  }

  const removeOption = (fieldId: string, optionIndex: number) => {
    const field = formFields.find(f => f.id === fieldId)
    if (field && field.options) {
      const newOptions = field.options.filter((_, index) => index !== optionIndex)
      updateField(fieldId, { options: newOptions })
    }
  }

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

  const handleSave = () => {
    if (formNameError || !formName.trim()) {
      return
    }

    // Prepare data for backend
    const formData: FormData = {
      id: form?.id || '', // Backend will generate ID for new forms
      name: formName,
      description: formDescription,
      submissions: form?.submissions || 0,
      lastModified: new Date().toISOString().split('T')[0],
      fieldTypes: Array.from(new Set(formFields.map(f => f.type))),
      requiredFields: formFields.filter(f => f.required).length,
      estimatedTime: Math.max(1, Math.ceil(formFields.length * 0.5)), // Calculate based on field count
      fields: formFields.map(field => ({
        ...field,
        order: field.order // Ensure order is preserved
      }))
    }
    
    const formJSON = generateFormJSON(formData);
    console.log('📋 FORMULARY JSON EXPORT:', {
      action: form?.id ? 'EDIT' : 'CREATE',
      formName: formData.name,
      json: JSON.stringify(formJSON, null, 2)
    });
    console.log('📋 FORMULARY JSON (Parsed):', formJSON);
    
    // Update original state
    originalState.current = {
      name: formName,
      description: formDescription,
      fields: [...formFields]
    }
    
    onSave(formData)
  }

  const handleBack = () => {
    if (hasUnsavedChanges) {
      setShowUnsavedDialog(true)
    } else {
      onBack()
    }
  }

  const handleDiscardChanges = () => {
    setFormName(originalState.current.name)
    setFormDescription(originalState.current.description)
    setFormFields([...originalState.current.fields])
    setShowUnsavedDialog(false)
    onBack()
  }

  const handleSaveAndExit = () => {
    if (!formNameError && formName.trim()) {
      handleSave()
      setShowUnsavedDialog(false)
      onBack()
    }
  }

  const getFieldIcon = (type: string) => {
    const fieldType = fieldTypes.find(ft => ft.type === type)
    if (!fieldType) return Type
    return fieldType.icon
  }

  const renderFieldPreview = (field: FormField, index: number) => {
    const Icon = getFieldIcon(field.type)

    return (
      <DraggableField
        key={field.id}
        field={field}
        index={index}
        moveField={moveField}
        onUpdate={updateField}
        onDelete={deleteField}
        onDuplicate={duplicateField}
        isPreviewMode={isPreviewMode}
      >
        <div 
          ref={(el) => fieldRefs.current[field.id] = el}
          className="relative group border rounded-lg p-5 transition-all duration-200 border-neutral-300 hover:border-neutral-400 hover:shadow-sm bg-white"
        >
          <div className="flex gap-4">
            {/* Drag Handle - Left side, bigger */}
            {!isPreviewMode && (
              <div className="flex-shrink-0 pt-1">
                <div className="cursor-grab active:cursor-grabbing p-1 hover:bg-neutral-100 rounded transition-colors">
                  <GripVertical className="h-6 w-6 text-neutral-400" />
                </div>
              </div>
            )}

            {/* Field Content */}
            <div className="flex-1 min-w-0">
              {/* Field Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Icon className="h-4 w-4 text-primary-600" />
                  </div>
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <Input
                      value={field.label}
                      onChange={(e) => updateField(field.id, { label: e.target.value })}
                      className="font-medium text-base border-none p-0 h-auto bg-transparent focus:ring-0 focus:border-none flex-1"
                      placeholder="Etiqueta del campo"
                      readOnly={isPreviewMode}
                    />
                    {field.required && <Badge variant="destructive" className="text-xs flex-shrink-0">Requerido</Badge>}
                  </div>
                </div>
                
                {!isPreviewMode && (
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => duplicateField(field)}
                      className="h-8 w-8 p-0"
                      title="Duplicar campo"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteField(field.id)}
                      className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                      title="Eliminar campo"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>

              {/* Field Description */}
              <div className="mb-4">
                <Input
                  value={field.description || ''}
                  onChange={(e) => updateField(field.id, { description: e.target.value })}
                  placeholder="Agrega una descripción para este campo..."
                  className="text-sm text-neutral-600 border-none p-0 h-auto bg-transparent focus:ring-0 focus:border-none"
                  readOnly={isPreviewMode}
                />
              </div>

              {/* Field Input Preview */}
              <div className="space-y-4">
                {field.type === 'textarea' ? (
                  <Textarea 
                    placeholder={field.placeholder || 'Ingresa tu respuesta...'}
                    value=""
                    readOnly
                    className="bg-neutral-100 min-h-[80px]"
                  />
                ) : field.type === 'checkbox' || field.type === 'radio' ? (
                  <div className="space-y-3">
                    {field.options?.map((option, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <input 
                          type={field.type} 
                          disabled
                          className="mt-0.5"
                        />
                        {!isPreviewMode ? (
                          <div className="flex items-center gap-2 flex-1">
                            <Input
                              value={option}
                              onChange={(e) => updateOption(field.id, idx, e.target.value)}
                              className="text-sm"
                            />
                            {field.options && field.options.length > 1 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeOption(field.id, idx)}
                                className="h-8 w-8 p-0 text-red-600"
                                title="Remover opción"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm">{option}</span>
                        )}
                      </div>
                    ))}
                    {!isPreviewMode && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addOption(field.id)}
                        className="mt-2"
                      >
                        <Plus className="mr-2 h-3 w-3" />
                        Agregar Opción
                      </Button>
                    )}
                  </div>
                ) : field.type === 'file' ? (
                  <div className="border-2 border-dashed border-neutral-300 rounded-lg p-6 text-center">
                    <Upload className="h-8 w-8 text-neutral-400 mx-auto mb-2" />
                    <p className="text-sm text-neutral-600">Haz clic para subir o arrastra y suelta</p>
                    <p className="text-xs text-neutral-500">PDF, DOC, DOCX, JPG, PNG (máx 10MB)</p>
                  </div>
                ) : field.type === 'camera' ? (
                  <div className="border-2 border-dashed border-neutral-300 rounded-lg p-6 text-center">
                    <Camera className="h-8 w-8 text-neutral-400 mx-auto mb-2" />
                    <p className="text-sm text-neutral-600">Toca para escanear documento</p>
                    <p className="text-xs text-neutral-500">Usa tu cámara para capturar documentos</p>
                  </div>
                ) : field.type === 'date' ? (
                  <div className="relative">
                    <Input 
                      type="date"
                      placeholder={field.placeholder || 'Seleccionar fecha'}
                      value=""
                      readOnly
                      className="bg-neutral-100 pl-10"
                    />
                    <Calendar className="absolute left-3 top-3 h-4 w-4 text-neutral-500" />
                  </div>
                ) : (
                  <div className="relative">
                    <Input 
                      type={field.type}
                      placeholder={field.placeholder || `Ingresa ${field.type}...`}
                      value=""
                      readOnly
                      className={`bg-neutral-100 ${field.type === 'email' ? 'pl-10' : field.type === 'phone' ? 'pl-10' : ''}`}
                    />
                    {field.type === 'email' && <Mail className="absolute left-3 top-3 h-4 w-4 text-neutral-500" />}
                    {field.type === 'phone' && <Phone className="absolute left-3 top-3 h-4 w-4 text-neutral-500" />}
                  </div>
                )}
              </div>

              {/* Field Settings - Always visible */}
              {!isPreviewMode && (
                <div className="mt-4 pt-4 border-t border-neutral-200">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">Campo requerido</Label>
                    <Switch
                      checked={field.required}
                      onCheckedChange={(checked) => updateField(field.id, { required: checked })}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </DraggableField>
    )
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-neutral-100 z-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Cargando formulario...</p>
        </div>
      </div>
    )
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="fixed inset-0 bg-neutral-100 z-50 flex">
        {/* Sidebar - Field Types */}
        {!isPreviewMode && (
          <div className="w-80 bg-white border-r border-neutral-300 flex flex-col">
            <div className="p-8 border-b border-neutral-200">
              <h3 className="font-medium mb-3">Constructor de Formularios</h3>
              <p className="text-sm text-neutral-600">Haz clic o arrastra los tipos de campo para agregarlos a tu formulario</p>
            </div>
            
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="space-y-3">
                {fieldTypes.map((fieldType) => (
                  <DraggableFieldType
                    key={fieldType.type}
                    fieldType={fieldType}
                    onAdd={addField}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col h-full">
          {/* Header */}
          <div className="bg-white border-b border-neutral-200 px-8 py-6 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-6">
              <Button variant="ghost" onClick={handleBack} className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Volver a Formularios
              </Button>
              <div className="flex items-center gap-3">
                <span className="text-lg font-medium text-neutral-900">
                  {formName || 'Formulario Sin Título'}
                </span>
                {hasUnsavedChanges && (
                  <Badge variant="secondary" className="text-xs">
                    Cambios no guardados
                  </Badge>
                )}
              </div>
              <Badge variant="secondary" className="text-xs">
                {formFields.length} campo{formFields.length !== 1 ? 's' : ''}
              </Badge>
            </div>
            
            <div className="flex items-center gap-3">
              {/* TODO: Comentado temporalmente - se reactivará en el futuro */}
              {/* <Button 
                variant="outline" 
                onClick={() => setIsPreviewMode(!isPreviewMode)}
              >
                {isPreviewMode ? 'Editar' : 'Vista Previa'}
              </Button> */}
              {hasUnsavedChanges && (
                <Button 
                  variant="outline" 
                  onClick={handleDiscardChanges}
                  className="text-red-600 hover:text-red-700"
                >
                  Descartar Cambios
                </Button>
              )}
              {/* TODO: Comentado temporalmente - se reactivará en el futuro */}
              {/* <Button 
                onClick={handleSave}
                disabled={!!formNameError || !formName.trim() || loading}
              >
                <Save className="mr-2 h-4 w-4" />
                {loading ? 'Guardando...' : 'Guardar Formulario'}
              </Button> */}
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto h-0">
            <FieldDropZone onDrop={addField}>
              <div ref={scrollContainerRef} className="max-w-4xl mx-auto px-8 py-8 min-h-full">
                {/* Form Header Section */}
                <div className="bg-white rounded-lg border border-neutral-300 p-8 mb-8">
                  <div className="space-y-6">
                    <div>
                      <Input
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="Título del Formulario"
                        className={`text-2xl font-medium border-none p-0 h-auto bg-transparent focus:ring-0 focus:border-none ${formNameError ? 'text-red-600' : ''}`}
                        readOnly={isPreviewMode}
                      />
                      {formNameError && !isPreviewMode && (
                        <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                          <AlertCircle className="h-4 w-4" />
                          {formNameError}
                        </p>
                      )}
                    </div>
                    <Input
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      placeholder="Agrega una descripción para tu formulario..."
                      className="text-neutral-600 border-none p-0 h-auto bg-transparent focus:ring-0 focus:border-none"
                      readOnly={isPreviewMode}
                    />
                  </div>
                </div>

                {/* Form Fields */}
                <div className="space-y-6">
                  {formFields
                    .sort((a, b) => (a.order || 0) - (b.order || 0))
                    .map((field, index) => renderFieldPreview(field, index))}
                  
                  {formFields.length === 0 && !isPreviewMode && (
                    <div className="text-center py-16 border-2 border-dashed border-neutral-300 rounded-lg bg-white">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                          <Plus className="h-8 w-8 text-neutral-400" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">Comienza a construir tu formulario</h3>
                          <p className="text-neutral-600 text-sm">
                            Agrega campos desde la barra lateral o arrástralos aquí
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Extra bottom padding for better scroll experience */}
                <div className="h-20"></div>
              </div>
            </FieldDropZone>
          </div>
        </div>

        {/* Unsaved Changes Dialog */}
        <AlertDialog open={showUnsavedDialog} onOpenChange={setShowUnsavedDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cambios no Guardados</AlertDialogTitle>
              <AlertDialogDescription>
                Tienes cambios no guardados en tu formulario. ¿Qué te gustaría hacer?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setShowUnsavedDialog(false)}>
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDiscardChanges}
                className="bg-red-600 hover:bg-red-700"
              >
                Descartar Cambios
              </AlertDialogAction>
              <AlertDialogAction 
                onClick={handleSaveAndExit}
                disabled={!!formNameError || !formName.trim()}
              >
                Guardar y Salir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DndProvider>
  )
}