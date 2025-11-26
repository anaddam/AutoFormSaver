// Mock Chrome API
window.chrome = {
    storage: {
        local: {
            get: (keys, callback) => {
                const result = {};
                if (keys === null) {
                    // Get all
                    for (let i = 0; i < localStorage.length; i++) {
                        const k = localStorage.key(i);
                        result[k] = JSON.parse(localStorage.getItem(k));
                    }
                } else if (Array.isArray(keys)) {
                    keys.forEach(k => {
                        const val = localStorage.getItem(k);
                        if (val !== null) result[k] = JSON.parse(val);
                    });
                } else if (typeof keys === 'object') {
                    // keys is default values object
                    Object.keys(keys).forEach(k => {
                        const val = localStorage.getItem(k);
                        result[k] = val !== null ? JSON.parse(val) : keys[k];
                    });
                }
                setTimeout(() => callback(result), 10);
            },
            set: (items, callback) => {
                Object.keys(items).forEach(k => {
                    localStorage.setItem(k, JSON.stringify(items[k]));
                });
                if (callback) setTimeout(callback, 10);
            },
            remove: (keys, callback) => {
                if (Array.isArray(keys)) {
                    keys.forEach(k => localStorage.removeItem(k));
                } else {
                    localStorage.removeItem(keys);
                }
                if (callback) setTimeout(callback, 10);
            }
        }
    },
    runtime: {
        onMessage: {
            addListener: (callback) => {
                window.mockMessageListener = callback;
            }
        },
        lastError: null
    },
    tabs: {
        query: (queryInfo, callback) => {
            // Mock current tab
            callback([{ id: 1, url: window.location.href }]);
        },
        sendMessage: (tabId, message, callback) => {
            console.log('Mock sendMessage:', message);
            // If we are in the same page (manual_test), we can dispatch to the listener
            if (window.mockMessageListener) {
                window.mockMessageListener(message, { tab: { id: tabId } }, () => { });
            }
            if (callback) callback();
            return Promise.resolve();
        }
    },
    contextMenus: {
        create: (props) => { console.log('Mock contextMenus.create', props); },
        onClicked: {
            addListener: (callback) => {
                window.mockContextMenuListener = callback;
            }
        }
    },
    i18n: {
        getMessage: (key, placeholders) => {
            // Mock English strings
            const messages = {
                'appName': 'Auto Form Saver',
                'statusActive': 'Active',
                'statusDisabled': 'Disabled',
                'enableForSite': 'Enable for this site',
                'clearData': 'Clear Saved Data',
                'confirmClear': `Clear all saved form data for ${placeholders ? placeholders[0] : ''}?`,
                'dataCleared': 'Data cleared successfully!',
                'noData': 'No saved data found.',
                'refreshPage': 'Refresh page to apply changes',
                'toastTitle': 'Auto Form Saver',
                'toastRestored': 'Form Data Restored',
                'toastCleared': 'All Saved Data Cleared',
                'toastFieldCleared': 'Field Cleared',
                'contextMenuClear': 'Clear Saved Value'
            };
            return messages[key] || key;
        },
        getUILanguage: () => 'en-US'
    }
};

// Helper to trigger message
window.dispatchMockMessage = (msg) => {
    if (window.mockMessageListener) {
        window.mockMessageListener(msg, {}, () => { });
    }
};
