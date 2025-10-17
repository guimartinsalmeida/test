'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  GitBranch, 
  FileText, 
  Activity,
  Calendar,
  Target,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  Download,
  Filter
} from 'lucide-react'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

// Datos de ejemplo para las gráficas
const weeklyData = [
  { name: 'Lun', promotores: 24, flujos: 18, formularios: 32 },
  { name: 'Mar', promotores: 30, flujos: 22, formularios: 28 },
  { name: 'Mié', promotores: 28, flujos: 25, formularios: 35 },
  { name: 'Jue', promotores: 35, flujos: 19, formularios: 40 },
  { name: 'Vie', promotores: 32, flujos: 28, formularios: 38 },
  { name: 'Sáb', promotores: 18, flujos: 15, formularios: 22 },
  { name: 'Dom', promotores: 12, flujos: 10, formularios: 15 },
]

const monthlyTrends = [
  { month: 'Ene', casos: 156, eficiencia: 85 },
  { month: 'Feb', casos: 142, eficiencia: 88 },
  { month: 'Mar', casos: 178, eficiencia: 82 },
  { month: 'Abr', casos: 165, eficiencia: 90 },
  { month: 'May', casos: 193, eficiencia: 87 },
  { month: 'Jun', casos: 201, eficiencia: 92 },
]

const flowPerformance = [
  { name: 'Registro de Paciente', completados: 89, tiempo: 12, eficiencia: 94 },
  { name: 'Admisión en Hospital', completados: 76, tiempo: 18, eficiencia: 87 },
  { name: 'Seguimiento in-Hospital', completados: 82, tiempo: 25, eficiencia: 91 },
  { name: 'Cierre y Postventa', completados: 71, tiempo: 15, eficiencia: 85 },
]

const formUsageData = [
  { name: 'Formulario de Ingreso', value: 35, color: '#266bed' },
  { name: 'Evaluación Médica', value: 28, color: '#4880ee' },
  { name: 'Consentimiento', value: 22, color: '#6a94f0' },
  { name: 'Alta Médica', value: 15, color: '#8ca8f2' },
]

const promoterMetrics = [
  { name: 'María García', casos: 28, eficiencia: 95, hospital: 'Hospital Central' },
  { name: 'Carlos López', casos: 24, eficiencia: 88, hospital: 'Centro Metropolitano' },
  { name: 'Ana Rodríguez', casos: 31, eficiencia: 92, hospital: 'Hospital Santa María' },
  { name: 'David Wilson', casos: 19, eficiencia: 89, hospital: 'Centro Universitario' },
]

