import { Button } from './ui/button'
import { Card, CardContent, CardHeader } from './ui/card'
import { Badge } from './ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu'
import { MoreHorizontal, Edit, Trash2, Receipt, Building2, User, Calendar, Stethoscope, Pill } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Folio } from '@/api/api_im_outh/addons'

interface FolioCardProps {
  folio: Folio
  onDelete: (id: string) => void
  statusColors: Record<string, string>
  formatDate: (date: string) => string
  onCardClick: (folio: Folio) => void
  onEditClick: (folio: Folio) => void
}

export function FolioCard({ folio, onDelete, statusColors, formatDate, onCardClick, onEditClick }: FolioCardProps) {
  const { t } = useTranslation()

  return (
    <Card 
      className="cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-[1.02] group"
      onClick={() => onCardClick(folio)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Receipt className="h-4 w-4 text-primary-600" />
              <h3 className="font-medium truncate group-hover:text-primary-600 transition-colors">
                {folio.codigo}
              </h3>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <Badge className={statusColors[folio.estado]}>
                {folio.estado}
              </Badge>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-foreground">
                <User className="h-3 w-3 text-muted-foreground" />
                <span className="truncate">{folio.patientFullName || folio.paciente}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Building2 className="h-3 w-3" />
                <span className="truncate">{folio.hospital}</span>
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
            <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEditClick(folio); }}> 
                <Edit className="mr-2 h-4 w-4" />
                {t('common.edit')}
              </DropdownMenuItem>
              {/* Temporarily commented out delete option
              <DropdownMenuItem 
                onClick={() => onDelete(folio.id)} 
                className="text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {t('common.delete')}
              </DropdownMenuItem>
              */}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-3">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <User className="h-3 w-3" />
              <span>Doctor</span>
            </div>
            <div className="text-sm font-medium text-foreground">{folio.doctor}</div>
          </div>
          
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <Stethoscope className="h-3 w-3" />
              <span>Diagnóstico</span>
            </div>
            <div className="text-sm text-foreground line-clamp-2">{folio.diagnostico}</div>
          </div>
          
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <Pill className="h-3 w-3" />
              <span>Tratamiento</span>
            </div>
            <div className="text-sm text-foreground line-clamp-2">{folio.tratamiento}</div>
          </div>
          
          <div className="flex items-center justify-between pt-2 border-t border-neutral-200 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              <span>Registrado {formatDate(folio.fechaRegistro)}</span>
            </div>
            {folio.observaciones && (
              <span className="truncate ml-2" title={folio.observaciones}>
                + Observaciones
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}