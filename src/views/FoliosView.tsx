import { useState, useMemo, useEffect } from 'react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Checkbox } from '../components/ui/checkbox'
import { Plus, Edit, Trash2, Search, Building2, Receipt, Grid3X3, List, CheckSquare, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { statusColors } from '../constants/folios'
import { type Folio } from '@/api/api_im_outh/addons'
import { formatDate, getUniqueHospitals, filterFolios } from '../utils/folios'
import { FolioCard } from '../components/FolioCard'
import { FolioListView } from '../components/FolioListView'
import { getFoliosList, deleteFolio, getPatientOverview, getAdmissionSchema } from '@/api/api_im_outh/addons'
import { useAppStore } from '@/stores/useAppStore'
import { FolioCreateView } from '@/components/FolioCreateView'
import { FolioEditView } from '@/components/FolioEditView'
import { FolioDetailView } from '@/components/FolioDetailView'
type ViewMode = 'cards' | 'list'

export function FoliosView() {
  const { t } = useTranslation()
  const { user } = useAppStore()
  
  const [folios, setFolios] = useState<Folio[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [selectedFolios, setSelectedFolios] = useState<Set<string>>(new Set())
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Navigation states - simplified
  const [currentView, setCurrentView] = useState<'list' | 'create' | 'edit' | 'detail'>('list')
  const [selectedFolio, setSelectedFolio] = useState<Folio | null>(null)
  const [editingFolioId, setEditingFolioId] = useState<number | null>(null)

  useEffect(() => {
    if (user?.email) {
      loadFolios()
    }
  }, [user?.email])


  const loadFolios = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Try patient overview first (more detailed data)
      let result = await getPatientOverview(user?.email)
      
      if (!result || !result.items || result.items.length === 0) {
        result = await getFoliosList(user?.email)
      }
      
      if (result && result.items) {
        
        // Transform the API response to match our Folio interface
        const transformedFolios = result.items.map((item: any) => ({
            id: item.id?.toString() || item.admissionId?.toString() || '',
          codigo: item.folio || item.codigo || `ADM-${item.id}`,
          fechaRegistro: item.createdAt || item.created_at || item.fechaRegistro,
          fechaAdmision: item.admissionDatetime || item.admission_datetime || item.fechaAdmision,
          fechaAlta: item.discharge_datetime || item.fechaAlta,
          estado: item.stateLabel || item.status || item.estado || 'Registrado',
          hospital: item.hospital || item.hospital?.name || 'Hospital no especificado',
          doctor: item.physician?.name || item.physician?.fullName || item.doctor || item.physicianName || 'Doctor no especificado',
          // Create patientFullName from individual fields
          patientFullName: (() => {
            // The API returns patient as a string, not an object
            if (typeof item.patient === 'string' && item.patient.trim() !== '') {
              return item.patient.trim();
            }
            
            // Try to get from nested patient object (if it exists)
            if (item.patient && typeof item.patient === 'object') {
              const firstName = item.patient.firstName || item.patient.first_name || '';
              const middleName = item.patient.middleName || item.patient.middle_name || '';
              const surname1 = item.patient.surname1 || item.patient.surname_1 || item.patient.lastName || '';
              const surname2 = item.patient.surname2 || item.patient.surname_2 || '';
              
              const parts = [firstName, middleName, surname1, surname2].filter(part => part && part.trim() !== '');
              return parts.join(' ').trim() || 'Paciente no especificado';
            }
            
            // Try to get from individual fields at root level
            const firstName = item.patientFirstName || item.firstName || '';
            const middleName = item.patientMiddleName || item.middleName || '';
            const surname1 = item.patientSurname1 || item.surname1 || item.lastName || '';
            const surname2 = item.patientSurname2 || item.surname2 || '';
            
            const parts = [firstName, middleName, surname1, surname2].filter(part => part && part.trim() !== '');
            return parts.join(' ').trim() || item.paciente || item.patientName || 'Paciente no especificado';
          })(),
          // Keep paciente for backward compatibility
          paciente: (() => {
            // The API returns patient as a string
            if (typeof item.patient === 'string' && item.patient.trim() !== '') {
              return item.patient.trim();
            }
            
            // Try nested object structure
            if (item.patient && typeof item.patient === 'object') {
              const firstName = item.patient.firstName || item.patient.first_name || '';
              const surname1 = item.patient.surname1 || item.patient.surname_1 || item.patient.lastName || '';
              const surname2 = item.patient.surname2 || item.patient.surname_2 || '';
              return `${firstName} ${surname1} ${surname2}`.trim() || 'Paciente no especificado';
            }
            
            return item.paciente || item.patientName || 'Paciente no especificado';
          })(),
          diagnostico: item.diagnosis || item.medical?.diagnosisText || item.medical?.diagnosis_text || item.diagnostico || 'Sin diagnóstico',
          tratamiento: item.treatment || item.medical?.treatmentText || item.medical?.treatment_text || item.tratamiento || 'Sin tratamiento',
          observaciones: item.medical?.observations || item.observaciones || '',
          // Additional fields for compatibility
          edadPaciente: item.patient?.age || item.edadPaciente || 0,
          generoPaciente: item.patient?.gender || item.generoPaciente || 'No especificado',
          telefonoPaciente: item.patient?.phone || item.telefonoPaciente || '',
          emailPaciente: item.patient?.email || item.emailPaciente || '',
          direccionPaciente: item.patient?.address || item.direccionPaciente || '',
          tipoSangre: item.patient?.bloodType || item.tipoSangre || 'O+',
          alergias: item.patient?.allergies || item.alergias || 'Ninguna',
          medicamentosActuales: item.patient?.medications || item.medicamentosActuales || 'Ninguno',
          antecedentesMedicos: item.patient?.medicalHistory || item.antecedentesMedicos || 'Ninguno',
          contactoEmergencia: item.patient?.emergencyContact || item.contactoEmergencia || '',
          numeroExpediente: item.patient?.recordNumber || item.numeroExpediente || '',
          seguroMedico: item.insurance?.provider || item.seguroMedico || 'No Definido',
          numeroPoliza: item.insurance?.policyNumber || item.numeroPoliza || '',
          camaAsignada: item.bed || item.camaAsignada || '',
          piso: item.floor || item.piso || '',
          medicoTratante: item.physician?.name || item.medicoTratante || '',
          especialidad: item.physician?.specialty || item.especialidad || '',
          procedimientosRealizados: item.procedures || item.procedimientosRealizados || [],
          estudiosSolicitados: item.studies || item.estudiosSolicitados || [],
          notasEnfermeria: item.nursingNotes || item.notasEnfermeria || '',
          dieta: item.diet || item.dieta || 'Normal',
          restricciones: item.restrictions || item.restricciones || 'Ninguna',
          visitasPermitidas: item.visitsAllowed || item.visitasPermitidas || 2,
          horarioVisitas: item.visitHours || item.horarioVisitas || '16:00 - 19:00'
        }))
        
        setFolios(transformedFolios)
      } else {
        setError('No se pudieron cargar los folios')
      }
    } catch (err) {
      setError('Error al cargar los folios')
      console.error('Error loading folios:', err)
    } finally {
      setLoading(false)
    }
  }

  // Navigation handlers
  const handleCreateFolio = () => {
    setCurrentView('create');
  }

  const handleEditFolio = (folio: Folio) => {
    setSelectedFolio(folio);
    setEditingFolioId(parseInt(folio.id));
    setCurrentView('edit');
  }

  const handleViewDetails = (folio: Folio) => {
    setSelectedFolio(folio);
    setCurrentView('detail');
  }

  const handleBack = () => {
    setCurrentView('list');
    setSelectedFolio(null);
    setEditingFolioId(null);
    loadFolios(); // Refresh the list
  }

  const handleSuccess = () => {
    handleBack(); // Go back and refresh
  }


  const handleDelete = async (id: string) => {
    try {
      const result = await deleteFolio(id)
      if (result && result.success) {
        setFolios(folios.filter(f => f.id !== id))
        const newSelected = new Set(selectedFolios)
        newSelected.delete(id)
        setSelectedFolios(newSelected)
      } else {
        setError('Error al eliminar el folio')
      }
    } catch (err) {
      setError('Error al eliminar el folio')
      console.error('Error deleting folio:', err)
    }
  }


  const handleDeleteSelected = async () => {
    try {
      const deletePromises = Array.from(selectedFolios).map(id => deleteFolio(id))
      const results = await Promise.all(deletePromises)
      
      const allSuccess = results.every(result => result?.success)
      
      if (allSuccess) {
        setFolios(folios.filter(f => !selectedFolios.has(f.id)))
        setSelectedFolios(new Set())
      } else {
        setError('Error al eliminar algunos folios')
      }
    } catch (err) {
      setError('Error al eliminar los folios seleccionados')
      console.error('Error deleting selected folios:', err)
    }
  }

  const filteredFolios = useMemo(() => {
    return filterFolios(folios as any, searchQuery, statusFilter, dateRange)
  }, [folios, searchQuery, statusFilter, dateRange])

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedFolios(new Set(filteredFolios.map(f => f.id)))
    } else {
      setSelectedFolios(new Set())
    }
  }
    
  const handleSelectFolioCheck = (folioId: string, checked: boolean) => { 
    const newSelected = new Set(selectedFolios)
    if (checked) {
      newSelected.add(folioId)
    } else {
      newSelected.delete(folioId)
    }
    setSelectedFolios(newSelected)
  }

  const handleClearSelection = () => {
    setSelectedFolios(new Set())
  }

  const isAllSelected = filteredFolios.length > 0 && filteredFolios.every(f => selectedFolios.has(f.id))
  const isIndeterminate = selectedFolios.size > 0 && !isAllSelected
    
    // Render different views based on current state
    if (currentView === 'create') {
      return (
        <FolioCreateView
          onBack={handleBack}
          onSuccess={handleSuccess}
        />
      );
    }

    if (currentView === 'edit' && editingFolioId) {
      return (
        <FolioEditView
          folioId={editingFolioId}
          onBack={handleBack}
          onSuccess={handleSuccess}
        />
      );
    }

    if (currentView === 'detail' && selectedFolio) {
      return (
        <FolioDetailView
          folio={selectedFolio}
          onBack={handleBack}
          onEdit={handleEditFolio}
        />
      );
    }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">{t('folios.loading')}</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <Card className="p-12 text-center border-destructive">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
              <X className="h-8 w-8 text-destructive" />
            </div>
            <div>
              <h3 className="text-lg font-medium mb-2 text-destructive">{t('folios.errorTitle')}</h3>
              <p className="text-muted-foreground">{error}</p>
            </div>
            <Button onClick={loadFolios}>
              Reintentar
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1>{t('folios.title')}</h1>
          <p className="text-muted-foreground">{t('folios.subtitle')}</p>
        </div>
        <Button onClick={handleCreateFolio}>
          <Plus className="mr-2 h-4 w-4" />
          {t('folios.createFolio')}
        </Button>
      </div>

      {/* Search, Filters, Stats and View Toggle */}
      <div className="space-y-4 mb-6">
        {/* Search and Filters */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('folios.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filtrar por estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="Registrado">Registrado</SelectItem>
              <SelectItem value="Admitido">Admitido</SelectItem>
              <SelectItem value="Hospitalizado">Hospitalizado</SelectItem>
              <SelectItem value="Dado de alta">Dado de alta</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Stats and View Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
              <Receipt className="h-4 w-4 text-primary-700" />
              <span className="text-sm font-medium text-primary-800">{filteredFolios.length} {t('folios.foliosCount')}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
              <Building2 className="h-4 w-4 text-primary-700" />
              <span className="text-sm font-medium text-primary-800">{getUniqueHospitals(filteredFolios)} {t('folios.totalHospitals')}</span>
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
      </div>

      {/* Actions for selected items */}
      {selectedFolios.size > 0 && (
        <div className="flex items-center justify-between bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2">
            <Button variant="default" size="sm" className="h-8">
              <Edit className="mr-2 h-3.5 w-3.5" />
              {t('folios.editSelected')}
            </Button>
            <Button 
              variant="destructive" 
              size="sm" 
              className="h-8"
              onClick={handleDeleteSelected}
            >
              <Trash2 className="mr-2 h-3.5 w-3.5" />
              {t('folios.deleteSelected')}
            </Button>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-primary-600" />
              <span className="text-sm font-medium text-primary-800">
                {selectedFolios.size} {t('folios.selectedCount', { count: selectedFolios.size })}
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
            {t('folios.searchResults', { count: filteredFolios.length, total: folios.length })}
          </p>
        </div>
      )}

      {/* Content */}
      {filteredFolios.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div>
              <h3 className="text-lg font-medium mb-2">
                {searchQuery ? 'No se encontraron folios' : 'No hay ningún folio'}
              </h3>
              <p className="text-muted-foreground">
                {searchQuery 
                  ? 'Intenta con otros términos de búsqueda' 
                  : 'Comienza creando tu primer folio de admisión'
                }
              </p>
            </div>
                                {!searchQuery && (
              <Button onClick={handleCreateFolio}>
                <Plus className="mr-2 h-4 w-4" />
                {t('folios.createFolio')}
              </Button>
            )}
          </div>
        </Card>
      ) : (
        viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFolios.map((folio) => (
              <FolioCard 
                key={folio.id}
                folio={folio}
                onDelete={handleDelete}
                statusColors={statusColors}
                formatDate={formatDate}
                onCardClick={handleViewDetails}
                onEditClick={handleEditFolio}
              />
            ))}
          </div>
        ) : (
          <FolioListView
            folios={filteredFolios}
            selectedFolios={selectedFolios}
            onSelectAll={handleSelectAll}
            onSelectFolio={handleSelectFolioCheck} 
            onDelete={handleDelete}
            statusColors={statusColors}
            formatDate={formatDate}
            isAllSelected={isAllSelected}
            isIndeterminate={isIndeterminate}
            onRowClick={handleViewDetails} 
          />
        )
      )}
    </div>
  )
}