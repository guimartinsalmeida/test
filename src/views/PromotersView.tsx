import { useState, useMemo, useEffect } from 'react'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader } from '../components/ui/card'
import { Input } from '../components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu'
import { Badge } from '../components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar'
import { Checkbox } from '../components/ui/checkbox'
import { MoreHorizontal, Plus, Edit, Trash2, Search, Building2, Activity, Users, Grid3X3, List, CheckSquare, X, CheckCircle, Target, Star, ChevronLeft, ChevronRight, TrendingUp } from 'lucide-react'
import { PromoterDetail } from '../components/PromoterDetail'
import { PromoterCreateForm } from '../components/PromoterCreateForm'
import { PromoterEditForm } from '../components/PromoterEditForm'
import { useTranslation } from 'react-i18next'
import { getPromotersList, deletePromoter, Promoter, createPromoter, updatePromoter, getPromoterDetail, getPromoterSummary, PromoterSummaryResult } from '@/api/api_im_outh/addons'

type ViewMode = 'cards' | 'list'
type PromoterMode = 'list' | 'create' | 'edit' | 'consult'

export function PromotersView() {
  const { t } = useTranslation()
  const [promoters, setPromoters] = useState<Promoter[]>([])
  const [selectedPromoter, setSelectedPromoter] = useState<Promoter | null>(null)
  const [selectedPromoterDetail, setSelectedPromoterDetail] = useState<any>(null)
  const [promoterMode, setPromoterMode] = useState<PromoterMode>('list')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [selectedPromoters, setSelectedPromoters] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalPromoters, setTotalPromoters] = useState(0)
  const [perPage, setPerPage] = useState(12)
  
  // Summary state
  const [summary, setSummary] = useState<PromoterSummaryResult | null>(null)

  useEffect(() => {
    loadPromoters()
    loadSummary()
  }, [])

  const loadPromoters = async (page: number = currentPage) => {
    try {
      setLoading(true)
      setError(null)
      console.log('🔄 Loading promoters for page:', page)
      
      const result = await getPromotersList(page, perPage)
      if (result && result.promoters) {
        setPromoters(result.promoters)
        
        // Update pagination info
        if (result.pagination) {
          setCurrentPage(result.pagination.page)
          setTotalPages(result.pagination.pages)
          setTotalPromoters(result.pagination.total)
          setPerPage(result.pagination.perPage)
        }
        
        console.log('✅ Promoters loaded:', result.promoters.length, 'promoters')
        console.log('📊 Pagination:', result.pagination)
        console.log('📊 Metadata:', result.metadata)
        
        // Clear any previous errors since we successfully loaded
        setError(null)
      } else {
        console.error('❌ Invalid result from getPromotersList:', result)
        setError('Error al cargar la lista de promotores')
      }
    } catch (error) {
      console.error('❌ Error loading promoters:', error)
      setError('Error de conexión al cargar promotores')
    } finally {
      setLoading(false)
    }
  }

  const loadSummary = async () => {
    try {
      console.log('🔄 Loading promoter summary...')
      const result = await getPromoterSummary()
      if (result) {
        setSummary(result)
        console.log('✅ Summary loaded:', result)
        console.log('📊 Updated metrics:', {
          totalPromoters: result.totalPromoters,
          activeCases: result.activeCases,
          avgCompletion: result.avgCompletion
        })
      } else {
        console.error('❌ Failed to load summary - no result returned')
      }
    } catch (error) {
      console.error('❌ Error loading summary:', error)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      console.log('🔄 Deleting promoter with ID:', id)
      const result = await deletePromoter(id)
      if (result) {
        console.log('✅ Promoter deleted successfully')
        // Actualizar estado local
        setPromoters(promoters.filter(p => p.id !== id))
        // Limpiar selección si el promotor eliminado estaba seleccionado
        if (selectedPromoters.has(id)) {
          const newSelected = new Set(selectedPromoters)
          newSelected.delete(id)
          setSelectedPromoters(newSelected)
        }
        // Reload summary to update metrics
        console.log('🔄 Reloading summary after deletion...')
        await loadSummary()
        console.log('✅ Summary reloaded successfully')
      } else {
        setError('Error al eliminar el promotor')
      }
    } catch (error) {
      console.error('❌ Error deleting promoter:', error)
      setError('Error de conexión al eliminar promotor')
    }
  }

  const handleEdit = (promoter: Promoter) => {
    console.log('🔄 Editing promoter with data:', promoter)
    console.log('🏥 Hospital data:', promoter.hospital)
    setSelectedPromoter(promoter)
    setPromoterMode('edit')
  }

  const handleCardClick = async (promoter: Promoter) => {
    console.log('🔄 Loading promoter details for:', promoter.name, 'ID:', promoter.id)
    setSelectedPromoter(promoter)
    setPromoterMode('consult')
    
    // Load detailed promoter information
    try {
      const detailResult = await getPromoterDetail(promoter.id)
      if (detailResult) {
        console.log('✅ Promoter details loaded:', detailResult)
        // Store the detailed data
        setSelectedPromoterDetail(detailResult)
        // Update the selected promoter with detailed information
        const updatedPromoter = {
          ...promoter,
          // Map the detailed data to the promoter object
          name: detailResult.profile.name,
          email: detailResult.profile.email,
          phone: detailResult.profile.phone,
          hospital: detailResult.profile.hospital || '',
          location: detailResult.profile.location || '',
          role: detailResult.profile.role,
          startDate: detailResult.profile.startDate || '',
          lastActivity: detailResult.profile.lastActivity || '',
          casesOpen: detailResult.kpis.openCases,
          casesCompleted: detailResult.kpis.completedCases,
          completionRate: detailResult.kpis.completionRate,
          rating: detailResult.kpis.rating,
          initials: detailResult.profile.initials,
          permissions: detailResult.rolePermissions.permissions
        }
        setSelectedPromoter(updatedPromoter)
        console.log('✅ Updated promoter with details:', updatedPromoter)
      } else {
        console.error('❌ Failed to load promoter details')
      }
    } catch (error) {
      console.error('❌ Error loading promoter details:', error)
    }
  }

  const handleCreatePromoter = () => {
    setSelectedPromoter(null)
    setPromoterMode('create')
  }

  const handleBackToList = () => {
    setPromoterMode('list')
    setSelectedPromoter(null)
    setSelectedPromoterDetail(null)
  }

  const handlePageChange = async (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
      console.log('📄 Changing to page:', newPage)
      await loadPromoters(newPage)
    }
  }

  const handleSave = async (promoterData: Omit<Promoter, 'id'>) => {
    console.log('🚀 handleSave called with mode:', promoterMode)
    console.log('🚀 promoterData:', promoterData)
    
    try {
      setError(null)
      if (promoterMode === 'edit' && selectedPromoter) {
        console.log('📝 Editing promoter...')
        // Update existing promoter
        const result = await updatePromoter({ ...promoterData, userId: selectedPromoter.id })
        if (result) {
          console.log('✅ Promoter updated successfully')
          // Reload the list to get the updated data
          await loadPromoters(currentPage)
          // Reload summary to update metrics
          await loadSummary()
          setPromoterMode('list')
          setSelectedPromoter(null)
          setError(null)
        } else {
          setError('Error al actualizar el promotor')
        }
      } else if (promoterMode === 'create') {
        console.log('🔄 Creating promoter...')
        console.log('🔄 Current promoters count:', promoters.length)
        
        // Create promoter with timeout
        const createPromise = createPromoter(promoterData)
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Create timeout')), 10000)
        )
        
        try {
          const result = await Promise.race([createPromise, timeoutPromise])
          console.log('🔍 Create result:', result)
          
          if (result && result.userId && result.status === 'OK') {
            console.log('✅ Promoter created successfully with userId:', result.userId)
            
            // Reset UI state immediately
            setPromoterMode('list')
            setSelectedPromoter(null)
            setError(null)
            
            // Reload the list to get the complete data
            console.log('🔄 Reloading promoters list to get complete data...')
            await loadPromoters(currentPage)
            
            // Reload summary to update metrics
            console.log('🔄 Reloading summary after creation...')
            await loadSummary()
            
            console.log('✅ UI updated successfully, list and summary reloaded')
          } else {
            console.error('❌ Invalid result:', result)
            setError('Error al crear el promotor')
          }
        } catch (timeoutError) {
          console.error('❌ Create timeout or error:', timeoutError)
          // Even if there's a timeout, the promoter might have been created
          // So we reload the list to be safe
          setPromoterMode('list')
          setSelectedPromoter(null)
          setError('La creación tardó demasiado, recargando lista...')
          
          // Reload promoters list and summary immediately
          try {
            await loadPromoters(currentPage)
            await loadSummary()
            console.log('✅ List and summary reloaded after timeout')
          } catch (reloadError) {
            console.error('❌ Error reloading list and summary:', reloadError)
          }
        }
      }
    } catch (error) {
      console.error('❌ Error in handleSave:', error)
      
      if (promoterMode === 'create') {
        // For create mode, even if there's an error, the promoter might have been created
        // So we show a message and reload the list
        setPromoterMode('list')
        setSelectedPromoter(null)
        setError('Error de conexión, verificando si se creó el promotor...')
        
        // Reload the list and summary to check if the promoter was created
        try {
          await loadPromoters(currentPage)
          await loadSummary()
          console.log('✅ List and summary reloaded after error')
        } catch (reloadError) {
          console.error('❌ Error reloading list and summary after error:', reloadError)
        }
      } else {
        setError('Error de conexión al guardar promotor')
      }
    }
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  const getCompletionRate = (casesOpen: number, casesCompleted: number) => {
    const total = casesOpen + casesCompleted
    if (total === 0) return 0
    return Math.round((casesCompleted / total) * 100)
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedPromoters(new Set(filteredPromoters.map(p => p.id)))
    } else {
      setSelectedPromoters(new Set())
    }
  }

  const handleSelectPromoter = (promoterId: number, checked: boolean) => {
    const newSelected = new Set(selectedPromoters)
    if (checked) {
      newSelected.add(promoterId)
    } else {
      newSelected.delete(promoterId)
    }
    setSelectedPromoters(newSelected)
  }

  const handleClearSelection = () => {
    setSelectedPromoters(new Set())
  }

  
  // Filter promoters based on search query
  const filteredPromoters = useMemo(() => {
    if (!searchQuery) return promoters
    
    const query = searchQuery.toLowerCase()
    return promoters.filter(promoter => 
      promoter.name.toLowerCase().includes(query) ||
      promoter.hospital.toLowerCase().includes(query)
    )
  }, [promoters, searchQuery])
  const isAllSelected = filteredPromoters.length > 0 && filteredPromoters.every(p => selectedPromoters.has(p.id))
  const isIndeterminate = selectedPromoters.size > 0 && !isAllSelected

  const renderListView = () => (
    <div className="bg-card rounded-lg border">
      {/* Table Header */}
      <div className="grid gap-4 p-4 border-b bg-muted/50 rounded-t-lg" style={{ gridTemplateColumns: 'auto 1fr 1.5fr 120px 120px 100px 80px' }}>
        <div className="flex items-center">
          <Checkbox
            checked={isAllSelected}
            onCheckedChange={handleSelectAll}
            className="data-[state=indeterminate]:bg-primary-600 data-[state=indeterminate]:text-white"
            {...(isIndeterminate && { 'data-state': 'indeterminate' })}
          />
        </div>
        <div className="text-sm font-medium text-muted-foreground">{t('promoters.table.promoter')}</div>
        <div className="text-sm font-medium text-muted-foreground">{t('promoters.table.hospital')}</div>
        <div className="text-sm font-medium text-muted-foreground text-center">{t('promoters.table.open')}</div>
        <div className="text-sm font-medium text-muted-foreground text-center">{t('promoters.table.completed')}</div>
        <div className="text-sm font-medium text-muted-foreground text-center">{t('promoters.table.completeness')}</div>
        <div className="text-sm font-medium text-muted-foreground text-center">{t('promoters.table.rating')}</div>
      </div>

      {/* Table Body */}
      <div className="divide-y">
        {filteredPromoters.map((promoter) => {
          const isSelected = selectedPromoters.has(promoter.id)
          
          return (
            <div 
              key={promoter.id} 
              className={`grid gap-4 p-4 hover:bg-muted/30 cursor-pointer transition-colors group ${
                isSelected ? 'bg-primary-50 border-l-4 border-primary-600' : ''
              }`}
              style={{ gridTemplateColumns: 'auto 1fr 1.5fr 120px 120px 100px 80px' }}
              onClick={() => handleCardClick(promoter)}
            >
              <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={(checked) => handleSelectPromoter(promoter.id, checked as boolean)}
                />
              </div>
              
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={`/api/placeholder/32/32?seed=${promoter.id}`} />
                  <AvatarFallback className="bg-primary-100 text-primary-700 text-sm">
                    {getInitials(promoter.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium text-foreground group-hover:text-primary-600 transition-colors">{promoter.name}</div>
                </div>
              </div>
              
              <div>
                <div className="flex items-start gap-2">
                  <Building2 className="h-3.5 w-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-foreground line-clamp-2">{promoter.hospital}</span>
                </div>
              </div>
              
              <div className="flex justify-center">
                <div className="flex items-center gap-1 px-2 py-1 bg-neutral-100 rounded-lg">
                  <Activity className="h-3 w-3 text-orange-600" />
                  <span className="text-sm font-medium text-foreground">{promoter.casesOpen}</span>
                </div>
              </div>
              
              <div className="flex justify-center">
                <div className="flex items-center gap-1 px-2 py-1 bg-neutral-100 rounded-lg">
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  <span className="text-sm font-medium text-foreground">{promoter.casesCompleted}</span>
                </div>
              </div>

              <div className="flex justify-center">
                <div className="flex items-center gap-1 px-2 py-1 bg-neutral-100 rounded-lg">
                  <Target className="h-3 w-3 text-primary-600" />
                  <span className="text-sm font-medium text-foreground">{getCompletionRate(promoter.casesOpen, promoter.casesCompleted)}%</span>
                </div>
              </div>

              <div className="flex justify-center">
                <div className="flex items-center gap-1 px-2 py-1 bg-neutral-100 rounded-lg">
                  <Star className="h-3 w-3 text-yellow-600" />
                  <span className="text-sm font-medium text-foreground">{promoter.performance || 0}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )

  const renderCardsView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {filteredPromoters.map((promoter) => (
        <Card 
          key={promoter.id} 
          className="cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-[1.02] group"
          onClick={() => handleCardClick(promoter)}
        >
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={`/api/placeholder/40/40?seed=${promoter.id}`} />
                  <AvatarFallback className="bg-primary-100 text-primary-700">
                    {getInitials(promoter.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium truncate group-hover:text-primary-600 transition-colors">
                    {promoter.name}
                  </h3>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Building2 className="h-3 w-3" />
                    <span className="truncate">{promoter.hospital}</span>
                  </div>
                </div>
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={(e) => {
                    e.stopPropagation()
                    handleEdit(promoter)
                  }}>
                    <Edit className="mr-2 h-4 w-4" />
                    {t('common.edit')}
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(promoter.id)
                    }}
                    className="text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    {t('common.delete')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardHeader>
          
          <CardContent className="pt-0">
            {/* Compact KPIs - Matching PromoterDetail */}
            <div className="grid grid-cols-2 gap-2">
              {/* Casos Abiertos */}
              <div className="flex items-center gap-2 p-2 bg-neutral-100 rounded-lg">
                <div className="flex items-center justify-center w-6 h-6 bg-orange-100 rounded-lg">
                  <Activity className="h-3 w-3 text-orange-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-foreground font-medium">{promoter.casesOpen}</div>
                  <div className="text-xs text-muted-foreground">{t('promoters.metrics.open')}</div>
                </div>
              </div>

              {/* Casos Completados */}
              <div className="flex items-center gap-2 p-2 bg-neutral-100 rounded-lg">
                <div className="flex items-center justify-center w-6 h-6 bg-green-100 rounded-lg">
                  <CheckCircle className="h-3 w-3 text-green-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-foreground font-medium">{promoter.casesCompleted}</div>
                  <div className="text-xs text-muted-foreground">{t('promoters.metrics.completed')}</div>
                </div>
              </div>

              {/* Tasa de Completitud */}
              <div className="flex items-center gap-2 p-2 bg-neutral-100 rounded-lg">
                <div className="flex items-center justify-center w-6 h-6 bg-primary-100 rounded-lg">
                  <Target className="h-3 w-3 text-primary-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-foreground font-medium">{getCompletionRate(promoter.casesOpen, promoter.casesCompleted)}%</div>
                  <div className="text-xs text-muted-foreground">{t('promoters.metrics.completeness')}</div>
                </div>
              </div>

              {/* Calificación */}
              <div className="flex items-center gap-2 p-2 bg-neutral-100 rounded-lg">
                <div className="flex items-center justify-center w-6 h-6 bg-yellow-100 rounded-lg">
                  <Star className="h-3 w-3 text-yellow-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-foreground font-medium">{promoter.performance || 0}</div>
                  <div className="text-xs text-muted-foreground">{t('promoters.metrics.rating')}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )

  // Debug logs for render
  console.log('🎨 Rendering PromotersView with mode:', promoterMode)
  console.log('🎨 Selected promoter:', selectedPromoter)
  console.log('🎨 Promoters count:', promoters.length)

  // Render different forms based on mode
  if (promoterMode === 'create') {
    console.log('🎨 Rendering create form')
    return (
      <PromoterCreateForm
        onBack={handleBackToList}
        onSave={handleSave}
      />
    )
  }

  if (promoterMode === 'edit' && selectedPromoter) {
    return (
      <PromoterEditForm
        promoter={selectedPromoter}
        onBack={handleBackToList}
        onSave={handleSave}
      />
    )
  }

  if (promoterMode === 'consult' && selectedPromoter) {
    console.log('🎨 Rendering consult form')
    return (
      <PromoterDetail
        promoter={selectedPromoter}
        promoterDetail={selectedPromoterDetail}
        onBack={handleBackToList}
        onSave={() => {}} // No save function for consult mode
      />
    )
  }

  if (promoterMode === 'list') {
    console.log('🎨 Rendering main list view')
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Cargando promotores...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <Card className="p-6 text-center">
          <div className="text-destructive mb-4">{error}</div>
          <Button onClick={loadPromoters}>Reintentar</Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1>{t('promoters.title')}</h1>
          <p className="text-muted-foreground">{t('promoters.subtitle')}</p>
        </div>
        <Button onClick={handleCreatePromoter}>
          <Plus className="mr-2 h-4 w-4" />
          {t('promoters.createPromoter')}
        </Button>
      </div>

      {/* Search, Stats and View Toggle */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('promoters.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
              <Users className="h-4 w-4 text-primary-700" />
              <span className="text-sm font-medium text-primary-800">
                {summary?.totalPromoters || filteredPromoters.length} {t('promoters.promotersCount')}
              </span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
              <Activity className="h-4 w-4 text-primary-700" />
              <span className="text-sm font-medium text-primary-800">
                {summary?.activeCases || filteredPromoters.reduce((sum, p) => sum + p.casesOpen, 0)} {t('promoters.activeCases')}
              </span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 rounded-lg">
              <TrendingUp className="h-4 w-4 text-primary-700" />
              <span className="text-sm font-medium text-primary-800">
                {summary?.avgCompletion || 0}% Promedio de Completitud
              </span>
            </div>
          </div>
        </div>

        {/* View Mode Toggle - Right side, same as Folios order */}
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

      {/* Actions for selected items */}
      {selectedPromoters.size > 0 && (
        <div className="flex items-center justify-between bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6">
          {/* Left side - Action buttons */}
          <div className="flex items-center gap-2">
            <Button variant="default" size="sm" className="h-8">
              <Edit className="mr-2 h-3.5 w-3.5" />
              {t('promoters.editSelected')}
            </Button>
            {/* Temporarily commented out delete button
            <Button variant="destructive" size="sm" className="h-8">
              <Trash2 className="mr-2 h-3.5 w-3.5" />
              {t('promoters.deleteSelected')}
            </Button>
            */}
          </div>
          
          {/* Right side - Selection counter and close button */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-primary-600" />
              <span className="text-sm font-medium text-primary-800">
                {selectedPromoters.size} {t('promoters.selectedCount')}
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
            {t('promoters.searchResults', { count: filteredPromoters.length, total: promoters.length })}
          </p>
        </div>
      )}

      {/* Content */}
      {filteredPromoters.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-medium mb-2">{t('promoters.noPromotersFound')}</h3>
              <p className="text-muted-foreground">
                {searchQuery 
                  ? t('promoters.adjustSearch')
                  : t('promoters.createFirstPromoter')
                }
              </p>
            </div>
            {!searchQuery && (
              <Button onClick={handleCreatePromoter}>
                <Plus className="mr-2 h-4 w-4" />
                {t('promoters.createPromoter')}
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <>
          {viewMode === 'cards' ? renderCardsView() : renderListView()}
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-between">
              {/* Pagination info */}
              <div className="text-sm text-muted-foreground">
                Mostrando {((currentPage - 1) * perPage) + 1} a {Math.min(currentPage * perPage, totalPromoters)} de {totalPromoters} promotores
              </div>
              
              {/* Pagination controls */}
              <div className="flex items-center gap-2">
                {/* Previous button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="h-8 w-8 p-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                {/* Page numbers */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => handlePageChange(pageNum)}
                        className="h-8 w-8 p-0"
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>
                
                {/* Next button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="h-8 w-8 p-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}