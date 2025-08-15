"use client";

import { useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import Papa from "papaparse";

import FileUpload from "../components/FileUpload";
import ColumnSelector from "../components/ColumnSelector";
import DiffTable, { DiffRow } from "../components/DiffTable";

type CsvData = { [key: string]: any }[];

export default function Home() {
  const [data1, setData1] = useState<CsvData>([]);
  const [data2, setData2] = useState<CsvData>([]);
  const [fileName1, setFileName1] = useState("");
  const [fileName2, setFileName2] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [selectedColumn, setSelectedColumn] = useState<string | null>(null);
  const [diffs, setDiffs] = useState<DiffRow[]>([]);

  const handleFileParse = (file: File, fileNumber: 1 | 2) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const setter = fileNumber === 1 ? setData1 : setData2;
        const fileNameSetter = fileNumber === 1 ? setFileName1 : setFileName2;
        setter(results.data as CsvData);
        fileNameSetter(file.name);

        if (fileNumber === 1 && data2.length > 0) {
            validateHeaders(results.data as CsvData, data2)
        } else if (fileNumber === 2 && data1.length > 0) {
            validateHeaders(data1, results.data as CsvData)
        }
      },
      error: (error) => {
        toast.error(`Error parsing file ${fileNumber}: ${error.message}`);
      },
    });
  };

  const validateHeaders = (d1: CsvData, d2: CsvData) => {
    if (d1.length === 0 || d2.length === 0) return;

    const headers1 = Object.keys(d1[0]);
    const headers2 = Object.keys(d2[0]);

    if (JSON.stringify(headers1.sort()) !== JSON.stringify(headers2.sort())) {
      toast.error("CSV column structures do not match. Please upload files with similar columns.");
      setHeaders([]);
      return;
    }
    setHeaders(headers1);
  };

  const handleColumnSelect = (column: string) => {
    setSelectedColumn(column);
    performDiff(column);
  };

  const performDiff = (column: string) => {
    if (!column || (data1.length === 0 && data2.length === 0)) {
      return;
    }

    const sortedData1 = [...data1].sort((a, b) => String(a[column]).localeCompare(String(b[column])));
    const sortedData2 = [...data2].sort((a, b) => String(a[column]).localeCompare(String(b[column])));

    const newDiffs: DiffRow[] = [];
    let i = 0;
    let j = 0;

    while (i < sortedData1.length || j < sortedData2.length) {
      const row1 = sortedData1[i];
      const row2 = sortedData2[j];
      const key1 = row1 ? row1[column] : null;
      const key2 = row2 ? row2[column] : null;

      if (i < sortedData1.length && j < sortedData2.length) {
        if (key1 < key2) {
          newDiffs.push({ key: key1, data: row1, status: 'removed' });
          i++;
        } else if (key1 > key2) {
          newDiffs.push({ key: key2, data: row2, status: 'added' });
          j++;
        } else { // keys are equal
          const changes: { [key: string]: { oldValue: any; newValue: any } } = {};
          let modified = false;
          headers.forEach(header => {
            if (row1[header] !== row2[header]) {
              modified = true;
              changes[header] = { oldValue: row1[header], newValue: row2[header] };
            }
          });
          if (modified) {
            newDiffs.push({ key: key1, data: row2, status: 'modified', changes });
          }
          i++;
          j++;
        }
      } else if (i < sortedData1.length) {
        newDiffs.push({ key: key1, data: row1, status: 'removed' });
        i++;
      } else if (j < sortedData2.length) {
        newDiffs.push({ key: key2, data: row2, status: 'added' });
        j++;
      }
    }

    if (newDiffs.length === 0 && data1.length > 0 && data2.length > 0) {
      toast.success("The two CSV files are identical.");
    }

    setDiffs(newDiffs);
  };

  return (
    <div className="font-sans min-h-screen p-8 sm:p-12 bg-gray-50">
      <Toaster position="top-center" />
      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-800">CSV Diff Checker</h1>
        <p className="text-lg text-gray-600 mt-2">
          Upload two CSV files, select a column to sort by, and see the differences.
        </p>
      </header>

      <main className="max-w-7xl mx-auto">
        <FileUpload onFileSelect={handleFileParse} fileName1={fileName1} fileName2={fileName2} />
        {headers.length > 0 && (
          <ColumnSelector
            columns={headers}
            onColumnSelect={handleColumnSelect}
            selectedColumn={selectedColumn}
          />
        )}
        {selectedColumn && <DiffTable diffs={diffs} headers={headers} />}
      </main>
    </div>
  );
}
