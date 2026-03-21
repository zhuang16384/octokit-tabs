import { HistoryItem } from './HistoryItem';
import type { PageRecord } from '@/lib/types';

interface HistoryListProps {
  records: PageRecord[];
  loading?: boolean;
  onItemClick?: (record: PageRecord) => void;
}

export function HistoryList({ records, loading, onItemClick }: HistoryListProps) {
  if (loading) {
    return (
      <div className="flex flex-col gap-2 p-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="animate-pulse flex items-start gap-3 p-3">
            <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800" />
            <div className="flex-grow space-y-2">
              <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded w-3/4" />
              <div className="h-3 bg-zinc-100 dark:bg-zinc-800 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center opacity-50">
        <div className="w-16 h-16 mb-4 rounded-full bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center">
          <svg className="w-8 h-8 text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-sm font-medium">No history records yet</p>
        <p className="text-xs mt-1">Start browsing to record your history</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col pb-4">
      {records.map((record) => (
        <HistoryItem
          key={record.id}
          record={record}
          onClick={onItemClick}
        />
      ))}
    </div>
  );
}
