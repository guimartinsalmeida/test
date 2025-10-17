import { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button';
import { ArrowLeft, Save } from 'lucide-react';
import { getFolioFormData, updateFolio, getPhysiciansByHospital, getAdmissionSchema, type AdmissionViewResult } from '@/api/api_im_outh/addons';
import { FolioDetail } from './FolioDetails';
import { useAppStore } from '@/stores/useAppStore';

interface FolioEditViewProps {
  folioId: number;
  onBack: () => void;
  onSuccess: () => void;
}

export function FolioEditView({ folioId, onBack, onSuccess }: FolioEditViewProps) {
  const { user } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [folioDetails, setFolioDetails] = useState<AdmissionViewResult | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const folioDetailRef = useRef<any>(null);

  // Cargar datos del folio al montar el componente
  useEffect(() => {
    const loadFolioData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('🚀 Loading folio data for editing:', folioId);
        
        // Cargar datos del folio y schema en paralelo para optimizar
        const [data, schema] = await Promise.all([
          getFolioFormData(folioId),
          getAdmissionSchema()
        ]);
        
        if (!data) {
          throw new Error('No se pudieron cargar los datos del folio');
        }
        
        console.log('✅ Folio data and schema loaded:', { data, schema });
        
        // Agregar el schema a los datos para evitar cargarlo nuevamente
        const enrichedData = {
          ...data,
          _schema: schema // Agregar schema como propiedad interna
        };
        
        setFolioDetails(enrichedData);
        
      } catch (err) {
        console.error('❌ Error loading folio data:', err);
        setError('Error al cargar los datos del folio');
      } finally {
        setLoading(false);
      }
    };

    loadFolioData();
  }, [folioId]);

  const handleSave = async (folioData: any, uploadedFiles?: Array<{file: File, type: string, name: string}>) => {
    try {
      setSaving(true);
      setError(null);
      
      console.log('💾 Saving folio changes:', folioData);
      
      // Usar el folioData directamente - el FolioDetail ya maneja la detección de cambios
      const result = await updateFolio(folioId, folioData, user?.email);
      
      if (result) {
        console.log('✅ Folio updated successfully');
        
        // Small delay to ensure backend has processed the changes
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Notify parent component of success
        onSuccess();
      } else {
        throw new Error('Error al actualizar el folio');
      }
    } catch (err) {
      console.error('❌ Error saving folio:', err);
      setError('Error al guardar los cambios');
    } finally {
      setSaving(false);
    }
  };

  const handleChanges = (hasChanges: boolean) => {
    setHasUnsavedChanges(hasChanges);
  };

  // Loading simples e limpo
  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-96">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <div className="text-lg font-medium">Cargando...</div>
        </div>
      </div>
    );
  }

  // Solo mostrar erro si realmente hay un error, no si está cargando
  if (error) {
    return (
      <div className="p-6">
        <div className="text-center space-y-4">
          <div className="text-lg font-medium text-destructive">
            {error}
          </div>
          <Button onClick={onBack} variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a la lista
          </Button>
        </div>
      </div>
    );
  }

  // Si no hay datos aún, mostrar loading
  if (!folioDetails) {
    return (
      <div className="p-6 flex items-center justify-center min-h-96">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <div className="text-lg font-medium">Cargando...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver a Folios
        </Button>
      </div>

      {/* Form */}
      <FolioDetail
        ref={folioDetailRef}
        folio={null} // No needed for edit mode
        onBack={onBack}
        onSave={handleSave}
        onChanges={handleChanges}
        isCreateMode={false}
        readOnly={false}
        isEditMode={true}
        folioDetails={folioDetails}
        editFormData={null}
        showHeader={false} // No mostrar header duplicado
      />

      {/* Botón de Actualizar al final */}
      <div className="w-full">
        <Button
          onClick={() => {
            // Llamar al método save del FolioDetail a través de la ref
            if (folioDetailRef.current && typeof folioDetailRef.current.handleSaveClick === 'function') {
              folioDetailRef.current.handleSaveClick();
            }
          }}
          className="w-full"
          variant={hasUnsavedChanges ? "default" : "secondary"}
          disabled={saving || !hasUnsavedChanges}
        >
          <Save className="mr-2 h-4 w-4" />
          {saving ? 'Actualizando...' : hasUnsavedChanges ? 'Actualizar Folio' : 'Sin cambios'}
        </Button>
      </div>
    </div>
  );
}
