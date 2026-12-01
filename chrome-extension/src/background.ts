import type {
    ErrorResponse,
    ExtensionSummary,
    GetExtensionsResponse,
    IncomingMessage,
    SetEnabledResponse
} from '../../src/types/extension';

const ALLOWED_ORIGIN = 'https://gabyortova.github.io';

function isIncomingMessage(value: unknown): value is IncomingMessage {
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

function toExtensionSummary(
    extension: chrome.management.ExtensionInfo
): ExtensionSummary {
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

chrome.runtime.onMessageExternal.addListener(
    (
        message: unknown,
        sender: chrome.runtime.MessageSender,
        sendResponse: (
            response: GetExtensionsResponse | SetEnabledResponse | ErrorResponse
        ) => void
    ) => {
        if (sender.origin !== ALLOWED_ORIGIN) {
            sendResponse({ error: 'Unauthorized origin' });
            return;
        }

        if (!isIncomingMessage(message)) {
            sendResponse({ error: 'Invalid request' });
            return;
        }

        if (message.type === 'GET_EXTENSIONS') {
            chrome.management.getAll(
                (extensions: chrome.management.ExtensionInfo[]) => {
                    if (chrome.runtime.lastError) {
                        sendResponse({
                            error:
                                chrome.runtime.lastError.message ??
                                'Failed to fetch extensions'
                        });
                        return;
                    }

                    const result = extensions
                        .filter((extension) => extension.type === 'extension')
                        .map(toExtensionSummary);

                    sendResponse(result);
                }
            );

            return true;
        }

        if (message.type === 'SET_ENABLED') {
            if (
                typeof message.id !== 'string' ||
                typeof message.enabled !== 'boolean'
            ) {
                sendResponse({ error: 'Invalid request' });
                return;
            }

            chrome.management.setEnabled(
                message.id,
                message.enabled,
                () => {
                    if (chrome.runtime.lastError) {
                        sendResponse({
                            error:
                                chrome.runtime.lastError.message ??
                                'Failed to update extension state'
                        });
                        return;
                    }

                    sendResponse({ success: true });
                }
            );

            return true;
        }
    }
);