import { useCallback } from 'react';
import { exportToJSON, exportToCSV } from '@/shared/utils/exportUtils';

export const useExport = () => {
  const exportJSON = useCallback((data, filename = 'taskflow-export') => {
    exportToJSON(data, filename);
  }, []);

  const exportCSV = useCallback((data, filename = 'taskflow-export') => {
    exportToCSV(data, filename);
  }, []);

  return { exportJSON, exportCSV };
};
