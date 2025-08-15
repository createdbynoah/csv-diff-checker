import React from 'react';

interface FileUploadProps {
  onFileSelect: (file: File, fileNumber: 1 | 2) => void;
  fileName1: string;
  fileName2: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, fileName1, fileName2 }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fileNumber: 1 | 2) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0], fileNumber);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="flex flex-col items-center">
        <label htmlFor="file1" className="block text-sm font-medium text-gray-700 mb-2">
          CSV File 1
        </label>
        <input
          id="file1"
          type="file"
          accept=".csv"
          onChange={(e) => handleFileChange(e, 1)}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
        />
        {fileName1 && <p className="mt-2 text-sm text-gray-500">{fileName1}</p>}
      </div>
      <div className="flex flex-col items-center">
        <label htmlFor="file2" className="block text-sm font-medium text-gray-700 mb-2">
          CSV File 2
        </label>
        <input
          id="file2"
          type="file"
          accept=".csv"
          onChange={(e) => handleFileChange(e, 2)}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
        />
        {fileName2 && <p className="mt-2 text-sm text-gray-500">{fileName2}</p>}
      </div>
    </div>
  );
};

export default FileUpload;
