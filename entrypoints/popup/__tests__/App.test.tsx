import { render, screen, fireEvent, waitFor } from '@testing-library/preact';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import App from '../App';
import * as messages from '@/lib/messages';
import type { PageRecord } from '@/lib/types';

// Mock messages module
vi.mock('@/lib/messages', () => ({
  getPageRecords: vi.fn(),
  getSettings: vi.fn().mockResolvedValue({ historyEnabled: true, saveDirectoryName: 'octokit' }),
  saveCurrentPage: vi.fn(),
}));

describe('App (Popup) Integration', () => {
  const mockRecords: PageRecord[] = [
    { id: 'pr_1', url: 'https://test.com', title: 'Test', domain: 'test.com', lastSeenAt: Date.now(), firstSeenAt: 0, visitCount: 1 },
  ];

  beforeEach(() => {
    vi.mocked(messages.getPageRecords).mockResolvedValue({
      records: mockRecords,
      total: 1,
    });
  });

  test('initial load requests data and renders', async () => {
    render(<App />);
    
    // Should show loading state
    expect(screen.getByText('Syncing...')).toBeDefined();
    
    await waitFor(() => {
      expect(messages.getPageRecords).toHaveBeenCalledWith({ query: '', limit: 50, offset: 0 });
      expect(screen.getByText('Test')).toBeDefined();
      expect(screen.getByText(/1 Records/i)).toBeDefined();
    });
  });

  test('triggers search when typing in search box', async () => {
    render(<App />);
    
    const input = screen.getByPlaceholderText('Search history...');
    fireEvent.input(input, { target: { value: 'searching' } });
    
    // Wait for debounce (200ms in App.tsx)
    await waitFor(() => {
      expect(messages.getPageRecords).toHaveBeenCalledWith({ query: 'searching', limit: 50, offset: 0 });
    }, { timeout: 1000 });
  });

  test('clicking settings button opens options page', async () => {
    render(<App />);
    const settingsBtn = screen.getByTitle('Settings');
    fireEvent.click(settingsBtn);
    
    expect(browser.runtime.openOptionsPage).toHaveBeenCalled();
  });

  test('clicking history item opens new tab', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Test'));
    
    const item = screen.getByText('Test');
    fireEvent.click(item);
    
    expect(browser.tabs.create).toHaveBeenCalledWith({ url: 'https://test.com' });
  });
});
