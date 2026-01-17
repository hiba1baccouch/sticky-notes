/**
 * Electron Main Process
 * Handles window creation, IPC, and system-level operations
 */

import { app, BrowserWindow, ipcMain, screen, Tray, Menu, nativeImage } from 'electron';
import { join } from 'path';
import { Database } from './database';

// Prevent garbage collection
let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let database: Database | null = null;

// Disable hardware acceleration for better compatibility
// app.disableHardwareAcceleration();

const isDev = !app.isPackaged;
const VITE_DEV_SERVER_URL = 'http://localhost:5173';

/**
 * Create the main application window
 */
function createWindow(): void {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize;

    mainWindow = new BrowserWindow({
        width: width,
        height: height,
        minWidth: 400,
        minHeight: 300,
        frame: false, // Frameless for custom titlebar
        transparent: true, // Enable transparency for notes
        backgroundColor: '#00000000',
        webPreferences: {
            preload: join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: false, // Required for better-sqlite3
        },
        show: false, // Don't show until ready
    });

    // Show window when ready
    mainWindow.once('ready-to-show', () => {
        mainWindow?.show();
    });

    // Load the app
    if (isDev && VITE_DEV_SERVER_URL) {
        mainWindow.loadURL(VITE_DEV_SERVER_URL);
        mainWindow.webContents.openDevTools({ mode: 'detach' });
    } else {
        mainWindow.loadFile(join(__dirname, '../dist/index.html'));
    }

    // Handle window close
    mainWindow.on('closed', () => {
        mainWindow = null;
    });

    // Prevent the window from closing, minimize to tray instead
    mainWindow.on('close', (event) => {
        if (!app.isQuitting) {
            event.preventDefault();
            mainWindow?.hide();
        }
    });
}

/**
 * Create system tray
 */
function createTray(): void {
    // Create a simple tray icon (you can replace with actual icon)
    const icon = nativeImage.createEmpty();

    tray = new Tray(icon);

    const contextMenu = Menu.buildFromTemplate([
        {
            label: 'Show Sticky Notes',
            click: () => mainWindow?.show()
        },
        {
            label: 'New Note',
            click: () => {
                mainWindow?.show();
                mainWindow?.webContents.send('create-note');
            }
        },
        { type: 'separator' },
        {
            label: 'Quit',
            click: () => {
                app.isQuitting = true;
                app.quit();
            }
        },
    ]);

    tray.setToolTip('Sticky Notes');
    tray.setContextMenu(contextMenu);

    tray.on('click', () => {
        if (mainWindow?.isVisible()) {
            mainWindow.hide();
        } else {
            mainWindow?.show();
        }
    });
}

/**
 * Setup IPC handlers for database operations
 */
function setupIpcHandlers(): void {
    // Initialize database
    database = new Database();

    // Notes CRUD
    ipcMain.handle('notes:getAll', async () => {
        return database?.getAllNotes() ?? [];
    });

    ipcMain.handle('notes:get', async (_, id: string) => {
        return database?.getNote(id) ?? null;
    });

    ipcMain.handle('notes:save', async (_, note: unknown) => {
        return database?.saveNote(note as Parameters<Database['saveNote']>[0]);
    });

    ipcMain.handle('notes:delete', async (_, id: string) => {
        return database?.deleteNote(id);
    });

    // Settings
    ipcMain.handle('settings:get', async () => {
        return database?.getSettings();
    });

    ipcMain.handle('settings:save', async (_, settings: unknown) => {
        return database?.saveSettings(settings as Parameters<Database['saveSettings']>[0]);
    });

    // Export/Import
    ipcMain.handle('data:export', async () => {
        return database?.exportAll();
    });

    ipcMain.handle('data:import', async (_, data: string) => {
        return database?.importAll(data);
    });

    // Window controls
    ipcMain.handle('window:minimize', () => {
        mainWindow?.minimize();
    });

    ipcMain.handle('window:maximize', () => {
        if (mainWindow?.isMaximized()) {
            mainWindow.unmaximize();
        } else {
            mainWindow?.maximize();
        }
    });

    ipcMain.handle('window:close', () => {
        mainWindow?.hide();
    });

    ipcMain.handle('window:setAlwaysOnTop', (_, value: boolean) => {
        mainWindow?.setAlwaysOnTop(value);
    });

    // Get screen dimensions
    ipcMain.handle('screen:getDimensions', () => {
        const displays = screen.getAllDisplays();
        return displays.map(display => ({
            id: display.id,
            bounds: display.bounds,
            workArea: display.workArea,
        }));
    });
}

// App lifecycle
app.whenReady().then(() => {
    createWindow();
    createTray();
    setupIpcHandlers();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('before-quit', () => {
    app.isQuitting = true;
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
});

// Extend app type for isQuitting property
declare module 'electron' {
    interface App {
        isQuitting?: boolean;
    }
}
