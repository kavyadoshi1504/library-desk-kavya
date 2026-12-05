import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { promises as fs } from "fs";
import * as path from 'path';
import { ValidationError } from "../common/exceptions";
import { FileStorage } from "./file-storage";
@Injectable()
export class LocalDiskStorage extends FileStorage {
    private root: string;
    constructor(config: ConfigService) {
        super();
        this.root = path.resolve(config.get<string>('UPLOAD_DIR') ?? './uploads');
    }
    private file(key: string) {
        const p = path.resolve(this.root, key);
        if (!p.startsWith(this.root + path.sep)) throw new ValidationError('Bad storage key');
        return p;
    }
    async put(key: string, data: Buffer) {
        const p = this.file(key);
        await fs.mkdir(path.dirname(p), { recursive: true });
        await fs.writeFile(p, data);
    }
    async get(key: string) {
        try {
            return await fs.readFile(this.file(key));
        }
        catch (e) {
            if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
            throw e;
        }
    }
}