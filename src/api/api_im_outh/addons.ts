import apiInstance from '@/api/api';

const ERROR_TITLE = 'Analytics Error';
const BASE_URL = (import.meta.env as any).VITE_API_BASE_URL || 'https://stcm.sociallabs.biz';

//Analytics Interfaces
export interface Metric {
  value: number;
  trend: number;
  icon: string;
  label: string;
}

export interface ChartData {
  label: string;
  data: any[];
}

export interface Activity {
  type: string;
  hospital: string;
  time: string;
  status: 'success' | 'warning' | 'error';
}

export interface Performer {
  name: string;
  hospital: string;
  score: number;
  cases: number;
}

export interface AnalyticsResult {
  success: boolean;
  message: string;
  metrics: {
    totalRecords: Metric;
    activePromoters: Metric;
    averageCompleteness: Metric;
    averageRating: Metric;
  };
  monthlyTrends: ChartData;
  statusDistribution: ChartData;
  hospitalPerformance: ChartData;
}

export interface ActivitiesResult {
  success: boolean;
  message: string;
  label: string;
  activities: Activity[]; 
}

export interface PerformersResult {
  success: boolean;
  message: string;
  label: string;
  promotors: Performer[];
}

interface ApiResponse<T> {
  status: 'OK' | 'KO';
  result: T;
}

/* =========================
 * Flow Interfaces
 * ========================= */
export interface Flow {
  id: string;
  name: string;
  description: string;
  nodes: number;
  lastModified: string;
}

export interface FlowsResult {
  success: boolean;
  message: string;
  flows: Flow[];
}

/* =========================
 * Promoter Interfaces
 * ========================= */
export interface Promoter {
  id: number;
  initials: string;
  name: string;
  hospital: string;
  email: string;
  phone: string;
  active: boolean;
  casesOpen: number;
  casesCompleted: number;
  completionRate: number;
  lastActivity: string | null;
  rating: number;
  progress: {
    value: number;
    max: number;
  };
  // Additional fields for forms
  role?: string;
  permissions?: string[];
  startDate?: string;
  department?: string;
  supervisor?: string;
  totalPatients?: number;
  averageResolutionTime?: number;
  certifications?: string[];
  languages?: string[];
  specialties?: string[];
  location?: string;
}

export interface PromotersListResult {
  metadata: {
    totalPromoters: number;
    activeCases: number;
  };
  promoters: Promoter[];
  pagination: {
    page: number;
    perPage: number;
    total: number;
    pages: number;
  };
  filters: {
    q: string | null;
    hospitalId: string | null;
    hospitalCode: string | null;
    active: boolean;
    fromDate: string | null;
    toDate: string | null;
    orderBy: string;
    order: string;
  };
}

export interface PromoterDetailResult {
  profile: {
    id: number;
    name: string;
    email: string;
    phone: string;
    hospital: string | null;
    location: string | null;
    role: string;
    startDate: string | null;
    lastActivity: string | null;
    badge: string;
    initials: string;
  };
  kpis: {
    openCases: number;
    completedCases: number;
    completionRate: number;
    rating: number;
  };
  period: {
    from: string;
    to: string;
  };
  personal: {
    fullName: string;
    email: string;
    phone: string;
    hospital: string | null;
  };
  rolePermissions: {
    roles: string[];
    permissions: string[];
    raw: {
      roleCodes: string[];
      permCodes: string[];
      scope: string | null;
    };
  };
  specialization: {
    skills: string[];
    certifications: string[];
    languages: string[];
  };
}

export interface PromoterCreateResult {
  userId: number;
  status: string;
  message: string;
}

export interface PromoterUpdateResult {
  success: boolean;
  message: string;
  promoter: Promoter;
}

export interface PromoterDeleteResult {
  success: boolean;
  message: string;
  deletedId: string;
}

export interface PromoterSummaryResult {
  totalPromoters: number;
  activeCases: number;
  avgCompletion: number;
}

/* =========================
 * Forms Interfaces
 * ========================= */
export interface FormField {
  id: string;
  type: 'text' | 'email' | 'phone' | 'date' | 'textarea' | 'checkbox' | 'radio' | 'file' | 'camera';
  label: string;
  placeholder?: string;
  required: boolean;
  description?: string;
  order: number;
  options?: string[];
  validation_rules?: Record<string, any>;
}

export interface FormData {
  id: string;
  name: string;
  description: string;
  submissions: number;
  lastModified: string;
  fieldTypes: string[];
  requiredFields: number;
  estimatedTime: number;
  fields?: FormField[];
}

export interface FormsListResult {
  success: boolean;
  message: string;
  forms: FormData[];
}

export interface FormDetailResult {
  success: boolean;
  message: string;
  form: FormData;
}

export interface FormCreateResult {
  success: boolean;
  message: string;
  form: FormData;
}

export interface FormUpdateResult {
  success: boolean;
  message: string;
  form: FormData;
}

export interface FormDeleteResult {
  success: boolean;
  message: string;
  deletedId: string;
}


/* =========================
 * Folio Interfaces
 * ========================= */
