import { browser } from 'wxt/browser';
import type { Message, GetPagesQuery, PagesResult, UserSettings, SaveResult } from './types';

/**
 * Message senders for Popup to Background communication.
 */

export async function getPageRecords(params: GetPagesQuery): Promise<PagesResult> {
  return await browser.runtime.sendMessage({
    type: 'GET_PAGES',
    payload: params,
  });
}

export async function getSettings(): Promise<UserSettings> {
  return await browser.runtime.sendMessage({
    type: 'GET_SETTINGS',
    payload: null,
  });
}

export async function updateSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
  return await browser.runtime.sendMessage({
    type: 'UPDATE_SETTINGS',
    payload: settings,
  });
}

export async function saveCurrentPage(): Promise<SaveResult> {
  return await browser.runtime.sendMessage({
    type: 'SAVE_CURRENT_PAGE',
    payload: null,
  });
}
