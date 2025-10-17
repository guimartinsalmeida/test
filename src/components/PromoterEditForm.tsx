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
import { Promoter, getHospitalsFromSchema, getPromoterDetail } from '@/api/api_im_outh/addons'

interface PromoterEditFormProps {
  promoter: Promoter
  onBack: () => void
  onSave: (promoter: Omit<Promoter, 'id'>) => void
}

export function PromoterEditForm({ promoter, onBack, onSave }: PromoterEditFormProps) {
  const [formData, setFormData] = useState<Omit<Promoter, 'id'>>({
    name: '',
    hospital: '',
    openCases: 0,
    completedCases: 0,
    role: 'promotor',
    permissions: ['Gestión de Casos'],
    email: '',
    phone: '',
    startDate: '',
    lastActivity: '',
    department: 'Promoción Médica',
    location: 'Ciudad de México',
    supervisor: '',
    performance: 0,
    totalPatients: 0,
    averageResolutionTime: 0,
    certifications: [],
    languages: ['Español'],
    specialties: []
  })
  
  // Estados para campos separados
  const [firstName, setFirstName] = useState('')
  const [middleName, setMiddleName] = useState('')
  const [surname1, setSurname1] = useState('')
  const [surname2, setSurname2] = useState('')
  const [phone, setPhone] = useState('')
  const [hospitalId, setHospitalId] = useState<number | null>(null)
  const [hospitalCode, setHospitalCode] = useState('')
  
  // Estado para la lista de hospitales del schema
  const [hospitals, setHospitals] = useState<Array<{id: number, name: string, code: string}>>([])
  const [loadingHospitals, setLoadingHospitals] = useState(false)
  
  const [originalData, setOriginalData] = useState<Omit<Promoter, 'id'>>({
    name: '',
    hospital: '',
    openCases: 0,
    completedCases: 0,
    role: 'promotor',
    permissions: ['Gestión de Casos'],
    email: '',
    phone: '',
    startDate: '',
    lastActivity: '',
    department: 'Promoción Médica',
    location: 'Ciudad de México',
    supervisor: '',
    performance: 0,
    totalPatients: 0,
    averageResolutionTime: 0,
    certifications: [],
    languages: ['Español'],
    specialties: []
  })
  
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [loading, setLoading] = useState(false)
  const [promoterDetail, setPromoterDetail] = useState<any>(null)
  const [loadingDetails, setLoadingDetails] = useState(false)

  // Rol hardcodeado - solo PROM_HOSPITAL_LIAISON
  const availableRole = {
    id: 15,
    code: 'PROM_HOSPITAL_LIAISON',
    name: 'Vinculación Hospitalaria',
    scope: 'PROMOTOR'
  }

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

  // Cargar detalles del promotor para obtener permisos
  useEffect(() => {
    const loadPromoterDetails = async () => {
      if (promoter && promoter.id) {
        try {
          setLoadingDetails(true)
          console.log('🔄 Cargando detalles del promotor para edición:', promoter.id)
          const detailResult = await getPromoterDetail(promoter.id)
          if (detailResult) {
            setPromoterDetail(detailResult)
            console.log('✅ Detalles del promotor cargados:', detailResult)
          }
        } catch (error) {
          console.error('❌ Error cargando detalles del promotor:', error)
        } finally {
          setLoadingDetails(false)
        }
      }
    }

    loadPromoterDetails()
  }, [promoter])

  // Initialize form data when promoter changes
  useEffect(() => {
    if (promoter) {
      console.log('🔄 PromoterEditForm received promoter:', promoter)
      console.log('🏥 Hospital from promoter:', promoter.hospital)
      
      // Separar el nombre completo en campos individuales de manera inteligente
      const fullName = (promoter.name || '').trim()
      const nameParts = fullName.split(' ').filter(part => part.length > 0)
      
      // Lógica mejorada para separar nombres:
      // - Si hay 1 parte: es el primer nombre
      // - Si hay 2 partes: primer nombre + primer apellido
      // - Si hay 3 partes: primer nombre + segundo nombre + primer apellido
      // - Si hay 4+ partes: primer nombre + segundo nombre + primer apellido + segundo apellido
      
      let firstName = '', middleName = '', surname1 = '', surname2 = ''
      
      if (nameParts.length >= 1) firstName = nameParts[0]
      if (nameParts.length >= 2) {
        // Si hay 2 partes, la segunda es el primer apellido
        if (nameParts.length === 2) {
          surname1 = nameParts[1]
        } else {
          // Si hay 3+ partes, la segunda es el segundo nombre
          middleName = nameParts[1]
        }
      }
      if (nameParts.length >= 3) {
        // Si hay 3 partes, la tercera es el primer apellido
        if (nameParts.length === 3) {
          surname1 = nameParts[2]
        } else {
          // Si hay 4+ partes, la tercera es el primer apellido
          surname1 = nameParts[2]
        }
      }
      if (nameParts.length >= 4) {
        // Si hay 4+ partes, la cuarta es el segundo apellido
        surname2 = nameParts[3]
      }
      
      setFirstName(firstName)
      setMiddleName(middleName)
      setSurname1(surname1)
      setSurname2(surname2)
      
      console.log('🔍 Separating name:', fullName, '→', {
        parts: nameParts.length,
        firstName,
        middleName,
        surname1,
        surname2
      })
      
      // Pre-llenar otros campos
      setPhone(promoter.phone || '')
      
      // Buscar el hospital en la lista y pre-seleccionarlo
      if (promoter.hospital && hospitals.length > 0) {
        const foundHospital = hospitals.find(h => h.name === promoter.hospital)
        if (foundHospital) {
          setHospitalId(foundHospital.id)
          setHospitalCode(foundHospital.code)
        }
      } else {
        // Reset hospital selection if no hospital found
        setHospitalId(null)
        setHospitalCode('')
      }
      
      const data = {
        name: promoter.name || '',
        hospital: promoter.hospital || '',
        openCases: promoter.openCases || 0,
        completedCases: promoter.completedCases || 0,
        role: promoter.role || 'promotor',
        permissions: promoter.permissions || ['Gestión de Casos'],
        email: promoter.email || '',
        phone: promoter.phone || '',
        startDate: promoter.startDate || new Date().toISOString().split('T')[0],
        lastActivity: promoter.lastActivity || new Date().toISOString().split('T')[0],
        department: promoter.department || 'Promoción Médica',
        location: promoter.location || 'Ciudad de México',
        supervisor: promoter.supervisor || '',
        performance: promoter.performance || 0,
        totalPatients: promoter.totalPatients || 0,
        averageResolutionTime: promoter.averageResolutionTime || 0,
        certifications: promoter.certifications || [],
        languages: promoter.languages || ['Español'],
        specialties: promoter.specialties || []
      }
      setFormData(data)
      setOriginalData(data)
    }
  }, [promoter, hospitals])

  // Actualizar permisos cuando se cargan los detalles del promotor
  useEffect(() => {
    if (promoterDetail && promoterDetail.rolePermissions) {
      const permissions = promoterDetail.rolePermissions.permissions || []
      console.log('🔄 Actualizando permisos desde API:', permissions)
      setFormData(prev => ({
        ...prev,
        permissions: permissions
      }))
    }
  }, [promoterDetail])

  // Actualizar nombre completo cuando cambien los campos individuales
  useEffect(() => {
    const fullName = [firstName, middleName, surname1, surname2]
      .filter(name => name.trim() !== '')
      .join(' ')
    
    setFormData(prev => ({ ...prev, name: fullName }))
  }, [firstName, middleName, surname1, surname2])

  // Detectar cambios en el formulario
  useEffect(() => {
    const currentName = [firstName, middleName, surname1, surname2].filter(name => name.trim() !== '').join(' ')
    const currentData = {
      name: currentName,
      email: formData.email || '',
      phone: phone || '',
      hospital: formData.hospital || '',
      hospitalId: hospitalId || null,
      hospitalCode: hospitalCode || ''
    }

    const originalFormData = {
      name: originalData.name || '',
      email: originalData.email || '',
      phone: originalData.phone || '',
      hospital: originalData.hospital || '',
      hospitalId: originalData.hospitalId || null,
      hospitalCode: originalData.hospitalCode || ''
    }

    // Compare each field individually for better debugging
    const nameChanged = currentData.name !== originalFormData.name
    const emailChanged = currentData.email !== originalFormData.email
    const phoneChanged = currentData.phone !== originalFormData.phone
    const hospitalChanged = currentData.hospital !== originalFormData.hospital
    const hospitalIdChanged = currentData.hospitalId !== originalFormData.hospitalId
    const hospitalCodeChanged = currentData.hospitalCode !== originalFormData.hospitalCode

    const hasChanges = nameChanged || emailChanged || phoneChanged || hospitalChanged || hospitalIdChanged || hospitalCodeChanged
    
    console.log('🔍 Change detection:', {
      currentData,
      originalFormData,
      changes: {
        name: nameChanged,
        email: emailChanged,
        phone: phoneChanged,
        hospital: hospitalChanged,
        hospitalId: hospitalIdChanged,
        hospitalCode: hospitalCodeChanged
      },
      hasChanges
    })
    
    setHasUnsavedChanges(hasChanges)
  }, [firstName, middleName, surname1, surname2, formData.email, phone, formData.hospital, hospitalId, hospitalCode, originalData])


  const handleInputChange = (field: keyof Omit<Promoter, 'id'>, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSave = async () => {
    try {
      setLoading(true)
      
      // Combinar los campos de nombre separados
      const fullName = [firstName, middleName, surname1, surname2]
        .filter(name => name.trim() !== '')
        .join(' ')
      
      const promoterData: any = {
        ...formData,
        name: fullName,
        email: formData.email,
        firstName: firstName,
        surname1: surname1,
        roleId: availableRole.id, // Rol hardcodeado PROM_HOSPITAL_LIAISON (ID: 15)
        countryCode: 'MX',
        countryName: 'Mexico'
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
      if (hospitalId && hospitalId > 0) {
        promoterData.hospitalId = hospitalId
      }
      if (hospitalCode && hospitalCode.trim() !== '') {
        promoterData.hospitalCode = hospitalCode
      }
      
      // Ensure hospital name is included
      if (formData.hospital) {
        promoterData.hospital = formData.hospital
      }
      
      console.log('🔄 Saving promoter data:', promoterData)
      
      await onSave(promoterData)
      setOriginalData(promoterData)
      setHasUnsavedChanges(false)
    } catch (error) {
      console.error('Error saving promoter:', error)
    } finally {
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
    setFormData(originalData)
    
    // Reset name fields to original
    const nameParts = originalData.name.split(' ')
    setFirstName(nameParts[0] || '')
    setMiddleName(nameParts[1] || '')
    setSurname1(nameParts[2] || '')
    setSurname2(nameParts[3] || '')
    
    // Reset phone and hospital fields
    setPhone(originalData.phone || '')
    
    // Reset hospital selection
    if (originalData.hospital && hospitals.length > 0) {
      const foundHospital = hospitals.find(h => h.name === originalData.hospital)
      if (foundHospital) {
        setHospitalId(foundHospital.id)
        setHospitalCode(foundHospital.code)
      }
    }
    
    setHasUnsavedChanges(false)
    setShowUnsavedDialog(false)
    onBack()
  }



  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={handleBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver a Promotores
        </Button>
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
                    placeholder="correo@hospital.com"
                    className="pl-10"
                  />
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
                  <Label htmlFor="location">Ubicación</Label>
                  <Select value="MX" onValueChange={(value) => {}}>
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

          {/* Card de Permisos del Rol - Misma lógica que PromoterDetail */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Permisos del Rol
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingDetails ? (
                <div className="flex items-center justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
                  <span className="ml-2 text-sm text-muted-foreground">Cargando permisos...</span>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="role">Rol</Label>
                    <Input
                      id="role"
                      value={`${availableRole.name} (${availableRole.scope})`}
                      readOnly
                      className="bg-muted/30"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Permisos del Rol</Label>
                    <div className="flex flex-wrap gap-2">
                      {formData.permissions && formData.permissions.length > 0 ? (
                        formData.permissions.map((permission, index) => (
                          <Badge key={index} variant="outline" className="border-gray-300 text-gray-700">
                            {permission}
                          </Badge>
                        ))
                      ) : (
                        <div className="text-sm text-muted-foreground">
                          No hay permisos asignados
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>


      {/* Botón de Actualizar */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-10 col-start-2">
          <Button 
            onClick={handleSave} 
            className="w-full"
            variant="default"
            disabled={loading || !firstName.trim() || !surname1.trim() || !formData.email.trim() || !hasUnsavedChanges}
          >
            {loading ? 'Actualizando...' : hasUnsavedChanges ? 'Actualizar' : 'Actualizar'}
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
