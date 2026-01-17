/**
 * Encryption utilities using AES-256
 * Provides secure encryption/decryption for note data
 */

import CryptoJS from 'crypto-js';

/** Default encryption key (should be replaced with user-provided or auto-generated) */
const DEFAULT_KEY_LENGTH = 32;

/**
 * Encryption adapter implementation using CryptoJS
 */
export class EncryptionService {
    private key: string;

    constructor(key?: string) {
        this.key = key || this.generateKey();
    }

    /**
     * Generate a cryptographically secure random key
     */
    generateKey(): string {
        const randomBytes = CryptoJS.lib.WordArray.random(DEFAULT_KEY_LENGTH);
        return randomBytes.toString(CryptoJS.enc.Hex);
    }

    /**
     * Set the encryption key
     */
    setKey(key: string): void {
        this.key = key;
    }

    /**
     * Get the current encryption key
     */
    getKey(): string {
        return this.key;
    }

    /**
     * Encrypt data using AES-256
     * @param data - Plain text data to encrypt
     * @returns Encrypted string
     */
    encrypt(data: string): string {
        if (!data) return '';

        try {
            const encrypted = CryptoJS.AES.encrypt(data, this.key, {
                mode: CryptoJS.mode.CBC,
                padding: CryptoJS.pad.Pkcs7,
            });
            return encrypted.toString();
        } catch (error) {
            console.error('Encryption failed:', error);
            throw new Error('Failed to encrypt data');
        }
    }

    /**
     * Decrypt data using AES-256
     * @param encryptedData - Encrypted string to decrypt
     * @returns Decrypted plain text
     */
    decrypt(encryptedData: string): string {
        if (!encryptedData) return '';

        try {
            const decrypted = CryptoJS.AES.decrypt(encryptedData, this.key, {
                mode: CryptoJS.mode.CBC,
                padding: CryptoJS.pad.Pkcs7,
            });
            return decrypted.toString(CryptoJS.enc.Utf8);
        } catch (error) {
            console.error('Decryption failed:', error);
            throw new Error('Failed to decrypt data. Invalid key or corrupted data.');
        }
    }

    /**
     * Encrypt an object (serializes to JSON first)
     */
    encryptObject<T>(obj: T): string {
        const json = JSON.stringify(obj);
        return this.encrypt(json);
    }

    /**
     * Decrypt to an object
     */
    decryptObject<T>(encryptedData: string): T {
        const json = this.decrypt(encryptedData);
        return JSON.parse(json) as T;
    }

    /**
     * Hash a string using SHA-256 (for password hashing)
     */
    hash(data: string): string {
        return CryptoJS.SHA256(data).toString(CryptoJS.enc.Hex);
    }

    /**
     * Derive a key from a password using PBKDF2
     */
    deriveKeyFromPassword(password: string, salt?: string): string {
        const actualSalt = salt || CryptoJS.lib.WordArray.random(16).toString();
        const key = CryptoJS.PBKDF2(password, actualSalt, {
            keySize: 256 / 32,
            iterations: 10000,
        });
        return key.toString(CryptoJS.enc.Hex);
    }
}

/** Singleton instance for easy access */
let encryptionInstance: EncryptionService | null = null;

/**
 * Get or create the encryption service instance
 */
export function getEncryptionService(key?: string): EncryptionService {
    if (!encryptionInstance) {
        encryptionInstance = new EncryptionService(key);
    } else if (key) {
        encryptionInstance.setKey(key);
    }
    return encryptionInstance;
}

/**
 * Quick encrypt function
 */
export function encrypt(data: string, key?: string): string {
    return getEncryptionService(key).encrypt(data);
}

/**
 * Quick decrypt function
 */
export function decrypt(data: string, key?: string): string {
    return getEncryptionService(key).decrypt(data);
}

export default EncryptionService;
