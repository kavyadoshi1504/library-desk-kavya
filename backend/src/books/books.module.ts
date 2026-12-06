import { Module } from '@nestjs/common';
import { BooksController } from './books.controller';
import { BooksService } from './books.service';
import { OpenLibraryModule } from '../integrations/openlibrary/openlibrary.module';
import { StorageModule } from '../storage/storage.module';
@Module({
  controllers: [BooksController],
  providers: [BooksService],
  exports: [BooksService],
  imports: [OpenLibraryModule, StorageModule],
})
export class BooksModule {}
