import { useState, useEffect } from 'preact/hooks';
import { Download, Loader2, CheckCircle2, AlertCircle } from 'lucide-preact';
import { saveCurrentPage } from '@/lib/messages';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function SaveButton() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState<string>('');

  useEffect(() => {
    if (status === 'success' || status === 'error') {
      const timer = setTimeout(() => {
        setStatus('idle');
        setFeedback('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const handleSave = async () => {
    if (status === 'loading') return;

    setStatus('loading');
    try {
      const result = await saveCurrentPage();
      if (result.success) {
        setStatus('success');
        setFeedback(`Saved: ${result.fileName}`);
      } else {
        setStatus('error');
        setFeedback(result.error || 'Failed to save');
      }
    } catch (error: any) {
      setStatus('error');
      setFeedback(error.message || 'Unknown error');
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={handleSave}
        disabled={status === 'loading'}
        className={cn(
          "flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 shadow-sm",
          "disabled:cursor-not-allowed",
          status === 'idle' && "bg-blue-600 text-white hover:bg-blue-700 active:scale-95",
          status === 'loading' && "bg-blue-400 text-white animate-pulse",
          status === 'success' && "bg-green-600 text-white",
          status === 'error' && "bg-red-600 text-white"
        )}
      >
        {status === 'idle' && (
          <>
            <Download size={18} />
            <span>Save Page</span>
          </>
        )}
        {status === 'loading' && (
          <>
            <Loader2 size={18} className="animate-spin" />
            <span>Extracting...</span>
          </>
        )}
        {status === 'success' && (
          <>
            <CheckCircle2 size={18} />
            <span>Saved!</span>
          </>
        )}
        {status === 'error' && (
          <>
            <AlertCircle size={18} />
            <span>Error</span>
          </>
        )}
      </button>
      
      {feedback && (
        <div className={cn(
          "text-xs px-2 py-1 rounded truncate max-w-[200px] animate-in fade-in slide-in-from-top-1",
          status === 'success' ? "text-green-600 bg-green-50" : "text-red-600 bg-red-50"
        )}>
          {feedback}
        </div>
      )}
    </div>
  );
}
