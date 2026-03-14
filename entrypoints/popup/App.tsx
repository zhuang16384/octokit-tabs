import { useState, useEffect } from 'preact/hooks';
import { browser } from 'wxt/browser';
import { SearchBar } from './components/SearchBar';
import { HistoryList } from './components/HistoryList';
import { SaveButton } from './components/SaveButton';
import { getPageRecords } from '@/lib/messages';
import type { PageRecord } from '@/lib/types';
import './style.css';

export default function App() {
  const [query, setQuery] = useState('');
  const [records, setRecords] = useState<PageRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Fetch data
  const fetchData = async (searchQuery: string) => {
    setLoading(true);
    try {
      const result = await getPageRecords({
        query: searchQuery,
        limit: 50,
        offset: 0,
      });
      setRecords(result.records);
      setTotal(result.total);
    } catch (err) {
      console.error('Failed to fetch pages:', err);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchData('');
  }, []);

  // Search handling
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData(query);
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const handleItemClick = (record: PageRecord) => {
    browser.tabs.create({ url: record.url });
  };

  return (
    <div className="flex flex-col h-[520px] w-[380px] bg-white dark:bg-zinc-900 overflow-hidden">
      {/* Header / Search */}
      <SearchBar value={query} onInput={setQuery} />

      {/* Action Bar (New in Phase 2) */}
      <div className="px-4 py-2 bg-zinc-50 dark:bg-zinc-800/30 border-b border-zinc-100 dark:border-zinc-800">
        <SaveButton />
      </div>

      {/* Main Content */}
      <div className="flex-grow overflow-y-auto custom-scrollbar">
        <HistoryList 
          records={records} 
          loading={loading} 
          isSearch={!!query.trim()}
          onItemClick={handleItemClick}
        />
      </div>

      {/* Footer / Status Bar */}
      <div className="px-4 py-2 bg-zinc-50 dark:bg-zinc-800/50 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
        <span className="text-[11px] text-zinc-400 font-medium uppercase tracking-wider">
          {loading ? 'Syncing...' : `${total} Records`}
        </span>
        <div className="flex items-center gap-2">
           <button 
             className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
             title="Settings"
             onClick={() => browser.runtime.openOptionsPage()}
           >
             <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
             </svg>
           </button>
        </div>
      </div>
    </div>
  );
}
