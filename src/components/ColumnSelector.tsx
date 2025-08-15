import React from 'react';

interface ColumnSelectorProps {
  columns: string[];
  onColumnSelect: (column: string) => void;
  selectedColumn: string | null;
}

const ColumnSelector: React.FC<ColumnSelectorProps> = ({ columns, onColumnSelect, selectedColumn }) => {
  if (columns.length === 0) {
    return null;
  }

  return (
    <div className="my-8 flex flex-col items-center">
      <label htmlFor="column-select" className="block text-sm font-medium text-gray-700 mb-2">
        Select a column to use as the unique identifier for comparison:
      </label>
      <select
        id="column-select"
        onChange={(e) => onColumnSelect(e.target.value)}
        value={selectedColumn || ''}
        className="mt-1 block w-full md:w-1/2 pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-violet-500 focus:border-violet-500 sm:text-sm rounded-md"
      >
        <option value="" disabled>Select a column</option>
        {columns.map((col) => (
          <option key={col} value={col}>
            {col}
          </option>
        ))}
      </select>
    </div>
  );
};

export default ColumnSelector;
