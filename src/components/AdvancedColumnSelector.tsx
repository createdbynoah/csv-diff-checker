import React, { useState, useRef } from 'react';
import { DiffOptions, suggestKeyColumns, CsvRow } from '../utils/csvDiffUtils';

interface AdvancedColumnSelectorProps {
  columns: string[];
  data1: CsvRow[];
  data2: CsvRow[];
  onOptionsChange: (options: DiffOptions) => void;
  onPerformDiff: () => void;
}

const AdvancedColumnSelector: React.FC<AdvancedColumnSelectorProps> = ({
  columns,
  data1,
  data2,
  onOptionsChange,
  onPerformDiff,
}) => {
  const [sortColumns, setSortColumns] = useState<string[]>([]);
  const [sortDirections, setSortDirections] = useState<('asc' | 'desc')[]>([]);
  const [keyColumns, setKeyColumns] = useState<string[]>([]);
  const [ignoreColumns, setIgnoreColumns] = useState<string[]>([]);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [trimWhitespace, setTrimWhitespace] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [handleRecurring, setHandleRecurring] = useState(false);
  const [recurringStrategy, setRecurringStrategy] = useState<
    'count' | 'sequence' | 'strict'
  >('count');
  const [ignoreBlankRows, setIgnoreBlankRows] = useState(true);
  const optionsRef = useRef<DiffOptions | null>(null);

  React.useEffect(() => {
    if (columns.length > 0 && (data1.length > 0 || data2.length > 0)) {
      // Auto-suggest key columns
      const allData = [...data1, ...data2];
      const suggested = suggestKeyColumns(allData);
      setKeyColumns(suggested.slice(0, 1)); // Use top suggestion as default
      setSortColumns(suggested.slice(0, 1));
      setSortDirections(['asc']);
    }
  }, [columns, data1, data2]);

  React.useEffect(() => {
    const options: DiffOptions = {
      sortConfig: {
        columns: sortColumns,
        directions: sortDirections,
      },
      keyColumns: keyColumns.length > 0 ? keyColumns : undefined,
      ignoreColumns: ignoreColumns.length > 0 ? ignoreColumns : undefined,
      caseSensitive,
      trimWhitespace,
      handleRecurring,
      recurringStrategy: handleRecurring ? recurringStrategy : undefined,
      ignoreBlankRows,
    };

    // Only call onOptionsChange if the options have actually changed
    if (JSON.stringify(options) !== JSON.stringify(optionsRef.current)) {
      optionsRef.current = options;
      onOptionsChange(options);
    }
  }, [
    sortColumns,
    sortDirections,
    keyColumns,
    ignoreColumns,
    caseSensitive,
    trimWhitespace,
    handleRecurring,
    recurringStrategy,
    ignoreBlankRows,
    onOptionsChange,
  ]);

  const addSortColumn = () => {
    const availableColumns = columns.filter(
      (col) => !sortColumns.includes(col)
    );
    if (availableColumns.length > 0) {
      setSortColumns([...sortColumns, availableColumns[0]]);
      setSortDirections([...sortDirections, 'asc']);
    }
  };

  const removeSortColumn = (index: number) => {
    setSortColumns(sortColumns.filter((_, i) => i !== index));
    setSortDirections(sortDirections.filter((_, i) => i !== index));
  };

  const updateSortColumn = (index: number, column: string) => {
    const newColumns = [...sortColumns];
    newColumns[index] = column;
    setSortColumns(newColumns);
  };

  const updateSortDirection = (index: number, direction: 'asc' | 'desc') => {
    const newDirections = [...sortDirections];
    newDirections[index] = direction;
    setSortDirections(newDirections);
  };

  const toggleKeyColumn = (column: string) => {
    setKeyColumns((prev) =>
      prev.includes(column)
        ? prev.filter((col) => col !== column)
        : [...prev, column]
    );
  };

  const toggleIgnoreColumn = (column: string) => {
    setIgnoreColumns((prev) =>
      prev.includes(column)
        ? prev.filter((col) => col !== column)
        : [...prev, column]
    );
  };

  if (columns.length === 0) {
    return null;
  }

  return (
    <div className="my-8 p-6 bg-white rounded-lg shadow-sm border">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Diff Configuration
      </h3>

      {/* Sort Columns */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Sort Columns (Order matters for matching rows)
        </label>
        {sortColumns.map((column, index) => (
          <div key={index} className="flex items-center gap-2 mb-2">
            <select
              value={column}
              onChange={(e) => updateSortColumn(index, e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {columns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
            <select
              value={sortDirections[index]}
              onChange={(e) =>
                updateSortDirection(index, e.target.value as 'asc' | 'desc')
              }
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
            <button
              onClick={() => removeSortColumn(index)}
              className="px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
              disabled={sortColumns.length === 1}
            >
              Remove
            </button>
          </div>
        ))}
        {sortColumns.length < columns.length && (
          <button
            onClick={addSortColumn}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
          >
            Add Sort Column
          </button>
        )}
      </div>

      {/* Advanced Options Toggle */}
      <button
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="mb-4 text-violet-600 hover:text-violet-800 font-medium"
      >
        {showAdvanced ? '▼' : '▶'} Advanced Options
      </button>

      {showAdvanced && (
        <div className="space-y-6">
          {/* Key Columns */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Key Columns (Used for matching rows between files)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {columns.map((column) => (
                <label key={column} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={keyColumns.includes(column)}
                    onChange={() => toggleKeyColumn(column)}
                    className="mr-2"
                  />
                  <span className="text-sm">{column}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Ignore Columns */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ignore Columns (Skip these columns when comparing)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {columns.map((column) => (
                <label key={column} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={ignoreColumns.includes(column)}
                    onChange={() => toggleIgnoreColumn(column)}
                    className="mr-2"
                  />
                  <span className="text-sm">{column}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Comparison Options */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comparison Options
            </label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={caseSensitive}
                  onChange={(e) => setCaseSensitive(e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm">Case sensitive comparison</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={trimWhitespace}
                  onChange={(e) => setTrimWhitespace(e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm">
                  Trim whitespace before comparison
                </span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={ignoreBlankRows}
                  onChange={(e) => setIgnoreBlankRows(e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm">Ignore completely blank rows</span>
              </label>
            </div>
          </div>

          {/* Recurring Transaction Options */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Recurring Transaction Handling
            </label>
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={handleRecurring}
                  onChange={(e) => setHandleRecurring(e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm">
                  Enable recurring transaction detection
                </span>
              </label>

              {handleRecurring && (
                <div className="ml-6 space-y-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    How to handle recurring transactions:
                  </label>
                  <div className="space-y-1">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="recurringStrategy"
                        value="count"
                        checked={recurringStrategy === 'count'}
                        onChange={(e) =>
                          setRecurringStrategy(e.target.value as 'count')
                        }
                        className="mr-2"
                      />
                      <div>
                        <span className="text-sm font-medium">Count-based</span>
                        <span className="text-xs text-gray-500 block">
                          Compare by number of occurrences (e.g., 3 Netflix
                          charges vs 2 Netflix charges)
                        </span>
                      </div>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="recurringStrategy"
                        value="sequence"
                        checked={recurringStrategy === 'sequence'}
                        onChange={(e) =>
                          setRecurringStrategy(e.target.value as 'sequence')
                        }
                        className="mr-2"
                      />
                      <div>
                        <span className="text-sm font-medium">
                          Sequence-based
                        </span>
                        <span className="text-xs text-gray-500 block">
                          Match by order/sequence (e.g., 1st occurrence vs 1st
                          occurrence)
                        </span>
                      </div>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="recurringStrategy"
                        value="strict"
                        checked={recurringStrategy === 'strict'}
                        onChange={(e) =>
                          setRecurringStrategy(e.target.value as 'strict')
                        }
                        className="mr-2"
                      />
                      <div>
                        <span className="text-sm font-medium">
                          Strict matching
                        </span>
                        <span className="text-xs text-gray-500 block">
                          Treat each occurrence as completely separate
                        </span>
                      </div>
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Action Button */}
      <div className="mt-6">
        <button
          onClick={onPerformDiff}
          disabled={sortColumns.length === 0}
          className="w-full px-6 py-3 bg-violet-600 text-white rounded-md hover:bg-violet-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
        >
          Compare Files
        </button>
      </div>
    </div>
  );
};

export default AdvancedColumnSelector;
