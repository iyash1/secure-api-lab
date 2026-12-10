import type { BookListParams, BookListResponse, Book, BookCreate, BookUpdate } from "../types/book";

// Base URL is relative because Vite handles the development proxy.
const API_BASE_URL = "/api/v1";

// Represents an HTTP error returned by the backend.
export class ApiError extends Error {
  // Explicitly declare the properties.
  readonly status: number;
  readonly detail?: unknown;

  constructor(message: string, status: number, detail?: unknown) {
    super(message);

    // Assign constructor arguments to the class properties.
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

/*
 * Fetches the paginated book collection from FastAPI.
 *
 * Supports:
 * - Page number
 * - Page size
 * - Title/ISBN search
 * - Author filtering
 */
export async function getBooks(
  params: BookListParams = {},
  signal?: AbortSignal,
): Promise<BookListResponse> {
  // Build the URL query parameters.
  const queryParams = new URLSearchParams();

  queryParams.set("page", String(params.page ?? 1));
  queryParams.set("page_size", String(params.page_size ?? 20));

  if (params.search?.trim()) {
    queryParams.set("search", params.search.trim());
  }

  if (params.author?.trim()) {
    queryParams.set("author", params.author.trim());
  }

  const url = `${API_BASE_URL}/books?${queryParams.toString()}`;

  // Send the GET request to FastAPI.
  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    signal,
  });

  // Handle unsuccessful HTTP responses.
  if (!response.ok) {
    let detail: unknown;

    try {
      const errorBody: unknown = await response.json();

      if (
        typeof errorBody === "object" &&
        errorBody !== null &&
        "detail" in errorBody
      ) {
        detail = errorBody.detail;
      }
    } catch {
      // The server may return an empty or non-JSON error response.
    }

    const message =
      typeof detail === "string"
        ? detail
        : `Request failed with status ${response.status}`;

    throw new ApiError(message, response.status, detail);
  }

  // Convert the JSON response into our TypeScript response type.
  return (await response.json()) as BookListResponse;
}


/*
 * Creates a new book through POST /api/v1/books.
 *
 * Returns the created book, including its server-generated UUID
 * and timestamps.
 */
export async function createBook(payload: BookCreate): Promise<Book> {
  const response = await fetch(`${API_BASE_URL}/books`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    let detail: unknown

    try {
      const errorBody: unknown = await response.json()

      if (
        typeof errorBody === 'object' &&
        errorBody !== null &&
        'detail' in errorBody
      ) {
        detail = errorBody.detail
      }
    } catch {
      // The backend may return a response without a JSON body.
    }

    const message =
      typeof detail === 'string'
        ? detail
        : `Request failed with status ${response.status}`

    throw new ApiError(message, response.status, detail)
  }

  return (await response.json()) as Book
}


/*
 * Retrieves an individual book using its UUID.
 *
 * GET /api/v1/books/{book_id}
 */
export async function getBook(bookId: string): Promise<Book> {
  const response = await fetch(
    `${API_BASE_URL}/books/${encodeURIComponent(bookId)}`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    },
  )

  if (!response.ok) {
    let detail: unknown

    try {
      const errorBody: unknown = await response.json()

      if (
        typeof errorBody === 'object' &&
        errorBody !== null &&
        'detail' in errorBody
      ) {
        detail = errorBody.detail
      }
    } catch {
      // The response may not contain JSON.
    }

    const message =
      typeof detail === 'string'
        ? detail
        : `Request failed with status ${response.status}`

    throw new ApiError(message, response.status, detail)
  }

  return (await response.json()) as Book
}


/*
 * Partially updates an existing book.
 *
 * PATCH /api/v1/books/{book_id}
 *
 * Only supplied properties are updated.
 */
export async function updateBook(
  bookId: string,
  payload: BookUpdate,
): Promise<Book> {
  const response = await fetch(
    `${API_BASE_URL}/books/${encodeURIComponent(bookId)}`,
    {
      method: 'PATCH',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    },
  )

  if (!response.ok) {
    let detail: unknown

    try {
      const errorBody: unknown = await response.json()

      if (
        typeof errorBody === 'object' &&
        errorBody !== null &&
        'detail' in errorBody
      ) {
        detail = errorBody.detail
      }
    } catch {
      // The backend may return an empty or non-JSON response.
    }

    const message =
      typeof detail === 'string'
        ? detail
        : `Request failed with status ${response.status}`

    throw new ApiError(message, response.status, detail)
  }

  return (await response.json()) as Book
}


// Delete a book by its UUID.
//
// The backend returns HTTP 204 (No Content) when deletion succeeds.
// Therefore, we deliberately do not parse a JSON response on success.
export async function deleteBook(bookId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/books/${bookId}`, {
    method: 'DELETE',
  })

  // A 204 response has no body. Any non-2xx response is an error.
  if (!response.ok) {
    let detail: unknown

    try {
      const errorBody = await response.json()
      detail = errorBody.detail
    } catch {
      // The response may not contain valid JSON.
      detail = undefined
    }

    throw new ApiError(
      typeof detail === 'string'
        ? detail
        : `Failed to delete book (HTTP ${response.status})`,
      response.status,
      detail,
    )
  }

  // No return value: successful DELETE requests return 204 No Content.
}
