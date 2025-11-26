# Auto Form Saver

> **Never lose your work again.**

Have you ever spent minutes typing a long message or filling out a complex form, only to lose everything because the tab crashed or you accidentally refreshed the page?

**Auto Form Saver** is here to protect your work. It silently monitors text fields and saves your input in real-time to your browser's local storage. If you come back to the page, your data is instantly restored.

## ✨ Key Features
- **Auto-Save & Restore**: Saves as you type, restores immediately when you return.
- **Visual Feedback**: Fields flash **green** when saved and **blue** when restored, so you know it's working.
- **Privacy First**: All data is stored **locally** on your device. No data is ever sent to external servers.
- **Smart Security**: Automatically ignores password fields and sensitive inputs marked with `autocomplete="off"`.
- **Full Control**: Easily enable or disable the extension for specific websites via the popup menu.
- **Context Menu**: Right-click any field and select **"Clear Saved Value"** to remove data for that specific input.
- **Rich Text Support**: Works with standard inputs (`<input>`, `<textarea>`) and rich text editors (`contenteditable`).

## 🔒 Privacy & Security
We believe your data belongs to you.
- **Local Storage Only**: Data never leaves your browser.
- **No Tracking**: We do not collect analytics, browsing history, or personal information.
- **Secure**: Sensitive fields like passwords are strictly ignored.

---

## 👨‍💻 For Developers

### Installation from Source
1. Clone this repository.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the `AutoFormSaver` directory.

### Project Structure
- `manifest.json`: Extension configuration (Manifest V3).
- `scripts/content.js`: Handles form detection, saving, and restoring.
- `popup/`: Contains the UI for the extension popup.

### Publishing to Chrome Web Store
1.  **Package**: The extension is already packaged in `release/AutoFormSaver_v1.0.zip`.
2.  **Dashboard**: Go to the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/developer/dashboard).
3.  **Upload**: Click "New Item" and upload the `.zip` file.
4.  **Listing**:
    -   **Description**: Copy the text above (from the top up to the "For Developers" section).
    -   **Privacy Policy**: Copy content from `PRIVACY.md`.
    -   **Images**: Upload images from `store_assets/`.
        -   `promo_1280x800.png` -> Promotional Tile (Small & Large).
        -   `marquee_440x280.png` -> Marquee Tile.
        -   `icons/icon128.png` -> App Icon.
5.  **Submit**: Click "Submit for Review".
