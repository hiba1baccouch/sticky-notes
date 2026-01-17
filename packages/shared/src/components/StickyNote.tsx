/**
 * StickyNote Component
 * Main note component with drag, resize, and customization features
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { cn, formatDate, getTimeUntilExpiration, isNoteExpired } from '../utils/helpers';
import { useNotePosition, useNoteResize, useClickOutside } from '../hooks/useNoteHooks';
import type { Note, NoteStyle } from '../types/types';
import { NOTE_COLORS } from '../types/types';
import {
    Pin,
    Trash2,
    Palette,
    Clock,
    GripVertical,
    Check,
    Maximize2,
} from 'lucide-react';

export interface StickyNoteProps {
    note: Note;
    isSelected?: boolean;
    isDarkMode?: boolean;
    onUpdate: (note: Note) => void;
    onDelete: (id: string) => void;
    onSelect: (id: string) => void;
    onBringToFront: (id: string) => void;
}

export function StickyNote({
    note,
    isSelected = false,
    isDarkMode = false,
    onUpdate,
    onDelete,
    onSelect,
    onBringToFront,
}: StickyNoteProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [content, setContent] = useState(note.content);
    const [showColorPicker, setShowColorPicker] = useState(false);

    const noteRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const colorPickerRef = useRef<HTMLDivElement>(null);

    // Position and resize hooks
    const { position, isDragging, handleDragStart } = useNotePosition(
        note.position,
        (newPosition) => {
            onUpdate({
                ...note,
                position: newPosition,
                metadata: { ...note.metadata, updatedAt: Date.now() },
            });
        }
    );

    const { size, isResizing, handleResizeStart } = useNoteResize(
        note.size,
        { width: 150, height: 100 },
        (newSize) => {
            onUpdate({
                ...note,
                size: newSize,
                metadata: { ...note.metadata, updatedAt: Date.now() },
            });
        }
    );

    // Click outside to close color picker
    useClickOutside(colorPickerRef, () => setShowColorPicker(false));

    // Focus textarea when editing
    useEffect(() => {
        if (isEditing && textareaRef.current) {
            textareaRef.current.focus();
            textareaRef.current.selectionStart = textareaRef.current.value.length;
        }
    }, [isEditing]);

    // Check for expiration
    useEffect(() => {
        if (isNoteExpired(note.metadata.expiresAt)) {
            onDelete(note.id);
        }
    }, [note.metadata.expiresAt, note.id, onDelete]);

    // Save content when editing ends
    const handleContentSave = useCallback(() => {
        setIsEditing(false);
        if (content !== note.content) {
            onUpdate({
                ...note,
                content,
                metadata: { ...note.metadata, updatedAt: Date.now() },
            });
        }
    }, [content, note, onUpdate]);

    // Handle color change
    const handleColorChange = useCallback((color: NoteStyle['color']) => {
        onUpdate({
            ...note,
            style: { ...note.style, color },
            metadata: { ...note.metadata, updatedAt: Date.now() },
        });
        setShowColorPicker(false);
    }, [note, onUpdate]);

    // Toggle pin
    const handleTogglePin = useCallback(() => {
        onUpdate({
            ...note,
            metadata: {
                ...note.metadata,
                isPinned: !note.metadata.isPinned,
                updatedAt: Date.now(),
            },
        });
    }, [note, onUpdate]);

    // Get background color/gradient
    const getBackgroundStyle = () => {
        const colorValue = NOTE_COLORS[note.style.color];
        const bg = isDarkMode ? colorValue.dark : colorValue.light;

        if (bg.startsWith('linear-gradient')) {
            return { background: bg };
        }
        return { backgroundColor: bg };
    };

    // Glass effect styles based on card style
    const getCardStyleClasses = () => {
        switch (note.style.cardStyle) {
            case 'glass':
                return 'backdrop-blur-lg bg-opacity-80 border border-white/20';
            case 'neon':
                return 'shadow-[0_0_20px_rgba(99,102,241,0.5)] border-2 border-indigo-400';
            case 'minimal':
                return 'shadow-sm border border-gray-200 dark:border-gray-700';
            case 'gradient':
                return 'shadow-lg';
            default:
                return 'shadow-lg';
        }
    };

    const expirationText = getTimeUntilExpiration(note.metadata.expiresAt);

    return (
        <div
            ref={noteRef}
            className={cn(
                'absolute rounded-xl transition-all duration-200 ease-out',
                'select-none overflow-hidden',
                getCardStyleClasses(),
                isDragging && 'cursor-grabbing scale-[1.02] rotate-1 shadow-2xl',
                isResizing && 'transition-none',
                isSelected && 'ring-2 ring-indigo-500 ring-offset-2',
                'hover:shadow-xl'
            )}
            style={{
                left: position.x,
                top: position.y,
                width: size.width,
                height: size.height,
                zIndex: note.metadata.zIndex,
                opacity: note.style.opacity,
                borderRadius: note.style.borderRadius,
                ...getBackgroundStyle(),
            }}
            onClick={() => {
                onSelect(note.id);
                onBringToFront(note.id);
            }}
        >
            {/* Header / Drag Handle */}
            <div
                className={cn(
                    'h-8 flex items-center justify-between px-2',
                    'cursor-grab active:cursor-grabbing',
                    'bg-black/5 dark:bg-white/5',
                    'border-b border-black/5 dark:border-white/5'
                )}
                onMouseDown={handleDragStart}
                onTouchStart={handleDragStart}
            >
                <div className="flex items-center gap-1">
                    <GripVertical className="w-4 h-4 text-gray-500" />
                    {note.metadata.isPinned && (
                        <Pin className="w-3 h-3 text-indigo-500 fill-current" />
                    )}
                    {expirationText && (
                        <span className="text-xs text-gray-500 flex items-center gap-0.5">
                            <Clock className="w-3 h-3" />
                            {expirationText}
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-1">
                    {/* Color Picker Button */}
                    <button
                        className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                        onClick={(e) => {
                            e.stopPropagation();
                            setShowColorPicker(!showColorPicker);
                        }}
                        title="Change color"
                    >
                        <Palette className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
                    </button>

                    {/* Pin Button */}
                    <button
                        className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleTogglePin();
                        }}
                        title={note.metadata.isPinned ? 'Unpin' : 'Pin'}
                    >
                        <Pin className={cn(
                            'w-3.5 h-3.5',
                            note.metadata.isPinned
                                ? 'text-indigo-500 fill-current'
                                : 'text-gray-600 dark:text-gray-400'
                        )} />
                    </button>

                    {/* Delete Button */}
                    <button
                        className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(note.id);
                        }}
                        title="Delete note"
                    >
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                    </button>
                </div>
            </div>

            {/* Color Picker Dropdown */}
            {showColorPicker && (
                <div
                    ref={colorPickerRef}
                    className={cn(
                        'absolute top-9 right-2 z-50',
                        'bg-white dark:bg-gray-800 rounded-lg shadow-xl',
                        'border border-gray-200 dark:border-gray-700',
                        'p-2 grid grid-cols-4 gap-1',
                        'animate-in fade-in slide-in-from-top-2 duration-200'
                    )}
                    onClick={(e) => e.stopPropagation()}
                >
                    {(Object.keys(NOTE_COLORS) as Array<keyof typeof NOTE_COLORS>).map((colorKey) => (
                        <button
                            key={colorKey}
                            className={cn(
                                'w-6 h-6 rounded-full border-2 transition-transform hover:scale-110',
                                note.style.color === colorKey
                                    ? 'border-indigo-500 ring-2 ring-indigo-200'
                                    : 'border-transparent'
                            )}
                            style={{
                                background: NOTE_COLORS[colorKey].light,
                            }}
                            onClick={() => handleColorChange(colorKey)}
                            title={colorKey}
                        />
                    ))}
                </div>
            )}

            {/* Content Area */}
            <div
                className="h-[calc(100%-32px)] p-3 overflow-auto"
                onDoubleClick={() => setIsEditing(true)}
            >
                {isEditing ? (
                    <div className="relative h-full">
                        <textarea
                            ref={textareaRef}
                            className={cn(
                                'w-full h-full resize-none bg-transparent',
                                'outline-none text-gray-800 dark:text-gray-200',
                                'placeholder:text-gray-400'
                            )}
                            style={{
                                fontFamily: note.style.fontFamily === 'handwritten'
                                    ? "'Caveat', cursive"
                                    : note.style.fontFamily,
                                fontSize: note.style.fontSize,
                            }}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            onBlur={handleContentSave}
                            onKeyDown={(e) => {
                                if (e.key === 'Escape') {
                                    setContent(note.content); // Revert changes
                                    setIsEditing(false);
                                }
                            }}
                            placeholder="Type your note here..."
                        />
                        <button
                            className={cn(
                                'absolute bottom-0 right-0 p-1.5',
                                'bg-indigo-500 text-white rounded-lg shadow-md',
                                'hover:bg-indigo-600 transition-colors'
                            )}
                            onClick={handleContentSave}
                        >
                            <Check className="w-4 h-4" />
                        </button>
                    </div>
                ) : (
                    <div
                        className={cn(
                            'whitespace-pre-wrap text-gray-800 dark:text-gray-200',
                            'min-h-[50px] cursor-text'
                        )}
                        style={{
                            fontFamily: note.style.fontFamily === 'handwritten'
                                ? "'Caveat', cursive"
                                : note.style.fontFamily,
                            fontSize: note.style.fontSize,
                        }}
                    >
                        {content || (
                            <span className="text-gray-400 italic">Double-click to edit...</span>
                        )}
                    </div>
                )}
            </div>

            {/* Resize Handle */}
            <div
                className={cn(
                    'absolute bottom-0 right-0 w-4 h-4',
                    'cursor-se-resize group'
                )}
                onMouseDown={handleResizeStart}
            >
                <Maximize2
                    className={cn(
                        'w-3 h-3 absolute bottom-1 right-1',
                        'text-gray-400 rotate-90',
                        'opacity-50 group-hover:opacity-100 transition-opacity'
                    )}
                />
            </div>

            {/* Created date tooltip */}
            <div
                className={cn(
                    'absolute bottom-1 left-2 text-[10px]',
                    'text-gray-400 opacity-0 hover:opacity-100 transition-opacity'
                )}
            >
                {formatDate(note.metadata.createdAt)}
            </div>
        </div>
    );
}

export default StickyNote;
