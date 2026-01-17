/**
 * Settings Panel Component
 * Application settings UI
 */

import React, { useState } from 'react';
import { cn } from '../utils/helpers';
import type { AppSettings, NoteColor, CardStyle, FontFamily } from '../types/types';
import { NOTE_COLORS } from '../types/types';
import { NoteCardSelector } from './NoteCard';
import {
    X,
    Moon,
    Sun,
    Monitor,
    Type,
    Palette,
    Shield,
    Cloud,
    Bell,
    Download,
    Info,
    ChevronRight,
} from 'lucide-react';

export interface SettingsPanelProps {
    settings: AppSettings;
    isOpen: boolean;
    onClose: () => void;
    onUpdateSettings: (settings: Partial<AppSettings>) => void;
    onExport: () => void;
    onImport: () => void;
}

const FONT_OPTIONS: { id: FontFamily; name: string; preview: string }[] = [
    { id: 'inter', name: 'Inter', preview: 'Aa' },
    { id: 'roboto', name: 'Roboto', preview: 'Aa' },
    { id: 'outfit', name: 'Outfit', preview: 'Aa' },
    { id: 'handwritten', name: 'Handwritten', preview: 'Aa' },
    { id: 'monospace', name: 'Monospace', preview: 'Aa' },
];

type SettingsSection = 'appearance' | 'defaults' | 'security' | 'sync' | 'about';

