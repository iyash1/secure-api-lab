import { useEffect, useState } from "react";
import { Alert, Descriptions, Drawer, Spin, Tag, Typography } from "antd";

import { ApiError, getBook } from "../../services/books";
import type { Book } from "../../types/book";

const { Text } = Typography;

interface BookDetailsDrawerProps {
  bookId: string | null;
  onClose: () => void;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (typeof error.detail === "string") return error.detail;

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
          return "The server returned an invalid response.";
        })
        .join(" ");
    }

    return error.message;
  }

  return error instanceof Error
    ? error.message
    : "An unexpected error occurred while retrieving the book.";
}

interface BookDetailsContentProps {
  bookId: string;
}

// Each selected book gets a fresh child instance. Closing the Drawer
// unmounts this component, so stale data cannot leak into another selection.
function BookDetailsContent({ bookId }: BookDetailsContentProps) {
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function fetchBook() {
      try {
        const response = await getBook(bookId);
        if (isActive) setBook(response);
      } catch (requestError) {
        if (isActive) setError(getErrorMessage(requestError));
      }
    }

    void fetchBook();

    // getBook currently has no AbortSignal parameter. This guard prevents
    // a late response from updating state after this component unmounts.
    return () => {
      isActive = false;
    };
  }, [bookId]);

  if (error) {
    return (
      <Alert
        type="error"
        showIcon
        message="Unable to retrieve book"
        description={error}
      />
    );
  }

  if (!book) {
    return (
      <div style={{ textAlign: "center", padding: 32 }}>
        <Spin description="Loading book details..." />
      </div>
    );
  }

  return (
    <Descriptions bordered column={1} size="middle">
      <Descriptions.Item label="Title">
        <Text strong>{book.title}</Text>
      </Descriptions.Item>

      <Descriptions.Item label="Authors">
        {book.authors.length > 0 ? book.authors.join(", ") : "—"}
      </Descriptions.Item>

      <Descriptions.Item label="ISBN">
        {book.isbn ? <Text code>{book.isbn}</Text> : <Tag>Not available</Tag>}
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
  );
}

function BookDetailsDrawer({ bookId, onClose }: BookDetailsDrawerProps) {
  return (
    <Drawer
      title="Book Details"
      open={bookId !== null}
      onClose={onClose}
      size="large"
      destroyOnHidden
    >
      {bookId !== null && <BookDetailsContent key={bookId} bookId={bookId} />}
    </Drawer>
  );
}

export default BookDetailsDrawer;
