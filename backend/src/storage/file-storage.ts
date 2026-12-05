export abstract class FileStorage {
    abstract put(key: string, data: Buffer): Promise<void>;
    abstract get(key: string): Promise<Buffer | null>;
}