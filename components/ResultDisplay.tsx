
import React, { useState } from 'react';
import type { TestScenario, TestCase } from '../types';
import { ClipboardIcon } from './icons/ClipboardIcon';
import { useLanguage } from '../context/LanguageContext';

interface ResultDisplayProps {
  scenarios: TestScenario[];
  isLoading: boolean;
}

const LoadingSkeleton: React.FC = () => (
    <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-md w-full mb-4"></div>
        {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-4">
                <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded-md w-1/6"></div>
                <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded-md w-1/4"></div>
                <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded-md w-1/4"></div>
                <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded-md w-1/3"></div>
            </div>
        ))}
    </div>
);

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ scenarios, isLoading }) => {
  const [copied, setCopied] = useState(false);
  const { t } = useLanguage();

  // Flattens the nested structure for table display
  const flatTestCases = scenarios.flatMap(scenario => 
    scenario.testCases.map(tc => ({
      ...tc,
      category: scenario.category,
      parentScenario: scenario.scenario
    }))
  );

  const copyToClipboard = () => {
    // Create headers
    const headers = [
      t('tableHeaderId'),
      t('tableHeaderCategory'),
      t('tableHeaderScenario'),
      t('tableHeaderObjective'),
      t('tableHeaderSteps'),
      t('tableHeaderExpected')
    ].join('\t');

    // Create rows (TSV format for Excel)
    const rows = flatTestCases.map(tc => {
      // Escape generic text to prevent breaking CSV/TSV
      const clean = (text: string) => text.replace(/(\r\n|\n|\r)/gm, " ").replace(/"/g, '""');
      
      // Steps need to preserve newlines but be quoted for Excel to treat as one cell
      const formattedSteps = `"${tc.steps.map((s, i) => `${i+1}. ${s}`).join('\n')}"`;

      return [
        tc.id,
        tc.category,
        clean(tc.parentScenario),
        clean(tc.objective),
        formattedSteps,
        clean(tc.expectedResult)
      ].join('\t');
    }).join('\n');

    const textToCopy = `${headers}\n${rows}`;
    
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (scenarios.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 dark:text-gray-400">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
        <h3 className="text-xl font-semibold">{t('emptyResultsTitle')}</h3>
        <p className="mt-1">{t('emptyResultsDescription')}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t('resultsTitle')}</h2>
            <button onClick={copyToClipboard} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition shadow-sm">
                <ClipboardIcon className="w-4 h-4" />
                {copied ? t('copiedButton') : t('copyButtonExcel')}
            </button>
        </div>
      
      <div className="overflow-auto border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider whitespace-nowrap">{t('tableHeaderId')}</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider whitespace-nowrap">{t('tableHeaderCategory')}</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider whitespace-nowrap">{t('tableHeaderScenario')}</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider whitespace-nowrap">{t('tableHeaderObjective')}</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('tableHeaderSteps')}</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('tableHeaderExpected')}</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
            {flatTestCases.map((tc, index) => (
              <tr key={`${tc.id}-${index}`} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white whitespace-nowrap align-top">
                  {tc.id}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">
                  {t(`category_${tc.category}`)}
                </td>
                <td className="px-4 py-3 text-sm text-gray-900 dark:text-white align-top min-w-[150px]">
                  {tc.parentScenario}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300 align-top min-w-[200px]">
                  {tc.objective}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300 align-top min-w-[250px]">
                  <ol className="list-decimal list-inside space-y-1">
                    {tc.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300 align-top min-w-[200px]">
                  {tc.expectedResult}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
