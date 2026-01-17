/**
 * Floating Action Button Component
 * Quick access to create notes and open menus
 */

import React, { useState } from 'react';
import { Plus, LayoutGrid, Settings, X } from 'lucide-react';

interface FloatingActionButtonProps {
    onCreate: () => void;
    onOpenDashboard: () => void;
    onOpenSettings: () => void;
}

export function FloatingActionButton({
    onCreate,
    onOpenDashboard,
    onOpenSettings,
}: FloatingActionButtonProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className="fixed bottom-6 right-6 z-40 flex flex-col-reverse items-center gap-3">
            {/* Main FAB */}
            <button
                onClick={() => {
                    if (isExpanded) {
                        setIsExpanded(false);
                    } else {
                        onCreate();
                    }
                }}
                onContextMenu={(e) => {
                    e.preventDefault();
                    setIsExpanded(!isExpanded);
                }}
                className={`
          w-14 h-14 rounded-full
          bg-gradient-to-br from-indigo-500 to-purple-600
          text-white shadow-lg shadow-indigo-500/30
          hover:shadow-xl hover:shadow-indigo-500/40
          active:scale-95
          flex items-center justify-center
          transition-all duration-200
          ${isExpanded ? 'rotate-45' : ''}
        `}
                title={isExpanded ? 'Close menu' : 'Create new note (right-click for menu)'}
            >
                {isExpanded ? (
                    <X className="w-6 h-6" />
                ) : (
                    <Plus className="w-6 h-6" />
                )}
            </button>

            {/* Expanded Menu */}
            {isExpanded && (
                <>
                    {/* Dashboard Button */}
                    <button
                        onClick={() => {
                            onOpenDashboard();
                            setIsExpanded(false);
                        }}
                        className="
              w-12 h-12 rounded-full
              bg-white dark:bg-gray-800
              text-gray-700 dark:text-gray-300
              shadow-lg border border-gray-200 dark:border-gray-700
              hover:bg-gray-50 dark:hover:bg-gray-700
              hover:shadow-xl
              active:scale-95
              flex items-center justify-center
              transition-all duration-200
              animate-scale-in
            "
                        title="Open dashboard"
                        style={{ animationDelay: '0.05s' }}
                    >
                        <LayoutGrid className="w-5 h-5" />
                    </button>

                    {/* Settings Button */}
                    <button
                        onClick={() => {
                            onOpenSettings();
                            setIsExpanded(false);
                        }}
                        className="
              w-12 h-12 rounded-full
              bg-white dark:bg-gray-800
              text-gray-700 dark:text-gray-300
              shadow-lg border border-gray-200 dark:border-gray-700
              hover:bg-gray-50 dark:hover:bg-gray-700
              hover:shadow-xl
              active:scale-95
              flex items-center justify-center
              transition-all duration-200
              animate-scale-in
            "
                        title="Settings"
                        style={{ animationDelay: '0.1s' }}
                    >
                        <Settings className="w-5 h-5" />
                    </button>
                </>
            )}
        </div>
    );
}

export default FloatingActionButton;
