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
    } catch (error) {
      console.error('Storage set error:', error);
      throw new Error(`Failed to store ${key}`);
    }
  }

  // Enhanced get method with TTL checking
  get<T>(key: string, defaultValue?: T): T | undefined {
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

      return parsedItem.value;
    } catch (error) {
      console.error('Storage get error:', error);
      return defaultValue;
    }
  }

  // Remove item
  remove(key: string): void {
    localStorage.removeItem(this.prefix + key);
  }

  // Clear all app data
  clear(): void {
    const keys = Object.keys(localStorage).filter(key => key.startsWith(this.prefix));
    keys.forEach(key => localStorage.removeItem(key));
  }

  // Get storage usage
  getUsage(): { used: number; available: number; percentage: number } {
    let used = 0;
    const keys = Object.keys(localStorage).filter(key => key.startsWith(this.prefix));
    
    keys.forEach(key => {
      used += localStorage.getItem(key)?.length || 0;
    });

    const available = 5 * 1024 * 1024; // 5MB typical localStorage limit
    const percentage = (used / available) * 100;

    return { used, available, percentage };
  }

  // Backup data
  backup(): string {
    const data: Record<string, any> = {};
    const keys = Object.keys(localStorage).filter(key => key.startsWith(this.prefix));
    
    keys.forEach(key => {
      data[key.replace(this.prefix, '')] = this.get(key.replace(this.prefix, ''));
    });

    return JSON.stringify({
      version: '1.0',
      timestamp: Date.now(),
      data
    });
  }

  // Restore from backup
  restore(backupData: string): void {
    try {
      const backup = JSON.parse(backupData);
      
      if (backup.version !== '1.0') {
        throw new Error('Incompatible backup version');
      }

      // Clear existing data
      this.clear();

      // Restore data
      Object.entries(backup.data).forEach(([key, value]) => {
        this.set(key, value);
      });
    } catch (error) {
      console.error('Restore error:', error);
      throw new Error('Failed to restore backup');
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
      return atob(data);
    } catch {
      return null; // Return null if decryption fails
    }
  }

  // Migration support
  migrate(): void {
    const version = this.get('version', '0.0.0');
    
    if (version === '0.0.0') {
      // Migrate from old format to new format
      this.migrateFromV0();
      this.set('version', '1.0.0');
    }
  }

  private migrateFromV0(): void {
    // Handle migration from older versions
    console.log('Migrating storage from v0.0.0 to v1.0.0');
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