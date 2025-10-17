// FolioDetail.tsx

import { useState, useEffect, forwardRef, useImperativeHandle } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { RadioGroup, RadioGroupItem } from './ui/radio-group'
import { Badge } from './ui/badge'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog'
import { FileViewerModal } from './ui/file-viewer-modal'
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
  ArrowRight,
  LogIn,
  ClipboardCheck,
  X,
  CheckCircle,
  AlertCircle,
  Eye,
  Download,
  ExternalLink,
  Copy,
} from 'lucide-react'
import { Folio, getAdmissionSchema, AdmissionSchema, getPhysiciansByHospital, type AdmissionViewResult } from '@/api/api_im_outh/addons'
import { useAppStore } from '@/stores/useAppStore' 

// --- Tipos de Props ---
interface FolioDetailProps {
  folio?: Folio | null
  onBack: () => void
  onSave: (folioData: Omit<Folio, 'id'>, uploadedFiles?: Array<{file: File, type: string, name: string}>) => Promise<void>
  onChanges?: (hasChanges: boolean) => void // Callback para notificar cambios
  isCreateMode?: boolean
  readOnly?: boolean
  isEditMode?: boolean
  folioDetails?: AdmissionViewResult | null
  editFormData?: any
  showHeader?: boolean // Nueva prop para controlar si se muestra el header
}

// --- Interfaz para el Ref ---
export interface FolioDetailRef {
    handleSaveClick: () => void;
}

