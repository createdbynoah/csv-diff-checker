export type CsvRow = {
  [key: string]: string | number | boolean | null | undefined;
};

export interface SortConfig {
  columns: string[];
  directions: ('asc' | 'desc')[];
}

export interface DiffOptions {
  sortConfig: SortConfig;
  keyColumns?: string[]; // Primary key columns for matching rows
  ignoreColumns?: string[]; // Columns to ignore in comparison
  caseSensitive?: boolean;
  trimWhitespace?: boolean;
  handleRecurring?: boolean; // New option for recurring transactions
  recurringStrategy?: 'count' | 'sequence' | 'strict'; // How to handle recurring items
  ignoreBlankRows?: boolean; // Option to ignore completely blank rows
}

export interface RowChange {
  oldValue: string | number | boolean | null | undefined;
  newValue: string | number | boolean | null | undefined;
}

export interface DiffResult {
  key: string;
  data: CsvRow;
  status: 'added' | 'removed' | 'modified';
  changes?: { [key: string]: RowChange };
}

/**
 * Checks if a row is completely blank (all values are null, undefined, or empty strings)
 */
export function isBlankRow(row: CsvRow): boolean {
  return Object.values(row).every((value) => {
    if (value === null || value === undefined) return true;
    const stringValue = String(value).trim();
    return stringValue === '';
  });
}

/**
 * Filters out completely blank rows from the dataset
 */
export function filterBlankRows(data: CsvRow[]): CsvRow[] {
  return data.filter((row) => !isBlankRow(row));
}

/**
 * Creates a composite key from multiple columns for row identification
 */
export function createCompositeKey(row: CsvRow, keyColumns: string[]): string {
  return keyColumns.map((col) => String(row[col] || '').trim()).join('|');
}

/**
 * Creates a content-based key excluding certain columns (like dates)
 */
export function createContentKey(
  row: CsvRow,
  keyColumns: string[],
  excludeColumns: string[] = []
): string {
  const contentColumns = keyColumns.filter(
    (col) => !excludeColumns.includes(col)
  );
  return contentColumns.map((col) => String(row[col] || '').trim()).join('|');
}

/**
 * Groups rows by content similarity for recurring transaction handling
 */
export function groupRowsByContent(
  data: CsvRow[],
  keyColumns: string[],
  excludeColumns: string[] = []
): Map<string, CsvRow[]> {
  const groups = new Map<string, CsvRow[]>();

  data.forEach((row) => {
    const contentKey = createContentKey(row, keyColumns, excludeColumns);
    const existing = groups.get(contentKey) || [];
    existing.push(row);
    groups.set(contentKey, existing);
  });

  return groups;
}

/**
 * Sorts data by multiple columns with specified directions
 */
export function sortByMultipleColumns(
  data: CsvRow[],
  sortConfig: SortConfig
): CsvRow[] {
  return [...data].sort((a, b) => {
    for (let i = 0; i < sortConfig.columns.length; i++) {
      const column = sortConfig.columns[i];
      const direction = sortConfig.directions[i] || 'asc';

      const aVal = String(a[column] || '').trim();
      const bVal = String(b[column] || '').trim();

      // Try numeric comparison first
      const aNum = parseFloat(aVal);
      const bNum = parseFloat(bVal);

      let comparison = 0;

      if (!isNaN(aNum) && !isNaN(bNum)) {
        comparison = aNum - bNum;
      } else {
        comparison = aVal.localeCompare(bVal, undefined, {
          numeric: true,
          sensitivity: 'base',
        });
      }

      if (comparison !== 0) {
        return direction === 'desc' ? -comparison : comparison;
      }
    }
    return 0;
  });
}

/**
 * Normalizes a value for comparison
 */
export function normalizeValue(
  value: string | number | boolean | null | undefined,
  options: DiffOptions
): string {
  let normalized = String(value || '');

  if (options.trimWhitespace) {
    normalized = normalized.trim();
  }

  if (!options.caseSensitive) {
    normalized = normalized.toLowerCase();
  }

  return normalized;
}

/**
 * Compares two rows and returns the differences
 */
