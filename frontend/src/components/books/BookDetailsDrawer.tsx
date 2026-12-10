import { useEffect, useState } from "react";
import { Alert, Descriptions, Drawer, Spin, Tag, Typography } from "antd";

import { ApiError, getBook } from "../../services/books";
import type { Book } from "../../types/book";

const { Text } = Typography;

interface BookDetailsDrawerProps {
  bookId: string | null;
  onClose: () => void;
}

function BookDetailsDrawer({ bookId, onClose }: BookDetailsDrawerProps) {
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookId) {
      setBook(null);
      setError(null);
      return;
    }

    const controller = new AbortController();

    async function fetchBook() {
      setLoading(true);
      setError(null);
      setBook(null);

      try {
        const response = await getBook(bookId);

        if (!controller.signal.aborted) {
          setBook(response);
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        if (!controller.signal.aborted) {
          setError(
            err instanceof ApiError
              ? err.message
              : err instanceof Error
                ? err.message
                : "An unexpected error occurred.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBook();

    // Cancel the request if another book is selected or the Drawer closes.
    return () => controller.abort();
  }, [bookId]);

  return (
    <Drawer
      title="Book Details"
      open={bookId !== null}
      onClose={onClose}
      width={520}
    >
      {loading && <Spin tip="Loading book details..." />}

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
