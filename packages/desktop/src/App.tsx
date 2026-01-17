/**
 * Main Desktop Application Component
 * Handles note management, state, and UI rendering
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    StickyNote,
    Dashboard,
    SettingsPanel,
    DrawingCanvas,
    type Note,
    type AppSettings,
    DEFAULT_NOTE,
    DEFAULT_SETTINGS,
    generateId,
    useTheme,
    useKeyboardShortcuts,
} from '@sticky-notes/shared';
import { TitleBar } from './components/TitleBar';
import { FloatingActionButton } from './components/FloatingActionButton';

// Check if running in Electron
const isElectron = () => typeof window !== 'undefined' && 'electron' in window;

function App() {
    // State
    const [notes, setNotes] = useState<Note[]>([]);
    const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
    const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
    const [isDashboardOpen, setIsDashboardOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isDrawingOpen, setIsDrawingOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Theme management
    const { theme, setTheme, resolvedTheme, isDark } = useTheme(settings.theme);

    // Load data on mount
    useEffect(() => {
        const loadData = async () => {
            try {
                if (isElectron()) {
                    const [loadedNotes, loadedSettings] = await Promise.all([
                        window.electron.notes.getAll(),
                        window.electron.settings.get(),
                    ]);
                    setNotes(loadedNotes as Note[]);
                    if (loadedSettings) {
                        setSettings(loadedSettings as AppSettings);
                    }
                }
            } catch (error) {
                console.error('Failed to load data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadData();

        // Listen for create-note event from tray
        if (isElectron()) {
            window.electron.on('create-note', handleCreateNote);
        }
    }, []);

    // Update theme when settings change
    useEffect(() => {
        setTheme(settings.theme);
    }, [settings.theme, setTheme]);

    // Save note helper
    const saveNote = useCallback(async (note: Note) => {
        if (isElectron()) {
            await window.electron.notes.save(note);
        }
    }, []);

    // Create new note
    const handleCreateNote = useCallback(() => {
        const newNote: Note = {
            ...DEFAULT_NOTE,
            id: generateId(),
            position: {
                x: 100 + Math.random() * 200,
                y: 100 + Math.random() * 200,
            },
            style: {
                ...DEFAULT_NOTE.style,
                ...settings.defaultNoteStyle,
            },
            metadata: {
                ...DEFAULT_NOTE.metadata,
                createdAt: Date.now(),
                updatedAt: Date.now(),
                zIndex: notes.length + 1,
            },
        };

        setNotes(prev => [...prev, newNote]);
        setSelectedNoteId(newNote.id);
        saveNote(newNote);
    }, [notes.length, settings.defaultNoteStyle, saveNote]);

    // Update note
    const handleUpdateNote = useCallback((updatedNote: Note) => {
        setNotes(prev =>
            prev.map(note =>
                note.id === updatedNote.id ? updatedNote : note
            )
        );
        saveNote(updatedNote);
    }, [saveNote]);

    // Delete note
    const handleDeleteNote = useCallback(async (id: string) => {
        setNotes(prev => prev.filter(note => note.id !== id));
        if (selectedNoteId === id) {
            setSelectedNoteId(null);
        }
        if (isElectron()) {
            await window.electron.notes.delete(id);
        }
    }, [selectedNoteId]);

    // Select note
    const handleSelectNote = useCallback((id: string) => {
        setSelectedNoteId(id);
    }, []);

    // Bring note to front
    const handleBringToFront = useCallback((id: string) => {
        setNotes(prev => {
            const maxZ = Math.max(...prev.map(n => n.metadata.zIndex));
            return prev.map(note =>
                note.id === id
                    ? {
                        ...note,
                        metadata: { ...note.metadata, zIndex: maxZ + 1 },
                    }
                    : note
            );
        });
    }, []);

    // Toggle theme
    const handleToggleTheme = useCallback(() => {
        const newTheme = isDark ? 'light' : 'dark';
        setSettings(prev => ({ ...prev, theme: newTheme }));
        if (isElectron()) {
            window.electron.settings.save({ theme: newTheme });
        }
    }, [isDark]);

    // Update settings
    const handleUpdateSettings = useCallback((updates: Partial<AppSettings>) => {
        setSettings(prev => {
            const newSettings = { ...prev, ...updates };
            if (isElectron()) {
                window.electron.settings.save(newSettings);
            }
            return newSettings;
        });
    }, []);

    // Export notes
    const handleExport = useCallback(async () => {
        if (isElectron()) {
            try {
                const data = await window.electron.data.export();
                const blob = new Blob([data], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `sticky-notes-backup-${Date.now()}.json`;
                a.click();
                URL.revokeObjectURL(url);
            } catch (error) {
                console.error('Export failed:', error);
            }
        }
    }, []);

    // Import notes
    const handleImport = useCallback(() => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = async (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = async (event) => {
                try {
                    const data = event.target?.result as string;
                    if (isElectron()) {
                        await window.electron.data.import(data);
                        // Reload notes
                        const loadedNotes = await window.electron.notes.getAll();
                        setNotes(loadedNotes as Note[]);
                    }
                } catch (error) {
                    console.error('Import failed:', error);
                }
            };
            reader.readAsText(file);
        };
        input.click();
    }, []);

    // Pin selected note
    const handlePinNote = useCallback(() => {
        if (!selectedNoteId) return;
        const note = notes.find(n => n.id === selectedNoteId);
        if (note) {
            handleUpdateNote({
                ...note,
                metadata: {
                    ...note.metadata,
                    isPinned: !note.metadata.isPinned,
                    updatedAt: Date.now(),
                },
            });
        }
    }, [selectedNoteId, notes, handleUpdateNote]);

    // Toggle always on top for selected note
    const handleToggleAlwaysOnTop = useCallback(() => {
        if (!selectedNoteId) return;
        const note = notes.find(n => n.id === selectedNoteId);
        if (note) {
            const newValue = !note.metadata.isAlwaysOnTop;
            handleUpdateNote({
                ...note,
                metadata: {
                    ...note.metadata,
                    isAlwaysOnTop: newValue,
                    updatedAt: Date.now(),
                },
            });
            if (isElectron()) {
                window.electron.window.setAlwaysOnTop(newValue);
            }
        }
    }, [selectedNoteId, notes, handleUpdateNote]);

    // Keyboard shortcuts
    useKeyboardShortcuts(undefined, {
        createNote: handleCreateNote,
        deleteNote: () => selectedNoteId && handleDeleteNote(selectedNoteId),
        pinNote: handlePinNote,
        toggleAlwaysOnTop: handleToggleAlwaysOnTop,
        openSettings: () => setIsSettingsOpen(true),
        exportNotes: handleExport,
        search: () => setIsDashboardOpen(true),
        deselectNote: () => setSelectedNoteId(null),
    });

    // Loading state
    if (isLoading) {
        return (
            <div className="h-screen w-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600">
                <div className="text-white text-2xl font-medium animate-pulse">
                    Loading...
                </div>
            </div>
        );
    }

    return (
        <div className={`h-screen w-screen overflow-hidden ${isDark ? 'dark' : ''}`}>
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900 dark:to-slate-800" />

            {/* Subtle pattern overlay */}
            <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.4'%3E%3Cpath d='m36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                }}
            />

            {/* Custom Title Bar */}
            <TitleBar />

            {/* Notes Canvas */}
            <div className="absolute inset-0 pt-8">
                {notes.map(note => (
                    <StickyNote
                        key={note.id}
                        note={note}
                        isSelected={selectedNoteId === note.id}
                        isDarkMode={isDark}
                        onUpdate={handleUpdateNote}
                        onDelete={handleDeleteNote}
                        onSelect={handleSelectNote}
                        onBringToFront={handleBringToFront}
                    />
                ))}
            </div>

            {/* Floating Action Button */}
            <FloatingActionButton
                onCreate={handleCreateNote}
                onOpenDashboard={() => setIsDashboardOpen(true)}
                onOpenSettings={() => setIsSettingsOpen(true)}
            />

            {/* Dashboard Sidebar */}
            <Dashboard
                notes={notes}
                settings={settings}
                isDarkMode={isDark}
                isOpen={isDashboardOpen}
                selectedNoteId={selectedNoteId || undefined}
                onCreateNote={handleCreateNote}
                onSelectNote={(id) => {
                    handleSelectNote(id);
                    handleBringToFront(id);
                }}
                onDeleteNote={handleDeleteNote}
                onToggleTheme={handleToggleTheme}
                onOpenSettings={() => setIsSettingsOpen(true)}
                onExport={handleExport}
                onImport={handleImport}
                onClose={() => setIsDashboardOpen(false)}
            />

            {/* Settings Panel */}
            <SettingsPanel
                settings={settings}
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                onUpdateSettings={handleUpdateSettings}
                onExport={handleExport}
                onImport={handleImport}
            />

            {/* Drawing Canvas Modal */}
            {isDrawingOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <DrawingCanvas
                        width={400}
                        height={300}
                        onSave={(imageData) => {
                            // Apply custom background to selected note
                            if (selectedNoteId) {
                                const note = notes.find(n => n.id === selectedNoteId);
                                if (note) {
                                    handleUpdateNote({
                                        ...note,
                                        style: {
                                            ...note.style,
                                            cardStyle: 'custom',
                                            customBackground: imageData,
                                        },
                                    });
                                }
                            }
                            setIsDrawingOpen(false);
                        }}
                        onCancel={() => setIsDrawingOpen(false)}
                    />
                </div>
            )}
        </div>
    );
}

export default App;