export interface Folio {
  id: string;
  codigo: string;
  fechaRegistro: string;
  fechaAdmision?: string;
  fechaAlta?: string;
  estado: 'Programada' | 'Urgencia' | 'Registrado' | 'Admitido' | 'Hospitalizado' | 'Dado de alta';
  hospital: string;
  doctor: string;
  paciente: string;
  patientFullName: string; // New field for combined patient name
  diagnostico: string;
  tratamiento: string;
  observaciones?: string;
  edadPaciente?: number;
  generoPaciente?: string;
  telefonoPaciente?: string;
  emailPaciente?: string;
  direccionPaciente?: string;
  tipoSangre?: string;
  alergias?: string;
  medicamentosActuales?: string;
  antecedentesMedicos?: string;
  contactoEmergencia?: string;
  numeroExpediente?: string;
  seguroMedico?: string;
  numeroPoliza?: string;
  camaAsignada?: string;
  piso?: string;
  medicoTratante?: string;
  especialidad?: string;
  procedimientosRealizados?: string[];
  estudiosSolicitados?: string[];
  notasEnfermeria?: string;
  dieta?: string;
  restricciones?: string;
  visitasPermitidas?: number;
  horarioVisitas?: string;
  // Additional fields for form compatibility
  registrationDate?: string;
  recordNumber?: string;
  medicalInsurance?: string;
  policyNumber?: string;
  treatingPhysician?: string;
  specialty?: string;
  patientFirstName?: string;
  patientMiddleName?: string;
  patientSurname1?: string;
  patientSurname2?: string;
  patientIdentification?: string;
  insurancePolicyType?: string;
  insuranceContractor?: string;
  insuranceProvider?: string;
  hospitalCode?: string;
  eventTypeCode?: string;
  physicianCode?: string;
  admissionDatetime?: string;
  treatmentCode?: string;
  treatmentText?: string;
  diagnosisCode?: string;
  diagnosisText?: string;
  admissionDate?: string;
  proceduresPerformed?: string[];
  requestedStudies?: string[];
}

export interface FoliosListResult {
  items: any[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    pages: number;
  };
  totals: {
    all: number;
    registered: number;
    admitted: number;
    rejected: number;
    discharged: number;
    cancelled: number;
  };
  statusStyles: {
    [key: string]: {
      text: string;
      bg: string;
      fg: string;
      icon: string;
    };
  };
  filtersEcho: {
    search: string | null;
    status: string[];
    registration: string | null;
    hospitalIds: string[];
    eventTypeCodes: string[];
    physicianCode: string | null;
    fromDate: string | null;
    toDate: string | null;
    orderBy: string;
    order: string;
  };
}

export interface FolioDetailResult {
  success: boolean;
  message: string;
  folio: Folio;
}

export interface FolioCreateResult {
  success: boolean;
  message: string;
  folio: Folio;
}

export interface FolioUpdateResult {
  success: boolean;
  message: string;
  folio: Folio;
}

export interface FolioDeleteResult {
  success: boolean;
  message: string;
  deletedId: string;
}

// Admission View Interfaces
export interface AdmissionViewResult {
  admission: {
    id: number;
    chatGroupId: string;
    folio: string;
    registeredByUserId: string;
    status: string;
    state: string;
    isUrgent: boolean;
    createdAt: string;
    updatedAt: string;
    availableActions: any[];
    stateLabel: string;
    acceptedAt: string | null;
    rejectedAt: string | null;
  };
  admissionForm: {
    registrationType: string;
    patient: {
      firstName: string;
      middleName: string;
      surname1: string;
      surname2: string;
      fullName: string;
      identification: string;
    };
    insurance: {
      policyType: string;
      contractor: string | null;
      policyNumber: string;
      provider: string;
    };
    admission: {
      hospitalId: string;
      hospitalCode: string;
      hospitalName: string;
      eventTypeCode: string;
      eventTypeName: string;
      physicianCode: string;
      physicianName: string;
      specialty: string | null;
      episode: string | null;
      datetime: string;
    };
    medical: {
      treatmentCode: string;
      treatmentName: string;
      treatmentText: string;
      diagnosisCode: string;
      diagnosisName: string;
      diagnosisText: string;
      observations: string;
    };
  };
  qr: {
    id: number;
    jti: string;
    token: string;
    status: string;
    issuedAt: string;
    expiresAt: string;
    scanCount: number;
    lastScannedAt: string | null;
    tokenUrl: string | null;
    imagePath: string;
  };
  timeline: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    items: Array<{
      id: number;
      admissionId: string;
      groupId: string;
      folio: string;
      type: {
        id: number;
        code: string;
        name: string;
        category: string;
        icon: string;
        color: string;
        requiresAmount: boolean;
        requiresDocument: boolean;
        isSystem: boolean;
      };
      title: string;
      description: string;
      location: string | null;
      eventTime: string;
      amount: number | null;
      currency: string;
      financialEffect: string;
      createdByUserId: number;
      performedByUserId: number;
      createdBy: string;
      performedBy: string;
      performerRole: string;
      status: string;
      meta: any;
      createdAt: string;
      updatedAt: string;
      attachments: any[];
    }>;
  };
  documents: {
    admission: Array<{
      id: number;
      admissionId: number;
      docTag: string;
      label: string;
      originalName: string;
      storedPath: string;
      mimeType: string;
      size: number;
      uploadedAt: string;
      fileGet: {
        kind: string;
        id: number;
      };
    }>;
    inpatient: any[];
    system: any[];
    all: Array<{
      id: number;
      admissionId: number;
      docTag: string;
      label: string;
      originalName: string;
      storedPath: string;
      mimeType: string;
      size: number;
      uploadedAt: string;
      fileGet: {
        kind: string;
        id: number;
      };
    }>;
  };
  statusStyles: {
    [key: string]: {
      text: string;
      bg: string;
      fg: string;
      icon: string;
    };
  };
  tagStyles: {
    [key: string]: {
      text: string;
      bg: string;
      fg: string;
      icon: string;
    };
  };
  message: string;
}

