import { browser } from 'wxt/browser';

/**
 * Downloads text content as a file using the browser.downloads API.
 * 
 * Flow:
 * 1. Create a Blob from the content
 * 2. Create an object URL for the Blob
 * 3. Start the download using browser.downloads.download
 * 4. Revoke the object URL after a short delay or when finished
 * 
 * @param content - The text content to download
 * @param filename - The relative path/filename in the downloads folder
 * @returns A promise that resolves when the download is initiated
 */
export async function downloadFile(content: string, filename: string): Promise<void> {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    await browser.downloads.download({
      url,
      filename,
      conflictAction: 'uniquify',
    });
  } catch (error) {
    console.error('[Download] Failed to initiate download:', error);
    throw error;
  } finally {
    // Revoke URL after a small delay to ensure download started
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 10000);
  }
}
