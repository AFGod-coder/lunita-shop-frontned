export class StorageUtils {
    static getItem(key: string): string | null {
      try {
        const item = localStorage.getItem(key);
        return item === 'undefined' || item === 'null' ? null : item;
      } catch (error) {
        console.error(`Error getting item ${key} from localStorage:`, error);
        return null;
      }
    }
  
    static getJsonItem<T>(key: string): T | null {
      try {
        const item = this.getItem(key);
        return item ? JSON.parse(item) : null;
      } catch (error) {
        console.error(`Error parsing JSON item ${key}:`, error);
        return null;
      }
    }
  
    static setItem(key: string, value: any): void {
      try {
        if (value === undefined || value === null) {
          localStorage.removeItem(key);
        } else {
          localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
        }
      } catch (error) {
        console.error(`Error setting item ${key} in localStorage:`, error);
      }
    }
  
    static removeItem(key: string): void {
      try {
        localStorage.removeItem(key);
      } catch (error) {
        console.error(`Error removing item ${key} from localStorage:`, error);
      }
    }
  
    static clear(): void {
      try {
        localStorage.clear();
      } catch (error) {
        console.error('Error clearing localStorage:', error);
      }
    }
  }