// Admission Schema Interfaces
export interface SchemaField {
  name: string;
  label: string;
  type: string;
  options?: Array<{
    label: string;
    value: string;
    code?: string;
    id?: number;
    meta?: any;
  }>;
  defaultValue?: string;
  meta?: {
    required?: boolean;
    visibleIf?: any;
    requiredIf?: any;
    hint?: string;
    inputTransform?: string;
    format?: string;
  };
}

export interface SchemaSection {
  title: string;
  fields: SchemaField[];
}

export interface AdmissionSchema {
  schema: SchemaSection[];
}

//KPIS Interfaces

export interface KPIMetric {
    value: number;
    trend: number;
    icon: string;
    label: string;
}

export interface KPIChartData {
    label: string;
    data: any[];
}

export interface ReportItem {
    name: string;
    value: number;
}

export interface KPIsResult {
    success: boolean;
    message: string;
    metrics: {
        totalVentas: KPIMetric;
        nuevosClientes: KPIMetric;
        chequePromedio: KPIMetric;
        tasaConversion: KPIMetric;
    };
    tendenciaMensual: KPIChartData;
    proyeccionAnual: KPIChartData;
    rendimientoRegion: KPIChartData;
    distribucionFacturacion: KPIChartData;
    distribucionPacientes: KPIChartData;
    promotoresResumen: any[];
    clientesResumen: any[];
    especialidadesResumen: any[];
}

/* =========================
 * Main Analytics Data
 * ========================= */
export async function getAnalyticsData(): Promise<AnalyticsResult | null> {
  try {
    const formData = new FormData();
    const res = await apiInstance.postForm<ApiResponse<AnalyticsResult>>(
      `${BASE_URL}/v2/hwm/admin/analytics/get`, 
      formData
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result.success) {
      return res.result;
    } else {
      throw new Error(res.result?.message || 'Error en la respuesta del servidor');
    }
  } catch (error: any) {
    apiInstance.error(ERROR_TITLE, error?.message || 'Failed to fetch analytics data');
    return null;
  }
}

/* =========================
 * Recent Activities
 * ========================= */
export async function getRecentActivities(): Promise<ActivitiesResult | null> {
  try {
    const formData = new FormData();
    const res = await apiInstance.postForm<ApiResponse<ActivitiesResult>>(
      `${BASE_URL}/v2/hwm/admin/analytics/activity/list`, 
      formData
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result.success) {
      return res.result;
    } else {
      throw new Error(res.result?.message || 'Error en la respuesta del servidor');
    }
  } catch (error: any) {
    apiInstance.error(ERROR_TITLE, error?.message || 'Failed to fetch recent activities');
    return null;
  }
}

/* =========================
 * Top Performers
 * ========================= */
export async function getTopPerformers(): Promise<PerformersResult | null> {
  try {
    const formData = new FormData();
    const res = await apiInstance.postForm<ApiResponse<PerformersResult>>(
      `${BASE_URL}/v2/hwm/admin/analytics/performers/list`, 
      formData
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result.success) {
      return res.result;
    } else {
      throw new Error(res.result?.message || 'Error en la respuesta del servidor');
    }
  } catch (error: any) {
    apiInstance.error(ERROR_TITLE, error?.message || 'Failed to fetch top performers');
    return null;
  }
}

/* =========================
 * Combined Data Fetch
 * ========================= */
export async function fetchAllAnalyticsData() {
  try {
    const [analyticsData, recentActivities, topPerformers] = await Promise.all([
      getAnalyticsData(),
      getRecentActivities(),
      getTopPerformers()
    ]);

    return {
      analyticsData,
      recentActivities,
      topPerformers
    };
  } catch (error: any) {
    apiInstance.error(ERROR_TITLE, error?.message || 'Failed to fetch all analytics data');
    return {
      analyticsData: null,
      recentActivities: null,
      topPerformers: null
    };
  }
}

/* =========================
 * Flows Data
 * ========================= */
export async function getFlowsList(): Promise<FlowsResult | null> {
  try {
    const formData = new FormData();
    const res = await apiInstance.postForm<ApiResponse<FlowsResult>>(
      `${BASE_URL}/v2/hwm/admin/flows/list`, 
      formData
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result.success) {
      return res.result;
    } else {
      throw new Error(res.result?.message || 'Error en la respuesta del servidor');
    }
  } catch (error: any) {
    apiInstance.error('Flows Error', error?.message || 'Failed to fetch flows list');
    return null;
  }
}

/* =========================
 * Promoters API Functions
 * ========================= */

