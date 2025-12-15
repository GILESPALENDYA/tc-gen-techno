
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { ResultDisplay } from './components/ResultDisplay';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { generateTestCasesFromImage } from './services/geminiService';
import type { TestScenario } from './types';
import { useLanguage } from './context/LanguageContext';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  
  // New state for Template Image
  const [templateImageFile, setTemplateImageFile] = useState<File | null>(null);
  const [templateImageUrl, setTemplateImageUrl] = useState<string | null>(null);

  const [additionalContext, setAdditionalContext] = useState<string>('');
  const [testScenarios, setTestScenarios] = useState<TestScenario[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { language, t } = useLanguage();

  const handleImageChange = (file: File | null) => {
    setImageFile(file);
    setTestScenarios([]);
    setError(null);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImageUrl(null);
    }
  };

  const handleTemplateImageChange = (file: File | null) => {
    setTemplateImageFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTemplateImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setTemplateImageUrl(null);
    }
  };

  const handleGenerateClick = useCallback(async () => {
    if (!imageFile) {
      setError(t('errorUploadFirst'));
      return;
    }

    setIsLoading(true);
    setError(null);
    setTestScenarios([]);

    try {
      const generatedScenarios = await generateTestCasesFromImage(
        imageFile, 
        templateImageFile, // Pass the template image
        additionalContext, 
        language
      );
      setTestScenarios(generatedScenarios);
    } catch (err) {
      console.error(err);
      setError(t('errorGenerationFailed'));
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, templateImageFile, additionalContext, language, t]);

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-800 dark:text-gray-200">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
          {/* Left Panel: Controls */}
          <div className="flex flex-col space-y-8 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
            
            {/* 1. Target UI */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{t('uploadTitle')}</h2>
                <ImageUploader onImageChange={handleImageChange} imageUrl={imageUrl} />
            </div>

            {/* 2. Context */}
            <div className="flex flex-col space-y-2">
              <label htmlFor="context" className="text-xl font-bold text-gray-900 dark:text-white">{t('contextTitle')}</label>
              <p className="text-sm text-gray-500 dark:text-gray-400">{t('contextDescription')}</p>
              <textarea
                id="context"
                rows={2}
                className="w-full p-3 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                placeholder={t('contextPlaceholder')}
                value={additionalContext}
                onChange={(e) => setAdditionalContext(e.target.value)}
              />
            </div>

            <hr className="border-gray-200 dark:border-gray-700" />
            <h3 className="text-lg font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{t('templateSectionTitle')}</h3>

            {/* 3. Template Image */}
            <div>
                <label className="text-xl font-bold text-gray-900 dark:text-white mb-2 block">{t('templateImageTitle')}</label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{t('templateImageDescription')}</p>
                <ImageUploader onImageChange={handleTemplateImageChange} imageUrl={templateImageUrl} />
            </div>

            <button
              onClick={handleGenerateClick}
              disabled={!imageFile || isLoading}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 text-lg font-semibold text-white bg-indigo-600 rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-indigo-300 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed transition-all duration-300 ease-in-out transform hover:scale-105"
            >
              <SparklesIcon className="w-6 h-6" />
              {isLoading ? t('generatingButton') : t('generateButton')}
            </button>
            <p className="text-xs text-center text-gray-500 dark:text-gray-400 -mt-4">
              {t('privacyNotice')}
            </p>
            {error && <p className="text-red-500 dark:text-red-400 text-center">{error}</p>}
          </div>

          {/* Right Panel: Results */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-y-auto" style={{maxHeight: 'calc(100vh - 4rem)'}}>
            <ResultDisplay scenarios={testScenarios} isLoading={isLoading} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
