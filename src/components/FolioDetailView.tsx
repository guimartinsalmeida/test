import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { ArrowLeft, Edit } from 'lucide-react';
import { getFolioDetails } from '@/api/api_im_outh/addons';
import { FolioDetail } from './FolioDetails';
import { type Folio } from '@/api/api_im_outh/addons';

interface FolioDetailViewProps {
  folio: Folio;
  onBack: () => void;
  onEdit: (folio: Folio) => void;
}

export function FolioDetailView({ folio, onBack, onEdit }: FolioDetailViewProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [folioDetails, setFolioDetails] = useState<any>(null);

  // Cargar detalles del folio al montar el componente
  useEffect(() => {
    const loadFolioDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('🔍 Loading folio details:', folio);
        
        const details = await getFolioDetails(
          parseInt(folio.id),
          folio.codigo,
          undefined,
          true // includeTimeline
        );
        
        if (details) {
          console.log('✅ Folio details loaded:', details);
          setFolioDetails(details);
        } else {
          throw new Error('No se pudieron cargar los detalles del folio');
        }
        
      } catch (err) {
        console.error('❌ Error loading folio details:', err);
        setError('Error al cargar los detalles del folio');
      } finally {
        setLoading(false);
      }
    };

    loadFolioDetails();
  }, [folio]);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-96">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <div className="text-lg font-medium">Cargando detalles del folio...</div>
          <div className="text-sm text-muted-foreground">
            Preparando vista de detalle
          </div>
        </div>
      </div>
    );
  }

  if (error || !folioDetails) {
    return (
      <div className="p-6">
        <div className="text-center space-y-4">
          <div className="text-lg font-medium text-destructive">
            {error || 'Error al cargar los detalles del folio'}
          </div>
          <Button onClick={onBack} variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a la lista
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a Folios
          </Button>
        </div>
        
        <Button onClick={() => onEdit(folio)}>
          <Edit className="mr-2 h-4 w-4" />
          Editar Folio
        </Button>
      </div>

      {/* Detail View */}
      <FolioDetail
        folio={folio}
        onBack={onBack}
        onSave={async () => {}} // Not used in detail view
        isCreateMode={false}
        readOnly={true}
        isEditMode={false}
        folioDetails={folioDetails}
        editFormData={null}
        showHeader={false} // No mostrar header duplicado
      />
    </div>
  );
}
