
import React from 'react';
import { SparklesIcon } from './icons/SparklesIcon';
import { useLanguage } from '../context/LanguageContext';

export const Header: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();

  const LangButton: React.FC<{ lang: 'en' | 'id' }> = ({ lang }) => (
    <button
      onClick={() => setLanguage(lang)}
      className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${
        language === lang
          ? 'bg-indigo-600 text-white'
          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
      }`}
    >
      {lang.toUpperCase()}
    </button>
  );

  return (
    <header className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-10 border-b border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <SparklesIcon className="h-8 w-8 text-indigo-500" />
            <h1 className="ml-3 text-2xl font-bold text-gray-900 dark:text-white">
              {t('headerTitle')}
            </h1>
          </div>
          <div className="flex items-center space-x-2">
            <LangButton lang="en" />
            <LangButton lang="id" />
          </div>
        </div>
      </div>
    </header>
  );
};
