/**
 * Core types for Sticky Notes Application
 * Shared between Desktop (Electron) and Chrome Extension
 */

/** Unique identifier for notes */
export type NoteId = string;

/** Position on screen */
export interface Position {
    x: number;
    y: number;
}

/** Size dimensions */
export interface Size {
    width: number;
    height: number;
}

/** Available note colors */
export type NoteColor =
    | 'yellow'
    | 'pink'
    | 'blue'
    | 'green'
    | 'purple'
    | 'orange'
    | 'teal'
    | 'red'
    | 'gradient-sunset'
    | 'gradient-ocean'
    | 'gradient-forest'
    | 'gradient-candy'
    | 'custom';

/** Predefined card style themes */
export type CardStyle =
    | 'classic'      // Soft yellow with paper texture
    | 'neon'         // Gradient borders with glow
    | 'minimal'      // Clean white/dark with subtle shadow
    | 'glass'        // Glassmorphism frosted effect
    | 'gradient'     // Colorful gradient backgrounds
    | 'custom';      // User-drawn canvas style

/** Font family options */
export type FontFamily =
    | 'inter'
    | 'roboto'
    | 'outfit'
    | 'handwritten'
    | 'monospace';

/** Note styling configuration */
export interface NoteStyle {
    color: NoteColor;
    cardStyle: CardStyle;
    fontFamily: FontFamily;
    fontSize: number;
    opacity: number;
    borderRadius: number;
    customBackground?: string; // Base64 encoded custom drawn background
    customCss?: Record<string, string>;
}

/** Note metadata */
export interface NoteMetadata {
    createdAt: number;
    updatedAt: number;
    expiresAt?: number; // Optional expiration timestamp
    isPinned: boolean;
    isAlwaysOnTop: boolean;
    zIndex: number;
    tags: string[];
}

/** Complete note data structure */
export interface Note {
    id: NoteId;
    content: string;
    position: Position;
    size: Size;
    style: NoteStyle;
    metadata: NoteMetadata;
}

/** Application settings */
export interface AppSettings {
    theme: 'light' | 'dark' | 'system';
    defaultNoteStyle: Partial<NoteStyle>;
    defaultNoteSize: Size;
    enableAnimations: boolean;
    enableSounds: boolean;
    autoBackup: boolean;
    encryptionEnabled: boolean;
    syncEnabled: boolean;
    syncEndpoint?: string;
}

/** Storage interface for platform-agnostic data access */
export interface StorageAdapter {
    getAllNotes(): Promise<Note[]>;
    getNote(id: NoteId): Promise<Note | null>;
    saveNote(note: Note): Promise<void>;
    deleteNote(id: NoteId): Promise<void>;
    getSettings(): Promise<AppSettings>;
    saveSettings(settings: AppSettings): Promise<void>;
    exportAll(): Promise<string>; // Returns encrypted JSON
    importAll(data: string): Promise<void>;
}

/** Encryption interface */
export interface EncryptionAdapter {
    encrypt(data: string): string;
    decrypt(data: string): string;
    setKey(key: string): void;
    generateKey(): string;
}

/** Keyboard shortcut configuration */
export interface KeyboardShortcut {
    key: string;
    ctrl?: boolean;
    shift?: boolean;
    alt?: boolean;
    action: string;
    description: string;
}

/** Default keyboard shortcuts */
export const DEFAULT_SHORTCUTS: KeyboardShortcut[] = [
    { key: 'n', ctrl: true, action: 'createNote', description: 'Create new note' },
    { key: 'd', ctrl: true, action: 'deleteNote', description: 'Delete selected note' },
    { key: 'p', ctrl: true, action: 'pinNote', description: 'Pin/unpin selected note' },
    { key: 't', ctrl: true, action: 'toggleAlwaysOnTop', description: 'Toggle always on top' },
    { key: ',', ctrl: true, action: 'openSettings', description: 'Open settings' },
    { key: 'e', ctrl: true, action: 'exportNotes', description: 'Export all notes' },
    { key: 'f', ctrl: true, action: 'search', description: 'Search notes' },
    { key: 'Escape', action: 'deselectNote', description: 'Deselect current note' },
];

/** Color palette for themes */
export const THEME_COLORS = {
    light: {
        primary: '#6366F1',
        secondary: '#8B5CF6',
        accent: '#EC4899',
        background: '#F8FAFC',
        surface: '#FFFFFF',
        text: '#1E293B',
        textMuted: '#64748B',
        border: '#E2E8F0',
        glass: 'rgba(255, 255, 255, 0.7)',
        glassBorder: 'rgba(255, 255, 255, 0.3)',
    },
    dark: {
        primary: '#818CF8',
        secondary: '#A78BFA',
        accent: '#F472B6',
        background: '#0F172A',
        surface: '#1E293B',
        text: '#F1F5F9',
        textMuted: '#94A3B8',
        border: '#334155',
        glass: 'rgba(30, 41, 59, 0.8)',
        glassBorder: 'rgba(148, 163, 184, 0.2)',
    },
} as const;

/** Note color palette */
export const NOTE_COLORS: Record<NoteColor, { light: string; dark: string }> = {
    yellow: { light: '#FEF3C7', dark: '#78350F' },
    pink: { light: '#FCE7F3', dark: '#831843' },
    blue: { light: '#DBEAFE', dark: '#1E3A8A' },
    green: { light: '#D1FAE5', dark: '#064E3B' },
    purple: { light: '#EDE9FE', dark: '#4C1D95' },
    orange: { light: '#FFEDD5', dark: '#7C2D12' },
    teal: { light: '#CCFBF1', dark: '#134E4A' },
    red: { light: '#FEE2E2', dark: '#7F1D1D' },
    'gradient-sunset': { light: 'linear-gradient(135deg, #FF6B6B, #FFE66D)', dark: 'linear-gradient(135deg, #C44D4D, #CCB84D)' },
    'gradient-ocean': { light: 'linear-gradient(135deg, #667EEA, #764BA2)', dark: 'linear-gradient(135deg, #4D5FC4, #5A3880)' },
    'gradient-forest': { light: 'linear-gradient(135deg, #11998E, #38EF7D)', dark: 'linear-gradient(135deg, #0D736B, #2BC45F)' },
    'gradient-candy': { light: 'linear-gradient(135deg, #FC466B, #3F5EFB)', dark: 'linear-gradient(135deg, #C4354D, #2F47C4)' },
    custom: { light: '#FFFFFF', dark: '#1E293B' },
};

/** Default note configuration */
export const DEFAULT_NOTE: Omit<Note, 'id'> = {
    content: '',
    position: { x: 100, y: 100 },
    size: { width: 250, height: 200 },
    style: {
        color: 'yellow',
        cardStyle: 'glass',
        fontFamily: 'inter',
        fontSize: 14,
        opacity: 1,
        borderRadius: 12,
    },
    metadata: {
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isPinned: false,
        isAlwaysOnTop: false,
        zIndex: 1,
        tags: [],
    },
};

/** Default application settings */
export const DEFAULT_SETTINGS: AppSettings = {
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
