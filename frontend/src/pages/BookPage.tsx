import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Input,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
  Popconfirm
} from "antd";
import { ReloadOutlined, SearchOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import type { TableColumnsType, TablePaginationConfig } from "antd";

import { ApiError, getBooks, deleteBook } from "../services/books";
import type { Book } from "../types/book";
import CreateBookModal from "../components/books/CreateBookModal";
import BookDetailsDrawer from "../components/books/BookDetailsDrawer";
import EditBookModal from "../components/books/EditBookModal";

const { Title, Text } = Typography;

// Defines the columns displayed in the books table.
function getBookColumns(
  onView: (bookId: string) => void,
  onEdit: (bookId: string) => void,
  onDelete: (bookId: string) => void,
): TableColumnsType<Book> {
  return [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      width: "25%",
      render: (title: string) => <Text strong>{title}</Text>,
    },
    {
      title: "Author(s)",
      dataIndex: "authors",
      key: "authors",
      width: "22%",
      render: (authors: string[]) => authors.join(", "),
    },
    {
      title: "ISBN",
      dataIndex: "isbn",
      key: "isbn",
      width: "17%",
      render: (isbn: string | null) =>
        isbn ? <Text code>{isbn}</Text> : <Tag>Not available</Tag>,
    },
    {
      title: "Publisher",
      dataIndex: "publisher",
      key: "publisher",
      width: "18%",
      render: (publisher: string | null) => publisher ?? "—",
    },
    {
      title: "Publication Date",
      dataIndex: "publication_date",
      key: "publication_date",
      width: "18%",
      render: (date: string | null) => date ?? "—",
    },

    {
      title: "Actions",
      key: "actions",
      render: (_: unknown, record: Book) => (
        <Space>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => onView(record.id)}
          >
            View
          </Button>

          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => onEdit(record.id)}
          >
            Edit
          </Button>

          <Popconfirm
            title="Delete this book?"
            description={`Are you sure you want to delete "${record.title}"?`}
            onConfirm={() => onDelete(record.id)}
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];
}

