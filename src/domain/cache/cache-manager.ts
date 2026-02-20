export type CacheSetParams = {
    key: string;
    value: unknown;
    ttlMs?: number;
};
export interface ICacheManager {
    get<T>(key: string): Promise<T | null>;
    set(params: CacheSetParams): Promise<void>;
}
