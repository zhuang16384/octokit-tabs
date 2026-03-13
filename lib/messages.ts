import { browser } from 'wxt/browser';
import type { Message, GetPagesQuery, PagesResult, UserSettings, SaveResult } from './types';

/**
 * Sends a message to the Background and waits for a response.
 * Encapsulates browser.runtime.sendMessage as a Promise.
 * @param message - Message object
 * @returns Background response
 */
async function sendMessage<T = any>(message: Message): Promise<T> {
  return browser.runtime.sendMessage(message);
}

/**
 * Request page records.
 */
export async function getPages(params: GetPagesQuery): Promise<PagesResult> {
  return sendMessage({
    type: 'GET_PAGES',
    payload: params,
  });
}

/**
 * Read user settings.
 */
export async function getSettings(): Promise<UserSettings> {
  return sendMessage({
    type: 'GET_SETTINGS',
    payload: null,
  });
}

/**
 * Update user settings.
 */
export async function updateSettings(settings: Partial<UserSettings>): Promise<void> {
  return sendMessage({
    type: 'UPDATE_SETTINGS',
    payload: settings,
  });
}

/**
 * Request saving current page (Core logic for Phase 2).
 */
export async function saveCurrentPage(): Promise<void> {
  return sendMessage({
    type: 'SAVE_CURRENT_PAGE',
    payload: null,
  });
}
