import { render, screen, fireEvent, waitFor } from '@testing-library/preact';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { SaveButton } from '../SaveButton';
import * as messages from '@/lib/messages';

// Mock messages module
vi.mock('@/lib/messages', () => ({
  saveCurrentPage: vi.fn(),
}));

describe('SaveButton Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  test('renders in idle state initially', () => {
    render(<SaveButton />);
    expect(screen.getByText('Save Page')).toBeDefined();
    expect(screen.queryByText('Extracting...')).toBeNull();
  });

  test('enters loading state when clicked', async () => {
    vi.mocked(messages.saveCurrentPage).mockReturnValue(new Promise(() => {})); // Never resolves
    
    render(<SaveButton />);
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    expect(screen.getByText('Extracting...')).toBeDefined();
    expect(button.disabled).toBe(true);
  });

  test('shows success state and reverts after 3 seconds', async () => {
    vi.mocked(messages.saveCurrentPage).mockResolvedValue({
      success: true,
      title: 'Test Article',
      fileName: 'test.md',
    });

    render(<SaveButton />);
    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(screen.getByText('Saved!')).toBeDefined();
      expect(screen.getByText('Saved: test.md')).toBeDefined();
    });

    // Advance time
    vi.advanceTimersByTime(3100);
    
    await waitFor(() => {
      expect(screen.getByText('Save Page')).toBeDefined();
      expect(screen.queryByText('Saved!')).toBeNull();
    });
  });

  test('shows error state on failure', async () => {
    vi.mocked(messages.saveCurrentPage).mockResolvedValue({
      success: false,
      error: 'Extraction Failed',
    });

    render(<SaveButton />);
    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(screen.getByText('Error')).toBeDefined();
      expect(screen.getByText('Extraction Failed')).toBeDefined();
    });
  });

  test('shows error state on exception', async () => {
    vi.mocked(messages.saveCurrentPage).mockRejectedValue(new Error('Network Error'));

    render(<SaveButton />);
    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(screen.getByText('Error')).toBeDefined();
      expect(screen.getByText('Network Error')).toBeDefined();
    });
  });
});