export function AnalyticsSection() {
  const [timeRange, setTimeRange] = useState('7d')

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1>Analíticas</h1>
          <p className="text-muted-foreground">Resumen completo del rendimiento y métricas del sistema</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Últimos 7 días</SelectItem>
              <SelectItem value="30d">Últimos 30 días</SelectItem>
              <SelectItem value="90d">Últimos 3 meses</SelectItem>
              <SelectItem value="1y">Último año</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* KPIs principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Promotores Activos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span>+2 desde el mes pasado</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Casos Totales</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,156</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span>+12% vs mes anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Flujos Completados</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">318</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span>+8% esta semana</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eficiencia Promedio</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">89%</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingDown className="h-3 w-3 text-orange-500" />
              <span>-2% vs objetivo</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráficas principales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Actividad Semanal */}
        <Card>
          <CardHeader>
            <CardTitle className="font-bold">Actividad Semanal</CardTitle>
            <p className="text-sm text-muted-foreground">
              Comparativa de actividad por módulo durante la semana
            </p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Bar dataKey="promotores" fill="#266bed" name="Promotores" radius={[2, 2, 0, 0]} />
                <Bar dataKey="flujos" fill="#4880ee" name="Flujos" radius={[2, 2, 0, 0]} />
                <Bar dataKey="formularios" fill="#6a94f0" name="Formularios" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Tendencias Mensuales */}
        <Card>
          <CardHeader>
            <CardTitle className="font-bold">Tendencias Mensuales</CardTitle>
            <p className="text-sm text-muted-foreground">
              Evolución de casos procesados y eficiencia
            </p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis yAxisId="left" stroke="#6b7280" />
                <YAxis yAxisId="right" orientation="right" stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Area 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="casos" 
                  stroke="#266bed" 
                  fill="#266bed" 
                  fillOpacity={0.1}
                  name="Casos Procesados"
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="eficiencia" 
                  stroke="#1e40af" 
                  strokeWidth={3}
                  name="Eficiencia (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Rendimiento por Flujo y Uso de Formularios */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Rendimiento por Flujo */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-bold">Rendimiento por Flujo de Trabajo</CardTitle>
            <p className="text-sm text-muted-foreground">
              Métricas detalladas de cada proceso
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {flowPerformance.map((flow, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium">{flow.name}</h4>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <CheckCircle className="h-4 w-4" />
                        <span>{flow.completados} completados</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{flow.tiempo} min promedio</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-semibold">{flow.eficiencia}%</div>
                    <Badge 
                      variant="secondary" 
                      className={`${
                        flow.eficiencia >= 90 ? 'bg-green-100 text-green-700' :
                        flow.eficiencia >= 85 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}
                    >
                      {flow.eficiencia >= 90 ? 'Excelente' :
                       flow.eficiencia >= 85 ? 'Bueno' : 'Necesita mejora'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Uso de Formularios */}
        <Card>
          <CardHeader>
            <CardTitle className="font-bold">Uso de Formularios</CardTitle>
            <p className="text-sm text-muted-foreground">
              Distribución por tipo de formulario
            </p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={formUsageData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                >
                  {formUsageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-4">
              {formUsageData.map((item, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-muted-foreground truncate">{item.name}</span>
                  </div>
                  <span className="font-medium">{item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ranking de Promotores */}
      <Card>
        <CardHeader>
          <CardTitle className="font-bold">Ranking de Promotores</CardTitle>
          <p className="text-sm text-muted-foreground">
            Rendimiento de promotores médicos por casos procesados y eficiencia
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {promoterMetrics.map((promoter, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-sm transition-shadow">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-primary-100 text-primary-700 rounded-full font-medium">
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="font-medium">{promoter.name}</h4>
                    <p className="text-sm text-muted-foreground">{promoter.hospital}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <div className="text-lg font-semibold">{promoter.casos}</div>
                    <div className="text-xs text-muted-foreground">Casos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold">{promoter.eficiencia}%</div>
                    <div className="text-xs text-muted-foreground">Eficiencia</div>
                  </div>
                  <Badge 
                    variant="secondary" 
                    className={`${
                      promoter.eficiencia >= 93 ? 'bg-green-100 text-green-700' :
                      promoter.eficiencia >= 90 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-orange-100 text-orange-700'
                    }`}
                  >
                    {promoter.eficiencia >= 93 ? '★ Top' :
                     promoter.eficiencia >= 90 ? 'Excelente' : 'Bueno'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Métricas adicionales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Tiempo Promedio de Respuesta</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary-600">14.2 min</div>
            <p className="text-sm text-muted-foreground mt-1">
              Tiempo desde inicio hasta completar flujo
            </p>
            <div className="flex items-center gap-1 mt-2 text-xs">
              <TrendingDown className="h-3 w-3 text-green-500" />
              <span className="text-green-600">-1.5 min vs mes anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Tasa de Completitud</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">94.8%</div>
            <p className="text-sm text-muted-foreground mt-1">
              Flujos completados exitosamente
            </p>
            <div className="flex items-center gap-1 mt-2 text-xs">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-green-600">+2.3% vs mes anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Alertas Activas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">3</div>
            <p className="text-sm text-muted-foreground mt-1">
              Procesos que requieren atención
            </p>
            <div className="flex items-center gap-1 mt-2 text-xs">
              <AlertCircle className="h-3 w-3 text-orange-500" />
              <span className="text-orange-600">2 críticas, 1 advertencia</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}