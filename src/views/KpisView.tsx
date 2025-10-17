import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, Legend, LineChart, Line } from 'recharts'
import { TrendingUp, TrendingDown, Users, Activity, FileText, Receipt, Calendar, Building2, Star, Target, CheckCircle, DollarSign, Briefcase, AlertTriangle, ListOrdered, BarChart3, Table2, Filter, Edit2, Save, X, ChevronDown, ChevronUp } from 'lucide-react' 
import { useTranslation } from 'react-i18next'
import { useState, useEffect, useMemo } from 'react'
import { type Metric } from '@/api/api_im_outh/addons' 
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Button } from '../components/ui/button' 
import { Switch } from '../components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'

import { fetchKPIsData, KpisMockResult } from '@/constants/kpis'
import { Input } from '../components/ui/input'
import { CalendarDays } from 'lucide-react'

type KPIsResult = KpisMockResult;

interface UnifiedFiltersProps {
  dateRange: DateRange;
  setDateRange: (value: DateRange) => void;
  hospital: string;
  setHospital: (value: string) => void;
  region: string;
  setRegion: (value: string) => void;
  origenComercial: string;
  setOrigenComercial: (value: string) => void;
  cliente: string;
  setCliente: (value: string) => void;
  tipoPaciente1: string;
  setTipoPaciente1: (value: string) => void;
  admision: string;
  setAdmision: (value: string) => void;
  promotor: string;
  setPromotor: (value: string) => void;
  statusPds: string;
  setStatusPds: (value: string) => void;
  fechaDesde: string;
  setFechaDesde: (value: string) => void;
  fechaHasta: string;
  setFechaHasta: (value: string) => void;
  data?: KPIsResult;
  showFilters?: boolean;
  onToggleFilters?: () => void;
  comparativeTitle?: string;
  onEditTitle?: () => void;
  isEditingTitle?: boolean;
  onSaveTitle?: (newTitle: string) => void;
  onCancelEditTitle?: () => void;
  comparativeTitle1?: string;
  comparativeTitle2?: string;
}

