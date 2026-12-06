import { Injectable } from "@nestjs/common";
import { IsbnInfo, IsbnLookup } from "./isbn-lookup";
@Injectable()
export class FakeIsbnLookup extends IsbnLookup {
    private books: Record<string, IsbnInfo> = { '9780134685991': { title: 'Effective Java', authors: ['Joshua Bloch'] } };
    async find(isbn: string) {
        return this.books[isbn] ?? null;
    }
}