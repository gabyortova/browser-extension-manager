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