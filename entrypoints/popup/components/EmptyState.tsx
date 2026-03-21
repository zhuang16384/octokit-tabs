import { SearchX, Inbox } from 'lucide-preact';

interface EmptyStateProps {
  message?: string;
  isSearch?: boolean;
}

export function EmptyState({ message, isSearch }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-in fade-in zoom-in duration-300">
      <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-full mb-4">
        {isSearch ? (
          <SearchX size={32} className="text-zinc-300 dark:text-zinc-600" />
        ) : (
          <Inbox size={32} className="text-zinc-300 dark:text-zinc-600" />
        )}
      </div>
      <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-1">
        {message || (isSearch ? 'No results found' : 'No history yet')}
      </h3>
      <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-[200px]">
        {isSearch 
          ? 'Try adjusting your search terms or filters' 
          : 'Pages you visit will appear here automatically'}
      </p>
    </div>
  );
}
