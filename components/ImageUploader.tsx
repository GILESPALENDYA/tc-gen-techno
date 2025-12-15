
import React, { useRef, useState, useCallback } from 'react';
import { UploadIcon } from './icons/UploadIcon';
import { CameraIcon } from './icons/CameraIcon';
import { useLanguage } from '../context/LanguageContext';

interface ImageUploaderProps {
  onImageChange: (file: File | null) => void;
  imageUrl: string | null;
}

type Mode = 'upload' | 'capture';

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageChange, imageUrl }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [mode, setMode] = useState<Mode>('upload');
  const [url, setUrl] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureError, setCaptureError] = useState<string | null>(null);
  const { t } = useLanguage();

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    onImageChange(file);
  };

  const handleDragEvents = useCallback((e: React.DragEvent<HTMLDivElement>, dragging: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(dragging);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    handleDragEvents(e, false);
    const file = e.dataTransfer.files?.[0] || null;
    if (file && file.type.startsWith('image/')) {
      onImageChange(file);
    }
  }, [handleDragEvents, onImageChange]);

  const handleCapture = async () => {
    setIsCapturing(true);
    setCaptureError(null);
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const track = stream.getVideoTracks()[0];
      
      await new Promise(resolve => setTimeout(resolve, 300));

      const imageCapture = new (window as any).ImageCapture(track);
      const bitmap = await imageCapture.grabFrame();
      
      track.stop();

      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const context = canvas.getContext('2d');
      context?.drawImage(bitmap, 0, 0, bitmap.width, bitmap.height);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], 'screenshot.png', { type: 'image/png' });
          onImageChange(file);
        }
      }, 'image/png');

    } catch (err) {
      console.error("Error capturing screen:", err);
      setCaptureError(t('captureError'));
    } finally {
      setIsCapturing(false);
    }
  };

  const handleClearImage = () => {
    onImageChange(null);
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  const dragDropClasses = isDragging ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/50' : 'border-gray-300 dark:border-gray-600';

  if (imageUrl) {
    return (
        <div className="relative w-full">
            <img src={imageUrl} alt="UI Preview" className="object-contain h-auto max-h-96 w-full p-2 rounded-lg border-2 border-gray-300 dark:border-gray-600" />
            <button onClick={handleClearImage} className="absolute top-2 right-2 px-3 py-1 text-sm bg-white dark:bg-gray-800 rounded-full shadow-md hover:bg-gray-100 dark:hover:bg-gray-700">
                {t('clearButton')}
            </button>
        </div>
    );
  }

  return (
    <div className="flex flex-col w-full">
        <div className="flex border-b border-gray-200 dark:border-gray-700">
            <button onClick={() => setMode('upload')} className={`flex-1 py-2 px-4 text-sm font-medium text-center ${mode === 'upload' ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                {t('uploadTab')}
            </button>
            <button onClick={() => setMode('capture')} className={`flex-1 py-2 px-4 text-sm font-medium text-center ${mode === 'capture' ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                {t('captureTab')}
            </button>
        </div>
        <div className="pt-4">
        {mode === 'upload' && (
            <div
            className={`relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${dragDropClasses}`}
            onClick={handleFileClick}
            onDragEnter={(e) => handleDragEvents(e, true)}
            onDragLeave={(e) => handleDragEvents(e, false)}
            onDragOver={(e) => handleDragEvents(e, true)}
            onDrop={handleDrop}
            >
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*"
            />
            <div className="flex flex-col items-center justify-center text-center p-4">
                <UploadIcon className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-3" />
                <p className="font-semibold text-gray-700 dark:text-gray-300">
                    {t('uploaderClickOrDrag')}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    {t('uploaderFileType')}
                </p>
            </div>
            </div>
        )}
        {mode === 'capture' && (
            <div className="flex flex-col space-y-4">
                 <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                    {t('captureHint')}
                 </p>
                <input 
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full p-3 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                    placeholder={t('capturePlaceholder')}
                />
                <button
                    onClick={handleCapture}
                    disabled={isCapturing}
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 text-md font-semibold text-white bg-indigo-600 rounded-lg shadow-sm hover:bg-indigo-700 disabled:bg-indigo-400 dark:disabled:bg-indigo-800 transition-colors"
                >
                    <CameraIcon className="w-5 h-5" />
                    {isCapturing ? t('capturingButton') : t('captureButton')}
                </button>
                {captureError && <p className="text-red-500 dark:text-red-400 text-sm text-center">{captureError}</p>}
            </div>
        )}
        </div>
    </div>
  );
};