// --- Datos por Defecto ---
// Usamos este objeto como base para inicializar formularios de creación/edición
const DEFAULT_FOLIO_DATA: Omit<Folio, 'id'> = {
  codigo: '',
  fechaRegistro: new Date().toISOString().split('T')[0],
  registrationDate: new Date().toISOString().split('T')[0],
  estado: 'Programada',
  hospital: '',
  doctor: '',
  paciente: '',
  patientFullName: '',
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
const statusOptions = ['Registrado', 'Admitido', 'Hospitalizado', 'Dado de alta']
const hospitalOptions = ['Hospital Universitario Central', 'Centro Médico Metropolitano', 'Hospital Santa María'] 
const seguroOptions = ['GNP Seguros', 'AXXA Seguros', 'Mapfre', 'Metlife']

// Simulación de utilidades (asegurarme de que existan)
const statusColors = {
  'Programada': { bg: '#DBEAFE', text: '#2563EB' },
  'Urgencia': { bg: '#FEE2E2', text: '#DC2626' },
  'Registrado': { bg: '#FEEFD0', text: '#D97706' },
  'Admitido': { bg: '#D1FAE5', text: '#059669' },
  'Hospitalizado': { bg: '#DBEAFE', text: '#2563EB' },
  'Dado de alta': { bg: '#F3E8FF', text: '#7C3AED' },
};

export const FolioDetail = forwardRef<FolioDetailRef, FolioDetailProps>(({ folio, onBack, onSave, onChanges, isCreateMode = false, readOnly = false, isEditMode = false, folioDetails = null, editFormData = null, showHeader = true }, ref) => {
    const { user } = useAppStore()
    
    // Log user info when component mounts
    console.log('📝 FolioDetail - Usuario actual:', user);
    console.log('📧 Email del usuario:', user?.email);
    console.log('📋 FolioDetails prop:', folioDetails);
    console.log('🔍 isEditMode:', isEditMode);
    console.log('📄 folioDetails?.documents?.admission:', folioDetails?.documents?.admission);

    // Helper functions for detailed view
    const formatDate = (dateString: string) => {
        if (!dateString) return 'Fecha no disponible';
        
        console.log('🕐 Formatting date:', dateString);
        
        try {
            // Handle backend format: "2025-10-15 17:02:00"
            let date;
            if (dateString.includes(' ') && !dateString.includes('T')) {
                // Convert "YYYY-MM-DD HH:mm:ss" to ISO format
                const isoString = dateString.replace(' ', 'T');
                console.log('🕐 Converting to ISO:', isoString);
                date = new Date(isoString);
            } else {
                date = new Date(dateString);
            }
            
            // Check if date is valid
            if (isNaN(date.getTime())) {
                console.error('❌ Invalid date:', dateString);
                return 'Fecha inválida';
            }
            
            const formatted = date.toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            console.log('✅ Formatted date:', formatted);
            return formatted;
        } catch (error) {
            console.error('❌ Error formatting date:', dateString, error);
            return 'Error al formatear fecha';
        }
    };

    const formatFileSize = (bytes: number) => {
        const sizes = ['B', 'KB', 'MB', 'GB'];
        if (bytes === 0) return '0 B';
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    };

    const getFileIcon = (mimeType: string) => {
        if (mimeType.startsWith('image/')) return '🖼️';
        if (mimeType === 'application/pdf') return '📄';
        if (mimeType.includes('word')) return '📝';
        if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return '📊';
        return '📁';
    };

    // Función para ver documento
    const handleViewDocument = (doc: any) => {
        console.log('🔍 Viewing document:', doc);
        setSelectedDocument(doc);
        setIsFileModalOpen(true);
    };

    const closeFileModal = () => {
        setIsFileModalOpen(false);
        setSelectedDocument(null);
    };

    // Función para descargar documento
    const handleDownloadDocument = (doc: any) => {
        console.log('📥 Downloading document:', doc);
        
        // Generar URL de descarga
        const baseUrl = 'https://stcm.sociallabs.biz';
        const downloadUrl = `${baseUrl}/api/file/get/${doc.fileGet.kind}/${doc.fileGet.id}`;
        
        // Crear enlace temporal para descarga
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = doc.originalName || doc.label;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    const [formData, setFormData] = useState<Omit<Folio, 'id'>>(DEFAULT_FOLIO_DATA)
    const [originalData, setOriginalData] = useState<Omit<Folio, 'id'>>(DEFAULT_FOLIO_DATA)
    const [showUnsavedDialog, setShowUnsavedDialog] = useState(false)
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
    const [loading, setLoading] = useState(false)
    // Remover prefillLoading para eliminar loading states desnecessários
    const [uploadedFiles, setUploadedFiles] = useState<Array<{file: File, type: string, name: string}>>([])
    const [selectedDocument, setSelectedDocument] = useState<any>(null);
    const [isFileModalOpen, setIsFileModalOpen] = useState(false);
    
    // Exponer métodos al componente padre
    useImperativeHandle(ref, () => ({
        handleSaveClick: () => {
            handleSaveClick();
        }
    }));
    
    // Clear uploaded files when registration type changes
    useEffect(() => {
        if (isCreateMode) {
            setUploadedFiles([]);
        }
    }, [formData.estado]);
    const [schema, setSchema] = useState<AdmissionSchema | null>(null)
    const [physicians, setPhysicians] = useState<Array<{label: string, value: string, code?: string, id?: number}>>([])
    const [loadingPhysicians, setLoadingPhysicians] = useState(false)
    
    const isEditing = !!folio;

    useEffect(() => {
        if (editFormData && isEditMode) {
            // Modo Edición con datos del formulario
            // Mapear registrationType del backend al estado del frontend
            const registrationTypeMapping: Record<string, string> = {
                'scheduled': 'Programada',
                'emergency': 'Urgencia',
                'urgent': 'Urgencia'  // Agregar mapeo para 'urgent'
            };
            
            const mappedEstado = (registrationTypeMapping[editFormData.registrationType] || 'Programada') as Folio['estado'];
            
            const data = {
                ...DEFAULT_FOLIO_DATA,
                // Mapear datos del formulario a la estructura del frontend
                estado: mappedEstado,
                patientFirstName: editFormData.patient?.firstName || '',
                patientMiddleName: editFormData.patient?.middleName || '',
                patientSurname1: editFormData.patient?.surname1 || '',
                patientSurname2: editFormData.patient?.surname2 || '',
                patientIdentification: editFormData.patient?.identification || '',
                insuranceProvider: editFormData.insurance?.provider || '',
                insurancePolicyNumber: editFormData.insurance?.policyNumber || '',
                insurancePolicyType: editFormData.insurance?.policyType || '',
                hospitalCode: editFormData.admission?.hospitalCode || '',
                eventTypeCode: editFormData.admission?.eventTypeCode || '',
                physicianCode: editFormData.admission?.physicianCode || '',
                admissionDatetime: editFormData.admission?.datetime || '',
                diagnosisCode: editFormData.medical?.diagnosisCode || '',
                treatmentCode: editFormData.medical?.treatmentCode || '',
                observations: editFormData.medical?.observations || '',
                // Asegurar que los arrays sean arrays
                proceduresPerformed: [],
                requestedStudies: [],
            }
            setFormData(data)
            setOriginalData(data)
            
        } else if (folio) {
            // Crear una copia limpia para edición
            const { id, ...rest } = folio;
            const data = {
              ...DEFAULT_FOLIO_DATA,
              ...rest,
              // Asegurar que los arrays sean arrays (para MultiSelectBadge)
              proceduresPerformed: rest.proceduresPerformed || [],
              requestedStudies: rest.requestedStudies || [],
            }
            setFormData(data)
            setOriginalData(data)
        } else {
            // Modo Creación
            setFormData(DEFAULT_FOLIO_DATA)
            setOriginalData(DEFAULT_FOLIO_DATA)
        }
    }, [folio, editFormData, isEditMode])

    // Función optimizada para hacer prefill de datos desde folioDetails
    const prefillFormData = async (folioDetails: any, isEditMode: boolean = false) => {
        if (!folioDetails) return;
        
        // Remover setPrefillLoading(true) para eliminar loading
        console.log('🚀 Starting prefill process...', { isEditMode, folioDetails });
        
        try {
            // Mapear registrationType del backend al estado del frontend
            const registrationTypeMapping: Record<string, string> = {
                'scheduled': 'Programada',
                'emergency': 'Urgencia',
                'urgent': 'Urgencia'
            };
            
            const mappedEstado = (registrationTypeMapping[folioDetails.admissionForm.registrationType] || 'Programada') as Folio['estado'];
            
            // Log para debugging de datos del médico
            console.log('🏥 Hospital data from backend:', {
                hospitalCode: folioDetails.admissionForm.admission?.hospitalCode,
                physicianCode: folioDetails.admissionForm.admission?.physicianCode,
                physicianName: folioDetails.admissionForm.admission?.physicianName,
                hospitalId: folioDetails.admissionForm.admission?.hospitalId,
                fullAdmission: folioDetails.admissionForm.admission
            });
            
            // Crear datos base del formulario
            const baseData = {
                ...DEFAULT_FOLIO_DATA,
                // Mapear datos del folioDetails a la estructura del frontend
                estado: mappedEstado,
                patientFirstName: folioDetails.admissionForm.patient?.firstName || '',
                patientMiddleName: folioDetails.admissionForm.patient?.middleName || '',
                patientSurname1: folioDetails.admissionForm.patient?.surname1 || '',
                patientSurname2: folioDetails.admissionForm.patient?.surname2 || '',
                patientIdentification: folioDetails.admissionForm.patient?.identification || '',
                insuranceProvider: folioDetails.admissionForm.insurance?.provider || '',
                insurancePolicyNumber: folioDetails.admissionForm.insurance?.policyNumber || '',
                insurancePolicyType: folioDetails.admissionForm.insurance?.policyType || '',
                insuranceContractor: folioDetails.admissionForm.insurance?.contractor || '',
                hospitalCode: folioDetails.admissionForm.admission?.hospitalCode || '',
                eventTypeCode: folioDetails.admissionForm.admission?.eventTypeCode || '',
                physicianCode: folioDetails.admissionForm.admission?.physicianCode || '',
                admissionDatetime: folioDetails.admissionForm.admission?.datetime || '',
                diagnosisCode: folioDetails.admissionForm.medical?.diagnosisCode || '',
                treatmentCode: folioDetails.admissionForm.medical?.treatmentCode || '',
                observations: folioDetails.admissionForm.medical?.observations || '',
                // Agregar campos adicionales que pueden estar en el backend
                codigo: folioDetails.admission?.folio || '',
                hospital: folioDetails.admissionForm.admission?.hospitalName || '',
                doctor: folioDetails.admissionForm.admission?.physicianName || '',
                paciente: folioDetails.admissionForm.patient?.fullName || '',
                diagnostico: folioDetails.admissionForm.medical?.diagnosisName || '',
                tratamiento: folioDetails.admissionForm.medical?.treatmentName || '',
            };
            
            console.log('📋 Base form data created:', baseData);
            
            // Establecer los datos en el formulario PRIMERO
            setFormData(baseData);
            setOriginalData(baseData);
            
            // Si hay hospital seleccionado y estamos en modo edición, cargar médicos DESPUÉS
            // Cargar médicos si hay hospital seleccionado en modo edición
            if (isEditMode && baseData.hospitalCode) {
                console.log('🏥 Loading physicians for hospital during prefill:', baseData.hospitalCode);
                try {
                    const physicians = await getPhysiciansByHospital(baseData.hospitalCode);
                    console.log('👨‍⚕️ Physicians loaded during prefill:', physicians);
                    
                    // Actualizar la lista de médicos disponibles
                    if (physicians && physicians.length > 0) {
                        setPhysicians(physicians);
                        
                        // Seleccionar automáticamente el médico tratante si existe
                        if (baseData.physicianCode || baseData.doctor) {
                            console.log('🎯 Auto-selecting physician during prefill:', {
                                physicianCode: baseData.physicianCode,
                                doctorName: baseData.doctor
                            });
                            
                            // Buscar el médico en la lista cargada por múltiples criterios
                            let selectedPhysician = physicians.find(p => 
                                p.code === baseData.physicianCode || 
                                p.value === baseData.physicianCode
                            );
                            
                            // Si no se encuentra por código, buscar por nombre
                            if (!selectedPhysician && baseData.doctor) {
                                selectedPhysician = physicians.find(p => 
                                    p.label.toLowerCase().includes(baseData.doctor.toLowerCase()) ||
                                    baseData.doctor.toLowerCase().includes(p.label.toLowerCase())
                                );
                            }
                            
                            if (selectedPhysician) {
                                console.log('✅ Physician found and auto-selected during prefill:', selectedPhysician);
                                
                                // Actualizar directamente sin setTimeout para evitar re-renders
                                setFormData(prev => ({
                                    ...prev,
                                    physicianCode: selectedPhysician.code || selectedPhysician.value,
                                    doctor: selectedPhysician.label
                                }));
                                setOriginalData(prev => ({
                                    ...prev,
                                    physicianCode: selectedPhysician.code || selectedPhysician.value,
                                    doctor: selectedPhysician.label
                                }));
                                
                            } else {
                                console.log('⚠️ Physician not found in loaded list during prefill:', {
                                    originalCode: baseData.physicianCode,
                                    originalName: baseData.doctor,
                                    availablePhysicians: physicians.map(p => ({ code: p.code, value: p.value, label: p.label }))
                                });
                            }
                        }
                    }
                } catch (error) {
                    console.error('❌ Error loading physicians during prefill:', error);
                }
            }
            
            console.log('✅ Prefill completed successfully');
        } catch (error) {
            console.error('❌ Error during prefill:', error);
        }
        // Remover setPrefillLoading(false) para eliminar loading
    };

    // Initialize formData with folioDetails para ambos modos (readonly y edición)
    useEffect(() => {
        if (folioDetails && (readOnly || isEditMode)) {
            prefillFormData(folioDetails, isEditMode);
        }
    }, [folioDetails, readOnly, isEditMode])

    useEffect(() => {
        // Solo detectar cambios si NO está en modo readonly
        if (!readOnly) {
            // Función para comparar objetos de manera más robusta
            const hasChanges = () => {
                const currentData = formData as any;
                const original = originalData as any;
                
                // Campos críticos - siempre se comparan
                const criticalFields = [
                    'estado',
                    'patientFirstName',
                    'patientSurname1',
                    'patientIdentification',
                    'insuranceProvider',
                    'hospitalCode',
                    'eventTypeCode',
                    'diagnosisCode',
                    'treatmentCode',
                    'observations'
                ];
                
                // Campos opcionales - solo se comparan si ambos tienen valor
                const optionalFields = [
                    'patientMiddleName',
                    'patientSurname2',
                    'insurancePolicyType',
                    'insuranceContractor',
                    'physicianCode',
                    'admissionDatetime',
                    'tratamiento',
                    'diagnostico'
                ];
                
                // Verificar cambios en campos críticos
                for (const field of criticalFields) {
                    const currentValue = (currentData[field] || '').toString().trim();
                    const originalValue = (original[field] || '').toString().trim();
                    
                    if (currentValue !== originalValue) {
                        console.log(`🔍 Critical change detected in field ${field}:`, {
                            current: currentValue,
                            original: originalValue
                        });
                        return true;
                    }
                }
                
                // Verificar cambios en campos opcionales (solo si ambos tienen valor)
                for (const field of optionalFields) {
                    const currentValue = (currentData[field] || '').toString().trim();
                    const originalValue = (original[field] || '').toString().trim();
                    
                    // Solo comparar si ambos campos tienen valor
                    if (currentValue && originalValue && currentValue !== originalValue) {
                        console.log(`🔍 Optional change detected in field ${field}:`, {
                            current: currentValue,
                            original: originalValue
                        });
                        return true;
                    }
                    
                    // Si uno tiene valor y el otro no, y el usuario está editando, considerar como cambio
                    if ((currentValue && !originalValue) || (!currentValue && originalValue)) {
                        console.log(`🔍 Value presence change in field ${field}:`, {
                            current: currentValue,
                            original: originalValue
                        });
                        return true;
                    }
                }
                
                return false;
            };
            
            // Función adicional para detectar si el usuario está interactuando con el formulario
            const hasUserInteraction = () => {
                // Si estamos en modo edición, siempre permitir guardar
                // Esto asegura que el usuario pueda actualizar el folio incluso si algunos campos opcionales no se cargan correctamente
                if (isEditMode && formData && Object.keys(formData).length > 0) {
                    console.log('🔍 Edit mode detected, allowing save for robust update functionality');
                    return true;
                }
                return false;
            };
            
            const hasChangesResult = hasChanges();
            const hasInteractionResult = hasUserInteraction();
            const finalResult = hasChangesResult || hasInteractionResult;
            
            console.log('🔍 Has changes (robust detection):', {
                hasChanges: hasChangesResult,
                hasInteraction: hasInteractionResult,
                finalResult: finalResult
            });
            
            setHasUnsavedChanges(finalResult);
            // Notificar al componente padre sobre los cambios
            if (onChanges) {
                onChanges(finalResult);
            }
        } else {
            // En modo readonly, nunca hay cambios sin guardar
            setHasUnsavedChanges(false);
            if (onChanges) {
                onChanges(false);
            }
        }
    }, [formData, originalData, readOnly, isEditMode])

    // Load schema when component mounts - optimized to avoid duplicate requests
    useEffect(() => {
        const loadSchema = async () => {
            try {
                // Si ya tenemos schema en folioDetails, usarlo directamente
                if (folioDetails && (folioDetails as any)._schema) {
                    console.log('📋 Using preloaded schema from folioDetails');
                    setSchema((folioDetails as any)._schema);
                    return;
                }
                
                // Solo cargar schema si no tenemos schema pre-cargado
                if ((isCreateMode || isEditMode) && !schema) {
                    console.log('📋 Loading schema from API...');
                    const schemaData = await getAdmissionSchema();
                    setSchema(schemaData);
                }
            } catch (error) {
                console.error('Error loading schema:', error);
            }
        };
        
        loadSchema();
    }, [isCreateMode, isEditMode, folioDetails, schema])

    // Load physicians when hospital changes - optimized to avoid duplicate requests
    useEffect(() => {
        const loadPhysiciansForHospital = async (hospitalCode: string) => {
            try {
                console.log('👨‍⚕️ Loading physicians for hospital:', hospitalCode);
                const physiciansData = await getPhysiciansByHospital(hospitalCode);
                if (physiciansData) {
                    setPhysicians(physiciansData);
                    console.log('✅ Physicians loaded:', physiciansData.length);
                } else {
                    setPhysicians([]);
                }
            } catch (error) {
                console.error('❌ Error loading physicians:', error);
                setPhysicians([]);
            }
        };

        const hospitalCode = (formData as any).hospitalCode;
        
        // Solo cargar médicos si hay un hospital seleccionado y no estamos en modo readonly
        if (hospitalCode && hospitalCode.trim() !== '' && !readOnly) {
            loadPhysiciansForHospital(hospitalCode);
            // Clear selected physician when hospital changes
            if ((formData as any).physicianCode) {
                handleInputChange('physicianCode', '');
            }
        } else if (!hospitalCode || hospitalCode.trim() === '') {
            setPhysicians([]);
            setFormData(prev => ({ ...prev, physicianCode: '' }));
        }
    }, [(formData as any).hospitalCode, readOnly])

    const handleInputChange = (field: keyof Omit<Folio, 'id'>, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }))
    }

    const isFormValid = () => {
        const data = formData as any;
        const basicValidation = (
            data.patientFirstName?.trim() !== '' &&
            data.patientSurname1?.trim() !== '' &&
            data.patientSurname2?.trim() !== '' &&
            data.patientIdentification?.trim() !== '' &&
            data.hospitalCode?.trim() !== '' &&
            data.eventTypeCode?.trim() !== '' &&
            (data.hospitalCode ? data.physicianCode?.trim() !== '' : true) && // Physician is required only if hospital is selected
            data.admissionDatetime?.trim() !== '' &&
            data.observaciones?.trim() !== '' &&
            (data.insurancePolicyType !== 'collective' || data.insuranceContractor?.trim() !== '')
        );

        // Check required documents validation
        if (!isCreateMode) {
            return basicValidation;
        }

        const documentTypes = getDocumentTypes();
        console.log('🔍 Validating documents for type:', data.estado, 'Required:', documentTypes.required);
        console.log('🔍 Uploaded files:', uploadedFiles.map(f => ({ type: f.type, name: f.name })));
        
        const requiredDocTypes = documentTypes.required;
        const hasAllRequiredDocs = requiredDocTypes.every(docType => {
            const hasFile = uploadedFiles.some(file => file.type === docType.value);
            console.log(`🔍 Document ${docType.label} (${docType.value}):`, hasFile ? '✅' : '❌');
            return hasFile;
        });

        console.log('🔍 Basic validation:', basicValidation, 'Documents validation:', hasAllRequiredDocs);
        return basicValidation && hasAllRequiredDocs;
    }

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files) {
            const newFiles = Array.from(files);
            console.log('Files selected:', newFiles.map(f => ({ name: f.name, size: f.size, type: f.type })));
            
            // For now, we'll add files with a default type, user can change it later
            const filesWithTypes = newFiles.map(file => ({
                file,
                type: 'other', // Default type
                name: file.name
            }));
            
            setUploadedFiles(prev => [...prev, ...filesWithTypes]);
            setHasUnsavedChanges(true);
        }
    }

    const handleSpecificFileUpload = (event: React.ChangeEvent<HTMLInputElement>, documentType: string) => {
        const files = event.target.files;
        if (files && files.length > 0) {
            const file = files[0]; // Take only the first file for specific document types
            console.log('Specific file selected:', { name: file.name, size: file.size, type: documentType });
            
            // Remove any existing file of the same type
            setUploadedFiles(prev => prev.filter(f => f.type !== documentType));
            
            // Add the new file
            const fileWithType = {
                file,
                type: documentType,
                name: file.name
            };
            
            setUploadedFiles(prev => [...prev, fileWithType]);
            setHasUnsavedChanges(true);
        }
        // Clear the input
        event.target.value = '';
    }

    const removeFile = (index: number) => {
        setUploadedFiles(prev => prev.filter((_, i) => i !== index));
        setHasUnsavedChanges(true);
    }

    const updateFileType = (index: number, newType: string) => {
        setUploadedFiles(prev => prev.map((item, i) => 
            i === index ? { ...item, type: newType } : item
        ));
        setHasUnsavedChanges(true);
    }

    // Helper function to get physicians for the selected hospital
    const getPhysiciansForHospital = () => {
        // Return physicians loaded from API
        return physicians;
    }

    // Helper function to get diagnosis options from schema
    const getDiagnosisOptions = () => {
        if (!schema?.schema) return [];
        
        // Find the diagnosis field in the schema
        for (const section of schema.schema) {
            for (const field of section.fields) {
                if (field.name === 'diagnosisCode' && field.options) {
                    return field.options;
                }
            }
        }
        return [];
    }

    // Document types based on registration type - using backend field names
    const getDocumentTypes = () => {
        const registrationType = formData.estado || 'Programada';
        
        if (registrationType === 'Programada') {
            return {
                required: [
                    { value: 'scheduling_letter', label: 'Carta de Programación' },
                    { value: 'medical_instructions', label: 'Indicaciones Médicas' },
                    { value: 'insurance_policy', label: 'Póliza' }
                ],
                optional: [
                    { value: 'other', label: 'Otro' }
                ]
            };
        } else {
            return {
                required: [
                    { value: 'insurance_policy', label: 'Póliza' }
                ],
                optional: [
                    { value: 'medical_instructions', label: 'Indicaciones Médicas' },
                    { value: 'accident_notice', label: 'Aviso de Accidente' },
                    { value: 'medical_report', label: 'Informe Médico' },
                    { value: 'other', label: 'Otro' }
                ]
            };
        }
    }

    const handleSaveClick = async () => {
        try {
            setLoading(true)
            await onSave(formData, uploadedFiles) // Llama a la función del padre para persistir datos con archivos
        } catch (error) {
            console.error('Error saving folio:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleBack = () => {
        // En modo readonly, nunca mostrar el modal de cambios sin guardar
        if (readOnly || !hasUnsavedChanges) {
            onBack()
        } else {
            setShowUnsavedDialog(true)
        }
    }

    const handleDiscardChanges = () => {
        // No es necesario restaurar formData = originalData, 
        // ya que al llamar a onBack(), el componente padre (FoliosView) se re-renderiza y 
        // la próxima vez que FolioDetail se monte (si se edita otro folio), se inicializa correctamente.
        setShowUnsavedDialog(false)
        onBack()
    }
    
    // Loading simples se não há dados ainda
    if (!folioDetails && (readOnly || isEditMode)) {
        return (
            <div className="p-6 flex items-center justify-center min-h-96">
                <div className="text-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
                    <div className="text-lg font-medium">Cargando...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            {/* Header - Solo se muestra si showHeader es true */}
            {showHeader && (
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" onClick={handleBack}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Volver a Folios
                        </Button>
                    </div>
                    
                    {((!isCreateMode && !readOnly) || isEditMode) && (
                    <Button 
                        onClick={handleSaveClick} 
                        className="px-6"
                        variant={hasUnsavedChanges ? "default" : "secondary"}
                        disabled={loading}
                    >
                        <Save className="mr-2 h-4 w-4" />
                                {loading ? 'Guardando...' : hasUnsavedChanges ? (isEditMode ? 'Actualizar Folio' : 'Guardar Cambios') : 'Guardado'}
                    </Button>
                    )}
                </div>
            )}

            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <CardTitle className="text-2xl font-bold">
                    {readOnly ? `Folio: ${formData.codigo} (Solo Lectura)` : isEditMode ? `Folio: ${formData.codigo} (Editando)` : isEditing ? `Folio: ${formData.codigo}` : 'Crear Nuevo Folio'}
                </CardTitle>
                <Badge 
                    style={{ 
                        backgroundColor: statusColors[formData.estado]?.bg || 'gray',
                        color: statusColors[formData.estado]?.text || 'white'
                    }} 
                    className="text-sm font-medium uppercase px-3 py-1"
                >
                    {formData.estado}
                </Badge>
            </div>

            <div className={`grid grid-cols-1 gap-6 ${isCreateMode || isEditMode ? 'max-w-7xl mx-auto' : 'lg:grid-cols-3 lg:items-start'}`}>
                <div className={`space-y-6 ${isCreateMode || isEditMode ? '' : 'lg:col-span-2'}`}>
                    <Card>
                    <CardHeader>
                            <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5"/> Tipo de Registro</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-3">
                                <RadioGroup 
                                    value={formData.estado || "Programada"} 
                                    onValueChange={(value) => handleInputChange('estado', value as Folio['estado'])} 
                                    disabled={readOnly && !isEditMode}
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
                                            } ${readOnly && !isEditMode ? 'cursor-not-allowed opacity-50' : ''}`}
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
                                            } ${readOnly && !isEditMode ? 'cursor-not-allowed opacity-50' : ''}`}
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
                        </div>
                    </CardContent>
                </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><User className="h-5 w-5"/> Información del Paciente</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {readOnly && folioDetails ? (
                        // Vista readonly con datos detallados
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Nombre Completo</Label>
                                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{folioDetails.admissionForm.patient.fullName}</p>
                            </div>
                            <div className="space-y-2">
                                <Label>CURP</Label>
                                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{folioDetails.admissionForm.patient.identification}</p>
                            </div>
                        </div>
                    ) : (
                        // Vista de edición/creación
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="patientFirstName">Primer Nombre *</Label>
                                    <Input 
                                        id="patientFirstName" 
                                        value={(formData as any).patientFirstName || ''} 
                                        onChange={(e) => handleInputChange('patientFirstName', e.target.value)} 
                                        placeholder="Ingresa tu nombre" 
                                        readOnly={readOnly && !isEditMode} 
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="patientMiddleName">Segundo Nombre</Label>
                                    <Input 
                                        id="patientMiddleName" 
                                        value={(formData as any).patientMiddleName || ''} 
                                        onChange={(e) => handleInputChange('patientMiddleName', e.target.value)} 
                                        placeholder="Ingresa tu segundo nombre" 
                                        readOnly={readOnly && !isEditMode} 
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="patientSurname1">Apellido Paterno *</Label>
                                    <Input 
                                        id="patientSurname1" 
                                        value={(formData as any).patientSurname1 || ''} 
                                        onChange={(e) => handleInputChange('patientSurname1', e.target.value)} 
                                        placeholder="Ingresa tu apellido paterno" 
                                        readOnly={readOnly && !isEditMode} 
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="patientSurname2">Apellido Materno *</Label>
                                    <Input 
                                        id="patientSurname2" 
                                        value={(formData as any).patientSurname2 || ''} 
                                        onChange={(e) => handleInputChange('patientSurname2', e.target.value)} 
                                        placeholder="Ingresa tu apellido materno" 
                                        readOnly={readOnly && !isEditMode} 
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
                                    placeholder="Ingresa tu CURP" 
                                    readOnly={readOnly && !isEditMode} 
                                />
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5"/> Información del Seguro</CardTitle>
                        </CardHeader>
                <CardContent className="space-y-4">
                    {readOnly && folioDetails ? (
                        // Vista readonly con datos detallados
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Aseguradora</Label>
                                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{folioDetails.admissionForm.insurance.provider}</p>
                            </div>
                            <div className="space-y-2">
                                <Label>Número de Póliza</Label>
                                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{folioDetails.admissionForm.insurance.policyNumber}</p>
                            </div>
                            <div className="space-y-2">
                                <Label>Tipo de Póliza</Label>
                                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md capitalize">{folioDetails.admissionForm.insurance.policyType}</p>
                            </div>
                        </div>
                    ) : (
                        // Vista de edición/creación
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="insurancePolicyType">Tipo de Póliza *</Label>
                                <Select 
                                    value={(formData as any).insurancePolicyType || 'individual'} 
                                    onValueChange={(value) => handleInputChange('insurancePolicyType', value)} 
                                    disabled={readOnly && !isEditMode}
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
                                        readOnly={readOnly && !isEditMode} 
                                    />
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label htmlFor="insuranceProvider">Aseguradora *</Label>
                                <Select 
                                    value={(formData as any).insuranceProvider || formData.medicalInsurance || ""} 
                                    onValueChange={(value) => {
                                        handleInputChange('insuranceProvider', value);
                                        handleInputChange('medicalInsurance', value);
                                    }} 
                                    disabled={readOnly && !isEditMode}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Seleccione la aseguradora" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-[200px]">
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
                                        <SelectItem value="QUALITAS">Qualitas Salud</SelectItem>
                                        <SelectItem value="OTHER">Otro Seguro</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="policyNumber">Número de Póliza *</Label>
                                <Input 
                                    id="policyNumber" 
                                    value={formData.policyNumber || ''} 
                                    onChange={(e) => handleInputChange('policyNumber', e.target.value)} 
                                    placeholder="Ingresa el número de póliza" 
                                    readOnly={readOnly && !isEditMode} 
                                />
                            </div>
                        </>
                    )}
                </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5"/> Información del Ingreso</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {readOnly && folioDetails ? (
                                // Vista readonly con datos detallados
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Hospital</Label>
                                        <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{folioDetails.admissionForm.admission.hospitalName}</p>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Tipo de Evento</Label>
                                        <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{folioDetails.admissionForm.admission.eventTypeName}</p>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Médico Tratante</Label>
                                        <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{folioDetails.admissionForm.admission.physicianName}</p>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Fecha y Hora de Ingreso</Label>
                                        <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{formatDate(folioDetails.admissionForm.admission.datetime)}</p>
                                    </div>
                                </div>
                            ) : (
                                // Vista de edición/creación
                                <>
                                    <div className="space-y-2">
                                        <Label htmlFor="hospitalCode">Hospital de Ingreso *</Label>
                                        <Select 
                                            value={(formData as any).hospitalCode || ''} 
                                            onValueChange={(value) => {
                                                handleInputChange('hospitalCode', value);
                                                // Also update the display name for backward compatibility
                                                const hospitalName = getHospitalNameByCode(value);
                                                handleInputChange('hospital', hospitalName);
                                            }} 
                                            disabled={readOnly && !isEditMode}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Seleccione el hospital" />
                                            </SelectTrigger>
                                            <SelectContent className="max-h-[200px]">
                                                <SelectItem value="CSPD">Pedregal</SelectItem>
                                                <SelectItem value="CSMT">Metropolitano</SelectItem>
                                                <SelectItem value="CSLM">Lomas</SelectItem>
                                                <SelectItem value="CSLV">Lindavista</SelectItem>
                                                <SelectItem value="CSSM">Santa Mónica</SelectItem>
                                                <SelectItem value="CSCL">Clínica Londres</SelectItem>
                                                <SelectItem value="CSCR">Del Carmen</SelectItem>
                                                <SelectItem value="CSMY">Valle Oriente (Mty)</SelectItem>
                                                <SelectItem value="CSCM">Potosí</SelectItem>
                                                <SelectItem value="CSLN">León</SelectItem>
                                                <SelectItem value="CSPB">Puebla</SelectItem>
                                                <SelectItem value="CSMR">Morelia</SelectItem>
                                                <SelectItem value="CSMC">Mocel</SelectItem>
                                                <SelectItem value="CSMX">México</SelectItem>
                                                <SelectItem value="CSQR">Querétaro</SelectItem>
                                                <SelectItem value="CSTJ">Tijuana</SelectItem>
                                                <SelectItem value="CSVL">Villahermosa</SelectItem>
                                                <SelectItem value="CSAC">Acoxpa</SelectItem>
                                                <SelectItem value="CSQT">Centro Sur</SelectItem>
                                                <SelectItem value="CSSE">Roma</SelectItem>
                                                <SelectItem value="CSUN">Universidad</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <Label htmlFor="eventTypeCode">Tipo de Evento *</Label>
                                        <Select 
                                            value={(formData as any).eventTypeCode || ''} 
                                            onValueChange={(value) => {
                                                handleInputChange('eventTypeCode', value);
                                                // Also update the display name for backward compatibility
                                                const eventName = getEventTypeNameByCode(value);
                                                handleInputChange('specialty', eventName);
                                            }} 
                                            disabled={readOnly && !isEditMode}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Seleccione el tipo de evento" />
                                            </SelectTrigger>
                                            <SelectContent className="max-h-[200px]">
                                                <SelectItem value="EMERGENCY">Emergencia</SelectItem>
                                                <SelectItem value="SCHEDULED_SURGERY">Cirugía Programada</SelectItem>
                                                <SelectItem value="SPECIALIST_CONSULT">Consulta Especializada</SelectItem>
                                                <SelectItem value="HOSPITALIZATION">Hospitalización</SelectItem>
                                                <SelectItem value="OUTPATIENT_PROCEDURE">Procedimiento Ambulatorio</SelectItem>
                                                <SelectItem value="EMERGENCY_DEPARTMENT">Urgencias</SelectItem>
                                                <SelectItem value="OTHER">Otro</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="physicianCode">Médico Tratante *</Label>
                                        <Select 
                                            value={(formData as any).physicianCode || ''} 
                                            onValueChange={(value) => handleInputChange('physicianCode', value)} 
                                            disabled={readOnly && !isEditMode || !(formData as any).hospitalCode}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder={
                                                    !(formData as any).hospitalCode 
                                                        ? "Primero seleccione un hospital" 
                                                        : "Seleccione el médico tratante"
                                                } />
                                            </SelectTrigger>
                                            <SelectContent className="max-h-[200px]">
                                                {!(formData as any).hospitalCode ? (
                                                    <SelectItem value="no-hospital" disabled>
                                                        Seleccione un hospital primero
                                                    </SelectItem>
                                                ) : (
                                                    getPhysiciansForHospital().map((physician) => (
                                                        <SelectItem key={physician.value} value={physician.value}>
                                                            {physician.label}
                                                        </SelectItem>
                                                    ))
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="admissionDatetime">Fecha y Hora de Ingreso *</Label>
                                        <Input 
                                            id="admissionDatetime" 
                                            type="datetime-local" 
                                            value={(formData as any).admissionDatetime || formData.admissionDate || ''} 
                                            onChange={(e) => {
                                                handleInputChange('admissionDatetime', e.target.value);
                                                handleInputChange('admissionDate', e.target.value);
                                            }} 
                                            readOnly={readOnly && !isEditMode}
                                            min={new Date().toISOString().slice(0, 16)}
                                        />
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Stethoscope className="h-5 w-5"/> Información Médica</CardTitle>
                        </CardHeader>
                <CardContent className="space-y-4">
                    {readOnly && folioDetails ? (
                        // Vista readonly con datos detallados
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Diagnóstico</Label>
                                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                                    {(() => {
                                        console.log('🔍 Medical data from backend:', folioDetails.admissionForm.medical);
                                        console.log('🔍 Diagnosis Name:', folioDetails.admissionForm.medical.diagnosisName);
                                        console.log('🔍 Treatment Name:', folioDetails.admissionForm.medical.treatmentName);
                                        return folioDetails.admissionForm.medical.diagnosisName;
                                    })()}
                                </p>
                            </div>
                            <div className="space-y-2">
                                <Label>Tratamiento</Label>
                                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{folioDetails.admissionForm.medical.treatmentName}</p>
                            </div>
                            {folioDetails.admissionForm.medical.observations && (
                                <div className="space-y-2 md:col-span-2">
                                    <Label>Observaciones</Label>
                                    <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{folioDetails.admissionForm.medical.observations}</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        // Vista de edición/creación
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="tratamiento">Tratamiento *</Label>
                                <Select value={formData.tratamiento || ""} onValueChange={(value) => handleInputChange('tratamiento', value)} disabled={readOnly && !isEditMode}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Seleccione el tratamiento" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-[200px]">
                                        <SelectItem value="Medicamento Oral">Medicamento Oral</SelectItem>
                                        <SelectItem value="Cirugía">Cirugía</SelectItem>
                                        <SelectItem value="Abdominoplastia">Abdominoplastia</SelectItem>
                                        <SelectItem value="Ablacion Con Cateter Y Tejidos Del Corazon">Ablacion Con Cateter Y Tejidos Del Corazon</SelectItem>
                                        <SelectItem value="Ablacion Bilateral Safena Por Radiofrecuencia">Ablacion Bilateral Safena Por Radiofrecuencia</SelectItem>
                                        <SelectItem value="Ablacion De Condilomas Genitales">Ablacion De Condilomas Genitales</SelectItem>
                                        <SelectItem value="Ablacion Laser Bajo Sedacion">Ablacion Laser Bajo Sedacion</SelectItem>
                                        <SelectItem value="Ablacion Laser De Cervix">Ablacion Laser De Cervix</SelectItem>
                                        <SelectItem value="Ablacion Safena Por Radiofrecuencia Derecha">Ablacion Safena Por Radiofrecuencia Derecha</SelectItem>
                                        <SelectItem value="Ablacion Safena Por Radiofrecuencia Izquierda">Ablacion Safena Por Radiofrecuencia Izquierda</SelectItem>
                                        <SelectItem value="Fisioterapia">Fisioterapia</SelectItem>
                                        <SelectItem value="Quimioterapia">Quimioterapia</SelectItem>
                                        <SelectItem value="Radioterapia">Radioterapia</SelectItem>
                                        <SelectItem value="Terapia Física">Terapia Física</SelectItem>
                                        <SelectItem value="Tratamiento Conservador">Tratamiento Conservador</SelectItem>
                                        <SelectItem value="Observación">Observación</SelectItem>
                                        <SelectItem value="Rehabilitación">Rehabilitación</SelectItem>
                                        <SelectItem value="Tratamiento Paliativo">Tratamiento Paliativo</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="diagnostico">Diagnóstico *</Label>
                                <Select value={formData.diagnostico || ""} onValueChange={(value) => handleInputChange('diagnostico', value)} disabled={readOnly && !isEditMode}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Seleccione el diagnóstico" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-[200px]">
                                        {(() => {
                                            const diagnosisOptions = getDiagnosisOptions();
                                            console.log('🔍 Diagnosis options from schema:', diagnosisOptions);
                                            console.log('🔍 Current formData.diagnostico:', formData.diagnostico);
                                            
                                            // Always include common diagnoses as options, plus schema options if available
                                            const commonDiagnoses = [
                                                { value: 'Hipertensión', label: 'Hipertensión' },
                                                { value: 'Amigdalitis', label: 'Amigdalitis' },
                                                { value: 'Accidente cerebrovascular isquémico', label: 'Accidente cerebrovascular isquémico' },
                                                { value: 'Diabetes Mellitus', label: 'Diabetes Mellitus' },
                                                { value: 'Infarto Agudo de Miocardio', label: 'Infarto Agudo de Miocardio' },
                                                { value: 'Neumonía', label: 'Neumonía' },
                                                { value: 'Fractura', label: 'Fractura' },
                                                { value: 'Apendicitis Aguda', label: 'Apendicitis Aguda' },
                                                { value: 'Colecistitis', label: 'Colecistitis' },
                                                { value: 'Gastritis', label: 'Gastritis' },
                                                { value: 'Migraña', label: 'Migraña' },
                                                { value: 'Artritis', label: 'Artritis' },
                                                { value: 'Asma', label: 'Asma' },
                                                { value: 'Bronquitis', label: 'Bronquitis' },
                                                { value: 'Cardiopatía Isquémica', label: 'Cardiopatía Isquémica' },
                                                { value: 'Insuficiencia Cardíaca', label: 'Insuficiencia Cardíaca' },
                                                { value: 'Arritmia Cardíaca', label: 'Arritmia Cardíaca' },
                                                { value: 'Cáncer de Mama', label: 'Cáncer de Mama' },
                                                { value: 'Cáncer de Próstata', label: 'Cáncer de Próstata' },
                                                { value: 'Cáncer de Pulmón', label: 'Cáncer de Pulmón' },
                                                { value: 'Cáncer de Colon', label: 'Cáncer de Colon' },
                                                { value: 'Cáncer de Estómago', label: 'Cáncer de Estómago' },
                                                { value: 'Cáncer de Hígado', label: 'Cáncer de Hígado' },
                                                { value: 'Cáncer de Páncreas', label: 'Cáncer de Páncreas' },
                                                { value: 'Cáncer de Riñón', label: 'Cáncer de Riñón' },
                                                { value: 'Cáncer de Vejiga', label: 'Cáncer de Vejiga' },
                                                { value: 'Cáncer de Ovario', label: 'Cáncer de Ovario' },
                                                { value: 'Cáncer de Cuello Uterino', label: 'Cáncer de Cuello Uterino' },
                                                { value: 'Cáncer de Endometrio', label: 'Cáncer de Endometrio' },
                                                { value: 'Cáncer de Testículo', label: 'Cáncer de Testículo' },
                                                { value: 'Cáncer de Tiroides', label: 'Cáncer de Tiroides' },
                                                { value: 'Cáncer de Cerebro', label: 'Cáncer de Cerebro' },
                                                { value: 'Cáncer de Esófago', label: 'Cáncer de Esófago' },
                                                { value: 'Cáncer de Laringe', label: 'Cáncer de Laringe' },
                                                { value: 'Cáncer de Boca', label: 'Cáncer de Boca' },
                                                { value: 'Cáncer de Piel', label: 'Cáncer de Piel' },
                                                { value: 'Leucemia', label: 'Leucemia' },
                                                { value: 'Linfoma', label: 'Linfoma' },
                                                { value: 'Mieloma Múltiple', label: 'Mieloma Múltiple' },
                                                { value: 'Sarcoma', label: 'Sarcoma' },
                                                { value: 'Enfermedad de Parkinson', label: 'Enfermedad de Parkinson' },
                                                { value: 'Alzheimer', label: 'Alzheimer' },
                                                { value: 'Epilepsia', label: 'Epilepsia' },
                                                { value: 'Esclerosis Múltiple', label: 'Esclerosis Múltiple' },
                                                { value: 'Depresión', label: 'Depresión' },
                                                { value: 'Ansiedad', label: 'Ansiedad' },
                                                { value: 'Esquizofrenia', label: 'Esquizofrenia' },
                                                { value: 'Trastorno Bipolar', label: 'Trastorno Bipolar' },
                                                { value: 'Insuficiencia Renal', label: 'Insuficiencia Renal' },
                                                { value: 'Cálculos Renales', label: 'Cálculos Renales' },
                                                { value: 'Infección Urinaria', label: 'Infección Urinaria' },
                                                { value: 'Hepatitis', label: 'Hepatitis' },
                                                { value: 'Cirrosis Hepática', label: 'Cirrosis Hepática' },
                                                { value: 'Enfermedad de Crohn', label: 'Enfermedad de Crohn' },
                                                { value: 'Colitis Ulcerosa', label: 'Colitis Ulcerosa' },
                                                { value: 'Síndrome del Intestino Irritable', label: 'Síndrome del Intestino Irritable' },
                                                { value: 'Úlcera Péptica', label: 'Úlcera Péptica' },
                                                { value: 'Reflujo Gastroesofágico', label: 'Reflujo Gastroesofágico' },
                                                { value: 'Enfermedad Celíaca', label: 'Enfermedad Celíaca' },
                                                { value: 'Osteoporosis', label: 'Osteoporosis' },
                                                { value: 'Artrosis', label: 'Artrosis' },
                                                { value: 'Fibromialgia', label: 'Fibromialgia' },
                                                { value: 'Lupus Eritematoso', label: 'Lupus Eritematoso' },
                                                { value: 'Artritis Reumatoide', label: 'Artritis Reumatoide' },
                                                { value: 'Psoriasis', label: 'Psoriasis' },
                                                { value: 'Dermatitis', label: 'Dermatitis' },
                                                { value: 'Eccema', label: 'Eccema' },
                                                { value: 'Vitiligo', label: 'Vitiligo' },
                                                { value: 'Acné', label: 'Acné' },
                                                { value: 'Rosácea', label: 'Rosácea' },
                                                { value: 'Alopecia', label: 'Alopecia' },
                                                { value: 'Urticaria', label: 'Urticaria' },
                                                { value: 'Angioedema', label: 'Angioedema' },
                                                { value: 'Shock Anafiláctico', label: 'Shock Anafiláctico' },
                                                { value: 'Anemia', label: 'Anemia' },
                                                { value: 'Leucemia Aguda', label: 'Leucemia Aguda' },
                                                { value: 'Leucemia Crónica', label: 'Leucemia Crónica' },
                                                { value: 'Trombosis', label: 'Trombosis' },
                                                { value: 'Embolia Pulmonar', label: 'Embolia Pulmonar' },
                                                { value: 'Aneurisma', label: 'Aneurisma' },
                                                { value: 'Varices', label: 'Varices' },
                                                { value: 'Tromboflebitis', label: 'Tromboflebitis' },
                                                { value: 'Enfermedad Arterial Periférica', label: 'Enfermedad Arterial Periférica' },
                                                { value: 'Aterosclerosis', label: 'Aterosclerosis' },
                                                { value: 'Hipercolesterolemia', label: 'Hipercolesterolemia' },
                                                { value: 'Hipertrigliceridemia', label: 'Hipertrigliceridemia' },
                                                { value: 'Obesidad', label: 'Obesidad' },
                                                { value: 'Sobrepeso', label: 'Sobrepeso' },
                                                { value: 'Desnutrición', label: 'Desnutrición' },
                                                { value: 'Anorexia', label: 'Anorexia' },
                                                { value: 'Bulimia', label: 'Bulimia' },
                                                { value: 'Trastorno Alimentario', label: 'Trastorno Alimentario' },
                                                { value: 'Intoxicación Alimentaria', label: 'Intoxicación Alimentaria' },
                                                { value: 'Alergia Alimentaria', label: 'Alergia Alimentaria' },
                                                { value: 'Intolerancia a la Lactosa', label: 'Intolerancia a la Lactosa' },
                                                { value: 'Intolerancia al Gluten', label: 'Intolerancia al Gluten' },
                                                { value: 'Síndrome Metabólico', label: 'Síndrome Metabólico' },
                                                { value: 'Hipotiroidismo', label: 'Hipotiroidismo' },
                                                { value: 'Hipertiroidismo', label: 'Hipertiroidismo' },
                                                { value: 'Bocio', label: 'Bocio' },
                                                { value: 'Nódulo Tiroideo', label: 'Nódulo Tiroideo' },
                                                { value: 'Cáncer de Tiroides', label: 'Cáncer de Tiroides' },
                                                { value: 'Enfermedad de Graves', label: 'Enfermedad de Graves' },
                                                { value: 'Tiroiditis', label: 'Tiroiditis' },
                                                { value: 'Diabetes Tipo 1', label: 'Diabetes Tipo 1' },
                                                { value: 'Diabetes Tipo 2', label: 'Diabetes Tipo 2' },
                                                { value: 'Diabetes Gestacional', label: 'Diabetes Gestacional' },
                                                { value: 'Prediabetes', label: 'Prediabetes' },
                                                { value: 'Resistencia a la Insulina', label: 'Resistencia a la Insulina' },
                                                { value: 'Síndrome de Ovario Poliquístico', label: 'Síndrome de Ovario Poliquístico' },
                                                { value: 'Endometriosis', label: 'Endometriosis' },
                                                { value: 'Miomas Uterinos', label: 'Miomas Uterinos' },
                                                { value: 'Síndrome Premenstrual', label: 'Síndrome Premenstrual' },
                                                { value: 'Menopausia', label: 'Menopausia' },
                                                { value: 'Andropausia', label: 'Andropausia' },
                                                { value: 'Disfunción Eréctil', label: 'Disfunción Eréctil' },
                                                { value: 'Infertilidad', label: 'Infertilidad' },
                                                { value: 'Embarazo Ectópico', label: 'Embarazo Ectópico' },
                                                { value: 'Aborto Espontáneo', label: 'Aborto Espontáneo' },
                                                { value: 'Preeclampsia', label: 'Preeclampsia' },
                                                { value: 'Eclampsia', label: 'Eclampsia' },
                                                { value: 'Placenta Previa', label: 'Placenta Previa' },
                                                { value: 'Desprendimiento de Placenta', label: 'Desprendimiento de Placenta' },
                                                { value: 'Parto Prematuro', label: 'Parto Prematuro' },
                                                { value: 'Cesárea', label: 'Cesárea' },
                                                { value: 'Parto Natural', label: 'Parto Natural' },
                                                { value: 'Episiotomía', label: 'Episiotomía' },
                                                { value: 'Laceración Perineal', label: 'Laceración Perineal' },
                                                { value: 'Hemorragia Postparto', label: 'Hemorragia Postparto' },
                                                { value: 'Infección Postparto', label: 'Infección Postparto' },
                                                { value: 'Depresión Postparto', label: 'Depresión Postparto' },
                                                { value: 'Mastitis', label: 'Mastitis' },
                                                { value: 'Absceso Mamario', label: 'Absceso Mamario' },
                                                { value: 'Quiste Mamario', label: 'Quiste Mamario' },
                                                { value: 'Fibroadenoma Mamario', label: 'Fibroadenoma Mamario' },
                                                { value: 'Galactorrea', label: 'Galactorrea' },
                                                { value: 'Ginecomastia', label: 'Ginecomastia' },
                                                { value: 'Criptorquidia', label: 'Criptorquidia' },
                                                { value: 'Hidrocele', label: 'Hidrocele' },
                                                { value: 'Varicocele', label: 'Varicocele' },
                                                { value: 'Torsión Testicular', label: 'Torsión Testicular' },
                                                { value: 'Epididimitis', label: 'Epididimitis' },
                                                { value: 'Orquitis', label: 'Orquitis' },
                                                { value: 'Prostatitis', label: 'Prostatitis' },
                                                { value: 'Hiperplasia Prostática Benigna', label: 'Hiperplasia Prostática Benigna' },
                                                { value: 'Cálculos Prostáticos', label: 'Cálculos Prostáticos' },
                                                { value: 'Absceso Prostático', label: 'Absceso Prostático' },
                                                { value: 'Fístula Rectal', label: 'Fístula Rectal' },
                                                { value: 'Fisura Anal', label: 'Fisura Anal' },
                                                { value: 'Hemorroides', label: 'Hemorroides' },
                                                { value: 'Pólipos Rectales', label: 'Pólipos Rectales' },
                                                { value: 'Diverticulitis', label: 'Diverticulitis' },
                                                { value: 'Diverticulosis', label: 'Diverticulosis' },
                                                { value: 'Obstrucción Intestinal', label: 'Obstrucción Intestinal' },
                                                { value: 'Ileo Paralítico', label: 'Ileo Paralítico' },
                                                { value: 'Peritonitis', label: 'Peritonitis' },
                                                { value: 'Absceso Intraabdominal', label: 'Absceso Intraabdominal' },
                                                { value: 'Adherencias Intraabdominales', label: 'Adherencias Intraabdominales' },
                                                { value: 'Hernia Inguinal', label: 'Hernia Inguinal' },
                                                { value: 'Hernia Umbilical', label: 'Hernia Umbilical' },
                                                { value: 'Hernia Hiatal', label: 'Hernia Hiatal' },
                                                { value: 'Hernia Diafragmática', label: 'Hernia Diafragmática' },
                                                { value: 'Hernia Incisional', label: 'Hernia Incisional' },
                                                { value: 'Hernia Femoral', label: 'Hernia Femoral' },
                                                { value: 'Hernia Ventral', label: 'Hernia Ventral' },
                                                { value: 'Hernia Lumbar', label: 'Hernia Lumbar' },
                                                { value: 'Hernia Epigástrica', label: 'Hernia Epigástrica' },
                                                { value: 'Hernia Espigeliana', label: 'Hernia Espigeliana' },
                                                { value: 'Hernia de Richter', label: 'Hernia de Richter' },
                                                { value: 'Hernia Estrangulada', label: 'Hernia Estrangulada' },
                                                { value: 'Hernia Reducible', label: 'Hernia Reducible' },
                                                { value: 'Hernia Irreducible', label: 'Hernia Irreducible' },
                                                { value: 'Hernia Obstruida', label: 'Hernia Obstruida' },
                                                { value: 'Hernia Incarcerada', label: 'Hernia Incarcerada' },
                                                { value: 'Hernia Complicada', label: 'Hernia Complicada' },
                                                { value: 'Hernia Simple', label: 'Hernia Simple' },
                                                { value: 'Hernia Compleja', label: 'Hernia Compleja' },
                                                { value: 'Hernia Gigante', label: 'Hernia Gigante' },
                                                { value: 'Hernia Recidivante', label: 'Hernia Recidivante' },
                                                { value: 'Hernia Bilateral', label: 'Hernia Bilateral' },
                                                { value: 'Hernia Unilateral', label: 'Hernia Unilateral' },
                                                { value: 'Hernia Congénita', label: 'Hernia Congénita' },
                                                { value: 'Hernia Adquirida', label: 'Hernia Adquirida' },
                                                { value: 'Hernia Traumática', label: 'Hernia Traumática' },
                                                { value: 'Hernia Postoperatoria', label: 'Hernia Postoperatoria' },
                                                { value: 'Hernia Recurrente', label: 'Hernia Recurrente' },
                                                { value: 'Hernia Primaria', label: 'Hernia Primaria' },
                                                { value: 'Hernia Secundaria', label: 'Hernia Secundaria' },
                                                { value: 'Hernia Múltiple', label: 'Hernia Múltiple' },
                                                { value: 'Hernia Única', label: 'Hernia Única' },
                                                { value: 'Hernia Asintomática', label: 'Hernia Asintomática' },
                                                { value: 'Hernia Sintomática', label: 'Hernia Sintomática' },
                                                { value: 'Hernia Dolorosa', label: 'Hernia Dolorosa' },
                                                { value: 'Hernia Indolora', label: 'Hernia Indolora' },
                                                { value: 'Hernia Visible', label: 'Hernia Visible' },
                                                { value: 'Hernia Ocultada', label: 'Hernia Ocultada' },
                                                { value: 'Hernia Palpable', label: 'Hernia Palpable' },
                                                { value: 'Hernia No Palpable', label: 'Hernia No Palpable' },
                                                { value: 'Hernia Reducible Manualmente', label: 'Hernia Reducible Manualmente' },
                                                { value: 'Hernia No Reducible', label: 'Hernia No Reducible' },
                                                { value: 'Hernia Espontáneamente Reducible', label: 'Hernia Espontáneamente Reducible' },
                                                { value: 'Hernia Forzadamente Reducible', label: 'Hernia Forzadamente Reducible' },
                                                { value: 'Hernia Totalmente Reducible', label: 'Hernia Totalmente Reducible' },
                                                { value: 'Hernia Parcialmente Reducible', label: 'Hernia Parcialmente Reducible' },
                                                { value: 'Hernia Completamente Reducible', label: 'Hernia Completamente Reducible' },
                                                { value: 'Hernia Incompletamente Reducible', label: 'Hernia Incompletamente Reducible' },
                                                { value: 'Hernia Fácilmente Reducible', label: 'Hernia Fácilmente Reducible' },
                                                { value: 'Hernia Difícilmente Reducible', label: 'Hernia Difícilmente Reducible' },
                                                { value: 'Hernia Imposiblemente Reducible', label: 'Hernia Imposiblemente Reducible' },
                                                { value: 'Hernia Reducible con Esfuerzo', label: 'Hernia Reducible con Esfuerzo' },
                                                { value: 'Hernia Reducible sin Esfuerzo', label: 'Hernia Reducible sin Esfuerzo' },
                                                { value: 'Hernia Reducible con Dolor', label: 'Hernia Reducible con Dolor' },
                                                { value: 'Hernia Reducible sin Dolor', label: 'Hernia Reducible sin Dolor' },
                                                { value: 'Hernia Reducible con Náuseas', label: 'Hernia Reducible con Náuseas' },
                                                { value: 'Hernia Reducible sin Náuseas', label: 'Hernia Reducible sin Náuseas' },
                                                { value: 'Hernia Reducible con Vómitos', label: 'Hernia Reducible con Vómitos' },
                                                { value: 'Hernia Reducible sin Vómitos', label: 'Hernia Reducible sin Vómitos' },
                                                { value: 'Hernia Reducible con Distensión', label: 'Hernia Reducible con Distensión' },
                                                { value: 'Hernia Reducible sin Distensión', label: 'Hernia Reducible sin Distensión' },
                                                { value: 'Hernia Reducible con Constipación', label: 'Hernia Reducible con Constipación' },
                                                { value: 'Hernia Reducible sin Constipación', label: 'Hernia Reducible sin Constipación' },
                                                { value: 'Hernia Reducible con Diarrea', label: 'Hernia Reducible con Diarrea' },
                                                { value: 'Hernia Reducible sin Diarrea', label: 'Hernia Reducible sin Diarrea' },
                                                { value: 'Hernia Reducible con Fiebre', label: 'Hernia Reducible con Fiebre' },
                                                { value: 'Hernia Reducible sin Fiebre', label: 'Hernia Reducible sin Fiebre' },
                                                { value: 'Hernia Reducible con Taquicardia', label: 'Hernia Reducible con Taquicardia' },
                                                { value: 'Hernia Reducible sin Taquicardia', label: 'Hernia Reducible sin Taquicardia' },
                                                { value: 'Hernia Reducible con Hipotensión', label: 'Hernia Reducible con Hipotensión' },
                                                { value: 'Hernia Reducible sin Hipotensión', label: 'Hernia Reducible sin Hipotensión' },
                                                { value: 'Hernia Reducible con Shock', label: 'Hernia Reducible con Shock' },
                                                { value: 'Hernia Reducible sin Shock', label: 'Hernia Reducible sin Shock' },
                                                { value: 'Hernia Reducible con Peritonitis', label: 'Hernia Reducible con Peritonitis' },
                                                { value: 'Hernia Reducible sin Peritonitis', label: 'Hernia Reducible sin Peritonitis' },
                                                { value: 'Hernia Reducible con Sepsis', label: 'Hernia Reducible con Sepsis' },
                                                { value: 'Hernia Reducible sin Sepsis', label: 'Hernia Reducible sin Sepsis' },
                                                { value: 'Hernia Reducible con Muerte', label: 'Hernia Reducible con Muerte' },
                                                { value: 'Hernia Reducible sin Muerte', label: 'Hernia Reducible sin Muerte' },
                                                { value: 'Otro', label: 'Otro' }
                                            ];
                                            
                                            const allOptions = [
                                                ...diagnosisOptions,
                                                // Add common diagnoses if they're not already in schema
                                                ...commonDiagnoses.filter(common => 
                                                    !diagnosisOptions.find(schema => schema.value === common.value)
                                                )
                                            ];
                                            
                                            if (allOptions.length > 0) {
                                                return allOptions.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                                ));
                                            } else {
                                                return (
                                            <>
                                                <SelectItem value="Hipertensión Arterial">Hipertensión Arterial</SelectItem>
                                                        <SelectItem value="Hipertensión">Hipertensión</SelectItem>
                                                        <SelectItem value="Amigdalitis">Amigdalitis</SelectItem>
                                                <SelectItem value="Diabetes Mellitus">Diabetes Mellitus</SelectItem>
                                                <SelectItem value="Infarto Agudo de Miocardio">Infarto Agudo de Miocardio</SelectItem>
                                                <SelectItem value="Accidente Cerebrovascular">Accidente Cerebrovascular</SelectItem>
                                                <SelectItem value="Neumonía">Neumonía</SelectItem>
                                                <SelectItem value="Fractura">Fractura</SelectItem>
                                                <SelectItem value="Apendicitis Aguda">Apendicitis Aguda</SelectItem>
                                                <SelectItem value="Colecistitis">Colecistitis</SelectItem>
                                                <SelectItem value="Gastritis">Gastritis</SelectItem>
                                                <SelectItem value="Migraña">Migraña</SelectItem>
                                                <SelectItem value="Artritis">Artritis</SelectItem>
                                                <SelectItem value="Asma">Asma</SelectItem>
                                                <SelectItem value="Bronquitis">Bronquitis</SelectItem>
                                                <SelectItem value="Otro">Otro</SelectItem>
                                            </>
                                                );
                                            }
                                        })()}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="observaciones">Observaciones *</Label>
                                <Textarea id="observaciones" value={formData.observaciones} onChange={(e) => handleInputChange('observaciones', e.target.value)} placeholder="Observaciones médicas adicionales" readOnly={readOnly && !isEditMode} />
                            </div>
                        </>
                    )}
                </CardContent>
                    </Card>

                    {/* Documentos en columna izquierda solo para modo crear */}
                    {isCreateMode && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5"/> Documentos</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-4">
                                    {/* Documentos Obligatorios */}
                                    <div className="space-y-3">
                                        <Label className="text-sm font-medium text-gray-700">Documentos Obligatorios:</Label>
                                        <div className="grid grid-cols-1 gap-3">
                                            {getDocumentTypes().required.map((docType) => {
                                                const hasFile = uploadedFiles.some(f => f.type === docType.value);
                                                return (
                                                    <div key={docType.value} className="space-y-2">
                                                        <div className="flex items-center justify-between">
                                                            <Label className="text-sm font-medium">
                                                                {docType.label} *
                                                            </Label>
                                                            {hasFile && (
                                                                <div className="flex items-center text-green-600">
                                                                    <CheckCircle className="h-4 w-4 mr-1" />
                                                                    <span className="text-xs">Adjuntado</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className={`border-2 border-dashed rounded-lg p-4 text-center ${
                                                            hasFile ? 'border-green-300 bg-green-50' : 'border-gray-300'
                                                        }`}>
                                                            {hasFile ? (
                                                                <div className="space-y-2">
                                                                    <CheckCircle className="h-6 w-6 mx-auto text-green-600 mb-2" />
                                                                    <p className="text-sm text-green-700 font-medium">{docType.label}</p>
                                                                    <div className="text-xs text-green-600">
                                                                        {uploadedFiles.find(f => f.type === docType.value)?.name}
                                                                    </div>
                                                                    <Button 
                                                                        variant="outline" 
                                                                        size="sm"
                                                                        onClick={() => {
                                                                            const input = document.getElementById(`file-${docType.value}`) as HTMLInputElement;
                                                                            if (input) {
                                                                                input.click();
                                                                            }
                                                                        }}
                                                                        className="text-green-700 border-green-300 hover:bg-green-100"
                                                                    >
                                                                        Cambiar Archivo
                                                                    </Button>
                                                                </div>
                                                            ) : (
                                                                <div>
                                                                    <FileText className="h-6 w-6 mx-auto text-gray-400 mb-2" />
                                                                    <p className="text-sm text-gray-600 mb-2">{docType.label}</p>
                                                                    <input
                                                                        type="file"
                                                                        id={`file-${docType.value}`}
                                                                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                                                        className="hidden"
                                                                        onChange={(e) => handleSpecificFileUpload(e, docType.value)}
                                                                    />
                                                                    <Button 
                                                                        variant="outline" 
                                                                        size="sm"
                                                                        onClick={() => {
                                                                            const input = document.getElementById(`file-${docType.value}`) as HTMLInputElement;
                                                                            if (input) {
                                                                                input.click();
                                                                            }
                                                                        }}
                                                                    >
                                                                        Seleccionar Archivo
                                                                    </Button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Documentos Opcionales */}
                                    {getDocumentTypes().optional.length > 0 && (
                                        <div className="space-y-3">
                                            <Label className="text-sm font-medium text-gray-700">Documentos Opcionales:</Label>
                                            <div className="grid grid-cols-1 gap-3">
                                                {getDocumentTypes().optional.map((docType) => {
                                                    const hasFile = uploadedFiles.some(f => f.type === docType.value);
                                                    return (
                                                        <div key={docType.value} className="space-y-2">
                                                            <div className="flex items-center justify-between">
                                                                <Label className="text-sm font-medium">
                                                                    {docType.label}
                                                                </Label>
                                                                {hasFile && (
                                                                    <div className="flex items-center text-green-600">
                                                                        <CheckCircle className="h-4 w-4 mr-1" />
                                                                        <span className="text-xs">Adjuntado</span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className={`border-2 border-dashed rounded-lg p-4 text-center ${
                                                                hasFile ? 'border-green-300 bg-green-50' : 'border-gray-300'
                                                            }`}>
                                                                {hasFile ? (
                                                                    <div className="space-y-2">
                                                                        <CheckCircle className="h-6 w-6 mx-auto text-green-600 mb-2" />
                                                                        <p className="text-sm text-green-700 font-medium">{docType.label}</p>
                                                                        <div className="text-xs text-green-600">
                                                                            {uploadedFiles.find(f => f.type === docType.value)?.name}
                                                                        </div>
                                                                        <Button 
                                                                            variant="outline" 
                                                                            size="sm"
                                                                            onClick={() => {
                                                                                const input = document.getElementById(`file-${docType.value}`) as HTMLInputElement;
                                                                                if (input) {
                                                                                    input.click();
                                                                                }
                                                                            }}
                                                                            className="text-green-700 border-green-300 hover:bg-green-100"
                                                                        >
                                                                            Cambiar Archivo
                                                                        </Button>
                                                                    </div>
                                                                ) : (
                                                                    <div>
                                                                        <FileText className="h-6 w-6 mx-auto text-gray-400 mb-2" />
                                                                        <p className="text-sm text-gray-600 mb-2">{docType.label}</p>
                                                                        <input
                                                                            type="file"
                                                                            id={`file-${docType.value}`}
                                                                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                                                            className="hidden"
                                                                            onChange={(e) => handleSpecificFileUpload(e, docType.value)}
                                                                        />
                                                                        <Button 
                                                                            variant="outline" 
                                                                            size="sm"
                                                                            onClick={() => {
                                                                                const input = document.getElementById(`file-${docType.value}`) as HTMLInputElement;
                                                                                if (input) {
                                                                                    input.click();
                                                                                }
                                                                            }}
                                                                        >
                                                                            Seleccionar Archivo
                                                                        </Button>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                </div>
                            </CardContent>
                        </Card>
                    )}

            </div>
            
                {!isCreateMode && (
                    <div className="lg:col-span-1 flex flex-col h-full">
                        {/* Timeline solo en modo vista (no edición) */}
                        {!isEditMode && (
                            <Card className="h-fit mb-6">
                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2"><Clock className="h-4 w-4"/> Timeline de Eventos</CardTitle>
                </CardHeader>
                                <CardContent>
                                    <div className="relative">
                                        <div className="absolute left-6 top-0 bottom-0 w-px bg-gray-300"></div>
                                        
                                        <div className="space-y-6">
                                            {(folioDetails?.timeline?.items?.length || 0) > 0 ? (
                                                folioDetails?.timeline?.items?.map((event, index) => (
                                                    <div key={event.id} className="flex gap-4 relative items-center">
                                                        <div className="flex flex-col items-center">
                                                            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-200 relative z-10">
                                                                {index === 0 && <ClipboardCheck className="h-5 w-5 text-blue-600" />}
                                                                {index === 1 && <LogIn className="h-5 w-5 text-green-600" />}
                                                                {index === 2 && <ArrowRight className="h-5 w-5 text-blue-600" />}
                                                                {index === 3 && <Bed className="h-5 w-5 text-purple-600" />}
                                                                {index > 3 && <Clock className="h-5 w-5 text-gray-600" />}
                                                            </div>
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
                                                                <h4 className="font-semibold text-gray-900 mb-1">{event.title}</h4>
                                                                <p className="text-sm text-gray-600 mb-2">{formatDate(event.eventTime)}</p>
                                                                <p className="text-sm text-gray-500 mb-2">Por: {event.performedBy}</p>
                                                                {event.description && (
                                                                    <p className="text-sm text-gray-700">{event.description}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="flex gap-4 relative items-center">
                                                    <div className="flex flex-col items-center">
                                                        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-200 relative z-10">
                                                            <ClipboardCheck className="h-5 w-5 text-blue-600" />
                                                        </div>
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
                                                            <h4 className="font-semibold text-gray-900 mb-1">Registro de nuevo folio</h4>
                                                            <p className="text-sm text-gray-600 mb-2">{formatDate(folio?.fechaRegistro || '')}</p>
                                                            <p className="text-sm text-gray-500 mb-2">Por: {user?.name || 'Usuario'}</p>
                                                            <p className="text-sm text-gray-700">Folio {folio?.codigo || 'N/A'} creado</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                    </div>
                    </div>
                </CardContent>
            </Card>
                        )}

                        {/* Documents section */}
                        {(folioDetails?.documents?.admission?.length || 0) > 0 && (
                            <Card className="h-fit">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <FileText className="h-4 w-4" />
                                        Documentos ({folioDetails?.documents?.admission?.length || 0})
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {folioDetails?.documents?.admission?.map((doc) => (
                                            <div key={doc.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg bg-white">
                                                <div className="flex items-center gap-4">
                                                    <span className="text-3xl">{getFileIcon(doc.mimeType)}</span>
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900">{doc.label}</p>
                                                        <p className="text-xs text-gray-500">
                                                            {doc.originalName} • {formatFileSize(doc.size)}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm" 
                                                        className="text-gray-600 hover:text-gray-900"
                                                        onClick={() => handleViewDocument(doc)}
                                                    >
                                                        <Eye className="h-4 w-4 mr-1" />
                                                        Ver
                                                    </Button>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm" 
                                                        className="text-gray-600 hover:text-gray-900"
                                                        onClick={() => handleDownloadDocument(doc)}
                                                    >
                                                        <Download className="h-4 w-4 mr-1" />
                                                        Descargar
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                    </div>
                )}
               
            </div>
            
            {isCreateMode && !readOnly && !isEditMode && (
                <div className="max-w-7xl mx-auto mt-6">
                    <div className="flex justify-center">
                        <Button 
                            onClick={handleSaveClick} 
                            className="w-full px-8 py-3 text-lg"
                            variant="default"
                            disabled={loading || !isFormValid()}
                        >
                            {loading ? 'Creando...' : 'Crear Folio'}
                        </Button>
                    </div>
                </div>
            )}
                       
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
                        <AlertDialogAction onClick={handleDiscardChanges} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Descartar Cambios
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Modal para visualizar archivos */}
            <FileViewerModal
                document={selectedDocument}
                isOpen={isFileModalOpen}
                onClose={closeFileModal}
            />
        </div>
    )
});

// Agregar displayName para debugging
FolioDetail.displayName = 'FolioDetail';

// Helper functions for code mapping
function getHospitalNameByCode(code: string): string {
    const hospitalMap: { [key: string]: string } = {
        'CSPD': 'Pedregal',
        'CSMT': 'Metropolitano',
        'CSLM': 'Lomas',
        'CSLV': 'Lindavista',
        'CSSM': 'Santa Mónica',
        'CSCL': 'Clínica Londres',
        'CSCR': 'Del Carmen',
        'CSMY': 'Valle Oriente (Mty)',
        'CSCM': 'Potosí',
        'CSLN': 'León',
        'CSPB': 'Puebla',
        'CSMR': 'Morelia',
        'CSMC': 'Mocel',
        'CSMX': 'México',
        'CSQR': 'Querétaro',
        'CSTJ': 'Tijuana',
        'CSVL': 'Villahermosa',
        'CSAC': 'Acoxpa',
        'CSQT': 'Centro Sur',
        'CSSE': 'Roma',
        'CSUN': 'Universidad'
    };
    
    return hospitalMap[code] || 'Hospital no especificado';
}

function getEventTypeNameByCode(code: string): string {
    const eventTypeMap: { [key: string]: string } = {
        'EMERGENCY': 'Emergencia',
        'SCHEDULED_SURGERY': 'Cirugía Programada',
        'SPECIALIST_CONSULT': 'Consulta Especializada',
        'HOSPITALIZATION': 'Hospitalización',
        'OUTPATIENT_PROCEDURE': 'Procedimiento Ambulatorio',
        'EMERGENCY_DEPARTMENT': 'Urgencias',
        'OTHER': 'Otro'
    };
    
    return eventTypeMap[code] || 'Tipo no especificado';
}