/**
 * NoteCard Component
 * Predefined card style templates
 */

import React from 'react';
import { cn } from '../utils/helpers';
import type { CardStyle } from '../types/types';
import { Sparkles, Box, Zap, Layers, Palette, PenTool } from 'lucide-react';

export interface NoteCardStyleOption {
    id: CardStyle;
    name: string;
    description: string;
    icon: React.ReactNode;
    previewClass: string;
}

export const CARD_STYLES: NoteCardStyleOption[] = [
    {
        id: 'classic',
        name: 'Classic',
        description: 'Soft yellow with paper texture',
        icon: <Box className="w-5 h-5" />,
        previewClass: 'bg-amber-100 shadow-md',
    },
    {
        id: 'neon',
        name: 'Neon',
        description: 'Gradient borders with glow',
        icon: <Zap className="w-5 h-5" />,
        previewClass: 'bg-gray-900 shadow-[0_0_20px_rgba(99,102,241,0.5)] border-2 border-indigo-400',
    },
    {
        id: 'minimal',
        name: 'Minimal',
        description: 'Clean with subtle shadow',
        icon: <Layers className="w-5 h-5" />,
        previewClass: 'bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700',
    },
    {
        id: 'glass',
        name: 'Glass',
        description: 'Frosted glass effect',
        icon: <Sparkles className="w-5 h-5" />,
        previewClass: 'bg-white/70 dark:bg-gray-800/70 backdrop-blur-lg border border-white/20 shadow-xl',
    },
    {
        id: 'gradient',
        name: 'Gradient',
        description: 'Colorful gradient backgrounds',
        icon: <Palette className="w-5 h-5" />,
        previewClass: 'bg-gradient-to-br from-indigo-400 to-purple-500 shadow-lg',
    },
    {
        id: 'custom',
        name: 'Custom',
        description: 'Draw your own style',
        icon: <PenTool className="w-5 h-5" />,
        previewClass: 'bg-white dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600',
    },
];

export interface NoteCardSelectorProps {
    selectedStyle: CardStyle;
    onSelectStyle: (style: CardStyle) => void;
    onOpenDrawing?: () => void;
}

export function NoteCardSelector({
    selectedStyle,
    onSelectStyle,
    onOpenDrawing,
}: NoteCardSelectorProps) {
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {CARD_STYLES.map((style) => (
                <button
                    key={style.id}
                    onClick={() => {
                        onSelectStyle(style.id);
                        if (style.id === 'custom' && onOpenDrawing) {
                            onOpenDrawing();
                        }
                    }}
                    className={cn(
                        'relative p-4 rounded-xl transition-all duration-200',
                        'flex flex-col items-center text-center gap-2',
                        'hover:scale-105',
                        style.previewClass,
                        selectedStyle === style.id && 'ring-2 ring-indigo-500 ring-offset-2'
                    )}
                >
                    <div className={cn(
                        'p-2 rounded-lg',
                        style.id === 'neon' ? 'text-white' : 'text-gray-700 dark:text-gray-300'
                    )}>
                        {style.icon}
                    </div>
                    <div>
                        <p className={cn(
                            'font-medium text-sm',
                            style.id === 'neon' || style.id === 'gradient'
                                ? 'text-white'
                                : 'text-gray-800 dark:text-gray-200'
                        )}>
                            {style.name}
                        </p>
                        <p className={cn(
                            'text-xs mt-0.5',
                            style.id === 'neon' || style.id === 'gradient'
                                ? 'text-white/70'
                                : 'text-gray-500 dark:text-gray-400'
                        )}>
                            {style.description}
                        </p>
                    </div>
                </button>
            ))}
        </div>
    );
}

export default NoteCardSelector;
