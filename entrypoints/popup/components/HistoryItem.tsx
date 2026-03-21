import { timeAgo, formatTime } from '@/lib/time';
import type { PageRecord } from '@/lib/types';

interface HistoryItemProps {
  record: PageRecord;
  onClick?: (record: PageRecord) => void;
}

export function HistoryItem({ record, onClick }: HistoryItemProps) {
  // Use Google's favicon service as fallback, or use native extension fallback (handled by WXT)
  // Note: For production, chrome://favicon/ or WXT's built-in favicon helpers are recommended.
  const faviconUrl = `https://www.google.com/s2/favicons?domain=${record.domain}&sz=32`;

  return (
    <div
      onClick={() => onClick?.(record)}
      className="flex items-start gap-3 p-3 mx-2 my-1 rounded-xl cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-all group"
      title={formatTime(record.lastSeenAt)}
    >
      <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center overflow-hidden border border-zinc-100 dark:border-zinc-700">
        <img
          src={faviconUrl}
          alt=""
          className="w-5 h-5"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23ccc%22><path d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z%22/></svg>';
          }}
        />
      </div>

      <div className="flex-grow min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate group-hover:text-blue-500 transition-colors">
            {record.title || "No Title"}
          </h3>
          <span className="flex-shrink-0 text-[10px] text-zinc-400 dark:text-zinc-500 font-medium">
            {timeAgo(record.lastSeenAt)}
          </span>
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
          {record.domain}
        </p>
      </div>
    </div>
  );
}
