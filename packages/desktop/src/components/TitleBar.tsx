/**
 * Custom Title Bar Component
 * Frameless window controls for Electron
 */

import React from 'react';
import { Minus, Square, X, StickyNote } from 'lucide-react';

// Check if running in Electron
const isElectron = () => typeof window !== 'undefined' && 'electron' in window;

export function TitleBar() {
    const handleMinimize = () => {
        if (isElectron()) {
            window.electron.window.minimize();
        }
    };

    const handleMaximize = () => {
        if (isElectron()) {
            window.electron.window.maximize();
        }
    };

    const handleClose = () => {
        if (isElectron()) {
            window.electron.window.close();
        }
    };

    return (
        <div className="fixed top-0 left-0 right-0 h-8 z-50 flex items-center justify-between px-3 bg-white/50 dark:bg-gray-900/50 backdrop-blur-md border-b border-gray-200/50 dark:border-gray-700/50 window-drag">
            {/* App Title */}
            <div className="flex items-center gap-2 window-no-drag">
                <div className="w-5 h-5 rounded-md bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                    <StickyNote className="w-3 h-3 text-white" />
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Sticky Notes
                </span>
            </div>

            {/* Window Controls */}
            <div className="flex items-center gap-1 window-no-drag">
                <button
                    onClick={handleMinimize}
                    className="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    title="Minimize"
                >
                    <Minus className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                </button>
                <button
                    onClick={handleMaximize}
                    className="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    title="Maximize"
                >
                    <Square className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
                </button>
                <button
                    onClick={handleClose}
                    className="w-7 h-7 flex items-center justify-center rounded hover:bg-red-500 group transition-colors"
                    title="Close"
                >
                    <X className="w-4 h-4 text-gray-600 dark:text-gray-400 group-hover:text-white" />
                </button>
            </div>
        </div>
    );
}

export default TitleBar;