export function compareRows(
  row1: CsvRow,
  row2: CsvRow,
  headers: string[],
  options: DiffOptions
): { [key: string]: RowChange } | null {
  const changes: { [key: string]: RowChange } = {};
  let hasChanges = false;

  for (const header of headers) {
    if (options.ignoreColumns?.includes(header)) {
      continue;
    }

    const val1 = normalizeValue(row1[header], options);
    const val2 = normalizeValue(row2[header], options);

    if (val1 !== val2) {
      hasChanges = true;
      changes[header] = {
        oldValue: row1[header],
        newValue: row2[header],
      };
    }
  }

  return hasChanges ? changes : null;
}

/**
 * Handles recurring transactions by comparing counts
 */
export function performRecurringAwareDiff(
  data1: CsvRow[],
  data2: CsvRow[],
  headers: string[],
  options: DiffOptions
): DiffResult[] {
  // Filter out blank rows if option is enabled (default: true)
  const filteredData1 =
    options.ignoreBlankRows !== false ? filterBlankRows(data1) : data1;
  const filteredData2 =
    options.ignoreBlankRows !== false ? filterBlankRows(data2) : data2;

  const diffs: DiffResult[] = [];
  const keyColumns = options.keyColumns || headers;

  // Find date-like columns to exclude from content matching
  const dateColumns = headers.filter((header) => {
    const lowerHeader = header.toLowerCase();
    return (
      lowerHeader.includes('date') ||
      lowerHeader.includes('time') ||
      lowerHeader.includes('created') ||
      lowerHeader.includes('updated')
    );
  });

  // Group by content (excluding dates)
  const groups1 = groupRowsByContent(filteredData1, keyColumns, dateColumns);
  const groups2 = groupRowsByContent(filteredData2, keyColumns, dateColumns);

  // Get all unique content keys
  const allContentKeys = new Set([...groups1.keys(), ...groups2.keys()]);

  for (const contentKey of allContentKeys) {
    const rows1 = groups1.get(contentKey) || [];
    const rows2 = groups2.get(contentKey) || [];

    if (options.recurringStrategy === 'count') {
      // Compare by count - if counts differ, show the difference
      const count1 = rows1.length;
      const count2 = rows2.length;

      if (count1 > count2) {
        // More in file 1 - some were removed
        const diff = count1 - count2;
        for (let i = 0; i < diff; i++) {
          diffs.push({
            key: `${contentKey}_removed_${i}`,
            data: rows1[i],
            status: 'removed',
          });
        }
      } else if (count2 > count1) {
        // More in file 2 - some were added
        const diff = count2 - count1;
        for (let i = 0; i < diff; i++) {
          diffs.push({
            key: `${contentKey}_added_${i}`,
            data: rows2[i],
            status: 'added',
          });
        }
      }

      // Compare the common ones for modifications
      const minCount = Math.min(count1, count2);
      for (let i = 0; i < minCount; i++) {
        const changes = compareRows(rows1[i], rows2[i], headers, options);
        if (changes) {
          diffs.push({
            key: `${contentKey}_${i}`,
            data: rows2[i],
            status: 'modified',
            changes,
          });
        }
      }
    } else if (options.recurringStrategy === 'sequence') {
      // Try to match by sequence/order (e.g., by date)
      const sorted1 = sortByMultipleColumns(rows1, options.sortConfig);
      const sorted2 = sortByMultipleColumns(rows2, options.sortConfig);

      const maxLength = Math.max(sorted1.length, sorted2.length);

      for (let i = 0; i < maxLength; i++) {
        const row1 = sorted1[i];
        const row2 = sorted2[i];

        if (row1 && row2) {
          const changes = compareRows(row1, row2, headers, options);
          if (changes) {
            diffs.push({
              key: `${contentKey}_seq_${i}`,
              data: row2,
              status: 'modified',
              changes,
            });
          }
        } else if (row1 && !row2) {
          diffs.push({
            key: `${contentKey}_seq_${i}`,
            data: row1,
            status: 'removed',
          });
        } else if (!row1 && row2) {
          diffs.push({
            key: `${contentKey}_seq_${i}`,
            data: row2,
            status: 'added',
          });
        }
      }
    } else {
      // Strict mode - treat each occurrence as unique
      const allRows1 = rows1.map((row, i) => ({
        ...row,
        _index: i,
        _source: 'file1',
      }));
      const allRows2 = rows2.map((row, i) => ({
        ...row,
        _index: i,
        _source: 'file2',
      }));

      // Use standard diff on the combined unique rows
      const strictDiffs = performStandardDiff(
        allRows1,
        allRows2,
        headers,
        options
      );
      diffs.push(...strictDiffs);
    }
  }

  return diffs;
}

