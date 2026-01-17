/**
 * Dashboard Component
 * Sidebar for managing, searching, and filtering notes
 */

import React, { useState, useMemo } from 'react';
import { cn, matchesSearch, formatDate } from '../utils/helpers';
import type { Note, NoteColor, AppSettings } from '../types/types';
import { NOTE_COLORS } from '../types/types';
import {
    Plus,
    Search,
    Grid3X3,
    List,
    Tag,
    Filter,
    Settings,
    Moon,
    Sun,
    Download,
    Upload,
    Trash2,
    Pin,
    Clock,
    X,
    ChevronDown,
    StickyNote as StickyNoteIcon,
} from 'lucide-react';

export interface DashboardProps {
    notes: Note[];
    settings: AppSettings;
    isDarkMode: boolean;
    isOpen: boolean;
    onCreateNote: () => void;
    onSelectNote: (id: string) => void;
    onDeleteNote: (id: string) => void;
    onToggleTheme: () => void;
    onOpenSettings: () => void;
    onExport: () => void;
    onImport: () => void;
    onClose: () => void;
    selectedNoteId?: string;
}

type ViewMode = 'grid' | 'list';
type SortBy = 'created' | 'updated' | 'color';
type FilterBy = 'all' | 'pinned' | 'expiring';

export function Dashboard({
    notes,
    settings,
    isDarkMode,
    isOpen,
    onCreateNote,
    onSelectNote,
    onDeleteNote,
    onToggleTheme,
    onOpenSettings,
    onExport,
    onImport,
    onClose,
    selectedNoteId,
}: DashboardProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState<ViewMode>('grid');
    const [sortBy, setSortBy] = useState<SortBy>('updated');
    const [filterBy, setFilterBy] = useState<FilterBy>('all');
    const [showFilters, setShowFilters] = useState(false);

    // Filter and sort notes
    const filteredNotes = useMemo(() => {
        let result = [...notes];

        // Apply search filter
        if (searchQuery) {
            result = result.filter(note => matchesSearch(note.content, searchQuery));
        }

        // Apply category filter
        switch (filterBy) {
            case 'pinned':
                result = result.filter(note => note.metadata.isPinned);
                break;
            case 'expiring':
                result = result.filter(note => note.metadata.expiresAt);
                break;
        }

        // Apply sorting
        result.sort((a, b) => {
            switch (sortBy) {
                case 'created':
                    return b.metadata.createdAt - a.metadata.createdAt;
                case 'updated':
                    return b.metadata.updatedAt - a.metadata.updatedAt;
                case 'color':
                    return a.style.color.localeCompare(b.style.color);
                default:
                    return 0;
            }
        });

        return result;
    }, [notes, searchQuery, filterBy, sortBy]);

    // Get note preview text
    const getPreviewText = (content: string, maxLength = 50) => {
        if (!content) return 'Empty note';
        if (content.length <= maxLength) return content;
        return content.slice(0, maxLength) + '...';
    };

    return (
        <>
            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <div
                className={cn(
                    'fixed top-0 left-0 h-full z-50',
                    'w-80 max-w-[85vw]',
                    'bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl',
                    'border-r border-gray-200 dark:border-gray-800',
                    'shadow-2xl',
                    'transform transition-transform duration-300 ease-out',
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                )}
            >
                {/* Header */}
                <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <StickyNoteIcon className="w-6 h-6 text-indigo-500" />
                            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Sticky Notes
                            </h1>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        >
                            <X className="w-5 h-5 text-gray-500" />
                        </button>
                    </div>

                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search notes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className={cn(
                                'w-full pl-10 pr-4 py-2.5',
                                'bg-gray-100 dark:bg-gray-800 rounded-xl',
                                'text-gray-900 dark:text-white placeholder:text-gray-400',
                                'border-0 outline-none focus:ring-2 focus:ring-indigo-500',
                                'transition-all'
                            )}
                        />
                    </div>
                </div>

                {/* Create Button */}
                <div className="p-4">
                    <button
                        onClick={onCreateNote}
                        className={cn(
                            'w-full flex items-center justify-center gap-2',
                            'py-3 px-4 rounded-xl',
                            'bg-gradient-to-r from-indigo-500 to-purple-500',
                            'text-white font-medium',
                            'shadow-lg shadow-indigo-500/25',
                            'hover:shadow-xl hover:shadow-indigo-500/30',
                            'active:scale-[0.98]',
                            'transition-all duration-200'
                        )}
                    >
                        <Plus className="w-5 h-5" />
                        New Note
                    </button>
                </div>

                {/* Filters & View Toggle */}
                <div className="px-4 pb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={cn(
                                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg',
                                'text-sm text-gray-600 dark:text-gray-400',
                                'hover:bg-gray-100 dark:hover:bg-gray-800',
                                showFilters && 'bg-gray-100 dark:bg-gray-800'
                            )}
                        >
                            <Filter className="w-4 h-4" />
                            Filter
                            <ChevronDown className={cn(
                                'w-3 h-3 transition-transform',
                                showFilters && 'rotate-180'
                            )} />
                        </button>
                    </div>

                    <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={cn(
                                'p-1.5 rounded-md transition-colors',
                                viewMode === 'grid'
                                    ? 'bg-white dark:bg-gray-700 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                            )}
                        >
                            <Grid3X3 className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={cn(
                                'p-1.5 rounded-md transition-colors',
                                viewMode === 'list'
                                    ? 'bg-white dark:bg-gray-700 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                            )}
                        >
                            <List className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Filter Options */}
                {showFilters && (
                    <div className="px-4 pb-3 flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-2">
                        {(['all', 'pinned', 'expiring'] as FilterBy[]).map((filter) => (
                            <button
                                key={filter}
                                onClick={() => setFilterBy(filter)}
                                className={cn(
                                    'px-3 py-1 rounded-full text-xs font-medium',
                                    'transition-colors capitalize',
                                    filterBy === filter
                                        ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400'
                                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                                )}
                            >
                                {filter === 'all' ? 'All Notes' : filter}
                            </button>
                        ))}
                        <span className="text-gray-300 dark:text-gray-600">|</span>
                        {(['updated', 'created', 'color'] as SortBy[]).map((sort) => (
                            <button
                                key={sort}
                                onClick={() => setSortBy(sort)}
                                className={cn(
                                    'px-3 py-1 rounded-full text-xs font-medium',
                                    'transition-colors capitalize',
                                    sortBy === sort
                                        ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400'
                                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                                )}
                            >
                                {sort}
                            </button>
                        ))}
                    </div>
                )}

                {/* Notes List */}
                <div className="flex-1 overflow-auto px-4 pb-4">
                    <p className="text-xs text-gray-400 mb-2">
                        {filteredNotes.length} note{filteredNotes.length !== 1 ? 's' : ''}
                    </p>

                    {filteredNotes.length === 0 ? (
                        <div className="text-center py-8">
                            <StickyNoteIcon className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                            <p className="text-gray-500 dark:text-gray-400">
                                {searchQuery ? 'No notes match your search' : 'No notes yet'}
                            </p>
                            {!searchQuery && (
                                <button
                                    onClick={onCreateNote}
                                    className="mt-2 text-indigo-500 hover:text-indigo-600 text-sm font-medium"
                                >
                                    Create your first note
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className={cn(
                            viewMode === 'grid'
                                ? 'grid grid-cols-2 gap-3'
                                : 'flex flex-col gap-2'
                        )}>
                            {filteredNotes.map((note) => {
                                const bgColor = NOTE_COLORS[note.style.color];
                                return (
                                    <button
                                        key={note.id}
                                        onClick={() => {
                                            onSelectNote(note.id);
                                            onClose();
                                        }}
                                        className={cn(
                                            'text-left rounded-xl p-3 transition-all',
                                            'border-2 hover:shadow-md',
                                            selectedNoteId === note.id
                                                ? 'border-indigo-500 shadow-md'
                                                : 'border-transparent'
                                        )}
                                        style={{
                                            backgroundColor: isDarkMode ? bgColor.dark : bgColor.light,
                                        }}
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <p className={cn(
                                                'text-sm line-clamp-2',
                                                'text-gray-800 dark:text-gray-200'
                                            )}>
                                                {getPreviewText(note.content)}
                                            </p>
                                            {note.metadata.isPinned && (
                                                <Pin className="w-3 h-3 text-indigo-500 fill-current shrink-0" />
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1 mt-2 text-[10px] text-gray-500">
                                            <Clock className="w-3 h-3" />
                                            {formatDate(note.metadata.updatedAt)}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                            <button
                                onClick={onToggleTheme}
                                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                title={isDarkMode ? 'Light mode' : 'Dark mode'}
                            >
                                {isDarkMode ? (
                                    <Sun className="w-5 h-5 text-yellow-500" />
                                ) : (
                                    <Moon className="w-5 h-5 text-gray-600" />
                                )}
                            </button>
                            <button
                                onClick={onOpenSettings}
                                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                title="Settings"
                            >
                                <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                            </button>
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={onImport}
                                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                title="Import notes"
                            >
                                <Upload className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                            </button>
                            <button
                                onClick={onExport}
                                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                title="Export notes"
                            >
                                <Download className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default Dashboard;
