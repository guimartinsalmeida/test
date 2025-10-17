import { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Badge } from './ui/badge'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog'
import { 
  ArrowLeft, 
  Save, 
  Building2, 
  User, 
  Shield, 
  Mail, 
  Phone, 
  MapPin,
  Eye,
  EyeOff
} from 'lucide-react'
import { Promoter, getHospitalsFromSchema } from '@/api/api_im_outh/addons'

interface PromoterCreateFormProps {
  onBack: () => void
  onSave: (promoter: Omit<Promoter, 'id'>) => void
}

const DEFAULT_PROMOTER_DATA: Omit<Promoter, 'id'> = {
  name: '',
  hospital: '',
  openCases: 0,
  completedCases: 0,
  role: 'promotor',
  permissions: ['Gestión de Casos'],
  email: '',
  phone: '',
  startDate: new Date().toISOString().split('T')[0],
  lastActivity: new Date().toISOString().split('T')[0],
  department: 'Promoción Médica',
  location: 'Ciudad de México',
  supervisor: '',
  performance: 0,
  totalPatients: 0,
  averageResolutionTime: 0,
  certifications: [],
  languages: ['Español'],
  specialties: []
}

export function PromoterCreateForm({ onBack, onSave }: PromoterCreateFormProps) {
  const [formData, setFormData] = useState<Omit<Promoter, 'id'>>(DEFAULT_PROMOTER_DATA)
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Estados para los campos de nombre separados
  const [firstName, setFirstName] = useState('')
  const [middleName, setMiddleName] = useState('')
  const [surname1, setSurname1] = useState('')
  const [surname2, setSurname2] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [country, setCountry] = useState('MX')
  const [prefix, setPrefix] = useState('')
  const [active, setActive] = useState(true)
  const [hospitalId, setHospitalId] = useState<number | null>(null)
  const [hospitalCode, setHospitalCode] = useState('')
  const [roleId, setRoleId] = useState<number | null>(null)
  
  // Estado para la lista de hospitales del schema
  const [hospitals, setHospitals] = useState<Array<{id: number, name: string, code: string}>>([])
  const [loadingHospitals, setLoadingHospitals] = useState(false)

  const handleInputChange = (field: keyof Omit<Promoter, 'id'>, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    setHasUnsavedChanges(true)
  }

  useEffect(() => {
    // Combinar los campos de nombre separados
    const fullName = [firstName, middleName, surname1, surname2]
      .filter(name => name.trim() !== '')
      .join(' ')
    
    // Actualizar el formData con el nombre completo
    setFormData(prev => ({ ...prev, name: fullName }))
    
    const hasChanges = fullName !== '' || password !== '' || 
                      formData.email !== '' || hospitalId !== null ||
                      phone !== ''
    setHasUnsavedChanges(hasChanges)
  }, [firstName, middleName, surname1, surname2, password, formData.email, hospitalId, phone])

  // Cargar hospitales desde el schema al montar el componente
  useEffect(() => {
    const loadHospitals = async () => {
      try {
        setLoadingHospitals(true)
        const hospitalsData = await getHospitalsFromSchema()
        if (hospitalsData) {
          setHospitals(hospitalsData)
          console.log('🏥 Hospitales cargados desde schema:', hospitalsData)
        }
      } catch (error) {
        console.error('Error loading hospitals:', error)
      } finally {
        setLoadingHospitals(false)
      }
    }

    loadHospitals()
  }, [])

  const handleSave = async () => {
    if (!isFormValid()) {
      console.log('❌ Form validation failed')
      return
    }

    try {
      setLoading(true)
      
      // Preparar los datos según la validación del backend
      const promoterData: any = {
        email: formData.email,
        password: password,
        firstName: firstName,
        surname1: surname1,
        roleId: availableRole.id, // Rol hardcodeado PROM_HOSPITAL_LIAISON
        countryCode: 'MX', // Código de país (2 caracteres) para validación
        countryName: 'Mexico' // Nombre completo del país para guardar
      }

      // Solo agregar campos opcionales si tienen valor
      if (middleName && middleName.trim() !== '') {
        promoterData.middleName = middleName
      }
      if (surname2 && surname2.trim() !== '') {
        promoterData.surname2 = surname2
      }
      if (phone && phone.trim() !== '') {
        promoterData.phone = phone
      }
      if (prefix && prefix.trim() !== '') {
        promoterData.prefix = prefix
      }
      if (hospitalId && hospitalId > 0) {
        promoterData.hospitalId = hospitalId
      }
      if (hospitalCode && hospitalCode.trim() !== '') {
        promoterData.hospitalCode = hospitalCode
      }
      // No enviar active, etc. para que use los defaults del backend
      
      console.log('🔄 Saving promoter data:', promoterData)
      console.log('🌍 CountryCode being sent:', 'MX')
      console.log('🌍 CountryName being sent:', 'Mexico')
      console.log('📋 Full promoterData object:', JSON.stringify(promoterData, null, 2))
      
      // Call onSave and wait for it to complete
      await onSave(promoterData)
      console.log('✅ Promoter save completed successfully')
      setHasUnsavedChanges(false)
      setLoading(false)
      
    } catch (error) {
      console.error('❌ Error in handleSave:', error)
      setLoading(false)
    }
  }

  const handleBack = () => {
    if (hasUnsavedChanges) {
      setShowUnsavedDialog(true)
    } else {
      onBack()
    }
  }

  const handleDiscardChanges = () => {
    setFormData(DEFAULT_PROMOTER_DATA)
    setFirstName('')
    setMiddleName('')
    setSurname1('')
    setSurname2('')
    setPassword('')
    setPhone('')
    setCountry('MX')
    setPrefix('')
    setActive(true)
    setHospitalId(null)
    setHospitalCode('')
    setRoleId(null)
    setHasUnsavedChanges(false)
    setShowUnsavedDialog(false)
    onBack()
  }


  // Rol hardcodeado - solo PROM_HOSPITAL_LIAISON
  const availableRole = {
    id: 15,
    code: 'PROM_HOSPITAL_LIAISON',
    name: 'Vinculación Hospitalaria',
    scope: 'PROMOTOR'
  }

  // Permisos hardcodeados para PROM_HOSPITAL_LIAISON
  const rolePermissions = [
    { id: 1, name: 'Admisión: Crear', code: 'hwm.admission.c', description: '' },
    { id: 2, name: 'Admisión: Ver', code: 'hwm.admission.r', description: '' },
    { id: 3, name: 'Admisión: Editar', code: 'hwm.admission.u', description: '' },
    { id: 5, name: 'Archivos Admisión: Crear', code: 'hwm.files_admission.c', description: '' },
    { id: 6, name: 'Archivos Hospital: Crear', code: 'hwm.files_in_hospital.c', description: '' },
    { id: 7, name: 'Archivos: Crear', code: 'hwm.files.c', description: '' },
    { id: 8, name: 'Archivos: Ver', code: 'hwm.files.r', description: '' },
    { id: 9, name: 'Archivos: Editar', code: 'hwm.files.u', description: '' },
    { id: 10, name: 'Archivos: Eliminar', code: 'hwm.files.d', description: '' },
    { id: 14, name: 'Eventos Promotor: Crear', code: 'hwm.event_promotor.c', description: '' },
    { id: 15, name: 'Eventos Promotor: Ver', code: 'hwm.event_promotor.r', description: '' },
    { id: 19, name: 'Eventos Hospital: Ver', code: 'hwm.event_hospital.r', description: '' },
    { id: 28, name: 'Chat: Enviar', code: 'hwm.chat.x', description: '' }
  ]

  const isFormValid = () => {
    return firstName.trim() !== '' && 
           surname1.trim() !== '' && 
           formData.email.trim() !== '' && 
           password.trim() !== '' &&
           password.trim().length >= 6 // Backend requires min 6 characters
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a Promotores
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-10 col-start-2 space-y-6">
          {/* Información Personal */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Información Personal
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Campos de nombre separados */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Primer Nombre *</Label>
                  <Input
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Primer nombre"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="middleName">Segundo Nombre</Label>
                  <Input
                    id="middleName"
                    value={middleName}
                    onChange={(e) => setMiddleName(e.target.value)}
                    placeholder="Segundo nombre (opcional)"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="surname1">Primer Apellido *</Label>
                  <Input
                    id="surname1"
                    value={surname1}
                    onChange={(e) => setSurname1(e.target.value)}
                    placeholder="Primer apellido"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="surname2">Segundo Apellido</Label>
                  <Input
                    id="surname2"
                    value={surname2}
                    onChange={(e) => setSurname2(e.target.value)}
                    placeholder="Segundo apellido (opcional)"
                  />
                </div>
              </div>

              {/* Correo Electrónico priorizado */}
              <div className="space-y-2">
                <Label htmlFor="email">Correo Electrónico *</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Ingresa tu correo electrónico"
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Campo de contraseña */}
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña *</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ingresa la contraseña"
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="hospital">Hospital *</Label>
                  <Select 
                    value={hospitalId?.toString() || ''} 
                    onValueChange={(value) => {
                      const selectedHospital = hospitals.find(h => h.id.toString() === value)
                      if (selectedHospital) {
                        setHospitalId(selectedHospital.id)
                        setHospitalCode(selectedHospital.code)
                        handleInputChange('hospital', selectedHospital.name)
                      }
                    }}
                    disabled={loadingHospitals}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={loadingHospitals ? "Cargando hospitales..." : "Seleccionar hospital"} />
                    </SelectTrigger>
                    <SelectContent className="max-h-[180px]">
                      {hospitals.map((hospital) => (
                        <SelectItem key={hospital.id} value={hospital.id.toString()}>
                          {hospital.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Ingresa tu teléfono"
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="country">Ubicación</Label>
                  <Select value="MX" onValueChange={(value) => setCountry(value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar ubicación" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[180px]">
                      <SelectItem value="MX">México</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Información Profesional */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Rol y Permisos
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="role">Rol</Label>
                <Select value={availableRole.id.toString()} disabled>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-[180px]">
                    <SelectItem value={availableRole.id.toString()}>
                      {availableRole.name} ({availableRole.scope})
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Permisos del Rol</Label>
                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                  {rolePermissions.map((permission, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {permission.name}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  {rolePermissions.length} permiso{rolePermissions.length !== 1 ? 's' : ''} asignado{rolePermissions.length !== 1 ? 's' : ''}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Botón de Crear Promotor */}
          <Button 
            onClick={handleSave} 
            className="w-full"
            disabled={loading || !isFormValid()}
          >
            {loading ? 'Creando...' : 'Crear Promotor'}
          </Button>
        </div>
      </div>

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
    </div>
  )
}
