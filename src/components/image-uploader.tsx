
'use client';
import { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { storage } from '@/lib/firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Upload, X } from 'lucide-react';
import Image from 'next/image';

interface ImageUploaderProps {
  onUrlChange: (url: string) => void;
  folder: string;
  defaultUrl?: string;
}

export default function ImageUploader({ onUrlChange, folder, defaultUrl }: ImageUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(defaultUrl || null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // When the component mounts with a default URL, we tell the form it's there
    if (defaultUrl) {
      onUrlChange(defaultUrl);
    }
     // Cleanup the object URL on component unmount
    return () => {
      if (preview && preview.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultUrl]);

  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
       // Revoke the old object URL to avoid memory leaks
      if (preview && preview.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
      }
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      handleUpload(selectedFile);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false,
  });

  const handleUpload = (fileToUpload: File) => {
    if (!fileToUpload) return;

    setIsUploading(true);
    const storageRef = ref(storage, `${folder}/${Date.now()}-${fileToUpload.name}`);
    const uploadTask = uploadBytesResumable(storageRef, fileToUpload);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadProgress(progress);
      },
      (error) => {
        console.error('Upload failed:', error);
        toast({
          title: 'Error de subida',
          description: 'No se pudo subir la imagen. Inténtalo de nuevo.',
          variant: 'destructive',
        });
        setIsUploading(false);
        setUploadProgress(null);
        setFile(null);
        setPreview(defaultUrl || null);
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          onUrlChange(downloadURL);
          setPreview(downloadURL); // Keep the preview as the final URL
          setIsUploading(false);
          setUploadProgress(null);
          toast({
            title: '¡Imagen Subida!',
            description: 'La imagen se ha cargado y la URL está lista.',
          });
        });
      }
    );
  };
  
  const handleRemoveImage = () => {
    if (preview && preview.startsWith('blob:')) {
      URL.revokeObjectURL(preview);
    }
    setFile(null);
    setPreview(null);
    onUrlChange('');
    // Note: This does not delete the file from Firebase Storage.
    // A more robust implementation might do that, but for now, this is fine.
  }

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-primary bg-primary/10' : 'border-input hover:border-primary/50'}`}
      >
        <input {...getInputProps()} />
        {preview ? (
            <div className="relative w-full aspect-video rounded-md overflow-hidden">
                {/* Use a standard img tag for blob URLs, and Next's Image for remote URLs */}
                {preview.startsWith('blob:') ? (
                    <img src={preview} alt="Vista previa" className="object-contain w-full h-full" />
                ) : (
                    <Image src={preview} alt="Vista previa" fill style={{ objectFit: 'contain' }} />
                )}
                <Button 
                    variant="destructive" 
                    size="icon" 
                    className="absolute top-2 right-2 h-6 w-6"
                    onClick={(e) => { e.stopPropagation(); handleRemoveImage(); }}
                >
                    <X className="h-4 w-4" />
                </Button>
            </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <Upload className="h-8 w-8" />
            <p>Arrastra una imagen aquí, o haz clic para seleccionar</p>
            <p className="text-xs">(Recomendado: formato 16:9)</p>
          </div>
        )}
      </div>
      {isUploading && uploadProgress !== null && (
        <div className="mt-2">
            <Progress value={uploadProgress} className="w-full" />
            <p className="text-sm text-center mt-1">{`Subiendo... ${Math.round(uploadProgress)}%`}</p>
        </div>
      )}
    </div>
  );
}
