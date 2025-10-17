import { Button } from './ui/button';
import { ArrowLeft } from 'lucide-react';
import { FolioDetail } from './FolioDetails';
import { useAppStore } from '@/stores/useAppStore';
import { createFolio } from '@/api/api_im_outh/addons';

interface FolioCreateViewProps {
  onBack: () => void;
  onSuccess: () => void;
}

export function FolioCreateView({ onBack, onSuccess }: FolioCreateViewProps) {
  const { user } = useAppStore();

  const handleSave = async (folioData: any, uploadedFiles?: Array<{file: File, type: string, name: string}>) => {
    try {
      console.log('💾 Creating new folio:', folioData);
      
      const result = await createFolio(folioData, uploadedFiles, user?.email);
      
      if (result) {
        console.log('✅ Folio created successfully');
        
        // Small delay to ensure backend has processed the changes
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Notify parent component of success
        onSuccess();
      } else {
        throw new Error('Error al crear el folio');
      }
    } catch (err) {
      console.error('❌ Error creating folio:', err);
      throw err; // Let FolioDetail handle the error display
    }
  };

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
      </div>

      {/* Create Form */}
      <FolioDetail
        folio={null}
        onBack={onBack}
        onSave={handleSave}
        isCreateMode={true}
        readOnly={false}
        isEditMode={false}
        folioDetails={null}
        editFormData={null}
        showHeader={false} // No mostrar header duplicado
      />
    </div>
  );
}
