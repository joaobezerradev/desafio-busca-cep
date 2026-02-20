import { ICacheManager, CacheSetParams } from '../../domain/cache';
interface Entry {
    value: unknown;
    expiresAt: number | null;
}
export class InMemoryCacheManager implements ICacheManager {
    private readonly store = new Map<string, Entry>();
    async get<T>(key: string): Promise<T | null> {
        const entry = this.store.get(key);
        if (!entry) return null;
        if (entry.expiresAt !== null && Date.now() > entry.expiresAt) {
            this.store.delete(key);
            return null;
        }
        return entry.value as T;
    }
    async set(params: CacheSetParams): Promise<void> {
        const expiresAt =
            params.ttlMs != null ? Date.now() + params.ttlMs : null;
        this.store.set(params.key, { value: params.value, expiresAt });
    }
}
