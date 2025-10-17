import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Folio } from '@/api/api_im_outh/addons'

export const formatDate = (dateString: string): string => {
  return format(new Date(dateString), 'dd MMM yyyy', { locale: es })
}

export const getUniqueHospitals = (folios: Folio[]): number => {
  return [...new Set(folios.map(f => f.hospital))].length
}

export const filterFolios = (
  folios: Folio[], 
  searchQuery: string, 
  statusFilter: string, 
  dateRange: { from?: Date; to?: Date }
): Folio[] => {
  let filtered = folios

  // Text search
  if (searchQuery) {
    const query = searchQuery.toLowerCase()
    filtered = filtered.filter(folio => 
      folio.codigo.toLowerCase().includes(query) ||
      folio.hospital.toLowerCase().includes(query) ||
      folio.doctor.toLowerCase().includes(query) ||
      folio.paciente.toLowerCase().includes(query) ||
      folio.diagnostico.toLowerCase().includes(query)
    )
  }

  // Status filter
  if (statusFilter !== 'all') {
    filtered = filtered.filter(folio => folio.estado === statusFilter)
  }

  // Date range filter
  if (dateRange.from || dateRange.to) {
    filtered = filtered.filter(folio => {
      const folioDate = new Date(folio.fechaRegistro)
      if (dateRange.from && folioDate < dateRange.from) return false
      if (dateRange.to && folioDate > dateRange.to) return false
      return true
    })
  }

  return filtered
}