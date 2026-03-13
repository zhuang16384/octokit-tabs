import { render, screen, fireEvent } from '@testing-library/preact';
import { describe, test, expect, vi } from 'vitest';
import { HistoryItem } from '../components/HistoryItem';
import type { PageRecord } from '@/lib/types';

describe('HistoryItem Component', () => {
  const mockRecord: PageRecord = {
    id: 'pr_1',
    url: 'https://github.com',
    title: 'GitHub: Let’s build from here',
    domain: 'github.com',
    firstSeenAt: Date.now() - 10000,
    lastSeenAt: Date.now() - 5000,
    visitCount: 1,
  };

  test('renders basic elements correctly', () => {
    render(<HistoryItem record={mockRecord} />);
    
    expect(screen.getByText(mockRecord.title)).toBeDefined();
    expect(screen.getByText(mockRecord.domain)).toBeDefined();
    // Relative time should exist (e.g., "ago")
    expect(screen.getByText(/ago$/)).toBeDefined();
  });

  test('triggers onClick callback when clicked', () => {
    const handleClick = vi.fn();
    render(<HistoryItem record={mockRecord} onClick={handleClick} />);
    
    const item = screen.getByText(mockRecord.title).parentElement?.parentElement?.parentElement;
    if (item) fireEvent.click(item);
    
    expect(handleClick).toHaveBeenCalledWith(mockRecord);
  });

  test('fallback text when no title provided', () => {
    const recordNoTitle = { ...mockRecord, title: '' };
    render(<HistoryItem record={recordNoTitle} />);
    expect(screen.getByText('No Title')).toBeDefined();
  });

  test('shows placeholder image when loading fails', () => {
    render(<HistoryItem record={mockRecord} />);
    const img = screen.getByRole('img');
    fireEvent.error(img);
    expect(img.getAttribute('src')).toContain('data:image/svg+xml');
  });
});
