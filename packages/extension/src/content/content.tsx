/**
 * Content Script - Note Overlay
 * Injects draggable sticky notes onto web pages
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import ReactDOM from 'react-dom/client';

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
        isPinned: boolean;
        isAlwaysOnTop: boolean;
        zIndex: number;
        tags: string[];
    };
}

const NOTE_COLORS: Record<string, { light: string; dark: string }> = {
    yellow: { light: '#FEF3C7', dark: '#78350F' },
    pink: { light: '#FCE7F3', dark: '#831843' },
    blue: { light: '#DBEAFE', dark: '#1E3A8A' },
    green: { light: '#D1FAE5', dark: '#064E3B' },
    purple: { light: '#EDE9FE', dark: '#4C1D95' },
    orange: { light: '#FFEDD5', dark: '#7C2D12' },
    teal: { light: '#CCFBF1', dark: '#134E4A' },
    red: { light: '#FEE2E2', dark: '#7F1D1D' },
};

const isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;

// Single Note Component
interface StickyNoteOverlayProps {
    note: Note;
    onUpdate: (note: Note) => void;
    onDelete: (id: string) => void;
}

function StickyNoteOverlay({ note, onUpdate, onDelete }: StickyNoteOverlayProps) {
    const [position, setPosition] = useState(note.position);
    const [size, setSize] = useState(note.size);
    const [content, setContent] = useState(note.content);
    const [isEditing, setIsEditing] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);

    const noteRef = useRef<HTMLDivElement>(null);
    const dragOffset = useRef({ x: 0, y: 0 });
    const resizeStart = useRef({ width: 0, height: 0, x: 0, y: 0 });

    const bgColor = NOTE_COLORS[note.style.color] || NOTE_COLORS.yellow;

    // Drag handlers
    const handleDragStart = (e: React.MouseEvent) => {
        if (isEditing) return;
        e.preventDefault();
        setIsDragging(true);
        dragOffset.current = {
            x: e.clientX - position.x,
            y: e.clientY - position.y,
        };
    };

    const handleDrag = useCallback((e: MouseEvent) => {
        if (!isDragging) return;
        const newPos = {
            x: e.clientX - dragOffset.current.x,
            y: e.clientY - dragOffset.current.y,
        };
        setPosition(newPos);
    }, [isDragging]);

    const handleDragEnd = useCallback(() => {
        if (!isDragging) return;
        setIsDragging(false);
        onUpdate({
            ...note,
            position,
            metadata: { ...note.metadata, updatedAt: Date.now() },
        });
    }, [isDragging, note, position, onUpdate]);

    // Resize handlers
    const handleResizeStart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsResizing(true);
        resizeStart.current = {
            width: size.width,
            height: size.height,
            x: e.clientX,
            y: e.clientY,
        };
    };

    const handleResize = useCallback((e: MouseEvent) => {
        if (!isResizing) return;
        const newSize = {
            width: Math.max(150, resizeStart.current.width + (e.clientX - resizeStart.current.x)),
            height: Math.max(100, resizeStart.current.height + (e.clientY - resizeStart.current.y)),
        };
        setSize(newSize);
    }, [isResizing]);

    const handleResizeEnd = useCallback(() => {
        if (!isResizing) return;
        setIsResizing(false);
        onUpdate({
            ...note,
            size,
            metadata: { ...note.metadata, updatedAt: Date.now() },
        });
    }, [isResizing, note, size, onUpdate]);

    // Add/remove event listeners
    useEffect(() => {
        if (isDragging) {
            window.addEventListener('mousemove', handleDrag);
            window.addEventListener('mouseup', handleDragEnd);
        }
        return () => {
            window.removeEventListener('mousemove', handleDrag);
            window.removeEventListener('mouseup', handleDragEnd);
        };
    }, [isDragging, handleDrag, handleDragEnd]);

    useEffect(() => {
        if (isResizing) {
            window.addEventListener('mousemove', handleResize);
            window.addEventListener('mouseup', handleResizeEnd);
        }
        return () => {
            window.removeEventListener('mousemove', handleResize);
            window.removeEventListener('mouseup', handleResizeEnd);
        };
    }, [isResizing, handleResize, handleResizeEnd]);

    // Save content
    const handleSaveContent = () => {
        setIsEditing(false);
        if (content !== note.content) {
            onUpdate({
                ...note,
                content,
                metadata: { ...note.metadata, updatedAt: Date.now() },
            });
        }
    };

    return (
        <div
            ref={noteRef}
            style={{
                position: 'fixed',
                left: position.x,
                top: position.y,
                width: size.width,
                height: size.height,
                zIndex: 2147483647 - 100 + note.metadata.zIndex,
                backgroundColor: isDarkMode ? bgColor.dark : bgColor.light,
                borderRadius: note.style.borderRadius,
                opacity: note.style.opacity,
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                fontFamily: 'Inter, system-ui, sans-serif',
                overflow: 'hidden',
                transition: isDragging || isResizing ? 'none' : 'box-shadow 0.2s',
                cursor: isDragging ? 'grabbing' : 'default',
            }}
        >
            {/* Header */}
            <div
                onMouseDown={handleDragStart}
                style={{
                    height: 28,
                    padding: '0 8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: 'rgba(0, 0, 0, 0.05)',
                    borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
                    cursor: 'grab',
                }}
            >
                <div style={{
                    display: 'flex',
                    gap: 4,
                    color: '#666',
                    fontSize: 10,
                }}>
                    ≡ Drag
                </div>
                <button
                    onClick={() => onDelete(note.id)}
                    style={{
                        width: 20,
                        height: 20,
                        border: 'none',
                        background: 'transparent',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 4,
                        color: '#999',
                        fontSize: 16,
                    }}
                    title="Delete note"
                >
                    ×
                </button>
            </div>

            {/* Content */}
            <div
                style={{
                    height: 'calc(100% - 28px)',
                    padding: 12,
                    overflow: 'auto',
                }}
                onDoubleClick={() => setIsEditing(true)}
            >
                {isEditing ? (
                    <textarea
                        autoFocus
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        onBlur={handleSaveContent}
                        onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                                setContent(note.content);
                                setIsEditing(false);
                            }
                        }}
                        style={{
                            width: '100%',
                            height: '100%',
                            border: 'none',
                            background: 'transparent',
                            outline: 'none',
                            resize: 'none',
                            fontFamily: note.style.fontFamily,
                            fontSize: note.style.fontSize,
                            color: isDarkMode ? '#f1f5f9' : '#1e293b',
                        }}
                        placeholder="Type your note here..."
                    />
                ) : (
                    <div
                        style={{
                            whiteSpace: 'pre-wrap',
                            fontFamily: note.style.fontFamily,
                            fontSize: note.style.fontSize,
                            color: isDarkMode ? '#f1f5f9' : '#1e293b',
                            minHeight: 50,
                        }}
                    >
                        {content || (
                            <span style={{ color: '#999', fontStyle: 'italic' }}>
                                Double-click to edit...
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Resize Handle */}
            <div
                onMouseDown={handleResizeStart}
                style={{
                    position: 'absolute',
                    bottom: 2,
                    right: 2,
                    width: 12,
                    height: 12,
                    cursor: 'se-resize',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#999',
                    fontSize: 10,
                }}
            >
                ⋮⋮
            </div>
        </div>
    );
}

