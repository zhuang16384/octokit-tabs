import { describe, test, expect, vi, beforeEach } from 'vitest';
import { downloadFile } from '../download';

describe('downloadFile utility', () => {
  const mockUrl = 'blob:https://ext/123-456';
  
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock URL methods
    globalThis.URL.createObjectURL = vi.fn().mockReturnValue(mockUrl);
    globalThis.URL.revokeObjectURL = vi.fn();
    
    // Ensure browser mock is present (from setup.ts)
    vi.mocked(browser.downloads.download).mockResolvedValue(1);
  });

  test('initiates download with correct parameters', async () => {
    const content = '# Test Content';
    const filename = 'octokit/test.md';
    
    await downloadFile(content, filename);
    
    expect(globalThis.URL.createObjectURL).toHaveBeenCalled();
    expect(browser.downloads.download).toHaveBeenCalledWith({
      url: mockUrl,
      filename: filename,
      conflictAction: 'uniquify',
    });
  });

  test('revokes object URL after download', async () => {
    vi.useFakeTimers();
    
    const content = '# Test';
    const filename = 'test.md';
    
    await downloadFile(content, filename);
    
    // Revocation happens after 10 seconds (setTimeout)
    vi.advanceTimersByTime(11000);
    
    expect(globalThis.URL.revokeObjectURL).toHaveBeenCalledWith(mockUrl);
    
    vi.useRealTimers();
  });

  test('throws error if download fails', async () => {
    const mockError = new Error('Download failed');
    vi.mocked(browser.downloads.download).mockRejectedValue(mockError);
    
    await expect(downloadFile('content', 'file.md')).rejects.toThrow('Download failed');
  });
});
