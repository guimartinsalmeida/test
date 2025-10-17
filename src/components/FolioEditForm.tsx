import { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { RadioGroup, RadioGroupItem } from './ui/radio-group'
import { Badge } from './ui/badge'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog'
import { 
  ArrowLeft, 
  Save, 
  Building2, 
  User, 
  Stethoscope, 
  Bed, 
  FileText, 
  Shield,
  Clock,
  CheckCircle,
  X,
} from 'lucide-react'
import { Folio, getFolioFormData, getAdmissionSchema, AdmissionSchema, getPhysiciansByHospital, type AdmissionViewResult } from '@/api/api_im_outh/addons'

// --- Tipos de Props ---
interface FolioEditFormProps {
  admissionId: number
  formData: any  // Datos ya cargados desde FoliosView
  schema: any    // Schema ya cargado desde FoliosView
  onBack: () => void
  onSave: (folioData: any, uploadedFiles?: Array<{file: File, type: string, name: string}>) => Promise<void>
}

// --- Datos por Defecto ---
const DEFAULT_FOLIO_DATA: any = {
  codigo: '',
  registrationDate: '',
  estado: 'Programada',
  hospital: '',
  doctor: '',
  paciente: '',
  diagnostico: '',
  tratamiento: '',
  observaciones: '',
  recordNumber: '',
  medicalInsurance: 'No Definido',
  policyNumber: '',
  treatingPhysician: '',
  specialty: '',
  proceduresPerformed: [],
  requestedStudies: [],
  // New fields for backend compatibility
  patientFirstName: '',
  patientMiddleName: '',
  patientSurname1: '',
  patientSurname2: '',
  patientIdentification: '',
  insurancePolicyType: 'individual',
  insuranceContractor: '',
  insuranceProvider: '',
  hospitalCode: '',
  eventTypeCode: '',
  physicianCode: '',
  admissionDatetime: '',
  treatmentCode: '',
  treatmentText: '',
  diagnosisCode: '',
  diagnosisText: '',
}

// Opciones de Selects (Simuladas)
const hospitalOptions = ['Hospital Universitario Central', 'Centro Médico Metropolitano', 'Hospital Santa María'] 
const seguroOptions = ['GNP Seguros', 'AXXA Seguros', 'Mapfre', 'Metlife']

// Simulación de utilidades
const statusColors = {
  'Programada': { bg: '#DBEAFE', text: '#2563EB' },
  'Urgencia': { bg: '#FEE2E2', text: '#DC2626' },
  'Registrado': { bg: '#FEEFD0', text: '#D97706' },
  'Admitido': { bg: '#D1FAE5', text: '#059669' },
  'Hospitalizado': { bg: '#DBEAFE', text: '#2563EB' },
  'Dado de alta': { bg: '#F3E8FF', text: '#7C3AED' },
};

// Utilidades simuladas
const getHospitalNameByCode = (code: string) => {
  const hospitalMap: { [key: string]: string } = {
    'HUC': 'Hospital Universitario Central',
    'CMM': 'Centro Médico Metropolitano', 
    'HSM': 'Hospital Santa María',
    'CSCM': 'Potosí',
    'CSAC': 'Acoxpa',
    'CSLM': 'Lomas',
  }
  return hospitalMap[code] || code
}

const getDocumentTypes = (estado: string) => {
  if (estado === 'Urgencia') {
    return {
      required: ['insurance_policy'],
      optional: ['medical_instructions', 'scheduling_letter', 'accident_notice', 'medical_report', 'identification', 'other']
    }
  } else {
    return {
      required: ['insurance_policy', 'medical_instructions', 'scheduling_letter'],
      optional: ['accident_notice', 'medical_report', 'identification', 'other']
    }
  }
}

const isFormValid = (formData: any, uploadedFiles: Array<{file: File, type: string, name: string}>, isEditMode: boolean = false) => {
  const data = formData as any;
  const basicValidation = (
    data.patientFirstName?.trim() !== '' &&
    data.patientSurname1?.trim() !== '' &&
    data.patientSurname2?.trim() !== '' &&
    data.patientIdentification?.trim() !== '' &&
    data.hospitalCode?.trim() !== '' &&
    data.eventTypeCode?.trim() !== '' &&
    (data.hospitalCode ? data.physicianCode?.trim() !== '' : true) &&
    data.admissionDatetime?.trim() !== '' &&
    data.observaciones?.trim() !== '' &&
    (data.insurancePolicyType !== 'collective' || data.insuranceContractor?.trim() !== '')
  );

  // En modo edición no validamos documentos porque ya están adjuntos
  if (isEditMode) {
    return basicValidation;
  }

  // En modo creación sí validamos documentos
  const documentTypes = getDocumentTypes(data.estado);
  const requiredDocs = documentTypes.required;
  const hasRequiredDocs = requiredDocs.every(docType => 
    uploadedFiles.some(file => file.type === docType)
  );

  return basicValidation && hasRequiredDocs;
}

export default function FolioEditForm({ admissionId, formData: initialFormData, schema: initialSchema, onBack, onSave }: FolioEditFormProps) {
  const [formData, setFormData] = useState<any>(DEFAULT_FOLIO_DATA)
  const [originalData, setOriginalData] = useState<any>(DEFAULT_FOLIO_DATA)
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<Array<{file: File, type: string, name: string}>>([])
  const [physicians, setPhysicians] = useState<Array<{label: string, value: string, code?: string, id?: number}>>([])
  const [schema, setSchema] = useState<AdmissionSchema | null>(null)
  const [editFormData, setEditFormData] = useState<any>(null)

  // Initialize with props data when component mounts
  useEffect(() => {
    if (initialFormData && initialSchema) {
      setSchema(initialSchema)
      setEditFormData(initialFormData)
      
      // Inicializar directamente con los datos reales del GET
      const newFormData = {
        // Información del paciente
        patientFirstName: initialFormData.admissionForm?.patient?.firstName || '',
        patientMiddleName: initialFormData.admissionForm?.patient?.middleName || '',
        patientSurname1: initialFormData.admissionForm?.patient?.surname1 || '',
        patientSurname2: initialFormData.admissionForm?.patient?.surname2 || '',
        patientIdentification: initialFormData.admissionForm?.patient?.identification || '',
        patientFullName: initialFormData.admissionForm?.patient?.fullName || '',
        
        // Información del seguro
        insurancePolicyType: initialFormData.admissionForm?.insurance?.policyType || 'individual',
        insuranceContractor: initialFormData.admissionForm?.insurance?.contractor || '',
        insuranceProvider: initialFormData.admissionForm?.insurance?.provider || '',
        policyNumber: initialFormData.admissionForm?.insurance?.policyNumber || '',
        
        // Información del ingreso
        hospitalCode: initialFormData.admissionForm?.admission?.hospitalCode || '',
        hospital: initialFormData.admissionForm?.admission?.hospitalName || '',
        eventTypeCode: initialFormData.admissionForm?.admission?.eventTypeCode || '',
        physicianCode: initialFormData.admissionForm?.admission?.physicianCode || '',
        doctor: initialFormData.admissionForm?.admission?.physicianName || '',
        admissionDatetime: initialFormData.admissionForm?.admission?.datetime || '',
        
        // Información médica
        treatmentCode: initialFormData.admissionForm?.medical?.treatmentCode || '',
        treatmentName: initialFormData.admissionForm?.medical?.treatmentName || '',
        treatmentText: initialFormData.admissionForm?.medical?.treatmentText || '',
        diagnostico: initialFormData.admissionForm?.medical?.diagnosisName || '',
        tratamiento: initialFormData.admissionForm?.medical?.treatmentName || '',
        diagnosisCode: initialFormData.admissionForm?.medical?.diagnosisCode || '',
        diagnosisName: initialFormData.admissionForm?.medical?.diagnosisName || '',
        diagnosisText: initialFormData.admissionForm?.medical?.diagnosisText || '',
        observaciones: initialFormData.admissionForm?.medical?.observations || '',
        
        // Tipo de registro
        estado: initialFormData.admissionForm?.registrationType === 'urgent' ? 'Urgencia' : 'Programada'
      }
      
      // Establecer tanto formData como originalData con los mismos datos reales
      setFormData(newFormData)
      setOriginalData(newFormData)
    }
  }, [initialFormData, initialSchema])


  // Search for specific options in schema after it loads
  useEffect(() => {
    if (schema && formData.tratamiento && formData.diagnostico) {
      // Buscar "Abdominoplastia" en el schema de tratamientos
      if (formData.tratamiento === 'Abdominoplastia') {
        const abdominoplastiaOption = findOptionInSchema('treatmentCode', 'Abdominoplastia');
        if (abdominoplastiaOption) {
          setFormData((prev: any) => ({
            ...prev,
            tratamiento: abdominoplastiaOption.value || abdominoplastiaOption.label
          }));
        }
      }
      
      // Buscar "Hipertensión" en el schema de diagnósticos
      if (formData.diagnostico === 'Hipertensión') {
        const hipertensionOption = findOptionInSchema('diagnosisCode', 'Hipertensión');
        if (hipertensionOption) {
          setFormData((prev: any) => ({
            ...prev,
            diagnostico: hipertensionOption.value || hipertensionOption.label
          }));
        }
      }
    }
  }, [schema, formData.tratamiento, formData.diagnostico])

  // Load physicians when hospital changes OR when we need to pre-fill
  useEffect(() => {
    const loadPhysiciansForHospital = async (hospitalCode: string) => {
      try {
        const physiciansData = await getPhysiciansByHospital(hospitalCode);
        if (physiciansData) {
          setPhysicians(physiciansData);
        } else {
          setPhysicians([]);
        }
      } catch (error) {
        console.error('Error loading physicians:', error);
        setPhysicians([]);
      }
    };

    const hospitalCode = (formData as any).hospitalCode;
    
    if (hospitalCode && hospitalCode.trim() !== '') {
      loadPhysiciansForHospital(hospitalCode);
    } else {
      setPhysicians([]);
      setFormData((prev: any) => ({ ...prev, physicianCode: '' }));
    }
  }, [(formData as any).hospitalCode])

  // Detect changes - ahora que ambos se inicializan con datos reales
  useEffect(() => {
    const hasChanges = JSON.stringify(formData) !== JSON.stringify(originalData)
    setHasUnsavedChanges(hasChanges)
  }, [formData, originalData])

  // Helper function to get hospital name by code
  const getHospitalNameByCode = (code: string): string => {
    const hospitalMap: { [key: string]: string } = {
      'HUC': 'Hospital Universitario Central',
      'CMM': 'Centro Médico Metropolitano', 
      'HSM': 'Hospital Santa María',
      'CSCM': 'Potosí',
      'CSAC': 'Acoxpa',
      'CSLM': 'Lomas',
    }
    return hospitalMap[code] || ''
  }

  // Helper function to get hospital options from schema
  const getHospitalOptions = () => {
    if (!schema?.schema) return [];
    
    // Find the hospital field in the schema
    for (const section of schema.schema) {
      for (const field of section.fields) {
        if (field.name === 'hospitalCode' && field.options) {
          return field.options;
        }
      }
    }
    return [];
  }

  // Helper function to get treatment options from schema
  const getTreatmentOptions = () => {
    if (!schema?.schema) {
      console.log('🔍 No schema available for treatments');
      return [];
    }
    
    // Find the treatment field in the schema
    for (const section of schema.schema) {
      for (const field of section.fields) {
        if (field.name === 'treatmentCode' && field.options) {
          console.log('🔍 Treatment options found:', field.options.length, 'total options');
          
          // Buscar "Abdominoplastia" específicamente
          const abdominoplastiaOption = field.options.find((option: any) => 
            option.label?.toLowerCase().includes('abdominoplastia') ||
            option.value?.toLowerCase().includes('abdominoplastia')
          );
          
          if (abdominoplastiaOption) {
            console.log('✅ Abdominoplastia encontrada en schema:', abdominoplastiaOption);
          } else {
            console.log('❌ Abdominoplastia NO encontrada en schema');
            console.log('🔍 Primeras 10 opciones de tratamiento:', field.options.slice(0, 10));
          }
          
          // Crear lista de opciones limitadas, asegurando que Abdominoplastia esté incluida
          let limitedOptions = field.options.slice(0, 50);
          
          // Si Abdominoplastia no está en las primeras 50 opciones, agregarla
          if (abdominoplastiaOption && !limitedOptions.some((opt: any) => opt.value === abdominoplastiaOption.value)) {
            limitedOptions = [abdominoplastiaOption, ...limitedOptions.slice(0, 49)];
            console.log('🔍 Abdominoplastia agregada a las opciones limitadas');
          }
          
          console.log('🔍 Using', limitedOptions.length, 'treatment options for performance');
          return limitedOptions;
        }
      }
    }
    console.log('🔍 No treatment options found in schema');
    return [];
  }

  // Helper function to get diagnosis options from schema
  const getDiagnosisOptions = () => {
    if (!schema?.schema) {
      console.log('🔍 No schema available for diagnosis');
      return [];
    }
    
    // Find the diagnosis field in the schema
    for (const section of schema.schema) {
      for (const field of section.fields) {
        if (field.name === 'diagnosisCode' && field.options) {
          console.log('🔍 Diagnosis options found:', field.options.length, 'total options');
          
          // Buscar "Hipertensión" específicamente
          const hipertensionOption = field.options.find((option: any) => 
            option.label?.toLowerCase().includes('hipertensión') ||
            option.label?.toLowerCase().includes('hipertension') ||
            option.value?.toLowerCase().includes('hipertensión') ||
            option.value?.toLowerCase().includes('hipertension')
          );
          
          if (hipertensionOption) {
            console.log('✅ Hipertensión encontrada en schema:', hipertensionOption);
          } else {
            console.log('❌ Hipertensión NO encontrada en schema');
            console.log('🔍 Primeras 10 opciones de diagnóstico:', field.options.slice(0, 10));
          }
          
          // Crear lista de opciones limitadas, asegurando que Hipertensión esté incluida
          let limitedOptions = field.options.slice(0, 30);
          
          // Si Hipertensión no está en las primeras 30 opciones, agregarla
          if (hipertensionOption && !limitedOptions.some((opt: any) => opt.value === hipertensionOption.value)) {
            limitedOptions = [hipertensionOption, ...limitedOptions.slice(0, 29)];
            console.log('🔍 Hipertensión agregada a las opciones limitadas');
          }
          
          console.log('🔍 Using', limitedOptions.length, 'diagnosis options for performance');
          return limitedOptions;
        }
      }
    }
    console.log('🔍 No diagnosis options found in schema');
    return [];
  }

  // Helper function to get event type options from schema
  const getEventTypeOptions = () => {
    if (!schema?.schema) return [];
    
    // Find the event type field in the schema
    for (const section of schema.schema) {
      for (const field of section.fields) {
        if (field.name === 'eventTypeCode' && field.options) {
          return field.options;
        }
      }
    }
    return [];
  }

  // Helper function to get insurance provider options from schema
  const getInsuranceProviderOptions = () => {
    if (!schema?.schema) return [];
    
    // Find the insurance provider field in the schema
    for (const section of schema.schema) {
      for (const field of section.fields) {
        if (field.name === 'insuranceProvider' && field.options) {
          return field.options;
        }
      }
    }
    return [];
  }

  // Helper function to find specific option in schema by label
  const findOptionInSchema = (fieldName: string, searchLabel: string) => {
    if (!schema?.schema) return null;
    
    for (const section of schema.schema) {
      for (const field of section.fields) {
        if (field.name === fieldName && field.options) {
          const foundOption = field.options.find((option: any) => 
            option.label?.toLowerCase().includes(searchLabel.toLowerCase()) ||
            option.value?.toLowerCase().includes(searchLabel.toLowerCase())
          );
          if (foundOption) {
            console.log(`🔍 Found ${fieldName} option for "${searchLabel}":`, foundOption);
            return foundOption;
          }
        }
      }
    }
    return null;
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev: any) => ({
      ...prev,
      [field]: value
    }))
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files).map(file => ({
        file,
        type: 'other',
        name: file.name
      }));
      setUploadedFiles(prev => [...prev, ...newFiles]);
    }
  }

  const handleSpecificFileUpload = (event: React.ChangeEvent<HTMLInputElement>, docType: string, docLabel: string) => {
    const file = event.target.files?.[0];
    if (file) {
      // Remove any existing file of the same type
      setUploadedFiles(prev => prev.filter(f => f.type !== docType));
      // Add the new file
      setUploadedFiles(prev => [...prev, { file, type: docType, name: docLabel }]);
    }
  }

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  }

  const handleSaveClick = async () => {
    if (!isFormValid(formData, uploadedFiles, true)) {
      return;
    }

    try {
      setLoading(true);
      await onSave(formData, uploadedFiles);
    } catch (error) {
      console.error('Error saving folio:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleBack = () => {
    if (hasUnsavedChanges) {
      setShowUnsavedDialog(true);
    } else {
      onBack();
    }
  }

  const handleDiscardChanges = () => {
    setShowUnsavedDialog(false);
    onBack();
  }

  const documentTypes = getDocumentTypes(formData.estado);

  if (loading && !editFormData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando datos del folio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a Folios
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
        <CardTitle className="text-2xl font-bold">
          Editar Folio
        </CardTitle>
        <Badge 
          style={{ 
            backgroundColor: statusColors[formData.estado as keyof typeof statusColors]?.bg || 'gray',
            color: statusColors[formData.estado as keyof typeof statusColors]?.text || 'white'
          }} 
          className="text-sm font-medium uppercase px-3 py-1"
        >
          {formData.estado}
        </Badge>
      </div>

      {/* Form Content */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-10 col-start-2 space-y-6">
          
          {/* Tipo de Registro */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Tipo de Registro
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup 
                value={formData.estado || "Programada"} 
                onValueChange={(value) => handleInputChange('estado', value as Folio['estado'])} 
                className="grid grid-cols-2 gap-3"
              >
                <div className="relative">
                  <RadioGroupItem 
                    value="Programada" 
                    id="programada" 
                    className="peer sr-only"
                  />
                  <Label 
                    htmlFor="programada" 
                    className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                      formData.estado === "Programada" 
                        ? 'bg-blue-50 border-blue-500 text-blue-700' 
                        : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      formData.estado === "Programada" 
                        ? 'border-blue-500 bg-blue-500' 
                        : 'border-gray-300'
                    }`}>
                      {formData.estado === "Programada" && (
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                      )}
                    </div>
                    <Clock className={`h-4 w-4 ${
                      formData.estado === "Programada" ? 'text-blue-600' : 'text-gray-500'
                    }`} />
                    <span className="font-medium">Programada</span>
                  </Label>
                </div>
                
                <div className="relative">
                  <RadioGroupItem 
                    value="Urgencia" 
                    id="urgencia" 
                    className="peer sr-only"
                  />
                  <Label 
                    htmlFor="urgencia" 
                    className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                      formData.estado === "Urgencia" 
                        ? 'bg-blue-50 border-blue-500 text-blue-700' 
                        : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      formData.estado === "Urgencia" 
                        ? 'border-blue-500 bg-blue-500' 
                        : 'border-gray-300'
                    }`}>
                      {formData.estado === "Urgencia" && (
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                      )}
                    </div>
                    <Clock className={`h-4 w-4 ${
                      formData.estado === "Urgencia" ? 'text-blue-600' : 'text-gray-500'
                    }`} />
                    <span className="font-medium">Urgencia</span>
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Información del Paciente */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Información del Paciente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="patientFirstName">Primer Nombre *</Label>
                  <Input 
                    id="patientFirstName" 
                    value={(formData as any).patientFirstName || ''} 
                    onChange={(e) => handleInputChange('patientFirstName', e.target.value)} 
                    placeholder="Juan" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="patientMiddleName">Segundo Nombre</Label>
                  <Input 
                    id="patientMiddleName" 
                    value={(formData as any).patientMiddleName || ''} 
                    onChange={(e) => handleInputChange('patientMiddleName', e.target.value)} 
                    placeholder="Carlos" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="patientSurname1">Apellido Paterno *</Label>
                  <Input 
                    id="patientSurname1" 
                    value={(formData as any).patientSurname1 || ''} 
                    onChange={(e) => handleInputChange('patientSurname1', e.target.value)} 
                    placeholder="Pérez" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="patientSurname2">Apellido Materno *</Label>
                  <Input 
                    id="patientSurname2" 
                    value={(formData as any).patientSurname2 || ''} 
                    onChange={(e) => handleInputChange('patientSurname2', e.target.value)} 
                    placeholder="García" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="patientIdentification">CURP *</Label>
                <Input 
                  id="patientIdentification" 
                  value={(formData as any).patientIdentification || formData.recordNumber || ''} 
                  onChange={(e) => {
                    handleInputChange('patientIdentification', e.target.value);
                    handleInputChange('recordNumber', e.target.value);
                  }} 
                  placeholder="PEGJ850315HDFRZN02" 
                />
              </div>
            </CardContent>
          </Card>

          {/* Información del Seguro */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Información del Seguro
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="insurancePolicyType">Tipo de Póliza *</Label>
                  <Select 
                    value={(formData as any).insurancePolicyType || 'individual'} 
                    onValueChange={(value) => handleInputChange('insurancePolicyType', value)} 
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione el tipo de póliza" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      <SelectItem value="individual">Individual</SelectItem>
                      <SelectItem value="collective">Colectiva</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {(formData as any).insurancePolicyType === 'collective' && (
                  <div className="space-y-2">
                    <Label htmlFor="insuranceContractor">Contratante *</Label>
                    <Input 
                      id="insuranceContractor" 
                      value={(formData as any).insuranceContractor || ''} 
                      onChange={(e) => handleInputChange('insuranceContractor', e.target.value)} 
                      placeholder="Nombre del contratante" 
                    />
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="insuranceProvider">Aseguradora *</Label>
                  <Select 
                    value={(formData as any).insuranceProvider || formData.medicalInsurance || ""} 
                    onValueChange={(value) => {
                      handleInputChange('insuranceProvider', value);
                      handleInputChange('medicalInsurance', value);
                    }} 
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione la aseguradora" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      {getInsuranceProviderOptions().length > 0 ? (
                        getInsuranceProviderOptions().map((option: any) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))
                      ) : (
                        <>
                          <SelectItem value="GNP">Grupo Nacional Provincial</SelectItem>
                          <SelectItem value="AXA">AXA Seguros</SelectItem>
                          <SelectItem value="METLIFE">Metlife México</SelectItem>
                          <SelectItem value="MAPFRE">Mapfre México</SelectItem>
                          <SelectItem value="ATLAS">Seguros Atlas</SelectItem>
                          <SelectItem value="INBURSA">Seguros Inbursa</SelectItem>
                          <SelectItem value="SMNYL">Seguros Monterrey New York Life</SelectItem>
                          <SelectItem value="BUPA">BUPA México</SelectItem>
                          <SelectItem value="BANORTE">Seguros Banorte</SelectItem>
                          <SelectItem value="BBVA_SEGUROS">BBVA Bancomer Seguros Salud</SelectItem>
                          <SelectItem value="VE_POR_MAS">Seguros Ve por Más</SelectItem>
                          <SelectItem value="ALLIANZ">Allianz México</SelectItem>
                          <SelectItem value="PLAN_SEGURO">Plan Seguro</SelectItem>
                          <SelectItem value="SURA">Seguros Sura</SelectItem>
                          <SelectItem value="PREVEM">Prevem Seguros</SelectItem>
                          <SelectItem value="LA_LATINO">La Latinoamericana Seguros</SelectItem>
                          <SelectItem value="PAN_AMERICAN">Pan-American México</SelectItem>
                          <SelectItem value="CHUBB">Chubb Seguros México</SelectItem>
                          <SelectItem value="ZURICH_SANTANDER">Zurich Santander Seguros México</SelectItem>
                          <SelectItem value="HSBC_SEGUROS">HSBC Seguros</SelectItem>
                          <SelectItem value="HDI_SEGUROS">HDI Seguros</SelectItem>
                          <SelectItem value="OTHER">Otro Seguro</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="policyNumber">Número de Póliza *</Label>
                  <Input 
                    id="policyNumber" 
                    value={formData.policyNumber || ''} 
                    onChange={(e) => handleInputChange('policyNumber', e.target.value)} 
                    placeholder="POL-2025-001" 
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Información del Ingreso */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Información del Ingreso
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="hospitalCode">Hospital de Ingreso *</Label>
                  <Select 
                    value={(formData as any).hospitalCode || ''} 
                    onValueChange={(value) => {
                      handleInputChange('hospitalCode', value);
                      const hospitalName = getHospitalNameByCode(value);
                      handleInputChange('hospital', hospitalName);
                    }} 
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione el hospital" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      {getHospitalOptions().length > 0 ? (
                        getHospitalOptions().map((option: any) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))
                      ) : (
                        <>
                          <SelectItem value="HUC">Hospital Universitario Central</SelectItem>
                          <SelectItem value="CMM">Centro Médico Metropolitano</SelectItem>
                          <SelectItem value="HSM">Hospital Santa María</SelectItem>
                          <SelectItem value="CSCM">Potosí</SelectItem>
                          <SelectItem value="CSAC">Acoxpa</SelectItem>
                          <SelectItem value="CSLM">Lomas</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="eventTypeCode">Tipo de Evento *</Label>
                  <Select 
                    value={(formData as any).eventTypeCode || ''} 
                    onValueChange={(value) => {
                      handleInputChange('eventTypeCode', value);
                      handleInputChange('specialty', value);
                    }} 
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione el tipo de evento" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      {getEventTypeOptions().length > 0 ? (
                        getEventTypeOptions().map((option: any) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))
                      ) : (
                        <>
                          <SelectItem value="EMERGENCY">Emergencia</SelectItem>
                          <SelectItem value="SCHEDULED_SURGERY">Cirugía Programada</SelectItem>
                          <SelectItem value="SPECIALIST_CONSULT">Consulta Especializada</SelectItem>
                          <SelectItem value="HOSPITALIZATION">Hospitalización</SelectItem>
                          <SelectItem value="OUTPATIENT_PROCEDURE">Procedimiento Ambulatorio</SelectItem>
                          <SelectItem value="EMERGENCY_DEPARTMENT">Urgencias</SelectItem>
                          <SelectItem value="OTHER">Otro</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              {/* Card de Aseguradora */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="insuranceProvider">Aseguradora *</Label>
                  <Select 
                    value={(formData as any).insuranceProvider || ''} 
                    onValueChange={(value) => handleInputChange('insuranceProvider', value)} 
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione la aseguradora" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      {getInsuranceProviderOptions().map((option: any) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="policyNumber">Número de Póliza *</Label>
                  <Input 
                    id="policyNumber" 
                    value={(formData as any).policyNumber || ''} 
                    onChange={(e) => handleInputChange('policyNumber', e.target.value)} 
                    placeholder="Ingrese el número de póliza"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="physicianCode">Médico Tratante *</Label>
                  <Select 
                    value={(formData as any).physicianCode || ''} 
                    onValueChange={(value) => {
                      handleInputChange('physicianCode', value);
                      const selectedPhysician = physicians.find((p: any) => p.code === value);
                      handleInputChange('doctor', selectedPhysician?.label || '');
                    }} 
                    disabled={!physicians.length && !(formData as any).physicianCode}
                  >
                    <SelectTrigger>
                      <SelectValue 
                        placeholder={
                          (formData as any).physicianCode && (formData as any).doctor 
                            ? (formData as any).doctor 
                            : physicians.length 
                              ? "Seleccione el médico" 
                              : "Seleccione un hospital primero"
                        } 
                      />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      {physicians.map((physician: any) => (
                        <SelectItem key={physician.code} value={physician.code || physician.value}>
                          {physician.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admissionDatetime">Fecha y Hora de Ingreso *</Label>
                  <Input 
                    id="admissionDatetime" 
                    type="datetime-local" 
                    value={(formData as any).admissionDatetime || ''} 
                    onChange={(e) => {
                      handleInputChange('admissionDatetime', e.target.value);
                      handleInputChange('admissionDate', e.target.value);
                    }} 
                    min="2020-01-01T00:00"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Información Médica */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Stethoscope className="h-5 w-5" />
                Información Médica
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tratamiento">Tratamiento *</Label>
                  <Select value={formData.tratamiento || ""} onValueChange={(value) => handleInputChange('tratamiento', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione el tratamiento" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      {getTreatmentOptions().length > 0 ? (
                        getTreatmentOptions().map((option: any) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))
                      ) : (
                        <>
                          <SelectItem value="Cirugía">Cirugía</SelectItem>
                            <SelectItem value="Ablacion Con Cateter Y Tejidos Del Corazon">Ablacion Con Cateter Y Tejidos Del Corazon</SelectItem>
                          <SelectItem value="Ablacion Bilateral Safena Por Radiofrecuencia">Ablacion Bilateral Safena Por Radiofrecuencia</SelectItem>
                          <SelectItem value="Ablacion De Condilomas Genitales">Ablacion De Condilomas Genitales</SelectItem>
                          <SelectItem value="Ablacion Laser Bajo Sedacion">Ablacion Laser Bajo Sedacion</SelectItem>
                          <SelectItem value="Ablacion Laser De Cervix">Ablacion Laser De Cervix</SelectItem>
                          <SelectItem value="Ablacion Safena Por Radiofrecuencia Derecha">Ablacion Safena Por Radiofrecuencia Derecha</SelectItem>
                          <SelectItem value="Ablacion Safena Por Radiofrecuencia Izquierda">Ablacion Safena Por Radiofrecuencia Izquierda</SelectItem>
                          <SelectItem value="Fisioterapia">Fisioterapia</SelectItem>
                          <SelectItem value="Medicina Interna">Medicina Interna</SelectItem>
                          <SelectItem value="Cardiología">Cardiología</SelectItem>
                          <SelectItem value="Neurología">Neurología</SelectItem>
                          <SelectItem value="Oncología">Oncología</SelectItem>
                          <SelectItem value="Pediatría">Pediatría</SelectItem>
                          <SelectItem value="Ginecología">Ginecología</SelectItem>
                          <SelectItem value="Traumatología">Traumatología</SelectItem>
                          <SelectItem value="Tratamiento Paliativo">Tratamiento Paliativo</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="diagnostico">Diagnóstico *</Label>
                  <Select value={formData.diagnostico || ""} onValueChange={(value) => handleInputChange('diagnostico', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione el diagnóstico" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      {getDiagnosisOptions().length > 0 ? (
                        getDiagnosisOptions().map((option: any) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))
                      ) : (
                        <>
                          <SelectItem value="Hipertensión">Hipertensión</SelectItem>
                          <SelectItem value="Hipertensión">Hipertensión</SelectItem>
                          <SelectItem value="Amigdalitis">Amigdalitis</SelectItem>
                          <SelectItem value="Diabetes">Diabetes</SelectItem>
                          <SelectItem value="Cardiopatía">Cardiopatía</SelectItem>
                          <SelectItem value="Neumonía">Neumonía</SelectItem>
                          <SelectItem value="Fractura">Fractura</SelectItem>
                          <SelectItem value="Tumor">Tumor</SelectItem>
                          <SelectItem value="Infección">Infección</SelectItem>
                          <SelectItem value="Accidente Cerebrovascular">Accidente Cerebrovascular</SelectItem>
                          <SelectItem value="Insuficiencia Renal">Insuficiencia Renal</SelectItem>
                          <SelectItem value="Otro">Otro</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="observaciones">Observaciones *</Label>
                <Textarea 
                  id="observaciones" 
                  value={formData.observaciones} 
                  onChange={(e) => handleInputChange('observaciones', e.target.value)} 
                  placeholder="Observaciones médicas adicionales" 
                />
              </div>
            </CardContent>
          </Card>

          {/* Documentos - Temporalmente comentado porque el endpoint no devuelve documentos */}
          {/* 
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Documentos
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-500 italic">
                Los documentos ya están adjuntos al folio. En modo edición solo se pueden modificar los datos del formulario.
              </p>
            </CardContent>
          </Card>
          */}
        </div>
      </div>

      {/* Update Button */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-10 col-start-2">
          <div className="flex justify-center">
            <Button 
              onClick={handleSaveClick} 
              className="w-full px-8 py-3 text-lg"
              variant="default"
              disabled={loading || !isFormValid(formData, uploadedFiles, true)}
            >
              {loading ? 'Actualizando...' : 'Actualizar Folio'}
            </Button>
          </div>
        </div>
      </div>

      {/* Unsaved Changes Dialog */}
      <AlertDialog open={showUnsavedDialog} onOpenChange={setShowUnsavedDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Descartar cambios?</AlertDialogTitle>
            <AlertDialogDescription>
              Tienes cambios sin guardar. Si continúas, perderás todos los cambios realizados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowUnsavedDialog(false)}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDiscardChanges}>
              Descartar cambios
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
