/**
 * Electron Preload Script
 * Exposes safe APIs to the renderer process
 */

import { contextBridge, ipcRenderer } from 'electron';

// Type definitions for exposed API
export interface ElectronAPI {
    // Notes
    notes: {
        getAll: () => Promise<unknown[]>;
        get: (id: string) => Promise<unknown | null>;
        save: (note: unknown) => Promise<void>;
        delete: (id: string) => Promise<void>;
    };
    // Settings
    settings: {
        get: () => Promise<unknown>;
        save: (settings: unknown) => Promise<void>;
    };
    // Data import/export
    data: {
        export: () => Promise<string>;
        import: (data: string) => Promise<void>;
    };
    // Window controls
    window: {
        minimize: () => Promise<void>;
        maximize: () => Promise<void>;
        close: () => Promise<void>;
        setAlwaysOnTop: (value: boolean) => Promise<void>;
    };
    // Screen info
    screen: {
        getDimensions: () => Promise<Array<{
            id: number;
            bounds: { x: number; y: number; width: number; height: number };
            workArea: { x: number; y: number; width: number; height: number };
        }>>;
    };
    // Events
    on: (channel: string, callback: (...args: unknown[]) => void) => void;
    off: (channel: string, callback: (...args: unknown[]) => void) => void;
}

// Expose protected methods to renderer
contextBridge.exposeInMainWorld('electron', {
    // Notes API
    notes: {
        getAll: () => ipcRenderer.invoke('notes:getAll'),
        get: (id: string) => ipcRenderer.invoke('notes:get', id),
        save: (note: unknown) => ipcRenderer.invoke('notes:save', note),
        delete: (id: string) => ipcRenderer.invoke('notes:delete', id),
    },

    // Settings API
    settings: {
        get: () => ipcRenderer.invoke('settings:get'),
        save: (settings: unknown) => ipcRenderer.invoke('settings:save', settings),
    },

    // Data import/export API
    data: {
        export: () => ipcRenderer.invoke('data:export'),
        import: (data: string) => ipcRenderer.invoke('data:import', data),
    },

    // Window controls API
    window: {
        minimize: () => ipcRenderer.invoke('window:minimize'),
        maximize: () => ipcRenderer.invoke('window:maximize'),
        close: () => ipcRenderer.invoke('window:close'),
        setAlwaysOnTop: (value: boolean) => ipcRenderer.invoke('window:setAlwaysOnTop', value),
    },

    // Screen API
    screen: {
        getDimensions: () => ipcRenderer.invoke('screen:getDimensions'),
    },

    // Event listeners
    on: (channel: string, callback: (...args: unknown[]) => void) => {
        const subscription = (_event: Electron.IpcRendererEvent, ...args: unknown[]) => callback(...args);
        ipcRenderer.on(channel, subscription);
    },
    off: (channel: string, callback: (...args: unknown[]) => void) => {
        ipcRenderer.removeListener(channel, callback as () => void);
    },
} as ElectronAPI);

// Declare global type
declare global {
    interface Window {
        electron: ElectronAPI;
    }
}
