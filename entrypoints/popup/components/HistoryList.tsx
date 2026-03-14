import { HistoryItem } from './HistoryItem';
import { EmptyState } from './EmptyState';
import { LoadingSkeleton } from './LoadingSkeleton';
import type { PageRecord } from '@/lib/types';

interface HistoryListProps {
  records: PageRecord[];
  loading?: boolean;
  isSearch?: boolean;
  onItemClick?: (record: PageRecord) => void;
}

export function HistoryList({ records, loading, isSearch, onItemClick }: HistoryListProps) {
  if (loading) {
    return <LoadingSkeleton />;
  }

  if (records.length === 0) {
    return <EmptyState isSearch={isSearch} />;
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
