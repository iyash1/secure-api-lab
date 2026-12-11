import { useEffect, useState } from "react";
import { Alert, Descriptions, Drawer, Spin, Tag, Typography } from "antd";

import { ApiError, getBook } from "../../services/books";
import type { Book } from "../../types/book";

const { Text } = Typography;

interface BookDetailsDrawerProps {
  bookId: string | null;
  onClose: () => void;
}

interface BookRequestState {
  bookId: string;
  book: Book | null;
  loading: boolean;
  error: string | null;
}

// Convert API errors into a readable message for the drawer.
function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (typeof error.detail === "string") {
      return error.detail;
    }

    if (Array.isArray(error.detail)) {
      return error.detail
        .map((item: unknown) => {
          if (
            typeof item === "object" &&
            item !== null &&
            "msg" in item &&
            typeof item.msg === "string"
          ) {
            return item.msg;
          }

          return "Invalid input.";
        })
        .join(" ");
    }

    return error.message;
  }

  return error instanceof Error
    ? error.message
    : "An unexpected error occurred.";
}

function BookDetailsDrawer({ bookId, onClose }: BookDetailsDrawerProps) {
  const [request, setRequest] = useState<BookRequestState | null>(null);

  // Fetch details whenever the selected book changes.
  useEffect(() => {
    if (!bookId) {
      setRequest(null);
      return;
    }

    const controller = new AbortController();

    setRequest({
      bookId,
      book: null,
      loading: true,
      error: null,
    });

    async function fetchBook() {
      try {
        const response = await getBook(bookId);

        if (!controller.signal.aborted) {
          setRequest({
            bookId,
            book: response,
            loading: false,
            error: null,
          });
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setRequest({
          bookId,
          book: null,
          loading: false,
          error: getErrorMessage(error),
        });
      }
    }

    void fetchBook();

    // Ignore results from requests belonging to an old selection.
    return () => controller.abort();
  }, [bookId]);

  // Never display data from a previously selected book.
  const currentRequest = request?.bookId === bookId ? request : null;

  const loading =
    bookId !== null && (currentRequest === null || currentRequest.loading);

  const book = currentRequest?.book ?? null;
  const error = currentRequest?.error ?? null;

  return (
    <Drawer
      title="Book Details"
      open={bookId !== null}
      onClose={onClose}
      size="large"
    >
      {loading && (
        <div style={{ textAlign: "center", padding: 32 }}>
          <Spin description="Loading book details..." />
        </div>
      )}

      {error && (
        <Alert
          type="error"
          showIcon
          message="Unable to retrieve book"
          description={error}
        />
      )}

      {book && !loading && (
        <Descriptions bordered column={1} size="middle">
          <Descriptions.Item label="Title">
            <Text strong>{book.title}</Text>
          </Descriptions.Item>

          <Descriptions.Item label="Authors">
            {book.authors.join(", ")}
          </Descriptions.Item>

          <Descriptions.Item label="ISBN">
            {book.isbn ? (
              <Text code>{book.isbn}</Text>
            ) : (
              <Tag>Not available</Tag>
            )}
          </Descriptions.Item>

          <Descriptions.Item label="Publisher">
            {book.publisher ?? "—"}
          </Descriptions.Item>

          <Descriptions.Item label="Publication Date">
            {book.publication_date ?? "—"}
          </Descriptions.Item>

          <Descriptions.Item label="Book ID">
            <Text copyable code>
              {book.id}
            </Text>
          </Descriptions.Item>

          <Descriptions.Item label="Created At">
            {book.created_at}
          </Descriptions.Item>

          <Descriptions.Item label="Last Updated">
            {book.updated_at}
          </Descriptions.Item>
        </Descriptions>
      )}
    </Drawer>
  );
}

export default BookDetailsDrawer;
