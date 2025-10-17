import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Checkbox } from './ui/checkbox'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu'
import { Receipt, Building2, User, MoreHorizontal, Edit, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Folio } from '@/api/api_im_outh/addons'

interface FolioListViewProps {
  folios: Folio[]
  selectedFolios: Set<string>
  onSelectAll: (checked: boolean) => void
  onSelectFolio: (folioId: string, checked: boolean) => void
  onDelete: (id: string) => void
  statusColors: Record<string, string>
  formatDate: (date: string) => string
  isAllSelected: boolean
  isIndeterminate: boolean
  onRowClick: (folio: Folio) => void
}

export function FolioListView({ 
  folios, 
  selectedFolios, 
  onSelectAll, 
  onSelectFolio, 
  onDelete, 
  statusColors, 
  formatDate,
  isAllSelected,
  isIndeterminate,
  onRowClick
}: FolioListViewProps) {
  const { t } = useTranslation()

  return (
    <div className="bg-card rounded-lg border">
      {/* Table Header */}
      <div className="grid gap-4 p-4 border-b bg-muted/50 rounded-t-lg" style={{ gridTemplateColumns: 'auto 1fr 1fr 1fr 1fr 1fr 1fr' }}>
        <div className="flex items-center">
          <Checkbox
            checked={isAllSelected}
            onCheckedChange={onSelectAll}
            className="data-[state=indeterminate]:bg-primary-600 data-[state=indeterminate]:text-white"
            {...(isIndeterminate && { 'data-state': 'indeterminate' })}
          />
        </div>
        <div className="text-sm font-medium text-muted-foreground">Código</div>
        <div className="text-sm font-medium text-muted-foreground">Paciente</div>
        <div className="text-sm font-medium text-muted-foreground">Hospital</div>
        <div className="text-sm font-medium text-muted-foreground">Doctor</div>
        <div className="text-sm font-medium text-muted-foreground">Estado</div>
        <div className="text-sm font-medium text-muted-foreground">Fecha</div>
      </div>

      {/* Table Body */}
      <div className="divide-y">
        {folios.map((folio) => {
          const isSelected = selectedFolios.has(folio.id)
          
          return (
            <div 
              key={folio.id} 
              className={`grid gap-4 p-4 hover:bg-muted/30 cursor-pointer transition-colors group ${
                isSelected ? 'bg-primary-50 border-l-4 border-primary-600' : ''
              }`}
              style={{ gridTemplateColumns: 'auto 1fr 1fr 1fr 1fr 1fr 1fr' }}
              onClick={() => onRowClick(folio)}
            >
              <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={(checked) => onSelectFolio(folio.id, checked as boolean)}
                />
              </div>
              
              <div className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-primary-600" />
                <span className="font-medium text-foreground group-hover:text-primary-600 transition-colors">
                  {folio.codigo}
                </span>
              </div>
              
              <div>
                <div className="font-medium text-foreground">{folio.patientFullName || folio.paciente}</div>
              </div>
              
              <div>
                <div className="flex items-center gap-1 text-sm text-foreground">
                  <Building2 className="h-3 w-3 text-muted-foreground" />
                  <span className="truncate">{folio.hospital}</span>
                </div>
              </div>
              
              <div>
                <div className="flex items-center gap-1 text-sm text-foreground">
                  <User className="h-3 w-3 text-muted-foreground" />
                  <span className="truncate">{folio.doctor}</span>
                </div>
              </div>
              
              <div>
                <Badge className={statusColors[folio.estado]}>
                  {folio.estado}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-foreground">{formatDate(folio.fechaRegistro)}</span>
                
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
                    <DropdownMenuItem>
                      <Edit className="mr-2 h-4 w-4" />
                      {t('common.edit')}
                    </DropdownMenuItem>
                    {/* Temporarily commented out delete option
                    <DropdownMenuItem 
                      onClick={(e) => {
                        e.stopPropagation()
                        onDelete(folio.id)
                      }}
                      className="text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      {t('common.delete')}
                    </DropdownMenuItem>
                    */}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}