/**
 * Chrome Extension Background Service Worker
 * Handles extension lifecycle and cross-tab communication
 */

import { storage } from '../storage';

// Initialize storage on install
chrome.runtime.onInstalled.addListener(async () => {
    console.log('Sticky Notes extension installed');
    await storage.initialize();
});

// Handle keyboard commands
chrome.commands.onCommand.addListener(async (command) => {
    if (command === 'create-note') {
        // Get active tab and send message to create note
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab?.id) {
            chrome.tabs.sendMessage(tab.id, { action: 'createNote' });
        }
    }
});

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    handleMessage(message, sender).then(sendResponse);
    return true; // Keep message channel open for async response
});

async function handleMessage(
    message: { action: string; data?: unknown },
    _sender: chrome.runtime.MessageSender
): Promise<unknown> {
    await storage.initialize();

    switch (message.action) {
        case 'getNotes':
            return await storage.getAllNotes();

        case 'saveNote':
            await storage.saveNote(message.data as Parameters<typeof storage.saveNote>[0]);
            return { success: true };

        case 'deleteNote':
            await storage.deleteNote(message.data as string);
            return { success: true };

        case 'getSettings':
            return await storage.getSettings();

        case 'saveSettings':
            await storage.saveSettings(message.data as Parameters<typeof storage.saveSettings>[0]);
            return { success: true };

        case 'exportData':
            return await storage.exportAll();

        case 'importData':
            await storage.importAll(message.data as string);
            return { success: true };

        default:
            return { error: 'Unknown action' };
    }
}

// Keep service worker alive
chrome.runtime.onStartup.addListener(() => {
    console.log('Sticky Notes extension started');
});
