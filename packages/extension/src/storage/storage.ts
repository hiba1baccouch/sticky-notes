/**
 * Chrome Extension Storage Module with Encryption
 * Wraps chrome.storage.local with AES encryption
 */

import CryptoJS from 'crypto-js';

// Storage keys
const STORAGE_KEYS = {
    NOTES: 'sticky_notes_data',
    SETTINGS: 'sticky_notes_settings',
    ENCRYPTION_KEY: 'sticky_notes_key',
};

// Types matching shared package
interface Note {
    id: string;
    content: string;
    position: { x: number; y: number };
    size: { width: number; height: number };
    style: {
        color: string;
        cardStyle: string;
        fontFamily: string;
        fontSize: number;
        opacity: number;
        borderRadius: number;
        customBackground?: string;
    };
    metadata: {
        createdAt: number;
        updatedAt: number;
        expiresAt?: number;
        isPinned: boolean;
        isAlwaysOnTop: boolean;
        zIndex: number;
        tags: string[];
    };
}

interface AppSettings {
    theme: 'light' | 'dark' | 'system';
    defaultNoteStyle: Partial<Note['style']>;
    defaultNoteSize: { width: number; height: number };
    enableAnimations: boolean;
    enableSounds: boolean;
    autoBackup: boolean;
    encryptionEnabled: boolean;
    syncEnabled: boolean;
    syncEndpoint?: string;
}

const DEFAULT_SETTINGS: AppSettings = {
    theme: 'system',
    defaultNoteStyle: {
        color: 'yellow',
        cardStyle: 'glass',
        fontFamily: 'inter',
        fontSize: 14,
    },
    defaultNoteSize: { width: 250, height: 200 },
    enableAnimations: true,
    enableSounds: false,
    autoBackup: true,
    encryptionEnabled: true,
    syncEnabled: false,
};

/**
 * Chrome Storage Service with encryption
 */
class StorageService {
    private encryptionKey: string | null = null;

    /**
     * Initialize the storage service
     */
    async initialize(): Promise<void> {
        this.encryptionKey = await this.getOrCreateEncryptionKey();
    }

    /**
     * Get or create encryption key
     */
    private async getOrCreateEncryptionKey(): Promise<string> {
        return new Promise((resolve) => {
            chrome.storage.local.get([STORAGE_KEYS.ENCRYPTION_KEY], (result) => {
                if (result[STORAGE_KEYS.ENCRYPTION_KEY]) {
                    resolve(result[STORAGE_KEYS.ENCRYPTION_KEY]);
                } else {
                    // Generate new key
                    const key = CryptoJS.lib.WordArray.random(32).toString(CryptoJS.enc.Hex);
                    chrome.storage.local.set({ [STORAGE_KEYS.ENCRYPTION_KEY]: key });
                    resolve(key);
                }
            });
        });
    }

    /**
     * Encrypt data
     */
    private encrypt(data: string): string {
        if (!this.encryptionKey) return data;
        return CryptoJS.AES.encrypt(data, this.encryptionKey).toString();
    }

    /**
     * Decrypt data
     */
    private decrypt(encryptedData: string): string {
        if (!this.encryptionKey) return encryptedData;
        try {
            const bytes = CryptoJS.AES.decrypt(encryptedData, this.encryptionKey);
            return bytes.toString(CryptoJS.enc.Utf8);
        } catch {
            console.error('Decryption failed');
            return '';
        }
    }

    /**
     * Get all notes
     */
    async getAllNotes(): Promise<Note[]> {
        return new Promise((resolve) => {
            chrome.storage.local.get([STORAGE_KEYS.NOTES], (result) => {
                if (!result[STORAGE_KEYS.NOTES]) {
                    resolve([]);
                    return;
                }
                try {
                    const decrypted = this.decrypt(result[STORAGE_KEYS.NOTES]);
                    const notes = JSON.parse(decrypted) as Note[];
                    resolve(notes);
                } catch {
                    console.error('Failed to parse notes');
                    resolve([]);
                }
            });
        });
    }

    /**
     * Save all notes
     */
    async saveAllNotes(notes: Note[]): Promise<void> {
        return new Promise((resolve) => {
            const encrypted = this.encrypt(JSON.stringify(notes));
            chrome.storage.local.set({ [STORAGE_KEYS.NOTES]: encrypted }, () => {
                resolve();
            });
        });
    }

    /**
     * Save a single note
     */
    async saveNote(note: Note): Promise<void> {
        const notes = await this.getAllNotes();
        const existingIndex = notes.findIndex(n => n.id === note.id);

        if (existingIndex >= 0) {
            notes[existingIndex] = note;
        } else {
            notes.push(note);
        }

        await this.saveAllNotes(notes);
    }

    /**
     * Delete a note
     */
    async deleteNote(id: string): Promise<void> {
        const notes = await this.getAllNotes();
        const filtered = notes.filter(n => n.id !== id);
        await this.saveAllNotes(filtered);
    }

    /**
     * Get settings
     */
    async getSettings(): Promise<AppSettings> {
        return new Promise((resolve) => {
            chrome.storage.local.get([STORAGE_KEYS.SETTINGS], (result) => {
                if (!result[STORAGE_KEYS.SETTINGS]) {
                    resolve(DEFAULT_SETTINGS);
                    return;
                }
                try {
                    const decrypted = this.decrypt(result[STORAGE_KEYS.SETTINGS]);
                    const settings = JSON.parse(decrypted) as AppSettings;
                    resolve({ ...DEFAULT_SETTINGS, ...settings });
                } catch {
                    resolve(DEFAULT_SETTINGS);
                }
            });
        });
    }

    /**
     * Save settings
     */
    async saveSettings(settings: Partial<AppSettings>): Promise<void> {
        const currentSettings = await this.getSettings();
        const newSettings = { ...currentSettings, ...settings };

        return new Promise((resolve) => {
            const encrypted = this.encrypt(JSON.stringify(newSettings));
            chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: encrypted }, () => {
                resolve();
            });
        });
    }

    /**
     * Export all data
     */
    async exportAll(): Promise<string> {
        const [notes, settings] = await Promise.all([
            this.getAllNotes(),
            this.getSettings(),
        ]);

        const exportData = {
            version: '1.0.0',
            exportedAt: Date.now(),
            notes,
            settings,
        };

        return this.encrypt(JSON.stringify(exportData));
    }

    /**
     * Import data
     */
    async importAll(encryptedData: string): Promise<void> {
        try {
            const decrypted = this.decrypt(encryptedData);
            const importData = JSON.parse(decrypted) as {
                notes: Note[];
                settings: AppSettings;
            };

            await Promise.all([
                this.saveAllNotes(importData.notes),
                this.saveSettings(importData.settings),
            ]);
        } catch (error) {
            console.error('Import failed:', error);
            throw new Error('Invalid import data');
        }
    }
}

// Export singleton instance
export const storage = new StorageService();
export default storage;
