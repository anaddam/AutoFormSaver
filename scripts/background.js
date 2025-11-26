// Background Service Worker

chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
        console.log('Auto Form Saver installed.');
    }

    chrome.contextMenus.create({
        id: 'afs-clear-field',
        title: chrome.i18n.getMessage('contextMenuClear'),
        contexts: ['editable']
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'afs-clear-field') {
        chrome.tabs.sendMessage(tab.id, { action: 'clearFocusedField' });
    }
});

// We can add more logic here if we need to handle complex state or migrations.
// For now, the popup and content script handle most interactions directly.
