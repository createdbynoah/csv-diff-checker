import React from 'react';

export interface DiffRow {
  key: string;
  data: { [key: string]: string | number | boolean | null | undefined };
  status: 'added' | 'removed' | 'modified';
  changes?: {
    [key: string]: {
      oldValue: string | number | boolean | null | undefined;
      newValue: string | number | boolean | null | undefined;
    };
  };
}

interface DiffTableProps {
  diffs: DiffRow[];
  headers: string[];
}

const DiffTable: React.FC<DiffTableProps> = ({ diffs, headers }) => {
  if (diffs.length === 0) {
    return (
      <div className="text-center my-8">
        <p className="text-gray-500">
          No differences found, or no files uploaded yet.
        </p>
      </div>
    );
  }

  const getRowClass = (status: DiffRow['status']) => {
    switch (status) {
      case 'added':
        return 'bg-green-100';
      case 'removed':
        return 'bg-red-100';
      case 'modified':
        return 'bg-yellow-100';
      default:
        return '';
    }
  };

  return (
    <div className="overflow-x-auto my-8">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            {headers.map((header) => (
              <th
                key={header}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {diffs.map((row, index) => (
            <tr
              key={`${row.key || 'row'}-${index}-${row.status}`}
              className={getRowClass(row.status)}
            >
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                {row.status}
              </td>
              {headers.map((header) => (
                <td
                  key={`${row.key || 'row'}-${index}-${header}`}
                  className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                >
                  {row.status === 'modified' &&
                  row.changes &&
                  row.changes[header] ? (
                    <div>
                      <span className="line-through text-red-500">
                        {String(row.changes[header].oldValue)}
                      </span>
                      <span className="text-green-500 ml-2">
                        {String(row.changes[header].newValue)}
                      </span>
                    </div>
                  ) : (
                    String(row.data[header] ?? '')
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DiffTable;
