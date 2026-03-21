import { useState, useEffect } from 'preact/hooks';
import { getSettings, updateSettings } from '@/lib/messages';
import type { UserSettings } from '@/lib/types';
import { DEFAULT_USER_SETTINGS } from '@/lib/types';
import { Settings, History, Download, Globe, Plus, Trash2, ShieldCheck } from 'lucide-preact';

export default function App() {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);
  const [newDomain, setNewDomain] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await getSettings();
      setSettings(data);
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (partial: Partial<UserSettings>) => {
    try {
      const updated = await updateSettings(partial);
      setSettings(updated);
    } catch (err) {
      console.error('Failed to update settings:', err);
    }
  };

  const addExcludedDomain = () => {
    if (!newDomain.trim()) return;
    const domain = newDomain.trim().toLowerCase();
    if (!settings.historyExcludedDomains.includes(domain)) {
      handleUpdate({
        historyExcludedDomains: [...settings.historyExcludedDomains, domain],
      });
    }
    setNewDomain('');
  };

  const removeExcludedDomain = (domain: string) => {
    handleUpdate({
      historyExcludedDomains: settings.historyExcludedDomains.filter(d => d !== domain),
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="animate-pulse text-zinc-400 font-medium">Loading preferences...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-500/20">
            <Settings size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Settings</h1>
            <p className="text-sm text-zinc-500">Configure your history and saving preferences</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* History Recording Section */}
          <section className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm border border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2 mb-6">
              <History className="text-blue-500" size={20} />
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">History Recording</h2>
            </div>

            <div className="space-y-6">
              <label className="flex items-center justify-between cursor-pointer group">
                <div>
                  <div className="font-medium text-zinc-900 dark:text-white">Enable History Recording</div>
                  <div className="text-sm text-zinc-500">Automatically track the pages you visit</div>
                </div>
                <div className="relative inline-flex items-center cursor-pointer">
                  <input
                    id="history-recording-toggle"
                    aria-label="History Recording"
                    type="checkbox"
                    className="sr-only peer"
                    checked={settings.historyEnabled}
                    onChange={(e) => handleUpdate({ historyEnabled: (e.target as HTMLInputElement).checked })}
                  />
                  <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </div>
              </label>

              <div className="pt-6 border-t border-zinc-50 dark:border-zinc-800">
                <div className="flex items-center gap-2 mb-4">
                  <ShieldCheck className="text-zinc-400" size={18} />
                  <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Excluded Domains</h3>
                </div>
                
                <div className="flex gap-2 mb-4">
                  <div className="relative flex-grow">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                    <input
                      type="text"
                      placeholder="Add domain to exclude (e.g. gmail.com)"
                      className="w-full pl-10 pr-4 py-2 bg-zinc-50 dark:bg-zinc-800 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      value={newDomain}
                      onInput={(e) => setNewDomain((e.target as HTMLInputElement).value)}
                      onKeyPress={(e) => e.key === 'Enter' && addExcludedDomain()}
                    />
                  </div>
                  <button
                    onClick={addExcludedDomain}
                    className="px-4 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-1"
                  >
                    <Plus size={16} />
                    <span>Add</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {settings.historyExcludedDomains.length === 0 ? (
                    <div className="text-xs text-zinc-400 italic py-2">No domains excluded yet</div>
                  ) : (
                    settings.historyExcludedDomains.map((domain) => (
                      <div
                        key={domain}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-md text-sm text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700"
                      >
                        <span>{domain}</span>
                        <button
                          onClick={() => removeExcludedDomain(domain)}
                          className="p-0.5 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* File Saving Section */}
          <section className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm border border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2 mb-6">
              <Download className="text-blue-500" size={20} />
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">File Saving</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="save-directory" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Save Directory Name
                </label>
                <div className="text-xs text-zinc-500 mb-3">
                  Markdown files will be saved in your Downloads folder under this directory.
                </div>
                <input
                  id="save-directory"
                  aria-label="Save Directory"
                  type="text"
                  className="w-full px-4 py-2 bg-zinc-50 dark:bg-zinc-800 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  value={settings.saveDirectoryName}
                  onChange={(e) => handleUpdate({ saveDirectoryName: (e.target as HTMLInputElement).value })}
                />
              </div>
            </div>
          </section>
        </div>

        <footer className="mt-12 text-center text-zinc-400 text-xs">
          Octokit-Tabs Settings &copy; 2026
        </footer>
      </div>
    </div>
  );
}
