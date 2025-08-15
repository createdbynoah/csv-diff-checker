'use client';

import { useState, useCallback } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import Papa from 'papaparse';

import FileUpload from '../components/FileUpload';
import AdvancedColumnSelector from '../components/AdvancedColumnSelector';
import DiffTable, { DiffRow } from '../components/DiffTable';
import {
  DiffOptions,
  performAdvancedDiff,
  CsvRow,
} from '../utils/csvDiffUtils';

export default function Home() {
  const [data1, setData1] = useState<CsvRow[]>([]);
  const [data2, setData2] = useState<CsvRow[]>([]);
  const [fileName1, setFileName1] = useState('');
  const [fileName2, setFileName2] = useState('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [diffOptions, setDiffOptions] = useState<DiffOptions | null>(null);
  const [diffs, setDiffs] = useState<DiffRow[]>([]);

  const handleFileParse = (file: File, fileNumber: 1 | 2) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const setter = fileNumber === 1 ? setData1 : setData2;
        const fileNameSetter = fileNumber === 1 ? setFileName1 : setFileName2;
        setter(results.data as CsvRow[]);
        fileNameSetter(file.name);

        if (fileNumber === 1 && data2.length > 0) {
          validateHeaders(results.data as CsvRow[], data2);
        } else if (fileNumber === 2 && data1.length > 0) {
          validateHeaders(data1, results.data as CsvRow[]);
        }
      },
      error: (error) => {
        toast.error(`Error parsing file ${fileNumber}: ${error.message}`);
      },
    });
  };

  const validateHeaders = (d1: CsvRow[], d2: CsvRow[]) => {
    if (d1.length === 0 || d2.length === 0) return;

    const headers1 = Object.keys(d1[0]);
    const headers2 = Object.keys(d2[0]);

    if (JSON.stringify(headers1.sort()) !== JSON.stringify(headers2.sort())) {
      toast.error(
        'CSV column structures do not match. Please upload files with similar columns.'
      );
      setHeaders([]);
      return;
    }
    setHeaders(headers1);
  };

  const handleOptionsChange = useCallback((options: DiffOptions) => {
    setDiffOptions(options);
  }, []);

  const handlePerformDiff = useCallback(() => {
    if (!diffOptions || data1.length === 0 || data2.length === 0) {
      toast.error('Please upload both files and configure diff options.');
      return;
    }

    try {
      const results = performAdvancedDiff(data1, data2, headers, diffOptions);

      // Convert to the format expected by DiffTable
      const convertedDiffs: DiffRow[] = results.map((result) => ({
        key: result.key,
        data: result.data,
        status: result.status,
        changes: result.changes,
      }));

      setDiffs(convertedDiffs);

      if (convertedDiffs.length === 0) {
        toast.success('The two CSV files are identical!');
      } else {
        toast.success(`Found ${convertedDiffs.length} differences.`);
      }
    } catch (error) {
      toast.error('An error occurred while comparing files.');
      console.error(error);
    }
  }, [diffOptions, data1, data2, headers]);

  return (
    <div className="font-sans min-h-screen p-8 sm:p-12 bg-gray-50">
      <Toaster position="top-center" />
      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-800">CSV Diff Checker</h1>
        <p className="text-lg text-gray-600 mt-2">
          Upload two CSV files and configure advanced comparison options to see
          the differences.
        </p>
      </header>

      <main className="max-w-7xl mx-auto">
        <FileUpload
          onFileSelect={handleFileParse}
          fileName1={fileName1}
          fileName2={fileName2}
        />

        {headers.length > 0 && (
          <AdvancedColumnSelector
            columns={headers}
            data1={data1}
            data2={data2}
            onOptionsChange={handleOptionsChange}
            onPerformDiff={handlePerformDiff}
          />
        )}

        {diffs.length > 0 && <DiffTable diffs={diffs} headers={headers} />}
      </main>
    </div>
  );
}