export function SettingsPanel({
    settings,
    isOpen,
    onClose,
    onUpdateSettings,
    onExport,
    onImport,
}: SettingsPanelProps) {
    const [activeSection, setActiveSection] = useState<SettingsSection>('appearance');

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                onClick={onClose}
            />

            {/* Panel */}
            <div className={cn(
                'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
                'w-[90vw] max-w-2xl h-[80vh] max-h-[600px]',
                'bg-white dark:bg-gray-900 rounded-2xl shadow-2xl z-50',
                'flex overflow-hidden',
                'animate-in fade-in zoom-in-95 duration-200'
            )}>
                {/* Sidebar */}
                <div className="w-48 bg-gray-50 dark:bg-gray-800/50 border-r border-gray-200 dark:border-gray-700 p-3">
                    <h2 className="px-3 py-2 text-lg font-semibold text-gray-900 dark:text-white">
                        Settings
                    </h2>

                    <nav className="mt-4 space-y-1">
                        {[
                            { id: 'appearance', icon: Palette, label: 'Appearance' },
                            { id: 'defaults', icon: Type, label: 'Defaults' },
                            { id: 'security', icon: Shield, label: 'Security' },
                            { id: 'sync', icon: Cloud, label: 'Sync' },
                            { id: 'about', icon: Info, label: 'About' },
                        ].map(({ id, icon: Icon, label }) => (
                            <button
                                key={id}
                                onClick={() => setActiveSection(id as SettingsSection)}
                                className={cn(
                                    'w-full flex items-center gap-3 px-3 py-2 rounded-lg',
                                    'text-sm transition-colors',
                                    activeSection === id
                                        ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400'
                                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                                )}
                            >
                                <Icon className="w-4 h-4" />
                                {label}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Content */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white capitalize">
                            {activeSection}
                        </h3>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        >
                            <X className="w-5 h-5 text-gray-500" />
                        </button>
                    </div>

                    {/* Settings Content */}
                    <div className="flex-1 overflow-auto p-6">
                        {activeSection === 'appearance' && (
                            <div className="space-y-6">
                                {/* Theme */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                        Theme
                                    </label>
                                    <div className="flex gap-3">
                                        {[
                                            { id: 'light', icon: Sun, label: 'Light' },
                                            { id: 'dark', icon: Moon, label: 'Dark' },
                                            { id: 'system', icon: Monitor, label: 'System' },
                                        ].map(({ id, icon: Icon, label }) => (
                                            <button
                                                key={id}
                                                onClick={() => onUpdateSettings({ theme: id as AppSettings['theme'] })}
                                                className={cn(
                                                    'flex-1 flex flex-col items-center gap-2 p-4 rounded-xl',
                                                    'border-2 transition-all',
                                                    settings.theme === id
                                                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                                                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                                                )}
                                            >
                                                <Icon className={cn(
                                                    'w-6 h-6',
                                                    settings.theme === id
                                                        ? 'text-indigo-500'
                                                        : 'text-gray-400'
                                                )} />
                                                <span className={cn(
                                                    'text-sm font-medium',
                                                    settings.theme === id
                                                        ? 'text-indigo-600 dark:text-indigo-400'
                                                        : 'text-gray-600 dark:text-gray-400'
                                                )}>
                                                    {label}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Animations */}
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-gray-900 dark:text-white">Enable animations</p>
                                        <p className="text-sm text-gray-500">Smooth transitions and effects</p>
                                    </div>
                                    <button
                                        onClick={() => onUpdateSettings({ enableAnimations: !settings.enableAnimations })}
                                        className={cn(
                                            'relative w-12 h-7 rounded-full transition-colors',
                                            settings.enableAnimations
                                                ? 'bg-indigo-500'
                                                : 'bg-gray-300 dark:bg-gray-600'
                                        )}
                                    >
                                        <div className={cn(
                                            'absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform',
                                            settings.enableAnimations ? 'left-6' : 'left-1'
                                        )} />
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeSection === 'defaults' && (
                            <div className="space-y-6">
                                {/* Default Color */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                        Default note color
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {(Object.keys(NOTE_COLORS) as NoteColor[]).filter(c => !c.startsWith('gradient')).map((color) => (
                                            <button
                                                key={color}
                                                onClick={() => onUpdateSettings({
                                                    defaultNoteStyle: { ...settings.defaultNoteStyle, color }
                                                })}
                                                className={cn(
                                                    'w-8 h-8 rounded-full border-2 transition-transform hover:scale-110',
                                                    settings.defaultNoteStyle?.color === color
                                                        ? 'border-indigo-500 ring-2 ring-indigo-200'
                                                        : 'border-transparent'
                                                )}
                                                style={{ backgroundColor: NOTE_COLORS[color].light }}
                                                title={color}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Default Font */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                        Default font
                                    </label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {FONT_OPTIONS.map((font) => (
                                            <button
                                                key={font.id}
                                                onClick={() => onUpdateSettings({
                                                    defaultNoteStyle: { ...settings.defaultNoteStyle, fontFamily: font.id }
                                                })}
                                                className={cn(
                                                    'p-3 rounded-lg border-2 text-center transition-all',
                                                    settings.defaultNoteStyle?.fontFamily === font.id
                                                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                                                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                                                )}
                                                style={{
                                                    fontFamily: font.id === 'handwritten' ? 'Caveat' : font.id,
                                                }}
                                            >
                                                <span className="text-lg">{font.preview}</span>
                                                <p className="text-xs text-gray-500 mt-1">{font.name}</p>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Default Size */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                        Default font size: {settings.defaultNoteStyle?.fontSize || 14}px
                                    </label>
                                    <input
                                        type="range"
                                        min="10"
                                        max="24"
                                        value={settings.defaultNoteStyle?.fontSize || 14}
                                        onChange={(e) => onUpdateSettings({
                                            defaultNoteStyle: { ...settings.defaultNoteStyle, fontSize: parseInt(e.target.value) }
                                        })}
                                        className="w-full accent-indigo-500"
                                    />
                                </div>
                            </div>
                        )}

                        {activeSection === 'security' && (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-gray-900 dark:text-white">Encryption at rest</p>
                                        <p className="text-sm text-gray-500">Encrypt all stored notes</p>
                                    </div>
                                    <button
                                        onClick={() => onUpdateSettings({ encryptionEnabled: !settings.encryptionEnabled })}
                                        className={cn(
                                            'relative w-12 h-7 rounded-full transition-colors',
                                            settings.encryptionEnabled
                                                ? 'bg-indigo-500'
                                                : 'bg-gray-300 dark:bg-gray-600'
                                        )}
                                    >
                                        <div className={cn(
                                            'absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform',
                                            settings.encryptionEnabled ? 'left-6' : 'left-1'
                                        )} />
                                    </button>
                                </div>

                                <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                                    <p className="text-sm text-amber-800 dark:text-amber-200">
                                        <strong>Note:</strong> Encryption protects your notes from unauthorized access.
                                        Keep your encryption key safe - without it, encrypted notes cannot be recovered.
                                    </p>
                                </div>
                            </div>
                        )}

                        {activeSection === 'sync' && (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-gray-900 dark:text-white">Cloud sync</p>
                                        <p className="text-sm text-gray-500">Sync notes across devices</p>
                                    </div>
                                    <button
                                        onClick={() => onUpdateSettings({ syncEnabled: !settings.syncEnabled })}
                                        className={cn(
                                            'relative w-12 h-7 rounded-full transition-colors',
                                            settings.syncEnabled
                                                ? 'bg-indigo-500'
                                                : 'bg-gray-300 dark:bg-gray-600'
                                        )}
                                    >
                                        <div className={cn(
                                            'absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform',
                                            settings.syncEnabled ? 'left-6' : 'left-1'
                                        )} />
                                    </button>
                                </div>

                                {settings.syncEnabled && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Sync endpoint URL
                                        </label>
                                        <input
                                            type="url"
                                            value={settings.syncEndpoint || ''}
                                            onChange={(e) => onUpdateSettings({ syncEndpoint: e.target.value })}
                                            placeholder="https://api.example.com/sync"
                                            className={cn(
                                                'w-full px-4 py-2 rounded-lg',
                                                'bg-gray-100 dark:bg-gray-800',
                                                'border border-gray-200 dark:border-gray-700',
                                                'text-gray-900 dark:text-white',
                                                'placeholder:text-gray-400',
                                                'focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
                                            )}
                                        />
                                    </div>
                                )}

                                <div className="flex gap-3 pt-4">
                                    <button
                                        onClick={onExport}
                                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                    >
                                        <Download className="w-4 h-4" />
                                        Export notes
                                    </button>
                                    <button
                                        onClick={onImport}
                                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                    >
                                        <Download className="w-4 h-4 rotate-180" />
                                        Import notes
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeSection === 'about' && (
                            <div className="space-y-6 text-center">
                                <div className="py-8">
                                    <div className="w-20 h-20 mx-auto bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg mb-4">
                                        <span className="text-4xl">📝</span>
                                    </div>
                                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                        Sticky Notes
                                    </h3>
                                    <p className="text-gray-500">Version 1.0.0</p>
                                </div>

                                <p className="text-sm text-gray-500 max-w-md mx-auto">
                                    A beautiful and customizable sticky notes application.
                                    Create, organize, and personalize your notes with style.
                                </p>

                                <div className="pt-4 text-xs text-gray-400">
                                    Made with ❤️ using React & Tailwind CSS
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

export default SettingsPanel;