// Get promoters list
export async function getPromotersList(page: number = 1, perPage: number = 12): Promise<PromotersListResult | null> {
  try {
    const formData = new FormData();
    // Add pagination parameters
    formData.append('page', page.toString())
    formData.append('perPage', perPage.toString())
    
    const res = await apiInstance.postForm<ApiResponse<PromotersListResult>>(
      `${BASE_URL}/v2/hwm/client/promoter/list`, 
      formData
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK') {
      return res.result;
    } else {
      throw new Error('Error fetching promoters list');
    }
  } catch (error: any) {
    apiInstance.error('Promoters Error', error?.message || 'Failed to fetch promoters list');
    return null;
  }
}

// Get promoter details
export async function getPromoterDetail(userId: number): Promise<PromoterDetailResult | null> {
  try {
    const formData = new FormData();
    formData.append('userId', userId.toString());
    
    console.log('🔄 Fetching promoter details for userId:', userId)
    
    const res = await apiInstance.postForm<ApiResponse<PromoterDetailResult>>(
      `${BASE_URL}/v2/hwm/client/promoter/detail`, 
      formData
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK') {
      console.log('✅ Promoter details fetched successfully:', res.result)
      return res.result;
    } else {
      throw new Error('Error fetching promoter details');
    }
  } catch (error: any) {
    console.error('❌ Error fetching promoter details:', error)
    apiInstance.error('Promoters Error', error?.message || 'Failed to fetch promoter details');
    return null;
  }
}

// Create new promoter
export async function createPromoter(promoterData: Omit<Promoter, 'id'>): Promise<PromoterCreateResult | null> {
  try {
    const formData = new FormData();
    // Append all promoter data to formData
    Object.entries(promoterData).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach(item => formData.append(`${key}[]`, item));
      } else if (value !== undefined && value !== null) {
        // Handle boolean values properly
        if (typeof value === 'boolean') {
          const boolValue = value ? 'true' : 'false';
          formData.append(key, boolValue);
        } else {
          formData.append(key, value.toString());
        }
      }
    });
    
    console.log('🔄 Sending create request...')
    const res = await apiInstance.postForm<ApiResponse<PromoterCreateResult>>(
      `${BASE_URL}/v2/hwm/client/promoter/create`, 
      formData,
      { 
        // Pass timeout through rest options
        timeout: 8000 // Reduce timeout to 8 seconds for create promoter
      } as any
    );
    
    console.log('🔍 Raw response received:', res)
    console.log('🔍 Response status:', res?.status)
    console.log('🔍 Response result:', res?.result)
    
    if (!res) {
      console.error('❌ No response received')
      throw new Error('No response received');
    }
    
    if (res.status === 'OK') {
      console.log('✅ Response OK, returning result:', res.result)
      return res.result;
    } else {
      console.error('❌ Response not OK:', res.status)
      throw new Error('Error creating promoter');
    }
  } catch (error: any) {
    apiInstance.error('Promoters Error', error?.message || 'Failed to create promoter');
    return null;
  }
}

