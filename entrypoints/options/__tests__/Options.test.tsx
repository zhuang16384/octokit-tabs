import { render, screen, fireEvent, waitFor } from '@testing-library/preact';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import App from '../App';
import * as messages from '@/lib/messages';
import { DEFAULT_USER_SETTINGS } from '@/lib/types';

// Mock messages module
vi.mock('@/lib/messages', () => ({
  getSettings: vi.fn(),
  updateSettings: vi.fn(),
}));

describe('Options Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('loads and displays settings on mount', async () => {
    vi.mocked(messages.getSettings).mockResolvedValue({
      ...DEFAULT_USER_SETTINGS,
      historyEnabled: true,
      saveDirectoryName: 'custom-dir',
    });

    render(<App />);

    await waitFor(() => {
      expect(messages.getSettings).toHaveBeenCalled();
      const toggle = screen.getByLabelText(/History Recording/i) as HTMLInputElement;
      expect(toggle.checked).toBe(true);
      const input = screen.getByLabelText(/Save Directory/i) as HTMLInputElement;
      expect(input.value).toBe('custom-dir');
    });
  });

  test('updates settings when toggle is clicked', async () => {
    vi.mocked(messages.getSettings).mockResolvedValue(DEFAULT_USER_SETTINGS);
    vi.mocked(messages.updateSettings).mockResolvedValue({ ...DEFAULT_USER_SETTINGS, historyEnabled: false });

    render(<App />);

    await waitFor(() => screen.getByLabelText(/History Recording/i));
    const toggle = screen.getByLabelText(/History Recording/i);
    
    fireEvent.click(toggle);

    expect(messages.updateSettings).toHaveBeenCalledWith({ historyEnabled: false });
  });

  test('adds an excluded domain', async () => {
    vi.mocked(messages.getSettings).mockResolvedValue(DEFAULT_USER_SETTINGS);
    vi.mocked(messages.updateSettings).mockResolvedValue({ 
      ...DEFAULT_USER_SETTINGS, 
      historyExcludedDomains: ['example.com'] 
    });

    render(<App />);

    await waitFor(() => screen.getByPlaceholderText(/Add domain/i));
    const input = screen.getByPlaceholderText(/Add domain/i) as HTMLInputElement;
    const addButton = screen.getByText(/Add/i);

    fireEvent.input(input, { target: { value: 'example.com' } });
    fireEvent.click(addButton);

    expect(messages.updateSettings).toHaveBeenCalledWith({ 
      historyExcludedDomains: ['example.com'] 
    });
  });
});
