export interface BrowserExtension {
    id: string;
    name: string;
    description: string;
    version: string;
    logo: string;
    isActive: boolean;
    mayDisable: boolean;
}

export type ExtensionFilter = 'All' | 'Active' | 'Inactive';

export type ExtensionMode = 'demo' | 'live';

export type Theme = 'dark' | 'light';

export type GetExtensionsMessage = {
    type: 'GET_EXTENSIONS';
};

export type SetEnabledMessage = {
    type: 'SET_ENABLED';
    id: string;
    enabled: boolean;
};

export type IncomingMessage = GetExtensionsMessage | SetEnabledMessage;

export type ErrorResponse = {
    error: string;
};

export type ExtensionSummary = {
    id: string;
    name: string;
    description: string;
    version: string;
    enabled: boolean;
    mayDisable: boolean;
    icons: chrome.management.ExtensionInfo['icons'];
};

export type GetExtensionsResponse = ExtensionSummary[] | ErrorResponse;
export type SetEnabledResponse = { success: true } | ErrorResponse;