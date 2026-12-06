export interface IsbnInfo {
  title: string;
  authors: string[];
}
export abstract class IsbnLookup {
  abstract find(isbn: string): Promise<IsbnInfo | null>;
}