const UnifiedFilters = ({
  dateRange, setDateRange,
  hospital, setHospital,
  region, setRegion,
  origenComercial, setOrigenComercial,
  cliente, setCliente,
  tipoPaciente1, setTipoPaciente1,
  admision, setAdmision,
  promotor, setPromotor,
  statusPds, setStatusPds,
  fechaDesde, setFechaDesde,
  fechaHasta, setFechaHasta,
  data,
  showFilters = true,
  onToggleFilters,
  comparativeTitle,
  onEditTitle,
  isEditingTitle = false,
  onSaveTitle,
  onCancelEditTitle,
  comparativeTitle1,
  comparativeTitle2
}: UnifiedFiltersProps) => {
  const dateRangeMap: Record<DateRange, string> = {
    lastWeek: 'Última Semana',
    lastMonth: 'Último Mes',
    last3Months: 'Últimos 3 Meses',
    last6Months: 'Últimos 6 Meses',
    lastYear: 'Último Año',
  };

  const hospitales = ['Todos', 'Hospital Central', 'Clínica del Norte', 'Sanatorio Metropolitano'];
  const regiones = ['Todas', 'Norte', 'Centro', 'Sur', 'Oriente', 'Occidente'];
  const origenesComerciales = ['Todos', 'Directo', 'Referido', 'Online', 'Telefónico', 'Walk-in', 'Marketing'];
  const clientes = data ? ['Todos', ...data.clientesResumen.slice(0, 15).map(c => c.cliente)] : ['Todos'];
  const tiposPaciente1 = ['Todos', 'Ambulatorio', 'Hospitalario', 'Urgencias', 'Consulta Externa', 'Cirugía'];
  const admisiones = ['Todas', 'Electiva', 'Urgencia', 'Emergencia', 'Programada'];
  const promotores = data ? ['Todos', ...data.promotoresResumen.slice(0, 15).map(p => p.promotor)] : ['Todos'];
  const statusPdsOptions = ['Todos', 'Activo', 'Inactivo', 'Pendiente', 'Suspendido', 'En Proceso'];

  const [tempTitle, setTempTitle] = useState(comparativeTitle || '');

  const handleSaveTitle = () => {
    if (onSaveTitle && tempTitle.trim()) {
      onSaveTitle(tempTitle.trim());
    }
  };

  const handleCancelEdit = () => {
    setTempTitle(comparativeTitle || '');
    if (onCancelEditTitle) {
      onCancelEditTitle();
    }
  };

  useEffect(() => {
    setTempTitle(comparativeTitle || '');
  }, [comparativeTitle]);

  return (
    <div className="space-y-4">
      {/* Header con toggle de filtros */}
      {(onToggleFilters || comparativeTitle) && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {onToggleFilters && (
              <Button
                onClick={onToggleFilters}
                variant="ghost"
                size="sm"
                className="flex items-center gap-2 px-0 border-0 shadow-none hover:bg-transparent"
              >
                <Filter className="h-4 w-4" />
                <span className="mr-10">Filtros</span>
                {showFilters ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            )}
            {comparativeTitle && (
              <div className="flex items-center gap-2">
                {isEditingTitle ? (
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-sm ${
                      comparativeTitle === comparativeTitle1 ? 'bg-blue-500' : 'bg-slate-500'
                    }`}></div>
                    <Input
                      value={tempTitle}
                      onChange={(e) => setTempTitle(e.target.value)}
                      className="h-8 w-48"
                      placeholder="Nombre de comparativa"
                    />
                    <Button size="sm" onClick={handleSaveTitle} className="h-8 w-8 p-0">
                      <Save className="h-3 w-3" />
                    </Button>
                    <Button size="sm" onClick={handleCancelEdit} variant="outline" className="h-8 w-8 p-0">
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-sm ${
                      comparativeTitle === comparativeTitle1 ? 'bg-blue-500' : 'bg-slate-500'
                    }`}></div>
                    <h3 className="text-lg font-semibold text-gray-900">{comparativeTitle}</h3>
                    <Button
                      onClick={onEditTitle}
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0"
                    >
                      <Edit2 className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Filtros */}
      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
        showFilters ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
      }`}>
        <div className="grid grid-cols-10 gap-2 bg-gray-50 rounded-lg py-4 px-0">
          {/* Fecha Desde */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-700">Desde</label>
            <Input
              type="date"
              value={fechaDesde}
              onChange={(e) => setFechaDesde(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Fecha Hasta */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-700">Hasta</label>
            <Input
              type="date"
              value={fechaHasta}
              onChange={(e) => setFechaHasta(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Hospital */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-700">Hospital</label>
            <Select value={hospital} onValueChange={setHospital}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Hospital" />
              </SelectTrigger>
              <SelectContent>
                {hospitales.map(h => (
                  <SelectItem key={h} value={h}>{h}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Región */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-700">Región</label>
            <Select value={region} onValueChange={setRegion}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Región" />
              </SelectTrigger>
              <SelectContent>
                {regiones.map(r => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Origen Comercial */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-700">Origen</label>
            <Select value={origenComercial} onValueChange={setOrigenComercial}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Origen" />
              </SelectTrigger>
              <SelectContent>
                {origenesComerciales.map(o => (
                  <SelectItem key={o} value={o}>{o}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Cliente */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-700">Cliente</label>
            <Select value={cliente} onValueChange={setCliente}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Cliente" />
              </SelectTrigger>
              <SelectContent>
                {clientes.map(c => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Tipo Paciente 1 */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-700">Tipo Paciente</label>
            <Select value={tipoPaciente1} onValueChange={setTipoPaciente1}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Tipo Paciente" />
              </SelectTrigger>
              <SelectContent>
                {tiposPaciente1.map(t => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Admisión */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-700">Admisión</label>
            <Select value={admision} onValueChange={setAdmision}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Admisión" />
              </SelectTrigger>
              <SelectContent>
                {admisiones.map(a => (
                  <SelectItem key={a} value={a}>{a}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Promotor */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-700">Promotor</label>
            <Select value={promotor} onValueChange={setPromotor}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Promotor" />
              </SelectTrigger>
              <SelectContent>
                {promotores.map(p => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Status PDS */}
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-700">Status PDS</label>
            <Select value={statusPds} onValueChange={setStatusPds}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Status PDS" />
              </SelectTrigger>
              <SelectContent>
                {statusPdsOptions.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}; 

const iconMap = {
    DollarSign: DollarSign,
    Users: Users,
    Receipt: Receipt,
    Target: Target,
    Star: Star,
    Briefcase: Briefcase,
    Building2: Building2,
};

const renderIcon = (iconName: keyof typeof iconMap) => {
    const IconComponent = iconMap[iconName] || Briefcase;
    return <IconComponent className="h-4 w-4 text-muted-foreground" />;
};

const renderTrendIndicator = (trend: number) => {
    const isPositive = trend >= 0;
    const TrendIcon = isPositive ? TrendingUp : TrendingDown;
    const trendText = isPositive ? `+${trend}%` : `${trend}%`;
    const trendClass = isPositive ? 'text-green-600' : 'text-red-600';
    
    return (
        <div className={`flex items-center text-xs ${trendClass}`}>
            <TrendIcon className="mr-1 h-3 w-3" />
            {trendText} vs mes anterior
        </div>
    );
};

type ActorType = 'promotor' | 'cliente' | 'especialidad' | 'medico';
type ReportMode = 'overview' | 'facturacion' | 'pacientes' | 'cheque';
type ComparisonDataType = 'general' | 'pacientes' | 'facturacion' | 'cheque';


interface PromoterPerformanceProps {
    data: KPIsResult;
}

type DateRange = 'lastWeek' | 'lastMonth' | 'last3Months' | 'last6Months' | 'lastYear';
type Hospital = string;

const PromoterPerformance = ({ data }: PromoterPerformanceProps) => {
    const [dateRange, setDateRange] = useState<DateRange>('last3Months');
    const [hospital, setHospital] = useState<string>('Todos');
    const [region, setRegion] = useState<string>('Todas');
    const [origenComercial, setOrigenComercial] = useState<string>('Todos');
    const [cliente, setCliente] = useState<string>('Todos');
    const [tipoPaciente1, setTipoPaciente1] = useState<string>('Todos');
    const [admision, setAdmision] = useState<string>('Todas');
    const [promotor, setPromotor] = useState<string>('Todos');
    const [statusPds, setStatusPds] = useState<string>('Todos');
    const [fechaDesde, setFechaDesde] = useState<string>('');
    const [fechaHasta, setFechaHasta] = useState<string>('');
    
    const [showFilters, setShowFilters] = useState(false);

    const [dateRange2, setDateRange2] = useState<DateRange>('last3Months');
    const [hospital2, setHospital2] = useState<string>('Todos');
    const [region2, setRegion2] = useState<string>('Todas');
    const [origenComercial2, setOrigenComercial2] = useState<string>('Todos');
    const [cliente2, setCliente2] = useState<string>('Todos');
    const [tipoPaciente1_2, setTipoPaciente1_2] = useState<string>('Todos');
    const [admision2, setAdmision2] = useState<string>('Todas');
    const [promotor2, setPromotor2] = useState<string>('Todos');
    const [statusPds2, setStatusPds2] = useState<string>('Todos');
    const [fechaDesde2, setFechaDesde2] = useState<string>('');
    const [fechaHasta2, setFechaHasta2] = useState<string>('');
    
    const [metricView, setMetricView] = useState<'facturacion' | 'pacientes'>('facturacion');

    const performanceData = useMemo(() => {
        const top10Promotores = [...data.promotoresResumen]
            .sort((a, b) => b.facturacion.Actual - a.facturacion.Actual)
            .slice(0, 10);

        return top10Promotores.map(p => ({
            name: p.promotor,
            facturacion: p.facturacion.Actual,
            pacientes: p.pacientes.Actual,
            cheque: p.cheque.Actual,
            growth: p.facturacion.VariacionP ? p.facturacion.VariacionP * 100 : 0
        }));
    }, [data]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Desempeño de Promotores</h2>
                    <p className="text-gray-600 text-sm">Análisis de rendimiento individual de promotores</p>
                </div>
            </div>

            {/* Filtros Unificados */}
            <UnifiedFilters
                dateRange={dateRange}
                setDateRange={setDateRange}
                hospital={hospital}
                setHospital={setHospital}
                region={region}
                setRegion={setRegion}
                origenComercial={origenComercial}
                setOrigenComercial={setOrigenComercial}
                cliente={cliente}
                setCliente={setCliente}
                tipoPaciente1={tipoPaciente1}
                setTipoPaciente1={setTipoPaciente1}
                admision={admision}
                setAdmision={setAdmision}
                promotor={promotor}
                setPromotor={setPromotor}
                statusPds={statusPds}
                setStatusPds={setStatusPds}
                fechaDesde={fechaDesde}
                setFechaDesde={setFechaDesde}
                fechaHasta={fechaHasta}
                setFechaHasta={setFechaHasta}
                data={data}
                showFilters={showFilters}
                onToggleFilters={() => setShowFilters(!showFilters)}
            />

            {/* Filtro específico para esta sección */}
            <div className="flex items-end gap-4 mt-4">
                <div className="flex flex-col space-y-1">
                    <label className="text-xs font-medium text-gray-700">Métrica</label>
                    <Select value={metricView} onValueChange={(value) => setMetricView(value as 'facturacion' | 'pacientes')}>
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder="Métrica" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="facturacion">Facturación</SelectItem>
                            <SelectItem value="pacientes">Pacientes</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Histórico Facturación vs Cheque Promedio</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={[
                                { mes: 'Ene', facturacion: 125000, chequePromedio: 2500 },
                                { mes: 'Feb', facturacion: 142000, chequePromedio: 2650 },
                                { mes: 'Mar', facturacion: 138000, chequePromedio: 2580 },
                                { mes: 'Abr', facturacion: 155000, chequePromedio: 2750 },
                                { mes: 'May', facturacion: 168000, chequePromedio: 2800 },
                                { mes: 'Jun', facturacion: 175000, chequePromedio: 2850 },
                                { mes: 'Jul', facturacion: 162000, chequePromedio: 2700 },
                                { mes: 'Ago', facturacion: 178000, chequePromedio: 2900 },
                                { mes: 'Sep', facturacion: 185000, chequePromedio: 2950 },
                                { mes: 'Oct', facturacion: 192000, chequePromedio: 3000 },
                                { mes: 'Nov', facturacion: 198000, chequePromedio: 3050 },
                                { mes: 'Dic', facturacion: 205000, chequePromedio: 3100 }
                            ]}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="mes" />
                                <YAxis yAxisId="left" />
                                <YAxis yAxisId="right" orientation="right" />
                                <Tooltip 
                                    formatter={(value, name) => {
                                        if (name === 'facturacion') return [`$${value.toLocaleString()}`, 'Facturación'];
                                        if (name === 'chequePromedio') return [`$${value.toLocaleString()}`, 'Cheque Promedio'];
                                        return [value, name];
                                    }}
                                />
                                <Legend />
                                <Line yAxisId="left" type="monotone" dataKey="facturacion" stroke="#3B82F6" strokeWidth={2} name="Facturación" />
                                <Line yAxisId="right" type="monotone" dataKey="chequePromedio" stroke="#10B981" strokeWidth={2} name="Cheque Promedio" />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Histórico Promotores Activos vs Pacientes</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={[
                                { mes: 'Ene', promotoresActivos: 45, pacientes: 1250 },
                                { mes: 'Feb', promotoresActivos: 48, pacientes: 1380 },
                                { mes: 'Mar', promotoresActivos: 46, pacientes: 1320 },
                                { mes: 'Abr', promotoresActivos: 52, pacientes: 1450 },
                                { mes: 'May', promotoresActivos: 55, pacientes: 1580 },
                                { mes: 'Jun', promotoresActivos: 58, pacientes: 1650 },
                                { mes: 'Jul', promotoresActivos: 54, pacientes: 1520 },
                                { mes: 'Ago', promotoresActivos: 60, pacientes: 1720 },
                                { mes: 'Sep', promotoresActivos: 62, pacientes: 1780 },
                                { mes: 'Oct', promotoresActivos: 65, pacientes: 1850 },
                                { mes: 'Nov', promotoresActivos: 68, pacientes: 1920 },
                                { mes: 'Dic', promotoresActivos: 70, pacientes: 2000 }
                            ]}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="mes" />
                                <YAxis yAxisId="left" />
                                <YAxis yAxisId="right" orientation="right" />
                                <Tooltip 
                                    formatter={(value, name) => {
                                        if (name === 'promotoresActivos') return [value, 'Promotores Activos'];
                                        if (name === 'pacientes') return [value.toLocaleString(), 'Pacientes'];
                                        return [value, name];
                                    }}
                                />
                                <Legend />
                                <Line yAxisId="left" type="monotone" dataKey="promotoresActivos" stroke="#F59E0B" strokeWidth={2} name="Promotores Activos" />
                                <Line yAxisId="right" type="monotone" dataKey="pacientes" stroke="#EF4444" strokeWidth={2} name="Pacientes" />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Top 10 Promotores por {metricView === 'facturacion' ? 'Facturación' : 'Pacientes'}</CardTitle>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                        <BarChart data={performanceData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                            <YAxis tickFormatter={(val) => metricView === 'facturacion' ? `$${(val/1000).toFixed(0)}k` : val.toLocaleString()} />
                            <Tooltip 
                                formatter={(value, name) => {
                                    if (name === 'facturacion') return [`$${value.toLocaleString()}`, 'Facturación'];
                                    if (name === 'pacientes') return [value.toLocaleString(), 'Pacientes'];
                                    return [value, name];
                                }}
                            />
                            <Bar dataKey={metricView} fill={metricView === 'facturacion' ? '#3B82F6' : '#10B981'} radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600">Mejor Crecimiento</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">
                            {performanceData.length > 0 ? performanceData.reduce((max, p) => p.growth > max.growth ? p : max).name : 'N/A'}
            </div>
                        <p className="text-xs text-gray-500 mt-1">
                            {performanceData.length > 0 ? `+${performanceData.reduce((max, p) => p.growth > max.growth ? p : max).growth.toFixed(1)}%` : ''}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600">Promedio de Crecimiento</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-600">
                            {performanceData.length > 0 ? `+${(performanceData.reduce((sum, p) => sum + p.growth, 0) / performanceData.length).toFixed(1)}%` : 'N/A'}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">vs período anterior</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600">Promotores en Crecimiento</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-purple-600">
                            {performanceData.filter(p => p.growth > 0).length}/{performanceData.length}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                            {((performanceData.filter(p => p.growth > 0).length / performanceData.length) * 100).toFixed(0)}% del total
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};


interface ActorAnalysisProps {
    data: KPIsResult;
}

const ActorAnalysis = ({ data }: ActorAnalysisProps) => {
    const [actorType, setActorType] = useState<ActorType>('promotor');
    const [reportMode, setReportMode] = useState<ReportMode>('overview');
    const [comparisonMode, setComparisonMode] = useState(false);
    const [secondaryActorType, setSecondaryActorType] = useState<ActorType>('cliente');
    const [secondaryReportMode, setSecondaryReportMode] = useState<ReportMode>('overview');
    const [dataType, setDataType] = useState<ComparisonDataType>('general');
    const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
    
    const [showFilters, setShowFilters] = useState(false);
    
    const [comparativeTitle1, setComparativeTitle1] = useState('Comparativa 1');
    const [comparativeTitle2, setComparativeTitle2] = useState('Comparativa 2');
    const [isEditingTitle1, setIsEditingTitle1] = useState(false);
    const [isEditingTitle2, setIsEditingTitle2] = useState(false);
    
    const [dateRange, setDateRange] = useState<DateRange>('last3Months');
    const [hospital, setHospital] = useState<string>('Todos');
    const [region, setRegion] = useState<string>('Todas');
    const [origenComercial, setOrigenComercial] = useState<string>('Todos');
    const [cliente, setCliente] = useState<string>('Todos');
    const [tipoPaciente1, setTipoPaciente1] = useState<string>('Todos');
    const [admision, setAdmision] = useState<string>('Todas');
    const [promotor, setPromotor] = useState<string>('Todos');
    const [statusPds, setStatusPds] = useState<string>('Todos');
    const [fechaDesde, setFechaDesde] = useState<string>('');
    const [fechaHasta, setFechaHasta] = useState<string>('');

    // Estados para filtros de comparación
    const [dateRange2, setDateRange2] = useState<DateRange>('last3Months');
    const [hospital2, setHospital2] = useState<string>('Todos');
    const [region2, setRegion2] = useState<string>('Todas');
    const [origenComercial2, setOrigenComercial2] = useState<string>('Todos');
    const [cliente2, setCliente2] = useState<string>('Todos');
    const [tipoPaciente1_2, setTipoPaciente1_2] = useState<string>('Todos');
    const [admision2, setAdmision2] = useState<string>('Todas');
    const [promotor2, setPromotor2] = useState<string>('Todos');
    const [statusPds2, setStatusPds2] = useState<string>('Todos');
    const [fechaDesde2, setFechaDesde2] = useState<string>('');
    const [fechaHasta2, setFechaHasta2] = useState<string>('');

    const getDataForActor = (actorType: ActorType) => {
        switch (actorType) {
            case 'cliente': return data.clientesResumen || [];
            case 'especialidad': return data.especialidadesResumen || [];
            case 'medico': return data.medicosResumen || [];
            case 'promotor':
            default: return data.promotoresResumen || [];
        }
    };

    const getActorName = (actorType: ActorType): string => {
        switch (actorType) {
            case 'cliente': return 'Cliente';
            case 'especialidad': return 'Especialidad';
            case 'medico': return 'Médico';
            case 'promotor':
            default: return 'Promotor';
        }
    };

    const getMetricName = (reportMode: ReportMode): string => {
        switch (reportMode) {
            case 'facturacion': return 'Facturación';
            case 'pacientes': return 'Pacientes';
            case 'cheque': return 'Cheque Promedio';
            default: return 'Métrica';
        }
    };

    const getNameKey = (actorType: ActorType): string => {
        switch (actorType) {
            case 'cliente': return 'cliente';
            case 'especialidad': return 'especialidad';
            case 'medico': return 'medico';
            case 'promotor':
            default: return 'promotor';
        }
    };

    const formatValue = (key: string, value: any) => {
        if (typeof value !== 'number' || value === null || isNaN(value)) return 'N/A';
        
        if (key === 'facturacion' || key === 'cheque') {
            return `$${Math.round(value).toLocaleString()}`;
        }
        return Math.round(value).toLocaleString();
    };

    const formatPercentage = (value: any) => {
        if (typeof value !== 'number' || value === null || isNaN(value)) return 'N/A';
        const formatted = (value * 100).toFixed(1);
        const sign = value > 0 ? '+' : '';
        return `${sign}${formatted}%`;
    };

    // Función para generar y descargar CSV
    const generateExcel = () => {
        const dataArray = getDataForActor(actorType);
        const nameKey = getNameKey(actorType);
        const actorName = getActorName(actorType);
        
        let csvContent = '';
        let fileName = '';
        
        if (comparisonMode) {
            const dataArray2 = getDataForActor(actorType);
            const filteredData1 = dataArray.slice(0, 10);
            const filteredData2 = dataArray2.slice(0, 10);
            
            const headers = [
                actorName,
                `${comparativeTitle1} - LY`,
                `${comparativeTitle1} - Actual`,
                'Variación Entre Comparativas',
                'Variación % Entre Comparativas',
                `${comparativeTitle2} - LY`,
                `${comparativeTitle2} - Actual`
            ];
            
            csvContent = headers.join(',') + '\n';
            
            filteredData1.forEach((item1, index) => {
                const item2 = filteredData2[index] || item1;
                const value1 = item1[reportMode]?.Actual || 0;
                const value2 = item2[reportMode]?.Actual || 0;
                const variationBetween = value1 - value2;
                const variationPBetween = value2 > 0 ? (variationBetween / value2) : 0;
                
                const row = [
                    `"${item1[nameKey]}"`,
                    `"${formatValue(reportMode, item1[reportMode]?.LY)}"`,
                    `"${formatValue(reportMode, item1[reportMode]?.Actual)}"`,
                    `"${formatValue(reportMode, variationBetween)}"`,
                    `"${formatPercentage(variationPBetween)}"`,
                    `"${formatValue(reportMode, item2[reportMode]?.LY)}"`,
                    `"${formatValue(reportMode, item2[reportMode]?.Actual)}"`
                ];
                csvContent += row.join(',') + '\n';
            });
            
            fileName = `${actorName.toLowerCase()}_comparacion_${reportMode}_${new Date().toISOString().split('T')[0]}.csv`;
        } else if (reportMode === 'overview') {
            // Para overview, generar tabla completa
            const headers = [
                actorName,
                'Facturación LY',
                'Facturación Actual', 
                'Facturación Variación',
                'Facturación Variación %',
                'Pacientes LY',
                'Pacientes Actual',
                'Pacientes Variación', 
                'Pacientes Variación %',
                'Cheque LY',
                'Cheque Actual',
                'Cheque Variación',
                'Cheque Variación %'
            ];
            
            csvContent = headers.join(',') + '\n';
            
            dataArray.forEach(item => {
                const row = [
                    `"${item[nameKey]}"`,
                    `"${formatValue('facturacion', item.facturacion?.LY)}"`,
                    `"${formatValue('facturacion', item.facturacion?.Actual)}"`,
                    `"${formatValue('facturacion', item.facturacion?.Variacion)}"`,
                    `"${formatPercentage(item.facturacion?.VariacionP)}"`,
                    `"${formatValue('pacientes', item.pacientes?.LY)}"`,
                    `"${formatValue('pacientes', item.pacientes?.Actual)}"`,
                    `"${formatValue('pacientes', item.pacientes?.Variacion)}"`,
                    `"${formatPercentage(item.pacientes?.VariacionP)}"`,
                    `"${formatValue('cheque', item.cheque?.LY)}"`,
                    `"${formatValue('cheque', item.cheque?.Actual)}"`,
                    `"${formatValue('cheque', item.cheque?.Variacion)}"`,
                    `"${formatPercentage(item.cheque?.VariacionP)}"`
                ];
                csvContent += row.join(',') + '\n';
            });
            
            fileName = `${actorName.toLowerCase()}_overview_${new Date().toISOString().split('T')[0]}.csv`;
        } else {
            // Para métricas específicas, generar tabla simple
            const metricName = reportMode === 'facturacion' ? 'Facturación' : 
                              reportMode === 'pacientes' ? 'Pacientes' : 'Cheque Promedio';
            
            const headers = [actorName, metricName];
            csvContent = headers.join(',') + '\n';
            
            dataArray.forEach(item => {
                const row = [
                    `"${item[nameKey]}"`,
                    `"${formatValue(reportMode, item[reportMode]?.Actual)}"`
                ];
                csvContent += row.join(',') + '\n';
            });
            
            fileName = `${actorName.toLowerCase()}_${reportMode}_${new Date().toISOString().split('T')[0]}.csv`;
        }
        
        // Crear y descargar el archivo
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', fileName);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Mostrar confirmación
        alert(`Datos descargados localmente como: ${fileName}`);
    };

    const calculateOverviewMetrics = () => {
        const dataArray = getDataForActor(actorType);
        
        const totals = {
            cheque: 0,
            facturacion: 0,
            pacientes: 0
        };

        dataArray.forEach(item => {
            totals.cheque += item.cheque?.Actual || 0;
            totals.facturacion += item.facturacion?.Actual || 0;
            totals.pacientes += item.pacientes?.Actual || 0;
        });

        const avgCheque = dataArray.length > 0 ? totals.cheque / dataArray.length : 0;

        return {
            cheque: avgCheque,
            facturacion: totals.facturacion,
            pacientes: totals.pacientes
        };
    };

    const renderOverviewCards = () => {
        const metrics = calculateOverviewMetrics();

        return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <Card className="bg-gray-50">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-700">Cheque Promedio</CardTitle>
                        </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">
                            ${metrics.cheque.toFixed(0).toLocaleString()}
                            </div>
                        <p className="text-xs text-gray-600 mt-1">Valor actual</p>
                        </CardContent>
                    </Card>
                    
                <Card className="bg-gray-50">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-700">Facturación Total</CardTitle>
                        </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">
                            ${(metrics.facturacion / 1000).toFixed(0)}k
                            </div>
                        <p className="text-xs text-gray-600 mt-1">Valor actual</p>
                        </CardContent>
                    </Card>
                    
                <Card className="bg-gray-50">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-700">Total Pacientes</CardTitle>
                        </CardHeader>
                        <CardContent>
                        <div className="text-2xl font-bold text-gray-900">
                            {metrics.pacientes.toLocaleString()}
                        </div>
                        <p className="text-xs text-gray-600 mt-1">Valor actual</p>
                    </CardContent>
                </Card>
            </div>
        );
    };

    const renderOverviewTable = (currentActorType: ActorType) => {
        const dataArray = getDataForActor(currentActorType);
        const nameKey = getNameKey(currentActorType);

        return (
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                {getActorName(currentActorType)}
                            </th>
                            {/* Facturación */}
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Facturación LY</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Facturación Actual</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Facturación Variación</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Facturación Variación %</th>
                            {/* Pacientes */}
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Pacientes LY</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Pacientes Actual</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Pacientes Variación</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Pacientes Variación %</th>
                            {/* Cheque */}
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Cheque LY</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Cheque Actual</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Cheque Variación</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Cheque Variación %</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {dataArray.slice(0, 10).map((item, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {item[nameKey]}
                                </td>
                                {/* Facturación */}
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-right">
                                    {formatValue('facturacion', item.facturacion?.LY)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 text-right">
                                    {formatValue('facturacion', item.facturacion?.Actual)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-right">
                                    {formatValue('facturacion', item.facturacion?.Variacion)}
                                </td>
                                <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold text-right 
                                        ${item.facturacion?.VariacionP > 0 ? 'text-green-600' : 
                                          item.facturacion?.VariacionP < 0 ? 'text-red-600' : 'text-gray-700'}`}>
                                    {formatPercentage(item.facturacion?.VariacionP)}
                                </td>
                                {/* Pacientes */}
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-right">
                                    {formatValue('pacientes', item.pacientes?.LY)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 text-right">
                                    {formatValue('pacientes', item.pacientes?.Actual)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-right">
                                    {formatValue('pacientes', item.pacientes?.Variacion)}
                                </td>
                                <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold text-right 
                                        ${item.pacientes?.VariacionP > 0 ? 'text-green-600' : 
                                          item.pacientes?.VariacionP < 0 ? 'text-red-600' : 'text-gray-700'}`}>
                                    {formatPercentage(item.pacientes?.VariacionP)}
                                </td>
                                {/* Cheque */}
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-right">
                                    {formatValue('cheque', item.cheque?.LY)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 text-right">
                                    {formatValue('cheque', item.cheque?.Actual)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-right">
                                    {formatValue('cheque', item.cheque?.Variacion)}
                                </td>
                                <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold text-right 
                                        ${item.cheque?.VariacionP > 0 ? 'text-green-600' : 
                                          item.cheque?.VariacionP < 0 ? 'text-red-600' : 'text-gray-700'}`}>
                                    {formatPercentage(item.cheque?.VariacionP)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    const renderComparisonContent = () => {
        const dataArray1 = getDataForActor(actorType);
        const dataArray2 = getDataForActor(actorType); // Mismo actor, pero con filtros diferentes
        const nameKey = getNameKey(actorType);
        
        // Filtrar datos según los filtros (simulado - en realidad se aplicaría la lógica de filtros)
        const filteredData1 = dataArray1.slice(0, 10);
        const filteredData2 = dataArray2.slice(0, 10);
        
        // Combinar datos para comparación
        const comparisonData = filteredData1.map((item1, index) => {
            const item2 = filteredData2[index] || item1; // Fallback si no hay datos en el segundo conjunto
            return {
                name: item1[nameKey],
                value1: item1[reportMode]?.Actual || 0,
                value2: item2[reportMode]?.Actual || 0,
                ly1: item1[reportMode]?.LY || 0,
                ly2: item2[reportMode]?.LY || 0,
                variation1: item1[reportMode]?.Variacion || 0,
                variation2: item2[reportMode]?.Variacion || 0,
                variationP1: item1[reportMode]?.VariacionP || 0,
                variationP2: item2[reportMode]?.VariacionP || 0,
            };
        });

        if (viewMode === 'chart') {
            return (
                <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={comparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                        <YAxis tickFormatter={(val) => reportMode === 'facturacion' || reportMode === 'cheque' ? `$${(val / 1000).toFixed(0)}k` : val.toLocaleString()} />
                        <Tooltip 
                            formatter={(value, name) => {
                                const label = name === 'value1' ? comparativeTitle1 : comparativeTitle2;
                                return [formatValue(reportMode, value), label];
                            }} 
                        />
                        <Legend />
                        <Bar dataKey="value1" fill="#3B82F6" name={comparativeTitle1} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="value2" fill="#64748B" name={comparativeTitle2} radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            );
        } else {
            return (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    {getActorName(actorType)}
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider bg-blue-50">
                                    {comparativeTitle1} - LY
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider bg-blue-50">
                                    {comparativeTitle1} - Actual
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider bg-white">
                                    Variación Entre Comparativas
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider bg-white">
                                    Variación % Entre Comparativas
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider bg-slate-100">
                                    {comparativeTitle2} - LY
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider bg-slate-100">
                                    {comparativeTitle2} - Actual
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {comparisonData.map((item, index) => (
                                <tr key={index} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {item.name}
                                    </td>
                                    {/* Comparativa 1 */}
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-right bg-blue-50">
                                        {formatValue(reportMode, item.ly1)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 text-right bg-blue-50">
                                        {formatValue(reportMode, item.value1)}
                                    </td>
                                    {/* Variación entre comparativas */}
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-right bg-white">
                                        {formatValue(reportMode, item.value1 - item.value2)}
                                    </td>
                                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold text-right bg-white
                                            ${(item.value1 - item.value2) > 0 ? 'text-green-600' : 
                                              (item.value1 - item.value2) < 0 ? 'text-red-600' : 'text-gray-700'}`}>
                                        {item.value2 > 0 ? formatPercentage((item.value1 - item.value2) / item.value2) : 'N/A'}
                                    </td>
                                    {/* Comparativa 2 */}
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-right bg-slate-100">
                                        {formatValue(reportMode, item.ly2)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 text-right bg-slate-100">
                                        {formatValue(reportMode, item.value2)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            );
        }
    };

    const renderActorContent = (currentActorType: ActorType, currentReportMode: ReportMode, isSecondary = false) => {
        const dataArray = getDataForActor(currentActorType);
        const nameKey = getNameKey(currentActorType);
        
        // Si es overview, mostrar tabla completa
        if (currentReportMode === 'overview') {
            return (
                <div className={isSecondary ? 'border-l-2 border-gray-200 pl-6' : ''}>
                    {renderOverviewTable(currentActorType)}
                </div>
            );
        }
        
        const top5Data = [...dataArray]
            .filter(item => item[currentReportMode]?.Actual)
            .sort((a, b) => b[currentReportMode].Actual - a[currentReportMode].Actual)
            .slice(0, 5)
            .map(item => ({
                name: item[nameKey],
                value: item[currentReportMode].Actual,
                ly: item[currentReportMode].LY || 0,
            }));

        return (
            <div className={isSecondary ? 'border-l-2 border-gray-200 pl-6' : ''}>
                {viewMode === 'chart' ? (
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Top 5 {getActorName(currentActorType)} por {getMetricName(currentReportMode)}
                        </h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={top5Data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                                <YAxis tickFormatter={(val) => currentReportMode === 'facturacion' || currentReportMode === 'cheque' ? `$${(val / 1000).toFixed(0)}k` : val.toLocaleString()} />
                                <Tooltip formatter={(value) => [formatValue(currentReportMode, value), getActorName(currentActorType)]} />
                                <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        {getActorName(currentActorType)}
                                </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actual</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                                {dataArray.slice(0, 10).map((item, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {item[nameKey]}
                                    </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 text-right">
                                            {formatValue(currentReportMode, item[currentReportMode]?.Actual)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Análisis de Actores</h2>
                    <p className="text-gray-600 text-sm">Análisis detallado por diferentes actores del ecosistema</p>
                </div>
            </div>

            {/* Selector de Actor - Entre header y filtros */}
            <div className="flex items-center gap-4">
                <div className="flex flex-col space-y-1">
                    <Select value={actorType} onValueChange={(value) => setActorType(value as ActorType)}>
                        <SelectTrigger className="w-[180px] text-sm">
                            <SelectValue placeholder="Seleccionar Actor" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="promotor">Promotor</SelectItem>
                            <SelectItem value="cliente">Cliente</SelectItem>
                            <SelectItem value="especialidad">Especialidad</SelectItem>
                            <SelectItem value="medico">Médico</SelectItem> 
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {!comparisonMode ? (
                <UnifiedFilters
                    dateRange={dateRange}
                    setDateRange={setDateRange}
                    hospital={hospital}
                    setHospital={setHospital}
                    region={region}
                    setRegion={setRegion}
                    origenComercial={origenComercial}
                    setOrigenComercial={setOrigenComercial}
                    cliente={cliente}
                    setCliente={setCliente}
                    tipoPaciente1={tipoPaciente1}
                    setTipoPaciente1={setTipoPaciente1}
                    admision={admision}
                    setAdmision={setAdmision}
                    promotor={promotor}
                    setPromotor={setPromotor}
                    statusPds={statusPds}
                    setStatusPds={setStatusPds}
                    fechaDesde={fechaDesde}
                    setFechaDesde={setFechaDesde}
                    fechaHasta={fechaHasta}
                    setFechaHasta={setFechaHasta}
                    data={data}
                    showFilters={showFilters}
                    onToggleFilters={() => setShowFilters(!showFilters)}
                />
            ) : (
                <div className="space-y-6">
                    {/* Toggle unificado para modo comparativa */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Button
                                onClick={() => setShowFilters(!showFilters)}
                                variant="ghost"
                                size="sm"
                                className="flex items-center gap-2 px-0 border-0 shadow-none hover:bg-transparent"
                            >
                                <Filter className="h-4 w-4" />
                                <span className="mr-10">Filtros</span>
                                {showFilters ? (
                                    <ChevronUp className="h-4 w-4" />
                                ) : (
                                    <ChevronDown className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                    </div>
                    
                    {/* Comparativa 1 */}
                    <div>
                        <UnifiedFilters
                            dateRange={dateRange}
                            setDateRange={setDateRange}
                            hospital={hospital}
                            setHospital={setHospital}
                            region={region}
                            setRegion={setRegion}
                            origenComercial={origenComercial}
                            setOrigenComercial={setOrigenComercial}
                            cliente={cliente}
                            setCliente={setCliente}
                            tipoPaciente1={tipoPaciente1}
                            setTipoPaciente1={setTipoPaciente1}
                            admision={admision}
                            setAdmision={setAdmision}
                            promotor={promotor}
                            setPromotor={setPromotor}
                            statusPds={statusPds}
                            setStatusPds={setStatusPds}
                            fechaDesde={fechaDesde}
                            setFechaDesde={setFechaDesde}
                            fechaHasta={fechaHasta}
                            setFechaHasta={setFechaHasta}
                            data={data}
                            showFilters={showFilters}
                            comparativeTitle={comparativeTitle1}
                            onEditTitle={() => setIsEditingTitle1(true)}
                            isEditingTitle={isEditingTitle1}
                            onSaveTitle={(newTitle) => {
                                setComparativeTitle1(newTitle);
                                setIsEditingTitle1(false);
                            }}
                            onCancelEditTitle={() => setIsEditingTitle1(false)}
                            comparativeTitle1={comparativeTitle1}
                            comparativeTitle2={comparativeTitle2}
                        />
                    </div>

                    {/* Comparativa 2 */}
                    <div>
                        <UnifiedFilters
                            dateRange={dateRange2}
                            setDateRange={setDateRange2}
                            hospital={hospital2}
                            setHospital={setHospital2}
                            region={region2}
                            setRegion={setRegion2}
                            origenComercial={origenComercial2}
                            setOrigenComercial={setOrigenComercial2}
                            cliente={cliente2}
                            setCliente={setCliente2}
                            tipoPaciente1={tipoPaciente1_2}
                            setTipoPaciente1={setTipoPaciente1_2}
                            admision={admision2}
                            setAdmision={setAdmision2}
                            promotor={promotor2}
                            setPromotor={setPromotor2}
                            statusPds={statusPds2}
                            setStatusPds={setStatusPds2}
                            fechaDesde={fechaDesde2}
                            setFechaDesde={setFechaDesde2}
                            fechaHasta={fechaHasta2}
                            setFechaHasta={setFechaHasta2}
                            data={data}
                            showFilters={showFilters}
                            comparativeTitle={comparativeTitle2}
                            onEditTitle={() => setIsEditingTitle2(true)}
                            isEditingTitle={isEditingTitle2}
                            onSaveTitle={(newTitle) => {
                                setComparativeTitle2(newTitle);
                                setIsEditingTitle2(false);
                            }}
                            onCancelEditTitle={() => setIsEditingTitle2(false)}
                            comparativeTitle1={comparativeTitle1}
                            comparativeTitle2={comparativeTitle2}
                        />
                    </div>
                </div>
            )}

            <Card>
                <CardHeader>
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between space-y-3 md:space-y-0">
                        <CardTitle>Comparación por Actor</CardTitle>
                        
                        <div className="flex flex-wrap items-center gap-3">
                            <Button
                                onClick={() => {
                                    if (!comparisonMode && reportMode === 'overview') {
                                        setReportMode('facturacion'); // Cambiar a facturación si estaba en overview
                                    }
                                    setComparisonMode(!comparisonMode);
                                }}
                                variant={comparisonMode ? 'default' : 'outline'}
                                className="h-9 bg-gray-50 text-black border-0"
                            >
                                {comparisonMode ? 'Modo Simple' : 'Generar Comparativa'}
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                            {/* Selector de Métrica y Controles - Disponible en ambos modos */}
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <Select value={reportMode} onValueChange={(value) => setReportMode(value as ReportMode)}>
                                        <SelectTrigger className="w-[200px] text-sm">
                                            <SelectValue placeholder="Seleccionar Métrica" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {!comparisonMode && <SelectItem value="overview">Overview</SelectItem>}
                                            <SelectItem value="facturacion">Facturación</SelectItem>
                                            <SelectItem value="pacientes">Pacientes</SelectItem>
                                            <SelectItem value="cheque">Cheque Promedio</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                
                                <div className="flex items-center gap-3">
                                    <Button 
                                        onClick={generateExcel}
                                        className="h-9 bg-gray-50 text-black"
                                    >
                                        Descargar Datos
                                    </Button>
                                    
                                    {/* Chart/Table Toggle - Solo mostrar si no está en overview */}
                                    {reportMode !== 'overview' && (
                                        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
                                            <Button
                                                size="sm"
                                                variant={viewMode === 'chart' ? 'default' : 'ghost'}
                                                onClick={() => setViewMode('chart')}
                                                className="h-8"
                                            >
                                                <BarChart3 className="h-4 w-4 mr-1" />
                                                Gráfica
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant={viewMode === 'table' ? 'default' : 'ghost'}
                                                onClick={() => setViewMode('table')}
                                                className="h-8"
                                            >
                                                <Table2 className="h-4 w-4 mr-1" />
                                                Datos
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {!comparisonMode ? (
                                <div>
                                    {/* Simple Mode: Show Overview */}
                                    {renderOverviewCards()}
                                    {renderActorContent(actorType, reportMode, false)}
                                </div>
                            ) : (
                                <div>
                                    {/* Comparison Mode */}
                                    {renderComparisonContent()}
                                </div>
                            )}
                </CardContent>
            </Card>
        </div>
    );
};

//Seccion de auditoria y anomalias
interface AuditAnomaliesProps {
    data: KPIsResult;
}

const AuditAnomalies = ({ data }: AuditAnomaliesProps) => {
    const [dateRange, setDateRange] = useState<DateRange>('last3Months');
    const [hospital, setHospital] = useState<string>('Todos');
    const [region, setRegion] = useState<string>('Todas');
    const [origenComercial, setOrigenComercial] = useState<string>('Todos');
    const [cliente, setCliente] = useState<string>('Todos');
    const [tipoPaciente1, setTipoPaciente1] = useState<string>('Todos');
    const [admision, setAdmision] = useState<string>('Todas');
    const [promotor, setPromotor] = useState<string>('Todos');
    const [statusPds, setStatusPds] = useState<string>('Todos');
    const [fechaDesde, setFechaDesde] = useState<string>('');
    const [fechaHasta, setFechaHasta] = useState<string>('');
    
    // Estado para el toggle de filtros
    const [showFilters, setShowFilters] = useState(false);

    // Mock data for canceled patients
    const canceledPatientsData = [
        { date: '2024-01-15', promotor: 'VIMED', pacientesCancelados: 3, motivo: 'Cambio de aseguradora' },
        { date: '2024-01-20', promotor: 'ARSAM', pacientesCancelados: 2, motivo: 'Procedimiento pospuesto' },
        { date: '2024-01-25', promotor: 'INSERCOM', pacientesCancelados: 5, motivo: 'Paciente no presentado' },
        { date: '2024-02-01', promotor: 'VIMED', pacientesCancelados: 1, motivo: 'Error administrativo' },
        { date: '2024-02-10', promotor: 'AGUILA', pacientesCancelados: 4, motivo: 'Rechazo de seguro' },
        { date: '2024-02-15', promotor: 'GRUPO A MEDICAL', pacientesCancelados: 6, motivo: 'Documentación incompleta' },
        { date: '2024-03-01', promotor: 'VIMED', pacientesCancelados: 2, motivo: 'Cambio de hospital' },
    ];

    const anomalyTrendData = [
        { mes: 'Oct', episodios: 8, pacientesCancelados: 12 },
        { mes: 'Nov', episodios: 5, pacientesCancelados: 9 },
        { mes: 'Dic', episodios: 12, pacientesCancelados: 18 },
        { mes: 'Ene', episodios: 6, pacientesCancelados: 10 },
        { mes: 'Feb', episodios: 9, pacientesCancelados: 14 },
    ];

    const promotorAnomalies = useMemo(() => {
        return data.promotoresResumen.map(p => {
            const cancelaciones = Math.floor(Math.random() * 10);
            const tasaCancelacion = p.pacientes.Actual > 0 ? (cancelaciones / p.pacientes.Actual * 100) : 0;
            return {
                promotor: p.promotor,
                episodiosMultiples: Math.floor(Math.random() * 15),
                cancelaciones: cancelaciones,
                tasaCancelacion: tasaCancelacion,
                alertLevel: tasaCancelacion > 5 ? 'high' : tasaCancelacion > 2 ? 'medium' : 'low'
            };
        }).sort((a, b) => b.cancelaciones - a.cancelaciones).slice(0, 10);
    }, [data]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
            <div>
                    <h2 className="text-2xl font-bold text-gray-900">Auditoría y Detección de Anomalías</h2>
                    <p className="text-gray-600 text-sm">Monitoreo de métricas clave y eventos atípicos</p>
                </div>
            </div>
            
            <UnifiedFilters
                dateRange={dateRange}
                setDateRange={setDateRange}
                hospital={hospital}
                setHospital={setHospital}
                region={region}
                setRegion={setRegion}
                origenComercial={origenComercial}
                setOrigenComercial={setOrigenComercial}
                cliente={cliente}
                setCliente={setCliente}
                tipoPaciente1={tipoPaciente1}
                setTipoPaciente1={setTipoPaciente1}
                admision={admision}
                setAdmision={setAdmision}
                promotor={promotor}
                setPromotor={setPromotor}
                statusPds={statusPds}
                setStatusPds={setStatusPds}
                fechaDesde={fechaDesde}
                setFechaDesde={setFechaDesde}
                fechaHasta={fechaHasta}
                setFechaHasta={setFechaHasta}
                data={data}
                showFilters={showFilters}
                onToggleFilters={() => setShowFilters(!showFilters)}
            />

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600">Pacientes Cancelados</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{canceledPatientsData.length}</div>
                        <p className="text-xs text-gray-500 mt-1">Últimos 30 días</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600">Episodios Múltiples</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">
                            {promotorAnomalies.reduce((sum, p) => sum + p.episodiosMultiples, 0)}
                </div>
                        <p className="text-xs text-gray-500 mt-1">Total detectado</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600">Tasa de Cancelación</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-yellow-600">
                            {(promotorAnomalies.reduce((sum, p) => sum + p.tasaCancelacion, 0) / promotorAnomalies.length).toFixed(1)}%
                </div>
                        <p className="text-xs text-gray-500 mt-1">Promedio general</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600">Alertas Activas</CardTitle>
                </CardHeader>
                <CardContent>
                        <div className="text-2xl font-bold text-purple-600">
                            {promotorAnomalies.filter(p => p.alertLevel === 'high').length}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Requieren atención</p>
                </CardContent>
            </Card>
            </div>

                <Card>
                    <CardHeader>
                    <CardTitle>Tendencia de Anomalías</CardTitle>
                    </CardHeader>
                    <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={anomalyTrendData}>
                                <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="mes" />
                            <YAxis yAxisId="left" />
                            <YAxis yAxisId="right" orientation="right" />
                            <Tooltip />
                            <Legend />
                            <Line yAxisId="left" type="monotone" dataKey="episodios" stroke="#F59E0B" strokeWidth={2} name="Episodios Múltiples" />
                            <Line yAxisId="right" type="monotone" dataKey="pacientesCancelados" stroke="#EF4444" strokeWidth={2} name="Pacientes Cancelados" />
                        </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
                
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Promotores con Mayor Tasa de Cancelación</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-y-auto max-h-[400px]">
                        <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50 sticky top-0">
                                    <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Promotor</th>
                                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Cancelaciones</th>
                                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Tasa</th>
                                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                    {promotorAnomalies.map((item, index) => (
                                        <tr key={index} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{item.promotor}</td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 text-right">{item.cancelaciones}</td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 text-right">{item.tasaCancelacion.toFixed(1)}%</td>
                                            <td className="px-4 py-3 whitespace-nowrap text-center">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                                    ${item.alertLevel === 'high' ? 'bg-red-100 text-red-800' :
                                                      item.alertLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                                      'bg-green-100 text-green-800'}`}>
                                                    {item.alertLevel === 'high' ? 'Alta' : item.alertLevel === 'medium' ? 'Media' : 'Baja'}
                                                </span>
                                            </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Motivos de Cancelación</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={[
                                        { name: 'Cambio aseguradora', value: 35, color: '#EF4444' },
                                        { name: 'Proc. pospuesto', value: 25, color: '#F59E0B' },
                                        { name: 'No presentado', value: 20, color: '#F97316' },
                                        { name: 'Error admin.', value: 12, color: '#FB923C' },
                                        { name: 'Otros', value: 8, color: '#FDBA74' },
                                    ]}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={2}
                                    dataKey="value"
                                >
                                    {[
                                        { name: 'Cambio aseguradora', value: 35, color: '#EF4444' },
                                        { name: 'Proc. pospuesto', value: 25, color: '#F59E0B' },
                                        { name: 'No presentado', value: 20, color: '#F97316' },
                                        { name: 'Error admin.', value: 12, color: '#FB923C' },
                                        { name: 'Otros', value: 8, color: '#FDBA74' },
                                    ].map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => [`${value}%`, 'Porcentaje']} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-900">Análisis de Episodio/Promotor</h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className="col-span-1">
                        <CardHeader className="rounded-t-lg">
                            <CardTitle className="text-base">Patrón Temporal de Anomalías</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <div className="space-y-3">
                                <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                                    <span className="text-sm text-gray-600">Pico de cancelaciones</span>
                                    <span className="text-sm font-bold text-red-600">Diciembre</span>
                                </div>
                                <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                                    <span className="text-sm text-gray-600">Hora crítica</span>
                                    <span className="text-sm font-bold text-orange-600">14:00-16:00</span>
                                </div>
                                <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                                    <span className="text-sm text-gray-600">Día más afectado</span>
                                    <span className="text-sm font-bold text-yellow-600">Viernes</span>
                                </div>
                                <ResponsiveContainer width="100%" height={120}>
                                    <BarChart data={[
                                        { day: 'L', val: 3 }, { day: 'M', val: 4 }, { day: 'M', val: 5 },
                                        { day: 'J', val: 4 }, { day: 'V', val: 8 }, { day: 'S', val: 2 }
                                    ]}>
                                        <Bar dataKey="val" fill="#EF4444" radius={[4, 4, 0, 0]} />
                                        <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="col-span-1">
                        <CardHeader className="rounded-t-lg">
                            <CardTitle className="text-base">Correlación Promotor-Hospital</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <div className="space-y-3">
                                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                                    <div className="text-xs text-gray-600 mb-1">Mayor correlación</div>
                                    <div className="text-sm font-bold text-blue-700">VIMED × Hospital Central</div>
                                    <div className="text-xs text-gray-500 mt-1">Coef: 0.87</div>
                                </div>
                                <div className="space-y-2">
                                    <div className="text-xs font-medium text-gray-700">Hospitales con más episodios:</div>
                                    {['Hospital Central', 'Clínica del Norte', 'Sanatorio Metro'].map((h, i) => (
                                        <div key={i} className="flex items-center justify-between text-xs">
                                            <span className="text-gray-600">{h}</span>
                                            <span className="font-bold text-blue-600">{12 - i * 3} episodios</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="col-span-1">
                        <CardHeader className="rounded-t-lg">
                            <CardTitle className="text-base">Impacto Financiero</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <div className="space-y-3">
                                <div className="text-center p-4 bg-gradient-to-br from-red-100 to-red-50 rounded-lg">
                                    <div className="text-xs text-gray-600 mb-1">Pérdida Estimada</div>
                                    <div className="text-2xl font-bold text-red-700">$125,000</div>
                                    <div className="text-xs text-gray-500 mt-1">Por cancelaciones</div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="p-2 bg-gray-50 rounded text-center">
                                        <div className="text-xs text-gray-600">Episodios perdidos</div>
                                        <div className="text-lg font-bold text-gray-800">47</div>
                                    </div>
                                    <div className="p-2 bg-gray-50 rounded text-center">
                                        <div className="text-xs text-gray-600">Cheque prom.</div>
                                        <div className="text-lg font-bold text-gray-800">$2,660</div>
                                    </div>
                                </div>
                                <div className="pt-2 border-t border-gray-200">
                                    <div className="text-xs text-gray-600 mb-2">Impacto por promotor:</div>
                                    <div className="space-y-1">
                                        {['VIMED: $38k', 'ARSAM: $22k', 'INSERCOM: $18k'].map((item, i) => (
                                            <div key={i} className="text-xs font-medium text-gray-700">{item}</div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

//main section
export function KPIsView() {
    const { t } = useTranslation()
    const [kpisData, setKpisData] = useState<KPIsResult | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        fetchAllData()
    }, [])

    const fetchAllData = async () => {
        try {
            setLoading(true)
            setError(null)
            
            const result = await fetchKPIsData()
            
            if (result.success && result) {
                setKpisData(result)
            } else {
                throw new Error('Error cargando datos de KPIs')
            }
        } catch (err: any) {
            console.error('Error fetching data:', err)
            setError(err.message || 'Error al cargar los datos de KPIs')
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="p-6 flex items-center justify-center h-64">
                <div className="text-lg">Cargando indicadores de desempeño (KPIs)...</div>
            </div>
        )
    }

    if (error || !kpisData) {
        return (
            <div className="p-6 flex items-center justify-center h-64">
                <div className="text-lg text-red-600">{error || 'No hay datos de KPIs disponibles'}</div>
            </div>
        )
    }

    return (
        <div className="p-6 space-y-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">{t('kpis.title') || 'Panel de Indicadores Clave (KPIs)'}</h1>
                <p className="text-gray-600 mt-2">{t('kpis.subtitle') || 'Análisis consolidado de rendimiento comercial y operativo.'}</p>
            </div>

            {/* Tabs for each section */}
            <Tabs defaultValue="performance" className="w-full">
                <TabsList className="grid w-full grid-cols-3 lg:w-[450px]">
                    <TabsTrigger value="performance">Desempeño</TabsTrigger>
                    <TabsTrigger value="actors">Actores</TabsTrigger>
                    <TabsTrigger value="audit">Auditoría</TabsTrigger>
                </TabsList>

                <TabsContent value="performance" className="space-y-6 mt-6">
                    <PromoterPerformance data={kpisData} />
                </TabsContent>

                <TabsContent value="actors" className="space-y-6 mt-6">
                    <ActorAnalysis data={kpisData} />
                </TabsContent>

                <TabsContent value="audit" className="space-y-6 mt-6">
                    <AuditAnomalies data={kpisData} />
                </TabsContent>
            </Tabs>
        </div>
    )
}
