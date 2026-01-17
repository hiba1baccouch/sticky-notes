/**
 * Custom React hooks for Sticky Notes
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import type { Position, Size, KeyboardShortcut } from '../types/types';
import { DEFAULT_SHORTCUTS } from '../types/types';
import { debounce, isBrowser } from '../utils/helpers';

/**
 * Hook for managing note position with drag support
 */
export function useNotePosition(
    initialPosition: Position,
    onPositionChange?: (position: Position) => void
) {
    const [position, setPosition] = useState<Position>(initialPosition);
    const [isDragging, setIsDragging] = useState(false);
    const dragOffset = useRef<Position>({ x: 0, y: 0 });

    const handleDragStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        setIsDragging(true);

        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

        dragOffset.current = {
            x: clientX - position.x,
            y: clientY - position.y,
        };
    }, [position]);

    const handleDrag = useCallback((e: MouseEvent | TouchEvent) => {
        if (!isDragging) return;

        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

        const newPosition = {
            x: clientX - dragOffset.current.x,
            y: clientY - dragOffset.current.y,
        };

        setPosition(newPosition);
    }, [isDragging]);

    const handleDragEnd = useCallback(() => {
        if (isDragging) {
            setIsDragging(false);
            onPositionChange?.(position);
        }
    }, [isDragging, position, onPositionChange]);

    useEffect(() => {
        if (isDragging) {
            window.addEventListener('mousemove', handleDrag);
            window.addEventListener('mouseup', handleDragEnd);
            window.addEventListener('touchmove', handleDrag);
            window.addEventListener('touchend', handleDragEnd);

            return () => {
                window.removeEventListener('mousemove', handleDrag);
                window.removeEventListener('mouseup', handleDragEnd);
                window.removeEventListener('touchmove', handleDrag);
                window.removeEventListener('touchend', handleDragEnd);
            };
        }
    }, [isDragging, handleDrag, handleDragEnd]);

    return {
        position,
        setPosition,
        isDragging,
        handleDragStart,
    };
}

/**
 * Hook for managing note resize
 */
export function useNoteResize(
    initialSize: Size,
    minSize: Size = { width: 150, height: 100 },
    onSizeChange?: (size: Size) => void
) {
    const [size, setSize] = useState<Size>(initialSize);
    const [isResizing, setIsResizing] = useState(false);
    const resizeStart = useRef<{ size: Size; x: number; y: number } | null>(null);

    const handleResizeStart = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsResizing(true);
        resizeStart.current = {
            size: { ...size },
            x: e.clientX,
            y: e.clientY,
        };
    }, [size]);

    const handleResize = useCallback((e: MouseEvent) => {
        if (!isResizing || !resizeStart.current) return;

        const deltaX = e.clientX - resizeStart.current.x;
        const deltaY = e.clientY - resizeStart.current.y;

        setSize({
            width: Math.max(minSize.width, resizeStart.current.size.width + deltaX),
            height: Math.max(minSize.height, resizeStart.current.size.height + deltaY),
        });
    }, [isResizing, minSize]);

    const handleResizeEnd = useCallback(() => {
        if (isResizing) {
            setIsResizing(false);
            resizeStart.current = null;
            onSizeChange?.(size);
        }
    }, [isResizing, size, onSizeChange]);

    useEffect(() => {
        if (isResizing) {
            window.addEventListener('mousemove', handleResize);
            window.addEventListener('mouseup', handleResizeEnd);

            return () => {
                window.removeEventListener('mousemove', handleResize);
                window.removeEventListener('mouseup', handleResizeEnd);
            };
        }
    }, [isResizing, handleResize, handleResizeEnd]);

    return {
        size,
        setSize,
        isResizing,
        handleResizeStart,
    };
}

/**
 * Hook for keyboard shortcuts
 */