// Main container component
function NotesContainer() {
    const [notes, setNotes] = useState<Note[]>([]);

    // Load notes from storage on mount
    useEffect(() => {
        chrome.runtime.sendMessage({ action: 'getNotes' }, (response) => {
            if (response && Array.isArray(response)) {
                setNotes(response);
            }
        });
    }, []);

    // Listen for messages from popup/background
    useEffect(() => {
        const handleMessage = (message: { action: string; note?: Note; id?: string }) => {
            switch (message.action) {
                case 'addNote':
                    if (message.note) {
                        setNotes(prev => [...prev, message.note!]);
                    }
                    break;
                case 'removeNote':
                    if (message.id) {
                        setNotes(prev => prev.filter(n => n.id !== message.id));
                    }
                    break;
                case 'createNote':
                    // Request to create a new note from keyboard shortcut
                    chrome.runtime.sendMessage({ action: 'getNotes' }, (response) => {
                        const newNote: Note = {
                            id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                            content: '',
                            position: { x: 100, y: 100 },
                            size: { width: 250, height: 200 },
                            style: {
                                color: 'yellow',
                                cardStyle: 'glass',
                                fontFamily: 'Inter',
                                fontSize: 14,
                                opacity: 1,
                                borderRadius: 12,
                            },
                            metadata: {
                                createdAt: Date.now(),
                                updatedAt: Date.now(),
                                isPinned: false,
                                isAlwaysOnTop: false,
                                zIndex: (response?.length || 0) + 1,
                                tags: [],
                            },
                        };
                        chrome.runtime.sendMessage({ action: 'saveNote', data: newNote });
                        setNotes(prev => [...prev, newNote]);
                    });
                    break;
            }
        };

        chrome.runtime.onMessage.addListener(handleMessage);
        return () => chrome.runtime.onMessage.removeListener(handleMessage);
    }, []);

    // Update note
    const handleUpdateNote = useCallback((updatedNote: Note) => {
        setNotes(prev => prev.map(n => n.id === updatedNote.id ? updatedNote : n));
        chrome.runtime.sendMessage({ action: 'saveNote', data: updatedNote });
    }, []);

    // Delete note
    const handleDeleteNote = useCallback((id: string) => {
        setNotes(prev => prev.filter(n => n.id !== id));
        chrome.runtime.sendMessage({ action: 'deleteNote', data: id });
    }, []);

    return (
        <>
            {notes.map(note => (
                <StickyNoteOverlay
                    key={note.id}
                    note={note}
                    onUpdate={handleUpdateNote}
                    onDelete={handleDeleteNote}
                />
            ))}
        </>
    );
}

// Mount the React app
function initContentScript() {
    // Create container
    const container = document.createElement('div');
    container.id = 'sticky-notes-extension-root';
    document.body.appendChild(container);

    // Create shadow DOM for style isolation
    const shadowRoot = container.attachShadow({ mode: 'open' });

    // Add styles to shadow DOM
    const style = document.createElement('style');
    style.textContent = `
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
  `;
    shadowRoot.appendChild(style);

    // Create mount point
    const mountPoint = document.createElement('div');
    shadowRoot.appendChild(mountPoint);

    // Render React app
    ReactDOM.createRoot(mountPoint).render(
        <React.StrictMode>
            <NotesContainer />
        </React.StrictMode>
    );
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initContentScript);
} else {
    initContentScript();
}
