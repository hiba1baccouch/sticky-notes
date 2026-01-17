/**
 * JSON-based Database Module with Encryption
 * Storage alternative that doesn't require native compilation
 */

import { app } from 'electron';
import { join } from 'path';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import CryptoJS from 'crypto-js';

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

interface StorageData {
    notes: Note[];
    settings: AppSettings;
    encryptionKey: string;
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

export class Database {
    private dataPath: string;
    private encryptionKey: string;
    private data: StorageData;

    constructor() {
        // Get user data path for database storage
        const userDataPath = app.getPath('userData');
        const dataDir = join(userDataPath, 'sticky-notes-data');

        // Ensure directory exists
        if (!existsSync(dataDir)) {
            mkdirSync(dataDir, { recursive: true });
        }

        this.dataPath = join(dataDir, 'data.json');

        // Load or initialize data
        this.data = this.loadData();
        this.encryptionKey = this.data.encryptionKey;
    }

    /**
     * Load data from disk
     */
    private loadData(): StorageData {
        if (existsSync(this.dataPath)) {
            try {
                const raw = readFileSync(this.dataPath, 'utf-8');
                const parsed = JSON.parse(raw);
                return {
                    notes: parsed.notes || [],
                    settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
                    encryptionKey: parsed.encryptionKey || this.generateKey(),
                };
            } catch (error) {
                console.error('Failed to load data:', error);
            }
        }

        // Return default data
        return {
            notes: [],
            settings: DEFAULT_SETTINGS,
            encryptionKey: this.generateKey(),
        };
    }

    /**
     * Save data to disk
     */
    private saveData(): void {
        try {
            // Encrypt notes content before saving
            const dataToSave = {
                ...this.data,
                notes: this.data.notes.map(note => ({
                    ...note,
                    content: this.encrypt(note.content),
                })),
            };

            writeFileSync(this.dataPath, JSON.stringify(dataToSave, null, 2), 'utf-8');
        } catch (error) {
            console.error('Failed to save data:', error);
        }
    }

    /**
     * Generate encryption key
     */
    private generateKey(): string {
        return CryptoJS.lib.WordArray.random(32).toString(CryptoJS.enc.Hex);
    }

    /**
     * Encrypt data
     */
    private encrypt(data: string): string {
        if (!data) return data;
        return CryptoJS.AES.encrypt(data, this.encryptionKey).toString();
    }

    /**
     * Decrypt data
     */
    private decrypt(encryptedData: string): string {
        if (!encryptedData) return encryptedData;
        try {
            const bytes = CryptoJS.AES.decrypt(encryptedData, this.encryptionKey);
            return bytes.toString(CryptoJS.enc.Utf8);
        } catch {
            return encryptedData; // Return as-is if decryption fails
        }
    }

    /**
     * Get all notes
     */
    getAllNotes(): Note[] {
        return this.data.notes.map(note => ({
            ...note,
            content: this.decrypt(note.content),
        }));
    }

    /**
     * Get a single note by ID
     */
    getNote(id: string): Note | null {
        const note = this.data.notes.find(n => n.id === id);
        if (!note) return null;
        return {
            ...note,
            content: this.decrypt(note.content),
        };
    }

    /**
     * Save a note (insert or update)
     */
    saveNote(note: Note): void {
        const existingIndex = this.data.notes.findIndex(n => n.id === note.id);

        if (existingIndex >= 0) {
            this.data.notes[existingIndex] = note;
        } else {
            this.data.notes.push(note);
        }

        this.saveData();
    }

    /**
     * Delete a note
     */
    deleteNote(id: string): void {
        this.data.notes = this.data.notes.filter(n => n.id !== id);
        this.saveData();
    }

    /**
     * Get application settings
     */
    getSettings(): AppSettings {
        return this.data.settings;
    }

    /**
     * Save application settings
     */
    saveSettings(settings: Partial<AppSettings>): void {
        this.data.settings = { ...this.data.settings, ...settings };
        this.saveData();
    }

    /**
     * Export all data as encrypted JSON
     */
    exportAll(): string {
        const exportData = {
            version: '1.0.0',
            exportedAt: Date.now(),
            notes: this.getAllNotes(),
            settings: this.data.settings,
        };

        return this.encrypt(JSON.stringify(exportData));
    }

    /**
     * Import data from encrypted JSON
     */
    importAll(encryptedData: string): void {
        try {
            const decrypted = this.decrypt(encryptedData);
            const importData = JSON.parse(decrypted) as {
                notes: Note[];
                settings: AppSettings;
            };

            this.data.notes = importData.notes;
            this.data.settings = { ...DEFAULT_SETTINGS, ...importData.settings };
            this.saveData();
        } catch (error) {
            console.error('Failed to import data:', error);
            throw new Error('Invalid import data');
        }
    }
}

export default Database;
