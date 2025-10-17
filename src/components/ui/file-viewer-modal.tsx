import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './dialog';
import { Button } from './button';
import { X, Download, Eye } from 'lucide-react';

interface Document {
  id: number;
  admissionId: number;
  docTag: string;
  label: string;
  originalName: string;
  storedPath: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
  fileGet: {
    kind: string;
    id: number;
  };
}

interface FileViewerModalProps {
  document: Document | null;
  isOpen: boolean;
  onClose: () => void;
}

export function FileViewerModal({ document, isOpen, onClose }: FileViewerModalProps) {
  if (!document) return null;

  const handleDownload = () => {
    // Crear un enlace temporal para descargar el archivo
    const link = document.createElement('a');
    link.href = document.storedPath; // URL del archivo desde el backend
    link.download = document.originalName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return '🖼️';
    if (mimeType.includes('pdf')) return '📄';
    if (mimeType.includes('word') || mimeType.includes('document')) return '📝';
    if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return '📊';
    if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) return '📊';
    if (mimeType.includes('zip') || mimeType.includes('rar')) return '🗜️';
    return '📎';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const canPreview = (mimeType: string) => {
    return mimeType.startsWith('image/') || mimeType.includes('pdf');
  };

  const renderPreview = () => {
    if (!canPreview(document.mimeType)) {
      return (
        <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
          <div className="text-center">
            <div className="text-6xl mb-4">{getFileIcon(document.mimeType)}</div>
            <p className="text-gray-600">Vista previa no disponible</p>
            <p className="text-sm text-gray-500">Este tipo de archivo no se puede previsualizar</p>
          </div>
        </div>
      );
    }

    if (document.mimeType.startsWith('image/')) {
      return (
        <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg overflow-hidden">
          <img 
            src={document.storedPath} 
            alt={document.label}
            className="max-w-full max-h-full object-contain rounded-lg"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextElementSibling.style.display = 'flex';
            }}
          />
          <div className="hidden items-center justify-center h-full text-center">
            <div>
              <div className="text-6xl mb-4">{getFileIcon(document.mimeType)}</div>
              <p className="text-gray-600">Error al cargar la imagen</p>
            </div>
          </div>
        </div>
      );
    }

    if (document.mimeType.includes('pdf')) {
      return (
        <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
          <div className="text-center">
            <div className="text-6xl mb-4">{getFileIcon(document.mimeType)}</div>
            <p className="text-gray-600">Vista previa de PDF</p>
            <p className="text-sm text-gray-500">Haz clic en "Ver" para abrir el PDF</p>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-3">
              <span className="text-2xl">{getFileIcon(document.mimeType)}</span>
              <div>
                <h3 className="text-lg font-semibold">{document.label}</h3>
                <p className="text-sm text-gray-500">{document.originalName}</p>
              </div>
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6 overflow-y-auto">
          {/* Información del archivo */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-gray-700">Tipo de archivo:</p>
              <p className="text-sm text-gray-900">{document.mimeType}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">Tamaño:</p>
              <p className="text-sm text-gray-900">{formatFileSize(document.size)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">Subido:</p>
              <p className="text-sm text-gray-900">{formatDate(document.uploadedAt)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">Etiqueta:</p>
              <p className="text-sm text-gray-900">{document.docTag}</p>
            </div>
          </div>

          {/* Vista previa */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Vista previa:</h4>
            {renderPreview()}
          </div>

          {/* Botones de acción */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              Descargar
            </Button>
            {canPreview(document.mimeType) && (
              <Button 
                variant="default" 
                onClick={() => window.open(document.storedPath, '_blank')}
              >
                <Eye className="h-4 w-4 mr-2" />
                Ver en nueva pestaña
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