// Update promoter
export async function updatePromoter(promoterData: { userId: number; [key: string]: any }): Promise<PromoterUpdateResult | null> {
  try {
    const formData = new FormData();
    
    // Add userId as form-data (required by backend)
    formData.append('userId', promoterData.userId.toString());
    
    // Append all other promoter data to formData (excluding userId since it's already added)
    Object.entries(promoterData).forEach(([key, value]) => {
      if (key !== 'userId' && key !== 'id') { // Skip userId and id
        if (Array.isArray(value)) {
          value.forEach(item => formData.append(`${key}[]`, item));
        } else if (value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      }
    });
    
    console.log('🔄 Updating promoter with userId:', promoterData.userId)
    console.log('🔍 Update data:', promoterData)
    
    const res = await apiInstance.postForm<ApiResponse<PromoterUpdateResult>>(
      `${BASE_URL}/v2/hwm/client/promoter/update`, 
      formData
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK') {
      console.log('✅ Promoter updated successfully:', res.result)
      return res.result;
    } else {
      throw new Error('Error updating promoter');
    }
  } catch (error: any) {
    apiInstance.error('Promoters Error', error?.message || 'Failed to update promoter');
    return null;
  }
}

// Delete promoter
export async function deletePromoter(userId: number): Promise<PromoterDeleteResult | null> {
  try {
    const formData = new FormData();
    // Add userId as form-data
    formData.append('userId', userId.toString());
    
    console.log('🔄 Deleting promoter with userId:', userId)
    const res = await apiInstance.postForm<ApiResponse<PromoterDeleteResult>>(
      `${BASE_URL}/v2/hwm/client/promoter/delete`, 
      formData
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK') {
      console.log('✅ Promoter deleted successfully:', res.result)
      return res.result;
    } else {
      throw new Error('Error deleting promoter');
    }
  } catch (error: any) {
    apiInstance.error('Promoters Error', error?.message || 'Failed to delete promoter');
    return null;
  }
}

// Get promoter summary
export async function getPromoterSummary(): Promise<PromoterSummaryResult | null> {
  try {
    const formData = new FormData();
    console.log('🔄 Fetching promoter summary...')
    const res = await apiInstance.postForm<ApiResponse<PromoterSummaryResult>>(
      `${BASE_URL}/v2/hwm/client/promoter/summary`, 
      formData
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK') {
      console.log('✅ Promoter summary fetched successfully:', res.result)
      return res.result;
    } else {
      throw new Error('Error fetching promoter summary');
    }
  } catch (error: any) {
    apiInstance.error('Promoters Error', error?.message || 'Failed to fetch promoter summary');
    return null;
  }
}

/* =========================
 * Forms API Functions
 * ========================= */

// Get forms list
export async function getFormsList(): Promise<FormsListResult | null> {
  try {
    const formData = new FormData();
    const res = await apiInstance.postForm<ApiResponse<FormsListResult>>(
      `${BASE_URL}/v2/hwm/admin/forms/list`, 
      formData
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result.success) {
      return res.result;
    } else {
      throw new Error(res.result?.message || 'Error fetching forms list');
    }
  } catch (error: any) {
    apiInstance.error('Forms Error', error?.message || 'Failed to fetch forms list');
    return null;
  }
}

// Get form details
export async function getFormDetail(id: string): Promise<FormDetailResult | null> {
  try {
    const formData = new FormData();
    formData.append('id', id);
    
    const res = await apiInstance.postForm<ApiResponse<FormDetailResult>>(
      `${BASE_URL}/v2/hwm/admin/forms/get`, 
      formData
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result.success) {
      return res.result;
    } else {
      throw new Error(res.result?.message || 'Error fetching form details');
    }
  } catch (error: any) {
    apiInstance.error('Forms Error', error?.message || 'Failed to fetch form details');
    return null;
  }
}

// Create new form
export async function createForm(formData: Omit<FormData, 'id'> & { fields?: FormField[] }): Promise<FormCreateResult | null> {
  try {
    const formDataToSend = new FormData();
    
    // Append all form data to formData
    Object.entries(formData).forEach(([key, value]) => {
      if (key === 'fields' && Array.isArray(value)) {
        value.forEach((field, index) => {
          Object.entries(field).forEach(([fieldKey, fieldValue]) => {
            if (Array.isArray(fieldValue)) {
              fieldValue.forEach(item => formDataToSend.append(`fields[${index}][${fieldKey}][]`, item));
            } else if (fieldValue !== undefined && fieldValue !== null) {
              formDataToSend.append(`fields[${index}][${fieldKey}]`, fieldValue.toString());
            }
          });
        });
      } else if (Array.isArray(value)) {
        value.forEach(item => formDataToSend.append(`${key}[]`, item.toString()));
      } else if (value !== undefined && value !== null) {
        formDataToSend.append(key, value.toString());
      }
    });
    
    const res = await apiInstance.postForm<ApiResponse<FormCreateResult>>(
      `${BASE_URL}/v2/hwm/admin/forms/create`, 
      formDataToSend
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result.success) {
      return res.result;
    } else {
      throw new Error(res.result?.message || 'Error creating form');
    }
  } catch (error: any) {
    apiInstance.error('Forms Error', error?.message || 'Failed to create form');
    return null;
  }
}

// Update form
export async function updateForm(formData: FormData & { fields?: FormField[] }): Promise<FormUpdateResult | null> {
  try {
    const formDataToSend = new FormData();
    
    // Append all form data to formData
    Object.entries(formData).forEach(([key, value]) => {
      if (key === 'fields' && Array.isArray(value)) {
        value.forEach((field, index) => {
          Object.entries(field).forEach(([fieldKey, fieldValue]) => {
            if (Array.isArray(fieldValue)) {
              fieldValue.forEach(item => formDataToSend.append(`fields[${index}][${fieldKey}][]`, item));
            } else if (fieldValue !== undefined && fieldValue !== null) {
              formDataToSend.append(`fields[${index}][${fieldKey}]`, fieldValue.toString());
            }
          });
        });
      } else if (Array.isArray(value)) {
        value.forEach(item => formDataToSend.append(`${key}[]`, item.toString()));
      } else if (value !== undefined && value !== null) {
        formDataToSend.append(key, value.toString());
      }
    });
    
    const res = await apiInstance.postForm<ApiResponse<FormUpdateResult>>(
      `${BASE_URL}/v2/hwm/admin/forms/update`, 
      formDataToSend
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result.success) {
      return res.result;
    } else {
      throw new Error(res.result?.message || 'Error updating form');
    }
  } catch (error: any) {
    apiInstance.error('Forms Error', error?.message || 'Failed to update form');
    return null;
  }
}

// Delete form
export async function deleteForm(id: string): Promise<FormDeleteResult | null> {
  try {
    const formData = new FormData();
    formData.append('id', id);
    
    const res = await apiInstance.postForm<ApiResponse<FormDeleteResult>>(
      `${BASE_URL}/v2/hwm/admin/forms/delete`, 
      formData
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result.success) {
      return res.result;
    } else {
      throw new Error(res.result?.message || 'Error deleting form');
    }
  } catch (error: any) {
    apiInstance.error('Forms Error', error?.message || 'Failed to delete form');
    return null;
  }
}

/* =========================
 * Folios API Functions
 * ========================= */

// Get admission form schema
export async function getAdmissionFormSchema(): Promise<any | null> {
  try {
    const payload = {
    };

    const res = await apiInstance.post<any>(
      `${BASE_URL}/v2/hwm/client/admission/form/schema`, 
      payload
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result) {
      return res.result;
    } else {
      throw new Error('Error fetching admission form schema');
    }
  } catch (error: any) {
    apiInstance.error('Schema Error', error?.message || 'Failed to fetch admission form schema');
    return null;
  }
}

// Get folios list
export async function getFoliosList(registeredBy?: string): Promise<FoliosListResult | null> {
  try {
    const payload: any = {
    };
    
    // Add registeredBy filter
    payload.registeredBy = registeredBy || 'andres.riano+01@sociallabs.mx';

    const res = await apiInstance.post<ApiResponse<FoliosListResult>>(
      `${BASE_URL}/v2/hwm/client/admission/list`, 
      payload
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result) {
      return res.result;
    } else {
      throw new Error('Error fetching folios list');
    }
  } catch (error: any) {
    apiInstance.error('Folios Error', error?.message || 'Failed to fetch folios list');
    return null;
  }
}

// Get folio details
export async function getFolioDetail(id: string): Promise<FolioDetailResult | null> {
  try {
    const formData = new FormData();
    formData.append('id', id);
    
    const res = await apiInstance.postForm<ApiResponse<FolioDetailResult>>(
      `${BASE_URL}/v2/hwm/admin/folios/get`, 
      formData
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result.success) {
      return res.result;
    } else {
      throw new Error(res.result?.message || 'Error fetching folio details');
    }
  } catch (error: any) {
    apiInstance.error('Folios Error', error?.message || 'Failed to fetch folio details');
    return null;
  }
}

// Create new folio
export async function createFolio(folioData: Omit<Folio, 'id'>, uploadedFiles?: Array<{file: File, type: string, name: string}>, registeredBy?: string): Promise<FolioCreateResult | null> {
  try {
    // First, get the schema to ensure we have the latest field requirements
    const schema = await getAdmissionSchema();
    if (!schema) {
      throw new Error('Could not fetch admission schema');
    }

    // Prepare the payload as a nested object structure
    console.log('📧 Email recibido para registeredBy:', registeredBy);
    const payload = {
      registeredBy: registeredBy || 'andres.riano+01@sociallabs.mx',
      registrationType: (folioData as any).estado === 'Urgencia' ? 'urgent' : 'scheduled',
      patient: {
        firstName: (folioData as any).patientFirstName || 'Test',
        middleName: (folioData as any).patientMiddleName || '',
        surname1: (folioData as any).patientSurname1 || 'Patient',
        surname2: (folioData as any).patientSurname2 || 'Last',
        identification: (folioData as any).patientIdentification || (folioData as any).recordNumber || 'CURP123456789'
      },
      insurance: {
        policyType: (folioData as any).insurancePolicyType || 'individual',
        policyNumber: (folioData as any).policyNumber || 'POL-2025-9988',
        provider: (folioData as any).insuranceProvider || (folioData as any).medicalInsurance || 'GNP',
        ...((folioData as any).insurancePolicyType === 'collective' && {
          contractor: (folioData as any).insuranceContractor || ''
        })
      },
              admission: {
                hospitalCode: (folioData as any).hospitalCode || 'CSPD',
                eventTypeCode: (folioData as any).eventTypeCode || 'SCHEDULED_SURGERY',
                // Only include physicianCode if it's provided and not empty
                ...((folioData as any).physicianCode && (folioData as any).physicianCode.trim() !== '' && { physicianCode: (folioData as any).physicianCode }),
                datetime: formatDateTimeForBackend((folioData as any).admissionDatetime || (folioData as any).admissionDate || new Date().toISOString())
              },
      medical: {
        treatmentCode: (folioData as any).treatmentCode || 'TX1',
        treatmentText: (folioData as any).treatmentText || folioData.tratamiento || 'Treatment description',
        diagnosisCode: (folioData as any).diagnosisCode || 'DX1',
        diagnosisText: (folioData as any).diagnosisText || folioData.diagnostico || 'Diagnosis description',
        observations: folioData.observaciones || 'Paciente con fiebre ligera, sin alergias conocidas.'
      }
    };

    console.log('Creating folio with payload:', JSON.stringify(payload, null, 2));

    let res;
    if (uploadedFiles && uploadedFiles.length > 0) {
      // Use FormData when there are files to upload
      const formData = new FormData();
      
      // Add all the payload fields directly to FormData
      formData.append('token', payload.token);
      formData.append('registeredBy', payload.registeredBy);
      formData.append('registrationType', payload.registrationType);
      
      // Add patient fields
      formData.append('patient[firstName]', payload.patient.firstName);
      formData.append('patient[middleName]', payload.patient.middleName);
      formData.append('patient[surname1]', payload.patient.surname1);
      formData.append('patient[surname2]', payload.patient.surname2);
      formData.append('patient[identification]', payload.patient.identification);
      
      // Add insurance fields
      formData.append('insurance[policyType]', payload.insurance.policyType);
      formData.append('insurance[policyNumber]', payload.insurance.policyNumber);
      formData.append('insurance[provider]', payload.insurance.provider);
      if (payload.insurance.contractor) {
        formData.append('insurance[contractor]', payload.insurance.contractor);
      }
      
      // Add admission fields
      formData.append('admission[hospitalCode]', payload.admission.hospitalCode);
      formData.append('admission[eventTypeCode]', payload.admission.eventTypeCode);
      formData.append('admission[datetime]', payload.admission.datetime);
      if (payload.admission.physicianCode) {
        formData.append('admission[physicianCode]', payload.admission.physicianCode);
      }
      
      // Add medical fields
      formData.append('medical[treatmentCode]', payload.medical.treatmentCode);
      formData.append('medical[treatmentText]', payload.medical.treatmentText);
      formData.append('medical[diagnosisCode]', payload.medical.diagnosisCode);
      formData.append('medical[diagnosisText]', payload.medical.diagnosisText);
      formData.append('medical[observations]', payload.medical.observations);
      
      // Add files with their types - using the format expected by the backend
      console.log('Uploading files:', uploadedFiles.map(f => ({ name: f.name, size: f.file.size, type: f.type })));
      uploadedFiles.forEach((fileItem, index) => {
        // Based on the Vue code, they use specific document field names
        const documentFieldName = `documents[${fileItem.type}][]`;
        formData.append(documentFieldName, fileItem.file);
      });

      res = await apiInstance.postForm<ApiResponse<FolioCreateResult>>(
        `${BASE_URL}/v2/hwm/client/admission/form/create`,
        formData
      );
    } else {
      // Use JSON when no files
      res = await apiInstance.post<ApiResponse<FolioCreateResult>>(
        `${BASE_URL}/v2/hwm/client/admission/form/create`,
        payload
      );
    }

    if (!res) throw new Error('No response received');
    
    console.log('📥 Respuesta de creación de folio:', res);
    
    if (res.status === 'OK' && res.result) {
      console.log('✅ Folio creado exitosamente:', res.result);
      return res.result;
    } else {
      throw new Error('Error creating folio');
    }
  } catch (error: any) {
    apiInstance.error('Folios Error', error?.message || 'Failed to create folio');
    return null;
  }
}

// Get admission form schema
export async function getAdmissionSchema(): Promise<AdmissionSchema | null> {
  try {
    const formData = new FormData();

    const res = await apiInstance.postForm<ApiResponse<AdmissionSchema>>(
      `${BASE_URL}/v2/hwm/client/admission/form/schema`,
      formData
    );

    if (!res) throw new Error('No response received');

    if (res.status === 'OK' && res.result) {
      return res.result;
    } else {
      throw new Error('Error fetching admission schema');
    }
  } catch (error: any) {
    apiInstance.error('Schema Error', error?.message || 'Failed to fetch admission schema');
    return null;
  }
}

// Get hospitals list from admission schema
export async function getHospitalsFromSchema(): Promise<Array<{id: number, name: string, code: string}> | null> {
  try {
    const schema = await getAdmissionSchema();
    if (!schema) {
      throw new Error('Could not fetch schema');
    }

    // Buscar el campo de hospital en el schema
    for (const section of schema.schema) {
      for (const field of section.fields) {
        if (field.name === 'hospital' || field.name === 'hospitalId' || field.name === 'hospitalCode') {
          if (field.options && field.options.length > 0) {
            return field.options.map(option => ({
              id: option.id || parseInt(option.value) || 0,
              name: option.label,
              code: option.code || option.value
            }));
          }
        }
      }
    }

    // Si no se encuentra en el schema, retornar lista vacía
    console.warn('No hospital field found in schema');
    return [];
  } catch (error: any) {
    console.error('Error getting hospitals from schema:', error);
    return null;
  }
}

// Get patient overview with more detailed information
export async function getPatientOverview(registeredBy?: string, page: number = 1, perPage: number = 20): Promise<any | null> {
  try {
    const payload: any = {
      page: page,
      perPage: perPage
    };

    // Add registeredBy filter if provided
    if (registeredBy) {
      payload.registeredBy = registeredBy;
    }

    console.log('🔍 Obteniendo overview de pacientes:', payload);

    const res = await apiInstance.post<ApiResponse<any>>(
      `${BASE_URL}/v2/hwm/client/patient/overview`,
      payload
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result) {
      console.log('✅ Overview de pacientes obtenido:', res.result);
      return res.result;
    } else {
      throw new Error('Error fetching patient overview');
    }
  } catch (error: any) {
    apiInstance.error('Patient Overview Error', error?.message || 'Failed to fetch patient overview');
    return null;
  }
}

// Get folio details by ID, folio, or groupId
// Get form data for editing (prefill)
export async function getFolioFormData(admissionId: number): Promise<any | null> {
  try {
    const payload = {
      admissionId: admissionId.toString()
    };

    console.log('🔍 Obteniendo datos del formulario para edición:', payload);

    const res = await apiInstance.post<ApiResponse<any>>(
      `${BASE_URL}/v2/hwm/client/admission/form/get`,
      payload
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result) {
      console.log('✅ Datos del formulario obtenidos:', res.result);
      return res.result;
    } else {
      throw new Error('Error fetching form data');
    }
  } catch (error: any) {
    apiInstance.error('Form Data Error', error?.message || 'Failed to fetch form data');
    return null;
  }
}

// Update folio with only changed fields
export async function updateFolio(admissionId: number, changes: any, userEmail?: string): Promise<boolean> {
  try {
    const payload = {
      admissionId: admissionId,
      ...changes
    };

    const res = await apiInstance.post<ApiResponse<any>>(
      `${BASE_URL}/v2/hwm/client/admission/form/update`,
      payload
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result.saved) {
      return true;
    } else {
      throw new Error(res.result?.message || 'Error updating folio');
    }
  } catch (error: any) {
    apiInstance.error('Update Error', error?.message || 'Failed to update folio');
    return false;
  }
}

export async function getFolioDetails(admissionId?: number, folio?: string, groupId?: number, includeTimeline: boolean = false): Promise<AdmissionViewResult | null> {
  try {
    const payload: any = {
    };

    // Add the required identifier (at least one is required)
    if (admissionId) {
      payload.admissionId = admissionId.toString();
    } else if (folio) {
      payload.folio = folio;
    } else if (groupId) {
      payload.groupId = groupId.toString();
    } else {
      throw new Error('Either admissionId, folio, or groupId is required');
    }

    // Add optional parameters
    if (includeTimeline) {
      payload.includeTimeline = true;
    }

    console.log('🔍 Obteniendo detalles del folio:', payload);

    const res = await apiInstance.post<ApiResponse<AdmissionViewResult>>(
      `${BASE_URL}/v2/hwm/client/admission/view`,
      payload
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result) {
      console.log('✅ Detalles del folio obtenidos:', res.result);
      return res.result;
    } else {
      throw new Error('Error fetching folio details');
    }
  } catch (error: any) {
    apiInstance.error('Folio Details Error', error?.message || 'Failed to fetch folio details');
    return null;
  }
}

export async function getPhysiciansByHospital(hospitalCode: string): Promise<Array<{label: string, value: string, code?: string, id?: number}> | null> {
  try {
    const payload = {
      hospitalCode: hospitalCode
    };

    const res = await apiInstance.post<ApiResponse<{hospital: any, items: Array<{id: number, code: string, name: string, specialty: string, specialtyCode: string, email: string | null, phone: string | null, gassNumber: string, sapNumber: string, professionalTitle: string, active: boolean}>}>>(
      `${BASE_URL}/v2/hwm/client/hospital/doctor/list`,
      payload
    );

    if (!res) throw new Error('No response received');

    if (res.status === 'OK' && res.result && res.result.items) {
      return res.result.items.map(physician => ({
        label: `${physician.name} - ${physician.specialty}`,
        value: physician.code,
        code: physician.code,
        id: physician.id
      }));
    } else {
      throw new Error('Error fetching physicians');
    }
  } catch (error: any) {
    apiInstance.error('Physicians Error', error?.message || 'Failed to fetch physicians');
    return null;
  }
}


// Helper function to format datetime for backend (Y-m-d H:i:s format)
function formatDateTimeForBackend(dateTimeString: string): string {
  if (!dateTimeString) return new Date().toISOString().replace('T', ' ').substring(0, 19);
  
  // If it's already in the correct format, return as is
  if (dateTimeString.match(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)) {
    return dateTimeString;
  }
  
  // If it's in datetime-local format (2025-01-15T14:30), convert it
  if (dateTimeString.includes('T')) {
    return dateTimeString.replace('T', ' ') + ':00';
  }
  
  // If it's in ISO format, convert it
  const date = new Date(dateTimeString);
  return date.toISOString().replace('T', ' ').substring(0, 19);
}

// Helper function to map hospital names to codes
function getHospitalCode(hospitalName: string): string {
  const hospitalMap: { [key: string]: string } = {
    'Hospital Central': 'CSPD',
    'Pedregal': 'CSPD',
    'Metropolitano': 'CSMT',
    'Lomas': 'CSLM',
    'Lindavista': 'CSLV',
    'Santa Mónica': 'CSSM',
    'Clínica Londres': 'CSCL',
    'Del Carmen': 'CSCR',
    'Valle Oriente': 'CSMY',
    'Potosí': 'CSCM',
    'León': 'CSLN',
    'Puebla': 'CSPB',
    'Morelia': 'CSMR',
    'Mocel': 'CSMC',
    'México': 'CSMX',
    'Querétaro': 'CSQR',
    'Tijuana': 'CSTJ',
    'Villahermosa': 'CSVL',
    'Acoxpa': 'CSAC',
    'Centro Sur': 'CSQT',
    'Roma': 'CSSE',
    'Universidad': 'CSUN'
  };
  
  return hospitalMap[hospitalName] || 'CSPD'; // Default to Pedregal
}


// Delete folio
export async function deleteFolio(id: string): Promise<FolioDeleteResult | null> {
  try {
    const formData = new FormData();
    formData.append('id', id);
    
    const res = await apiInstance.postForm<ApiResponse<FolioDeleteResult>>(
      `${BASE_URL}/v2/hwm/admin/folios/delete`, 
      formData
    );

    if (!res) throw new Error('No response received');
    
    if (res.status === 'OK' && res.result.success) {
      return res.result;
    } else {
      throw new Error(res.result?.message || 'Error deleting folio');
    }
  } catch (error: any) {
    apiInstance.error('Folios Error', error?.message || 'Failed to delete folio');
    return null;
  }
}

