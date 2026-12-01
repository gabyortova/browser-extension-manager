const ALLOWED_ORIGIN = 'https://gabyortova.github.io';
function isIncomingMessage(value) {
    if (typeof value !== 'object' || value === null || !('type' in value)) {
        return false;
    }
    if (value.type === 'GET_EXTENSIONS') {
        return true;
    }
    if (value.type === 'SET_ENABLED') {
        return 'id' in value && 'enabled' in value;
    }
    return false;
}
function toExtensionSummary(extension) {
    return {
        id: extension.id,
        name: extension.name,
        description: extension.description,
        version: extension.version,
        enabled: extension.enabled,
        mayDisable: extension.mayDisable,
        icons: extension.icons || []
    };
}
chrome.runtime.onMessageExternal.addListener((message, sender, sendResponse) => {
    if (sender.origin !== ALLOWED_ORIGIN) {
        sendResponse({ error: 'Unauthorized origin' });
        return;
    }
    if (!isIncomingMessage(message)) {
        sendResponse({ error: 'Invalid request' });
        return;
    }
    if (message.type === 'GET_EXTENSIONS') {
        chrome.management.getAll((extensions) => {
            if (chrome.runtime.lastError) {
                sendResponse({
                    error: chrome.runtime.lastError.message ??
                        'Failed to fetch extensions'
                });
                return;
            }
            const result = extensions
                .filter((extension) => extension.type === 'extension')
                .map(toExtensionSummary);
            sendResponse(result);
        });
        return true;
    }
    if (message.type === 'SET_ENABLED') {
        if (typeof message.id !== 'string' ||
            typeof message.enabled !== 'boolean') {
            sendResponse({ error: 'Invalid request' });
            return;
        }
        chrome.management.setEnabled(message.id, message.enabled, () => {
            if (chrome.runtime.lastError) {
                sendResponse({
                    error: chrome.runtime.lastError.message ??
                        'Failed to update extension state'
                });
                return;
            }
            sendResponse({ success: true });
        });
        return true;
    }
});
export {};
