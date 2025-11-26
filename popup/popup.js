document.addEventListener('DOMContentLoaded', async () => {
  // Localize UI
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const msg = chrome.i18n.getMessage(el.dataset.i18n);
    if (msg) el.textContent = msg;
  });

  // RTL Support
  if (chrome.i18n.getUILanguage().startsWith('ar')) {
    document.documentElement.dir = 'rtl';
    document.body.style.textAlign = 'right';
  }

  const toggle = document.getElementById('toggle-enable');
  const statusText = document.getElementById('status-text');
  const hostnameDisplay = document.getElementById('hostname');
  const clearBtn = document.getElementById('btn-clear');
  const messageDiv = document.getElementById('message');

  // Get current tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab || !tab.url || tab.url.startsWith('chrome://')) {
    document.body.innerHTML = '<div class="container"><p>Cannot run on this page.</p></div>';
    return;
  }

  const url = new URL(tab.url);
  const hostname = url.hostname;
  hostnameDisplay.textContent = hostname;

  // Load settings
  const settingsKey = `afs_disabled_${hostname}`;
  chrome.storage.local.get([settingsKey], (result) => {
    const isDisabled = result[settingsKey] === true;
    toggle.checked = !isDisabled;
    updateStatusText(!isDisabled);
  });

  // Toggle Handler
  toggle.addEventListener('change', () => {
    const isEnabled = toggle.checked;
    updateStatusText(isEnabled);

    if (isEnabled) {
      chrome.storage.local.remove(settingsKey);
    } else {
      chrome.storage.local.set({ [settingsKey]: true });
    }

    // Notify content script
    chrome.tabs.sendMessage(tab.id, {
      action: 'toggleState',
      isEnabled: isEnabled
    }).catch(() => {
      // Content script might not be loaded yet or page needs refresh
      showMessage('Refresh page to apply changes', 'info');
    });
  });

  // Clear Data Handler
  clearBtn.addEventListener('click', () => {
    const confirmMsg = chrome.i18n.getMessage('confirmClear', [hostname]);
    if (confirm(confirmMsg)) {
      // We need to clear data stored for this hostname.
      // The content script saves data with keys prefixed by the hostname or url.
      // However, for security and isolation, it's best if the content script handles clearing its own data
      // OR we scan all keys in storage and delete matching ones.
      // Let's ask the content script to clear, as it knows the exact keys for the current page,
      // BUT we also want to clear for the whole site.

      // Strategy: Scan chrome.storage.local for keys starting with `afs_data_${hostname}`
      chrome.storage.local.get(null, (items) => {
        const keysToRemove = Object.keys(items).filter(key => key.startsWith(`afs_data_${hostname}`));
        if (keysToRemove.length > 0) {
          chrome.storage.local.remove(keysToRemove, () => {
            showMessage(chrome.i18n.getMessage('dataCleared'), 'success');
            // Notify content script to clear inputs
            chrome.tabs.sendMessage(tab.id, { action: 'clearData' }).catch(() => { });
          });
        } else {
          showMessage(chrome.i18n.getMessage('noData'), 'info');
        }
      });
    }
  });

  function updateStatusText(enabled) {
    statusText.textContent = enabled ? chrome.i18n.getMessage('statusActive') : chrome.i18n.getMessage('statusDisabled');
    statusText.style.color = enabled ? '#4CAF50' : '#999';
  }

  function showMessage(msg, type) {
    messageDiv.textContent = msg;
    messageDiv.className = `message ${type}`;
    setTimeout(() => {
      messageDiv.textContent = '';
      messageDiv.className = 'message';
    }, 3000);
  }
});
