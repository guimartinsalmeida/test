import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts'
import { TrendingUp, TrendingDown, Users, Activity, FileText, Receipt, Calendar, Building2, Star, Target, CheckCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useState, useEffect } from 'react'
import { fetchAllAnalyticsData, type AnalyticsResult, type ActivitiesResult, type PerformersResult, type Metric } from '@/api/api_im_outh/addons'

const iconMap = {
  Receipt: Receipt,
  Users: Users,
  Target: Target,
  Star: Star,
  FileText: FileText,
  Calendar: Calendar,
  Building2: Building2,
  CheckCircle: CheckCircle,
  Activity: Activity
};

export function AnalyticsView() {
  const { t } = useTranslation()
  const [analyticsData, setAnalyticsData] = useState<AnalyticsResult | null>(null)
  const [recentActivities, setRecentActivities] = useState<ActivitiesResult | null>(null)
  const [topPerformers, setTopPerformers] = useState<PerformersResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const result = await fetchAllAnalyticsData()
      
      if (result.analyticsData) {
        setAnalyticsData(result.analyticsData)
      } else {
        throw new Error('Error cargando datos analíticos')
      }

      setRecentActivities(result.recentActivities)
      setTopPerformers(result.topPerformers)
      
    } catch (err: any) {
      console.error('Error fetching data:', err)
      setError(err.message || 'Error al cargar los datos analíticos')
    } finally {
      setLoading(false)
    }
  }

  const renderIcon = (iconName: keyof typeof iconMap) => {
    const IconComponent = iconMap[iconName] || Activity;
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

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="text-lg">Cargando datos analíticos...</div>
      </div>
    )
  }

  if (error || !analyticsData) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="text-lg text-red-600">{error || 'No hay datos disponibles'}</div>
      </div>
    )
  }

  // ↓↓↓ IMPORTANTE: Ahora los datos vienen DIRECTAMENTE, sin .data ↓↓↓
  const { metrics, monthlyTrends, statusDistribution, hospitalPerformance } = analyticsData

  const metricsArray = Object.entries(metrics).map(([key, metric]) => ({
    key,
    ...(metric as Metric)
  }));

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1>{t('analytics.title')}</h1>
        <p className="text-muted-foreground">{t('analytics.subtitle')}</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricsArray.map((metric) => (
          <Card key={metric.key}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t(`analytics.metrics.${metric.key}`) || metric.label}
              </CardTitle>
              {renderIcon(metric.icon as keyof typeof iconMap)}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metric.key.includes('Completeness') || metric.key.includes('Rating') 
                  ? metric.value 
                  : metric.value.toLocaleString()}
                {metric.key.includes('Completeness') && '%'}
              </div>
              {renderTrendIndicator(metric.trend)}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trends */}
        <Card>
          <CardHeader>
            <CardTitle>{monthlyTrends?.label || 'Tendencias Mensuales'}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={monthlyTrends?.data || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="registrados" stackId="1" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.8} />
                <Area type="monotone" dataKey="admitidos" stackId="1" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.8} />
                <Area type="monotone" dataKey="hospitalizados" stackId="1" stroke="#EF4444" fill="#EF4444" fillOpacity={0.8} />
                <Area type="monotone" dataKey="altas" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.8} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>{statusDistribution?.label || 'Distribución de Estados'}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusDistribution?.data || []}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: { name: string; percent: number }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {(statusDistribution?.data || []).map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Hospital Performance */}
      <Card>
        <CardHeader>
          <CardTitle>{hospitalPerformance?.label || 'Rendimiento de Hospitales'}</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={hospitalPerformance?.data || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Bar yAxisId="left" dataKey="folios" fill="var(--primary-600)" />
              <Bar yAxisId="right" dataKey="completitud" fill="var(--primary-300)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{recentActivities?.label || 'Actividad Reciente'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(recentActivities?.activities || []).map((activity, index: number) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-neutral-200 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      activity.status === 'success' ? 'bg-green-500' :
                      activity.status === 'warning' ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`} />
                    <div>
                      <div className="font-medium">{activity.type}</div>
                      <div className="text-sm text-muted-foreground">{activity.hospital}</div>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">{activity.time}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{topPerformers?.label || 'Mejores Promotores'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(topPerformers?.promotors || []).map((performer, index: number) => (
                <div key={index} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-sm font-medium text-primary-700">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium">{performer.name}</div>
                      <div className="text-sm text-muted-foreground">{performer.hospital}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{performer.score}</div>
                    <div className="text-xs text-muted-foreground">{performer.cases} casos</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}