export function useKeyboardShortcuts(
    shortcuts: KeyboardShortcut[] = DEFAULT_SHORTCUTS,
    handlers: Record<string, () => void>
) {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const shortcut = shortcuts.find(s => {
                const keyMatch = s.key.toLowerCase() === e.key.toLowerCase();
                const ctrlMatch = !s.ctrl || (e.ctrlKey || e.metaKey);
                const shiftMatch = !s.shift || e.shiftKey;
                const altMatch = !s.alt || e.altKey;
                return keyMatch && ctrlMatch && shiftMatch && altMatch;
            });

            if (shortcut && handlers[shortcut.action]) {
                e.preventDefault();
                handlers[shortcut.action]();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [shortcuts, handlers]);
}

/**
 * Hook for theme management
 */
export function useTheme(defaultTheme: 'light' | 'dark' | 'system' = 'system') {
    const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(defaultTheme);
    const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');

    useEffect(() => {
        if (!isBrowser()) return;

        const updateResolvedTheme = () => {
            if (theme === 'system') {
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                setResolvedTheme(prefersDark ? 'dark' : 'light');
            } else {
                setResolvedTheme(theme);
            }
        };

        updateResolvedTheme();

        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        mediaQuery.addEventListener('change', updateResolvedTheme);

        return () => mediaQuery.removeEventListener('change', updateResolvedTheme);
    }, [theme]);

    useEffect(() => {
        if (!isBrowser()) return;

        document.documentElement.classList.remove('light', 'dark');
        document.documentElement.classList.add(resolvedTheme);
    }, [resolvedTheme]);

    return {
        theme,
        setTheme,
        resolvedTheme,
        isDark: resolvedTheme === 'dark',
    };
}

/**
 * Hook for localStorage with SSR safety
 */
export function useLocalStorage<T>(
    key: string,
    initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
    const [storedValue, setStoredValue] = useState<T>(() => {
        if (!isBrowser()) return initialValue;

        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch {
            return initialValue;
        }
    });

    const setValue = useCallback((value: T | ((prev: T) => T)) => {
        setStoredValue(prev => {
            const newValue = value instanceof Function ? value(prev) : value;

            if (isBrowser()) {
                localStorage.setItem(key, JSON.stringify(newValue));
            }

            return newValue;
        });
    }, [key]);

    return [storedValue, setValue];
}

/**
 * Hook for auto-saving notes with debounce
 */
export function useAutoSave<T>(
    data: T,
    saveFunction: (data: T) => Promise<void>,
    delay: number = 1000
) {
    const [isSaving, setIsSaving] = useState(false);
    const [lastSaved, setLastSaved] = useState<Date | null>(null);
    const [error, setError] = useState<Error | null>(null);

    const debouncedSave = useCallback(
        debounce(async (dataToSave: T) => {
            setIsSaving(true);
            setError(null);

            try {
                await saveFunction(dataToSave);
                setLastSaved(new Date());
            } catch (err) {
                setError(err instanceof Error ? err : new Error('Save failed'));
            } finally {
                setIsSaving(false);
            }
        }, delay),
        [saveFunction, delay]
    );

    useEffect(() => {
        debouncedSave(data);
    }, [data, debouncedSave]);

    return { isSaving, lastSaved, error };
}

/**
 * Hook for detecting clicks outside an element
 */
export function useClickOutside(
    ref: React.RefObject<HTMLElement>,
    handler: () => void
) {
    useEffect(() => {
        const listener = (event: MouseEvent | TouchEvent) => {
            if (!ref.current || ref.current.contains(event.target as Node)) {
                return;
            }
            handler();
        };

        document.addEventListener('mousedown', listener);
        document.addEventListener('touchstart', listener);

        return () => {
            document.removeEventListener('mousedown', listener);
            document.removeEventListener('touchstart', listener);
        };
    }, [ref, handler]);
}

/**
 * Hook for window dimensions
 */
export function useWindowSize() {
    const [size, setSize] = useState<{ width: number; height: number }>({
        width: isBrowser() ? window.innerWidth : 1920,
        height: isBrowser() ? window.innerHeight : 1080,
    });

    useEffect(() => {
        if (!isBrowser()) return;

        const handleResize = debounce(() => {
            setSize({
                width: window.innerWidth,
                height: window.innerHeight,
            });
        }, 100);

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return size;
}
