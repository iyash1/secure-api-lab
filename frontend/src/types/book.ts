/*
 * Represents an individual book returned by the FastAPI backend.
 *
 * Property names intentionally match the backend JSON response.
 * Dates are strings because JSON does not have a native date type.
 */
export interface Book {
  id: string;
  isbn: string | null;
  title: string;
  authors: string[];
  publisher: string | null;
  publication_date: string | null;
  created_at: string;
  updated_at: string;
}

/*
 * Represents the paginated response from GET /api/v1/books.
 */
export interface BookListResponse {
  items: Book[];
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

/*
 * Query parameters supported by the list endpoint.
 */
export interface BookListParams {
  page?: number;
  page_size?: number;
  search?: string;
  author?: string;
}


/*
 * Represents the request body accepted by POST /api/v1/books.
 * Optional fields can be omitted or explicitly set to null.
 */
export interface BookCreate {
  title: string
  authors: string[]
  isbn?: string | null
  publisher?: string | null
  publication_date?: string | null
}


/*
 * Represents a partial update request accepted by PATCH /api/v1/books/{id}.
 *
 * Omitted properties remain unchanged.
 * Explicit null values clear nullable backend fields.
 */
export interface BookUpdate {
  title?: string
  authors?: string[]
  isbn?: string | null
  publisher?: string | null
  publication_date?: string | null
}

