import { Injectable, Logger } from "@nestjs/common";
import { UpstreamError } from "../../common/exceptions";
import { SettingService } from "../../settings/settings.service";
import { IsbnInfo, IsbnLookup } from "./isbn-lookup";
type Olbook = { title: string, authors?: { name: string }[] };
@Injectable()
export class OpenLibraryIsbnLookup extends IsbnLookup {
    private log = new Logger('OpenLibrary');
    constructor(private settings: SettingService) {
        super();
    }
    async find(isbn: string): Promise<IsbnInfo | null> {
        const timeout = await this.settings.getNumber('openlibrary_timeout_ms');
        const retries = await this.settings.getNumber('openlibrary_retries');
        const backoff = await this.settings.getNumber('openlibrary_backoff_ms');
        const url = `https://openlibrary.org/api/books?bibkeys=ISBN:${encodeURIComponent(isbn)}&format=json&jscmd=data`;
        for (let attempt = 0; attempt <= retries; attempt++) {
            try {
                const res = await fetch(url, { signal: AbortSignal.timeout(timeout) });
                if(!res.ok) throw new Error(`status ${res.status}`);
                const body = (await res.json()) as Record<string, Olbook>;
                const hit = body[`ISBN:${isbn}`];
                return hit ? { title: hit.title, authors: (hit.authors ?? []).map((a) => a.name) } : null;
            }
            catch (e) {
                this.log.warn(`attempt ${attempt + 1} failed: ${(e as Error).message}`);
                if ( attempt < retries) await new Promise((r) => setTimeout(r, backoff * 2 ** attempt));
            }
        }
        throw new UpstreamError('ISBN lookup is unavailable, try again later');
    }
}