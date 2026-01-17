/**
 * Extension Popup Component
 * Quick access to notes and settings
 */

import React, { useState, useEffect, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import './popup.css';
import {
    Plus,
    Search,
    Settings,
    Moon,
    Sun,
    StickyNote as StickyNoteIcon,
    Pin,
    Clock,
    Trash2,
    ExternalLink,
} from 'lucide-react';

// Types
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
    encryptionEnabled: boolean;
}

const NOTE_COLORS: Record<string, { light: string; dark: string }> = {
    yellow: { light: '#FEF3C7', dark: '#78350F' },
    pink: { light: '#FCE7F3', dark: '#831843' },
    blue: { light: '#DBEAFE', dark: '#1E3A8A' },
    green: { light: '#D1FAE5', dark: '#064E3B' },
    purple: { light: '#EDE9FE', dark: '#4C1D95' },
    orange: { light: '#FFEDD5', dark: '#7C2D12' },
};

// Helper functions
const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
};

const generateId = () => `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Send message to background script
async function sendMessage<T>(action: string, data?: unknown): Promise<T> {
    return new Promise((resolve) => {
        chrome.runtime.sendMessage({ action, data }, (response) => {
            resolve(response as T);
        });
    });
}

function Popup() {
    const [notes, setNotes] = useState<Note[]>([]);
    const [settings, setSettings] = useState<AppSettings>({
        theme: 'light',
        defaultNoteStyle: {},
        encryptionEnabled: true
    });
    const [searchQuery, setSearchQuery] = useState('');
    const [isDark, setIsDark] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Load data
    useEffect(() => {
        const loadData = async () => {
            try {
                const [loadedNotes, loadedSettings] = await Promise.all([
                    sendMessage<Note[]>('getNotes'),
                    sendMessage<AppSettings>('getSettings'),
                ]);

                setNotes(loadedNotes || []);
                if (loadedSettings) {
                    setSettings(loadedSettings);
                    const prefersDark = loadedSettings.theme === 'dark' ||
                        (loadedSettings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
                    setIsDark(prefersDark);
                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            } catch (error) {
                console.error('Failed to load data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, []);

    // Create new note
    const handleCreateNote = async () => {
        const newNote: Note = {
            id: generateId(),
            content: '',
            position: { x: 100 + Math.random() * 200, y: 100 + Math.random() * 100 },
            size: { width: 250, height: 200 },
            style: {
                color: 'yellow',
                cardStyle: 'glass',
                fontFamily: 'inter',
                fontSize: 14,
                opacity: 1,
                borderRadius: 12,
                ...settings.defaultNoteStyle,
            },
            metadata: {
                createdAt: Date.now(),
                updatedAt: Date.now(),
                isPinned: false,
                isAlwaysOnTop: false,
                zIndex: notes.length + 1,
                tags: [],
            },
        };

        await sendMessage('saveNote', newNote);
        setNotes(prev => [...prev, newNote]);

        // Open note on current page
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab?.id) {
            chrome.tabs.sendMessage(tab.id, { action: 'addNote', note: newNote });
        }
    };

    // Delete note
    const handleDeleteNote = async (id: string) => {
        await sendMessage('deleteNote', id);
        setNotes(prev => prev.filter(n => n.id !== id));

        // Remove from current page
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab?.id) {
            chrome.tabs.sendMessage(tab.id, { action: 'removeNote', id });
        }
    };

    // Toggle theme
    const handleToggleTheme = async () => {
        const newTheme = isDark ? 'light' : 'dark';
        setIsDark(!isDark);
        document.documentElement.classList.toggle('dark');
        await sendMessage('saveSettings', { theme: newTheme });
    };

    // Show note on page
    const handleShowOnPage = async (note: Note) => {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab?.id) {
            chrome.tabs.sendMessage(tab.id, { action: 'addNote', note });
        }
        window.close();
    };

    // Filter notes
    const filteredNotes = notes.filter(note =>
        !searchQuery || note.content.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Sort: pinned first, then by update time
    const sortedNotes = [...filteredNotes].sort((a, b) => {
        if (a.metadata.isPinned !== b.metadata.isPinned) {
            return a.metadata.isPinned ? -1 : 1;
        }
        return b.metadata.updatedAt - a.metadata.updatedAt;
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[400px] bg-gray-50 dark:bg-gray-900">
                <div className="animate-pulse text-gray-400">Loading...</div>
            </div>
        );
    }

    return (
        <div className={`min-h-[400px] ${isDark ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
            <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between p-3">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                            <StickyNoteIcon className="w-4 h-4 text-white" />
                        </div>
                        <h1 className="font-semibold text-gray-900 dark:text-white">Sticky Notes</h1>
                    </div>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={handleToggleTheme}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            title={isDark ? 'Light mode' : 'Dark mode'}
                        >
                            {isDark ? (
                                <Sun className="w-4 h-4 text-yellow-500" />
                            ) : (
                                <Moon className="w-4 h-4 text-gray-600" />
                            )}
                        </button>
                    </div>
                </div>

                <div className="px-3 pb-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search notes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder:text-gray-400 border-0 focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                    </div>
                </div>
            </div>

            <div className="p-3">
                <button
                    onClick={handleCreateNote}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium shadow-lg shadow-indigo-500/25 hover:shadow-xl active:scale-[0.98] transition-all"
                >
                    <Plus className="w-5 h-5" />
                    New Note
                </button>
            </div>

            <div className="px-3 pb-3 space-y-2 max-h-[350px] overflow-y-auto">
                {sortedNotes.length === 0 ? (
                    <div className="text-center py-8">
                        <StickyNoteIcon className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {searchQuery ? 'No notes match your search' : 'No notes yet'}
                        </p>
                    </div>
                ) : (
                    sortedNotes.map((note) => {
                        const bgColor = NOTE_COLORS[note.style.color] || NOTE_COLORS.yellow;
                        return (
                            <div
                                key={note.id}
                                className="rounded-xl p-3 transition-all hover:shadow-md cursor-pointer group"
                                style={{
                                    backgroundColor: isDark ? bgColor.dark : bgColor.light,
                                }}
                                onClick={() => handleShowOnPage(note)}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <p className="text-sm text-gray-800 dark:text-gray-200 line-clamp-2 flex-1">
                                        {note.content || 'Empty note'}
                                    </p>
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {note.metadata.isPinned && (
                                            <Pin className="w-3 h-3 text-indigo-500 fill-current" />
                                        )}
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDeleteNote(note.id);
                                            }}
                                            className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30"
                                            title="Delete"
                                        >
                                            <Trash2 className="w-3.5 h-3.5 text-red-500" />
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleShowOnPage(note);
                                            }}
                                            className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                                            title="Show on page"
                                        >
                                            <ExternalLink className="w-3.5 h-3.5 text-gray-500" />
                                        </button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1 mt-2 text-[10px] text-gray-500 dark:text-gray-400">
                                    <Clock className="w-3 h-3" />
                                    {formatDate(note.metadata.updatedAt)}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <div className="sticky bottom-0 p-2 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                <p className="text-center text-xs text-gray-400">
                    {notes.length} note{notes.length !== 1 ? 's' : ''} • Ctrl+Shift+N to create
                </p>
            </div>
        </div>
    );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <Popup />
    </React.StrictMode>
);
