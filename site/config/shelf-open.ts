import { shelfOpen } from './published.ts';

/**
 * Whether the shelf has a book to show. Nobody sets it: `npm run codegen` reads the books and writes the answer.
 * This is all that browser code learns while the shelf is closed. The private preview counts as open.
 */
export const shelfIsOpen: boolean = shelfOpen || process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_SHELF_PREVIEW === 'yes';
