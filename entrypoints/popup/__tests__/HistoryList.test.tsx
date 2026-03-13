import { render, screen } from '@testing-library/preact';
import { describe, test, expect } from 'vitest';
import { HistoryList } from '../components/HistoryList';
import type { PageRecord } from '@/lib/types';

describe('HistoryList Component', () => {
  const mockRecords: PageRecord[] = [
    { id: 'pr_1', url: 'https://a.com', title: 'A', domain: 'a.com', firstSeenAt: 0, lastSeenAt: Date.now(), visitCount: 1 },
    { id: 'pr_2', url: 'https://b.com', title: 'B', domain: 'b.com', firstSeenAt: 0, lastSeenAt: Date.now(), visitCount: 1 },
  ];

  test('renders skeleton during loading', () => {
    const { container } = render(<HistoryList records={[]} loading={true} />);
    expect(container.querySelector('.animate-pulse')).toBeDefined();
  });

  test('shows empty state when no records', () => {
    render(<HistoryList records={[]} loading={false} />);
    expect(screen.getByText('No history records yet')).toBeDefined();
    expect(screen.getByText('Start browsing to record your history')).toBeDefined();
  });

  test('renders correct number of items', () => {
    render(<HistoryList records={mockRecords} />);
    expect(screen.getByText('A')).toBeDefined();
    expect(screen.getByText('B')).toBeDefined();
    const items = screen.getAllByRole('heading', { level: 3 });
    expect(items).toHaveLength(2);
  });
});