/**
 * Standard diff algorithm (original logic)
 */
export function performStandardDiff(
  data1: CsvRow[],
  data2: CsvRow[],
  headers: string[],
  options: DiffOptions
): DiffResult[] {
  // Filter out blank rows if option is enabled (default: true)
  const filteredData1 =
    options.ignoreBlankRows !== false ? filterBlankRows(data1) : data1;
  const filteredData2 =
    options.ignoreBlankRows !== false ? filterBlankRows(data2) : data2;

  const diffs: DiffResult[] = [];

  // Use key columns for matching, or fall back to all columns
  const keyColumns = options.keyColumns || headers;

  // Sort both datasets
  const sorted1 = sortByMultipleColumns(filteredData1, options.sortConfig);
  const sorted2 = sortByMultipleColumns(filteredData2, options.sortConfig);

  // Create maps for efficient lookup
  const map1 = new Map<string, CsvRow>();
  const map2 = new Map<string, CsvRow>();

  sorted1.forEach((row) => {
    const key = createCompositeKey(row, keyColumns);
    map1.set(key, row);
  });

  sorted2.forEach((row) => {
    const key = createCompositeKey(row, keyColumns);
    map2.set(key, row);
  });

  // Find all unique keys
  const allKeys = new Set([...map1.keys(), ...map2.keys()]);

  // Sort keys for consistent output
  const sortedKeys = Array.from(allKeys).sort();

  for (const key of sortedKeys) {
    const row1 = map1.get(key);
    const row2 = map2.get(key);

    if (row1 && row2) {
      // Both exist - check for modifications
      const changes = compareRows(row1, row2, headers, options);
      if (changes) {
        diffs.push({
          key,
          data: row2,
          status: 'modified',
          changes,
        });
      }
    } else if (row1 && !row2) {
      // Removed
      diffs.push({
        key,
        data: row1,
        status: 'removed',
      });
    } else if (!row1 && row2) {
      // Added
      diffs.push({
        key,
        data: row2,
        status: 'added',
      });
    }
  }

  return diffs;
}

/**
 * Main diff function that chooses the appropriate strategy
 */
export function performAdvancedDiff(
  data1: CsvRow[],
  data2: CsvRow[],
  headers: string[],
  options: DiffOptions
): DiffResult[] {
  if (options.handleRecurring && options.recurringStrategy) {
    return performRecurringAwareDiff(data1, data2, headers, options);
  }

  return performStandardDiff(data1, data2, headers, options);
}

/**
 * Suggests the best key columns based on data analysis
 */
export function suggestKeyColumns(data: CsvRow[]): string[] {
  if (data.length === 0) return [];

  const headers = Object.keys(data[0]);
  const suggestions: { column: string; score: number }[] = [];

  for (const header of headers) {
    const values = data.map((row) => String(row[header] || '').trim());
    const uniqueValues = new Set(values);

    // Score based on uniqueness and common patterns
    let score = uniqueValues.size / values.length; // Uniqueness ratio

    // Boost score for common ID patterns
    const lowerHeader = header.toLowerCase();
    if (
      lowerHeader.includes('id') ||
      lowerHeader.includes('key') ||
      lowerHeader.includes('code') ||
      lowerHeader.includes('number')
    ) {
      score += 0.5;
    }

    // Boost score if values look like IDs (numbers or alphanumeric codes)
    const looksLikeId = values.every(
      (val) => /^\d+$/.test(val) || /^[A-Z0-9-_]+$/i.test(val)
    );
    if (looksLikeId) {
      score += 0.3;
    }

    suggestions.push({ column: header, score });
  }

  // Return top columns sorted by score
  return suggestions
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((s) => s.column);
}
