import { RECORD_TYPES } from '../../../shared/config/contract';
import { formatDate, formatAddress, formatMileage } from '../../../shared/lib/format';
import { cn } from '../../../shared/lib/cn';
import type { ServiceRecord } from '../model/types';

const dotColors: Record<number, string> = {
  0: 'bg-blue-500',
  1: 'bg-purple-500',
  2: 'bg-red-500',
  3: 'bg-gray-500',
  4: 'bg-green-500',
};

export function RecordTimeline({ records }: { records: ServiceRecord[] }) {
  if (records.length === 0) {
    return (
      <p className="text-gray-500 text-center py-8">No service records yet</p>
    );
  }

  const reversed = [...records].reverse();

  return (
    <div className="space-y-1">
      {reversed.map((record, i) => (
        <div key={i} className="flex gap-3">
          <div className="flex flex-col items-center pt-1">
            <div
              className={cn(
                'w-2.5 h-2.5 rounded-full flex-shrink-0',
                dotColors[record.recordType] ?? 'bg-gray-500',
              )}
            />
            {i < reversed.length - 1 && (
              <div className="w-px flex-1 bg-gray-700 my-1 min-h-4" />
            )}
          </div>

          <div
            className={cn(
              'flex-1 rounded-lg p-4 border mb-3',
              record.isSuspicious ? 'border-red-700 bg-red-900/10' : 'border-gray-700 bg-gray-800/50',
            )}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium text-white text-sm">
                {RECORD_TYPES[record.recordType as keyof typeof RECORD_TYPES] ?? 'Unknown'}
              </span>
              <span className="text-gray-400 text-xs">{formatDate(record.timestamp)}</span>
            </div>

            {record.description && (
              <p className="text-gray-300 text-sm mb-2">{record.description}</p>
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
              <span>{formatMileage(record.mileage)}</span>
              <span>by {formatAddress(record.actor)}</span>
              {record.isSuspicious && (
                <span className="text-red-400 font-medium">⚠ Suspicious rollback</span>
              )}
              {record.ipfsHash && (
                <a
                  href={record.ipfsHash}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-400 hover:text-blue-300"
                >
                  IPFS ↗
                </a>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
