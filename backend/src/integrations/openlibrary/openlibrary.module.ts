import { Module } from '@nestjs/common';
import { IsbnLookup } from './isbn-lookup';
import { OpenLibraryIsbnLookup } from './openlibrary-isbn-lookup';
@Module({
  providers: [{ provide: IsbnLookup, useClass: OpenLibraryIsbnLookup }],
  exports: [IsbnLookup],
})
export class OpenLibraryModule {}
