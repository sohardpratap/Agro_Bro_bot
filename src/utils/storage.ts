// Enhanced storage management for production system
export interface StorageOptions {
  encrypt?: boolean;
  compress?: boolean;
  ttl?: number; // Time to live in milliseconds
}

export class StorageManager {
  private static instance: StorageManager;
  private readonly prefix = 'agro-buddy-';

  static getInstance(): StorageManager {
    if (!StorageManager.instance) {
      StorageManager.instance = new StorageManager();
    }
    return StorageManager.instance;
  }

  // Enhanced set method with options
  set<T>(key: string, value: T, options: StorageOptions = {}): void {
    if (!key || typeof key !== 'string') {
      throw new Error('Storage key must be a non-empty string');
    }
    
    try {
      const item = {
        value,
        timestamp: Date.now(),
        ttl: options.ttl,
        version: '1.0'
      };

      let serialized = JSON.stringify(item);
      
      if (options.compress) {
        serialized = this.compress(serialized);
      }

      if (options.encrypt) {
        serialized = this.encrypt(serialized);
      }

      localStorage.setItem(this.prefix + key, serialized);
      
      // Verify storage was successful
      const stored = localStorage.getItem(this.prefix + key);
      if (!stored) {
        throw new Error('Failed to store data - storage quota may be exceeded');
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        throw new Error('Storage quota exceeded. Please clear some data.');
      }
      console.error('Storage set error:', error);
      throw new Error(`Failed to store ${key}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Enhanced get method with TTL checking
  get<T>(key: string, defaultValue?: T): T | undefined {
    if (!key || typeof key !== 'string') {
      console.warn('Storage key must be a non-empty string');
      return defaultValue;
    }
    
    try {
      let item = localStorage.getItem(this.prefix + key);
      if (!item) return defaultValue;

      let parsedItem;
      
      // Try to parse as JSON first (new format)
      try {
        parsedItem = JSON.parse(item);
      } catch {
        // If JSON parsing fails, try to decrypt (legacy encrypted format)
        const decrypted = this.decrypt(item);
        if (decrypted === null) {
          // If decryption also fails, return default value
          console.warn(`Failed to parse stored data for key: ${key}`);
          return defaultValue;
        }
        
        try {
          parsedItem = JSON.parse(decrypted);
        } catch {
          // If decrypted data is also not valid JSON, return default value
          console.warn(`Failed to parse decrypted data for key: ${key}`);
          return defaultValue;
        }
      }

      // Check TTL
      if (parsedItem.ttl && Date.now() - parsedItem.timestamp > parsedItem.ttl) {
        this.remove(key);
        return defaultValue;
      }

      // Validate data structure
      if (typeof parsedItem !== 'object' || parsedItem === null || !('value' in parsedItem)) {
        console.warn(`Invalid data structure for key: ${key}`);
        return defaultValue;
      }

      return parsedItem.value;
    } catch (error) {
      console.error('Storage get error:', error);
      return defaultValue;
    }
  }

  // Remove item
  remove(key: string): void {
    if (!key || typeof key !== 'string') {
      console.warn('Storage key must be a non-empty string');
      return;
    }
    
    try {
      localStorage.removeItem(this.prefix + key);
    } catch (error) {
      console.error('Storage remove error:', error);
    }
  }

  // Clear all app data
  clear(): void {
    try {
      const keys = Object.keys(localStorage).filter(key => key.startsWith(this.prefix));
      keys.forEach(key => {
        try {
          localStorage.removeItem(key);
        } catch (error) {
          console.error(`Error removing key ${key}:`, error);
        }
      });
    } catch (error) {
      console.error('Storage clear error:', error);
    }
  }

  // Get storage usage
  getUsage(): { used: number; available: number; percentage: number } {
    try {
      let used = 0;
      const keys = Object.keys(localStorage).filter(key => key.startsWith(this.prefix));
      
      keys.forEach(key => {
        const item = localStorage.getItem(key);
        used += item ? item.length : 0;
      });

      const available = 5 * 1024 * 1024; // 5MB typical localStorage limit
      const percentage = Math.min((used / available) * 100, 100);

      return { used, available, percentage };
    } catch (error) {
      console.error('Storage usage calculation error:', error);
      return { used: 0, available: 5 * 1024 * 1024, percentage: 0 };
    }
  }

  // Backup data
  backup(): string {
    try {
      const data: Record<string, any> = {};
      const keys = Object.keys(localStorage).filter(key => key.startsWith(this.prefix));
      
      keys.forEach(key => {
        try {
          const cleanKey = key.replace(this.prefix, '');
          const value = this.get(cleanKey);
          if (value !== undefined) {
            data[cleanKey] = value;
          }
        } catch (error) {
          console.error(`Error backing up key ${key}:`, error);
        }
      });

      return JSON.stringify({
        version: '1.0',
        timestamp: Date.now(),
        data
      });
    } catch (error) {
      console.error('Backup error:', error);
      throw new Error('Failed to create backup');
    }
  }

  // Restore from backup
  restore(backupData: string): void {
    if (!backupData || typeof backupData !== 'string') {
      throw new Error('Invalid backup data');
    }
    
    try {
      const backup = JSON.parse(backupData);
      
      if (!backup || typeof backup !== 'object') {
        throw new Error('Invalid backup format');
      }
      
      if (backup.version !== '1.0') {
        throw new Error('Incompatible backup version');
      }

      if (!backup.data || typeof backup.data !== 'object') {
        throw new Error('Invalid backup data structure');
      }

      // Clear existing data
      this.clear();

      // Restore data
      Object.entries(backup.data).forEach(([key, value]) => {
        try {
          this.set(key, value);
        } catch (error) {
          console.error(`Error restoring key ${key}:`, error);
        }
      });
    } catch (error) {
      console.error('Restore error:', error);
      throw new Error(`Failed to restore backup: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Simple compression (in production, use a proper compression library)
  private compress(data: string): string {
    // Placeholder for compression logic
    return data;
  }

  // Simple encryption (in production, use proper encryption)
  private encrypt(data: string): string {
    // Placeholder for encryption logic
    return btoa(data);
  }

  private decrypt(data: string): string {
    try {
      if (!data || typeof data !== 'string') {
        return null;
      }
      return atob(data);
    } catch (error) {
      console.warn('Decryption failed:', error);
      return null; // Return null if decryption fails
    }
  }

  // Migration support
  migrate(): void {
    try {
      const version = this.get('version', '0.0.0');
      
      if (version === '0.0.0') {
        // Migrate from old format to new format
        this.migrateFromV0();
        this.set('version', '1.0.0');
      }
    } catch (error) {
      console.error('Migration error:', error);
      throw new Error('Storage migration failed');
    }
  }

  private migrateFromV0(): void {
    try {
      // Handle migration from older versions
      console.log('Migrating storage from v0.0.0 to v1.0.0');
      
      // Add any specific migration logic here
      // For now, just log the migration
    } catch (error) {
      console.error('Migration from v0.0.0 failed:', error);
      throw error;
    }
  }
}

// Utility functions
export const storage = StorageManager.getInstance();

export const saveConversations = (conversations: any[]) => {
  storage.set('conversations', conversations, { compress: true });
};

export const loadConversations = () => {
  return storage.get('conversations', []);
};

export const saveSettings = (settings: any) => {
  storage.set('settings', settings);
};

export const loadSettings = () => {
  return storage.get('settings', {
    theme: 'light',
    language: 'en',
    notifications: true,
    autoSave: true,
    responseLength: 'medium'
  });
};