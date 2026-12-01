import type { BrowserExtension } from '../types/extension';

const EXTENSION_ID = 'YOUR_EXTENSION_ID';

export function isChromeExtensionAvailable(): boolean {
    return (
        EXTENSION_ID !== 'YOUR_EXTENSION_ID' &&
        typeof chrome !== 'undefined' &&
        typeof chrome.runtime?.sendMessage === 'function'
    );
}

export function getInstalledExtensions(): Promise<BrowserExtension[]> {
    return new Promise((resolve, reject) => {
        chrome.runtime.sendMessage(
            EXTENSION_ID,
            { type: 'GET_EXTENSIONS' },
            (response: BrowserExtension[] | { error: string }) => {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                    return;
                }

                if ('error' in response) {
                    reject(new Error(response.error));
                    return;
                }

                resolve(response);
            }
        );
    });
}

export function setExtensionEnabled(
    id: string,
    enabled: boolean
): Promise<{ success: boolean }> {
    return new Promise((resolve, reject) => {
        chrome.runtime.sendMessage(
            EXTENSION_ID,
            { type: 'SET_ENABLED', id, enabled },
            (response: { success?: boolean; error?: string }) => {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                    return;
                }

                if (response?.error) {
                    reject(new Error(response.error));
                    return;
                }

                resolve({ success: true });
            }
        );
    });
}