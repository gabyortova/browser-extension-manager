import type {
    BrowserExtension,
    ErrorResponse,
    ExtensionSummary,
    GetExtensionsResponse,
    SetEnabledResponse
} from '../types/extension';

const EXTENSION_ID = import.meta.env.VITE_EXTENSION_ID ?? 'hdbddinpoienhdnmoodahkomfpbjmldj';

export function isChromeExtensionAvailable(): boolean {
    return (
        EXTENSION_ID.trim().length > 0 &&
        typeof chrome !== 'undefined' &&
        typeof chrome.runtime?.sendMessage === 'function'
    );
}

export function mapExtensionSummaryToBrowserExtension(
    extension: ExtensionSummary
): BrowserExtension {
    const icon = extension.icons
        ?.slice()
        .sort((a, b) => b.size - a.size)[0];

    return {
        id: extension.id,
        name: extension.name,
        description: extension.description,
        version: extension.version,
        logo: icon?.url ?? '',
        isActive: extension.enabled,
        mayDisable: extension.mayDisable
    };
}

function isErrorResponse(response: unknown): response is ErrorResponse {
    return (
        typeof response === 'object' &&
        response !== null &&
        'error' in response &&
        typeof (response as ErrorResponse).error === 'string'
    );
}

export function getInstalledExtensions(): Promise<BrowserExtension[]> {
    return new Promise((resolve, reject) => {
        if (!isChromeExtensionAvailable()) {
            reject(new Error('Chrome extension runtime is not available'));
            return;
        }

        chrome.runtime.sendMessage(
            EXTENSION_ID,
            { type: 'GET_EXTENSIONS' },
            (response?: GetExtensionsResponse) => {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                    return;
                }

                if (!response) {
                    reject(new Error('Empty response from extension'));
                    return;
                }

                if (isErrorResponse(response)) {
                    reject(new Error(response.error));
                    return;
                }

                resolve(response.map(mapExtensionSummaryToBrowserExtension));
            }
        );
    });
}

export function setExtensionEnabled(
    id: string,
    enabled: boolean
): Promise<{ success: boolean }> {
    return new Promise((resolve, reject) => {
        if (!isChromeExtensionAvailable()) {
            reject(new Error('Chrome extension runtime is not available'));
            return;
        }

        chrome.runtime.sendMessage(
            EXTENSION_ID,
            { type: 'SET_ENABLED', id, enabled },
            (response?: SetEnabledResponse) => {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                    return;
                }

                if (!response) {
                    reject(new Error('Empty response from extension'));
                    return;
                }

                if (isErrorResponse(response)) {
                    reject(new Error(response.error));
                    return;
                }

                resolve({ success: true });
            }
        );
    });
}