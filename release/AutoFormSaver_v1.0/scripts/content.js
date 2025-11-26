// Auto Form Saver - Content Script

let isEnabled = true;
const DEBOUNCE_DELAY = 500;
const HOSTNAME = window.location.hostname;
const PATHNAME = window.location.pathname;
const STORAGE_PREFIX = `afs_data_${HOSTNAME}`;
let lastRightClickedElement = null;

// Inject Styles
const style = document.createElement('style');
style.textContent = `
  .afs-saved {
    transition: box-shadow 0.3s ease;
    box-shadow: 0 0 0 2px #4CAF50 !important;
  }
  .afs-restored {
    transition: box-shadow 0.3s ease;
    box-shadow: 0 0 0 2px #2196F3 !important;
  }
  #afs-toast {
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: #333;
    color: white;
    padding: 12px 24px;
    border-radius: 4px;
    z-index: 2147483647;
    font-family: sans-serif;
    font-size: 14px;
    opacity: 0;
    transition: opacity 0.3s ease;
    pointer-events: none;
    box-shadow: 0 2px 10px rgba(0,0,0,0.2);
  }
  #afs-toast.show {
    opacity: 1;
  }
`;
document.head.appendChild(style);

// Toast Helper
function showToast(message) {
    let toast = document.getElementById('afs-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'afs-toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Visual Feedback Helper
function showVisualFeedback(element, type) {
    const className = type === 'saved' ? 'afs-saved' : 'afs-restored';
    element.classList.add(className);
    setTimeout(() => {
        element.classList.remove(className);
    }, 1000);
}

// Helper to generate a unique key for an element
function getElementKey(element) {
    // Use name or id if available, otherwise fallback to a selector path or index (less reliable)
    // For robustness, we'll try to use a combination of path + identifiers.
    // Ideally: STORAGE_PREFIX + PATHNAME + (ID | Name | Selector)

    let identifier = element.id || element.name;
    if (!identifier) {
        // Generate a selector based on hierarchy if no ID/Name
        // This is a simple fallback.
        let path = [];
        let current = element;
        while (current && current !== document.body) {
            let idx = Array.from(current.parentNode.children).indexOf(current);
            path.unshift(`${current.tagName}:${idx}`);
            current = current.parentNode;
        }
        identifier = path.join('/');
    }

    return `${STORAGE_PREFIX}_${PATHNAME}_${identifier}`;
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

// Save data
const saveData = debounce((element) => {
    if (!isEnabled) return;

    // Security checks
    if (element.type === 'password') return;
    if (element.getAttribute('autocomplete') === 'off') return; // As requested, though many sites use this for non-sensitive fields too.

    const key = getElementKey(element);
    const value = element.isContentEditable ? element.innerHTML : element.value;

    if (value) {
        chrome.storage.local.set({ [key]: value }, () => {
            if (chrome.runtime.lastError) {
                console.warn('Auto Form Saver: Storage error', chrome.runtime.lastError);
            } else {
                showVisualFeedback(element, 'saved');
            }
        });
    } else {
        chrome.storage.local.remove(key);
    }
}, DEBOUNCE_DELAY);

// Restore data
function restoreData(element) {
    if (!isEnabled) return;
    if (element.type === 'password') return;

    const key = getElementKey(element);
    chrome.storage.local.get([key], (result) => {
        if (result[key] !== undefined) {
            if (element.isContentEditable) {
                if (element.innerHTML !== result[key]) {
                    element.innerHTML = result[key];
                }
            } else if (element.value !== result[key]) {
                element.value = result[key];
                // Trigger input event so frameworks like React pick up the change
                element.dispatchEvent(new Event('input', { bubbles: true }));
                element.dispatchEvent(new Event('change', { bubbles: true }));
            }

            // If we restored something, show feedback
            if (element.value === result[key] || (element.isContentEditable && element.innerHTML === result[key])) {
                showVisualFeedback(element, 'restored');
                if (!window.afsRestoredToastShown) {
                    showToast('Form Data Restored');
                    window.afsRestoredToastShown = true;
                }
            }
        }
    });
}

// Attach listeners to an input
function attachListener(element) {
    // Avoid double attaching
    if (element.dataset.afsAttached) return;

    // Filter out unwanted types
    if (element.type === 'password' || element.type === 'submit' || element.type === 'button' || element.type === 'hidden') return;

    element.addEventListener('input', () => saveData(element));
    element.addEventListener('contextmenu', () => { lastRightClickedElement = element; });
    element.dataset.afsAttached = 'true';

    // Try to restore immediately
    restoreData(element);
}

function attachContentEditable(element) {
    if (element.dataset.afsAttached) return;

    element.addEventListener('input', () => saveData(element));
    element.addEventListener('contextmenu', () => { lastRightClickedElement = element; });
    element.dataset.afsAttached = 'true';
    restoreData(element);
}

// Initialize
function init() {
    // Check if disabled for this site
    const settingsKey = `afs_disabled_${HOSTNAME}`;
    chrome.storage.local.get([settingsKey], (result) => {
        if (result[settingsKey] === true) {
            isEnabled = false;
            console.log('Auto Form Saver is disabled for this site.');
        } else {
            isEnabled = true;
            scanAndAttach();
            startObserver();
        }
    });
}

function scanAndAttach() {
    const inputs = document.querySelectorAll('input, textarea');
    inputs.forEach(attachListener);

    const editables = document.querySelectorAll('[contenteditable="true"]');
    editables.forEach(attachContentEditable);
}

// Mutation Observer for dynamic fields
let observer;
function startObserver() {
    if (observer) return;

    observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === 1) { // Element
                    if (node.matches) {
                        if (node.matches('input, textarea')) {
                            attachListener(node);
                        } else if (node.isContentEditable) {
                            attachContentEditable(node);
                        }
                    }

                    if (node.querySelectorAll) {
                        const inputs = node.querySelectorAll('input, textarea');
                        inputs.forEach(attachListener);
                        const editables = node.querySelectorAll('[contenteditable="true"]');
                        editables.forEach(attachContentEditable);
                    }
                }
            });
        });
    });

    observer.observe(document.body, { childList: true, subtree: true });
}

function stopObserver() {
    if (observer) {
        observer.disconnect();
        observer = null;
    }
}

// Listen for messages from Popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'toggleState') {
        isEnabled = request.isEnabled;
        if (isEnabled) {
            scanAndAttach();
            startObserver();
        } else {
            stopObserver();
        }
    } else if (request.action === 'clearData') {
        // Clear inputs visually
        const inputs = document.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            if (input.type !== 'password' && input.type !== 'submit' && input.type !== 'button') {
                input.value = '';
                input.dispatchEvent(new Event('input', { bubbles: true }));
            }
        });
        showToast('All Saved Data Cleared');
    } else if (request.action === 'clearFocusedField') {
        const target = lastRightClickedElement || document.activeElement;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
            const key = getElementKey(target);
            chrome.storage.local.remove(key, () => {
                if (target.isContentEditable) target.innerHTML = '';
                else target.value = '';
                target.dispatchEvent(new Event('input', { bubbles: true }));
                showToast('Field Cleared');
            });
        }
    }
});

// Run init
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
