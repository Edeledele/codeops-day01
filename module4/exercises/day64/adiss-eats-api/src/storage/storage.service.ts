
export const STORAGE_SERVICE = 'STORAGE_SERVICE';

export interface StorageService {
  save(key: string, buffer: Buffer): Promise<void>;
  delete(key: string): Promise<void>;
}
