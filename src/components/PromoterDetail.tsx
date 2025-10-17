import { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Badge } from './ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Progress } from './ui/progress'
import { Separator } from './ui/separator'
import { 
  ArrowLeft, 
  Building2, 
  Activity, 
  TrendingUp, 
  TrendingDown,
  Clock,
  CheckCircle,
  AlertCircle,
  User,
  Shield,
  Calendar,
  BarChart3,
  Mail,
  Phone,
  MapPin,
  Award,
  Users,
  Timer,
  Zap,
  Star,
  Target,
  FileText,
  AlertTriangle
} from 'lucide-react'
import { Promoter, PromoterDetailResult } from '@/api/api_im_outh/addons' 

interface PromoterDetailProps {
  promoter?: Promoter
  promoterDetail?: PromoterDetailResult
  onBack: () => void
  onSave: (promoter: Omit<Promoter, 'id'>) => void
}

export function PromoterDetail({ promoter, promoterDetail, onBack, onSave }: PromoterDetailProps) {
  const [formData, setFormData] = useState<Omit<Promoter, 'id'>>({
    initials: '',
    name: '',
    hospital: '',
    email: '',
    phone: '',
    active: true,
    casesOpen: 0,
    casesCompleted: 0,
    completionRate: 0,
    lastActivity: null,
    rating: 0,
    progress: { value: 0, max: 100 },
    permissions: []
  })

  const [originalData, setOriginalData] = useState<Omit<Promoter, 'id'>>({
    initials: '',
    name: '',
    hospital: '',
    email: '',
    phone: '',
    active: true,
    casesOpen: 0,
    casesCompleted: 0,
    completionRate: 0,
    lastActivity: null,
    rating: 0,
    progress: { value: 0, max: 100 },
    permissions: []
  })

  useEffect(() => {
    if (promoterDetail) {
      const data = {
        initials: promoterDetail.profile.initials || '',
        name: promoterDetail.profile.name || '',
        hospital: promoterDetail.profile.hospital || promoterDetail.personal.hospital || '',
        email: promoterDetail.profile.email || promoterDetail.personal.email || '',
        phone: promoterDetail.profile.phone || promoterDetail.personal.phone || '',
        active: true,
        casesOpen: promoterDetail.kpis.openCases || 0,
        casesCompleted: promoterDetail.kpis.completedCases || 0,
        completionRate: promoterDetail.kpis.completionRate || 0,
        lastActivity: promoterDetail.profile.lastActivity || null,
        rating: promoterDetail.kpis.rating || 0,
        progress: { value: promoterDetail.kpis.completionRate || 0, max: 100 },
        permissions: promoterDetail.rolePermissions.permissions || []
      }
      setFormData(data)
      setOriginalData(data)
    } else if (promoter) {
      const data = {
        initials: promoter.initials || '',
        name: promoter.name || '',
        hospital: promoter.hospital || '',
        email: promoter.email || '',
        phone: promoter.phone || '',
        active: promoter.active || true,
        casesOpen: promoter.casesOpen || 0,
        casesCompleted: promoter.casesCompleted || 0,
        completionRate: promoter.completionRate || 0,
        lastActivity: promoter.lastActivity || null,
        rating: promoter.rating || 0,
        progress: promoter.progress || { value: 0, max: 100 },
        permissions: []
      }
      setFormData(data)
      setOriginalData(data)
    } else {
      const defaultData = {
        initials: 'AG',
        name: 'Ana María González',
        hospital: 'Hospital Ángeles Pedregal',
        email: 'ana.gonzalez@angeles.com.mx',
        phone: '+52 55 1234 5678',
        active: true,
        casesOpen: 12,
        casesCompleted: 127,
        completionRate: 98,
        lastActivity: '2024-01-15T10:30:00Z',
        rating: 4.8,
        progress: { value: 85, max: 100 },
        permissions: ['Crear folios', 'Editar folios', 'Ver reportes', 'Gestionar pacientes']
      }
      setFormData(defaultData)
      setOriginalData(defaultData)
    }
  }, [promoter, promoterDetail])

  const handleBack = () => {
    onBack()
  }

  const getStatusColor = (casesOpen: number, casesCompleted: number) => {
    const total = casesOpen + casesCompleted
    if (total === 0) return 'text-gray-400'
    
    const ratio = casesOpen / total
    if (ratio > 0.6) return 'text-red-500'
    if (ratio > 0.4) return 'text-yellow-500'
    if (ratio > 0.2) return 'text-blue-500'
    return 'text-green-500'
  }

  const getStatusIcon = (casesOpen: number, casesCompleted: number) => {
    const total = casesOpen + casesCompleted
    if (total === 0) return Clock
    
    const ratio = casesOpen / total
    if (ratio > 0.6) return AlertTriangle
    if (ratio > 0.4) return AlertCircle
    if (ratio > 0.2) return Clock
    return CheckCircle
  }

  const StatusIcon = getStatusIcon(formData.casesOpen || 0, formData.casesCompleted || 0)
  const totalCases = (formData.casesOpen || 0) + (formData.casesCompleted || 0)
  const efficiencyRate = totalCases > 0 ? Math.round(((formData.casesCompleted || 0) / totalCases) * 100) : 0

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a Promotores
          </Button>
        </div>
      </div>

      {/* Container con 10 columnas de 12 */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-10 col-start-2">
          {/* Card Principal de Información del Promotor */}
          <Card className="mb-6">
        <CardContent className="p-6">
          {/* Header con Avatar y Nombre */}
          <div className="flex items-start gap-6 mb-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src="/placeholder-avatar.jpg" alt={formData.name} />
              <AvatarFallback className="text-xl bg-blue-100 text-blue-700">
                {formData.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{formData.name || 'Nombre del Promotor'}</h2>
              <p className="text-lg text-gray-700 mb-3">{promoterDetail?.profile.role || 'Promotor'}</p>
              <Badge variant="secondary" className="bg-blue-100 text-blue-700 border-blue-200">
                <User className="h-3 w-3 mr-1" />
                {formData.active ? 'Activo' : 'Inactivo'}
              </Badge>
            </div>
          </div>

          <Separator className="my-6" />

          {/* Subtítulo */}
          <div className="mb-6">
            <h4 className="leading-none flex items-center gap-2">
              <User className="h-5 w-5" />
              Información General
            </h4>
          </div>

          {/* Información en formato de inputs readonly */}
          <div className="space-y-4">
            {/* Nombre */}
            <div className="space-y-2">
              <Label htmlFor="name">Nombre</Label>
              <Input
                id="name"
                value={promoterDetail?.profile.name || '-'}
                readOnly
                className="bg-muted/30"
              />
            </div>
            
            {/* Correo Electrónico */}
            <div className="space-y-2">
              <Label htmlFor="email">Correo Electrónico</Label>
              <Input
                id="email"
                type="email"
                value={promoterDetail?.profile.email || promoterDetail?.personal.email || '-'}
                readOnly
                className="bg-muted/30"
              />
            </div>
            
            {/* Teléfono */}
            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                value={promoterDetail?.profile.phone || promoterDetail?.personal.phone || '-'}
                readOnly
                className="bg-muted/30"
              />
            </div>
            
            {/* Hospital y Ubicación en la misma línea */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="hospital">Hospital</Label>
                <Input
                  id="hospital"
                  value={promoterDetail?.profile.hospital || promoterDetail?.personal.hospital || '-'}
                  readOnly
                  className="bg-muted/30"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Ubicación</Label>
                <Input
                  id="location"
                  value="Mexico"
                  readOnly
                  className="bg-muted/30"
                />
              </div>
            </div>
            
            {/* Rol */}
            <div className="space-y-2">
              <Label htmlFor="role">Rol</Label>
              <Input
                id="role"
                value={promoterDetail?.profile.role || '-'}
                readOnly
                className="bg-muted/30"
              />
            </div>
          </div>


        </CardContent>
      </Card>

      {/* Card de Permisos del Rol */}
      {formData.permissions && formData.permissions.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Permisos del Rol
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {formData.permissions.map((permission, index) => (
                <Badge key={index} variant="outline" className="border-gray-300 text-gray-700">
                  {permission}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* KPIs Principales - Movidas abajo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-3">Casos Abiertos</p>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold text-foreground">{formData.casesOpen || 0}</p>
                <Activity className="h-6 w-6 text-orange-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-3">Casos Completados</p>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold text-foreground">{formData.casesCompleted || 0}</p>
                <CheckCircle className="h-6 w-6 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-3">Tasa de Completitud</p>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold text-foreground">{efficiencyRate}%</p>
                <Target className="h-6 w-6 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-3">Calificación</p>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold text-foreground">{formData.completionRate || 0}%</p>
                <Star className="h-6 w-6 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
        </div>
        </div>
      </div>
    </div>
  )
}