function BooksPage() {
  // Records returned by the backend for the current page.
  const [books, setBooks] = useState<Book[]>([]);

  // Controls whether the Create Book modal is visible.
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // Server-side pagination state.
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [total, setTotal] = useState(0);

  // Search input and applied search filters.
  const [searchInput, setSearchInput] = useState("");
  const [authorInput, setAuthorInput] = useState("");
  const [search, setSearch] = useState("");
  const [author, setAuthor] = useState("");

  // Request status.
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Holds the UUID of the book currently being viewed.
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  // Holds the UUID of the book currently being edited.
  const [editingBookId, setEditingBookId] = useState<string | null>(null);

  // Delete a book and refresh the dashboard after success.
  const handleDelete = async (bookId: string) => {
    try {
      await deleteBook(bookId);

      message.success("Book deleted successfully");

      // Re-fetch the current page so the table reflects the deletion.
      setRefreshKey((current) => current + 1);
    } catch (error) {
      console.error("Failed to delete book:", error);

      if (error instanceof ApiError) {
        message.error(error.message);
      } else {
        message.error("Something went wrong while deleting the book");
      }
    }
  };
  
  // Generate table columns with access to the View action handler.
  const columns = getBookColumns(
    setSelectedBookId,
    setEditingBookId,
    handleDelete,
  );

  /*
   * Fetch books whenever the page, page size or filters change.
   *
   * AbortController cancels an outdated request if the user
   * changes the filters or navigates before it completes.
   */
  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      setLoading(true);
      setError(null);

      try {
        const response = await getBooks(
          {
            page,
            page_size: pageSize,
            search: search || undefined,
            author: author || undefined,
          },
          controller.signal,
        );

        setBooks(response.items);
        setTotal(response.total);
      } catch (err) {
        // Ignore requests cancelled by a newer request.
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        // Display a useful message for API and network failures.
        if (err instanceof ApiError) {
          setError(err.message);
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("An unexpected error occurred.");
        }

        setBooks([]);
        setTotal(0);
      } finally {
        // Avoid updating loading state for an aborted request.
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBooks();

    // Cancel the request when dependencies change or page unmounts.
    return () => controller.abort();
  }, [page, pageSize, search, author, refreshKey]);

  // Apply title/ISBN search from the search field.
  function handleSearch(value: string) {
    setSearch(value.trim());
    setPage(1);
  }

  // Apply author filtering.
  function handleAuthorSearch(value: string) {
    setAuthor(value.trim());
    setPage(1);
  }

  // Handle Ant Design pagination changes.
  function handleTableChange(pagination: TablePaginationConfig) {
    if (pagination.current) {
      setPage(pagination.current);
    }

    if (pagination.pageSize) {
      setPageSize(pagination.pageSize);
    }
  }

  // Number of books with ISBN on the currently loaded page.
  const booksWithIsbn = books.filter((book) => book.isbn).length;

  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      {/* Page heading */}
      <div>
        <Title level={3} style={{ marginBottom: 4 }}>
          Books
        </Title>

        <Text type="secondary">Manage and explore your book collection.</Text>
      </div>

      {/* Collection summary */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Total Books" value={total} />
          </Card>
        </Col>

        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Books on Current Page" value={books.length} />
          </Card>
        </Col>

        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Books with ISBN on Current Page"
              value={booksWithIsbn}
            />
          </Card>
        </Col>
      </Row>

      {/* Books collection */}
      <Card
        title="Book Collection"
        extra={
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => setRefreshKey((current) => current + 1)}
            >
              Refresh
            </Button>

            <Button type="primary" onClick={() => setCreateModalOpen(true)}>
              Create Book
            </Button>
          </Space>
        }
      >
        <Space direction="vertical" size="middle" style={{ width: "100%" }}>
          {/* Search controls */}
          <Row gutter={[12, 12]}>
            <Col xs={24} md={12}>
              <Input.Search
                placeholder="Search by title or ISBN"
                allowClear
                enterButton={<SearchOutlined />}
                value={searchInput}
                onChange={(event) => {
                  const value = event.target.value;
                  setSearchInput(value);

                  // Clearing the input also clears the applied filter.
                  if (!value) {
                    handleSearch("");
                  }
                }}
                onSearch={handleSearch}
              />
            </Col>

            <Col xs={24} md={12}>
              <Input.Search
                placeholder="Filter by author"
                allowClear
                enterButton={<SearchOutlined />}
                value={authorInput}
                onChange={(event) => {
                  const value = event.target.value;
                  setAuthorInput(value);

                  if (!value) {
                    handleAuthorSearch("");
                  }
                }}
                onSearch={handleAuthorSearch}
              />
            </Col>
          </Row>

          {/* API error message */}
          {error && (
            <Alert
              type="error"
              showIcon
              message="Unable to load books"
              description={error}
            />
          )}

          {/* Books table */}
          <Table<Book>
            rowKey="id"
            columns={columns}
            dataSource={books}
            loading={loading}
            onChange={handleTableChange}
            pagination={{
              current: page,
              pageSize,
              total,
              showSizeChanger: true,
              pageSizeOptions: [5, 10, 20, 50],
              showTotal: (recordTotal) => `Total ${recordTotal} books`,
            }}
            scroll={{ x: 900 }}
            locale={{
              emptyText: error
                ? "Unable to retrieve books."
                : "No books found.",
            }}
          />
        </Space>
      </Card>
      <CreateBookModal
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        onCreated={() => {
          setCreateModalOpen(false);
          setPage(1);
          setRefreshKey((current) => current + 1);
          message.success("Book created successfully.");
        }}
      />
      <BookDetailsDrawer
        bookId={selectedBookId}
        onClose={() => setSelectedBookId(null)}
      />
      <EditBookModal
        bookId={editingBookId}
        onCancel={() => setEditingBookId(null)}
        onUpdated={() => {
          setEditingBookId(null);
          setRefreshKey((current) => current + 1);
          message.success("Book updated successfully.");
        }}
      />
    </Space>
  );
}

export default BooksPage;
