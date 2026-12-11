import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  DatePicker,
  Form,
  Input,
  Modal,
  Space,
  Spin,
} from "antd";
import { MinusCircleOutlined, PlusOutlined } from "@ant-design/icons";
import dayjs, { type Dayjs } from "dayjs";

import { ApiError, getBook, updateBook } from "../../services/books";
import type { Book, BookUpdate } from "../../types/book";

interface EditBookModalProps {
  bookId: string | null;
  onCancel: () => void;
  onUpdated: () => void;
}

interface EditBookFormValues {
  title: string;
  authors: string[];
  isbn?: string;
  publisher?: string;
  publication_date?: Dayjs | null;
}

interface BookRequestState {
  bookId: string;
  book: Book | null;
  loading: boolean;
  error: string | null;
}

// Convert API errors into readable messages for the user.
function getErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return error instanceof Error
      ? error.message
      : "An unexpected error occurred.";
  }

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

// Convert the API response into values suitable for Ant Design Form.
function toFormValues(book: Book): EditBookFormValues {
  return {
    title: book.title,
    authors: [...book.authors],
    isbn: book.isbn ?? "",
    publisher: book.publisher ?? "",
    publication_date: book.publication_date
      ? dayjs(book.publication_date)
      : null,
  };
}

// Build a PATCH payload containing only fields that actually changed.
function buildUpdatePayload(
  original: Book,
  values: EditBookFormValues,
): BookUpdate {
  const payload: BookUpdate = {};

  const title = values.title.trim();
  if (title !== original.title) {
    payload.title = title;
  }

  const authors = (values.authors ?? [])
    .map((author) => author.trim())
    .filter(Boolean);

  if (JSON.stringify(authors) !== JSON.stringify(original.authors)) {
    payload.authors = authors;
  }

  // Send null when an optional field is cleared.
  const isbn = values.isbn?.trim() || null;
  if (isbn !== original.isbn) {
    payload.isbn = isbn;
  }

  const publisher = values.publisher?.trim() || null;
  if (publisher !== original.publisher) {
    payload.publisher = publisher;
  }

  const publicationDate = values.publication_date?.format("YYYY-MM-DD") ?? null;

  if (publicationDate !== original.publication_date) {
    payload.publication_date = publicationDate;
  }

  return payload;
}

function EditBookModal({ bookId, onCancel, onUpdated }: EditBookModalProps) {
  const [form] = Form.useForm<EditBookFormValues>();
  const [request, setRequest] = useState<BookRequestState | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Fetch the selected book. Abort the request when the selection changes
  // or the modal is closed so an old response cannot overwrite newer state.
  useEffect(() => {
    if (!bookId) {
      setRequest(null);
      form.resetFields();
      return;
    }

    const controller = new AbortController();

    setRequest({
      bookId,
      book: null,
      loading: true,
      error: null,
    });
    form.resetFields();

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

    return () => controller.abort();
  }, [bookId, form]);

  // Only use request data that belongs to the currently selected book.
  const currentRequest = request?.bookId === bookId ? request : null;

  const loading =
    bookId !== null && (currentRequest === null || currentRequest.loading);

  const book = currentRequest?.book ?? null;
  const error = currentRequest?.error ?? null;

  // Populate the form after the fetched book has been rendered into state.
  // The Modal uses forceRender so the Form instance is mounted before this.
  useEffect(() => {
    if (book) {
      form.setFieldsValue(toFormValues(book));
    }
  }, [book, form]);

  async function handleSubmit(values: EditBookFormValues) {
    if (!bookId || !book || submitting) {
      return;
    }

    setSubmitting(true);
    setRequest({
      bookId,
      book,
      loading: false,
      error: null,
    });

    try {
      const payload = buildUpdatePayload(book, values);

      // The API intentionally rejects empty PATCH requests.
      if (Object.keys(payload).length === 0) {
        setRequest({
          bookId,
          book,
          loading: false,
          error: "No changes detected. Modify at least one field.",
        });
        return;
      }

      await updateBook(bookId, payload);
      onUpdated();
    } catch (submitError) {
      setRequest({
        bookId,
        book,
        loading: false,
        error: getErrorMessage(submitError),
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleCancel() {
    setRequest(null);
    form.resetFields();
    onCancel();
  }

  return (
    <Modal
      title="Edit Book"
      open={bookId !== null}
      onCancel={handleCancel}
      footer={null}
      forceRender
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
          message="Unable to update book"
          description={error}
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Keep the Form mounted so its instance is connected consistently. */}
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        requiredMark="optional"
        style={{ display: book && !loading ? undefined : "none" }}
      >
        <Form.Item
          label="Title"
          name="title"
          rules={[
            {
              required: true,
              whitespace: true,
              message: "Enter a book title.",
            },
            {
              max: 255,
              message: "Title cannot exceed 255 characters.",
            },
          ]}
        >
          <Input maxLength={255} />
        </Form.Item>

        <Form.Item label="Authors" required>
          <Form.List
            name="authors"
            rules={[
              {
                validator: async (_, authors: string[]) => {
                  if (!authors || authors.length === 0) {
                    throw new Error("Add at least one author.");
                  }

                  if (authors.some((author) => !author?.trim())) {
                    throw new Error("Author names cannot be empty.");
                  }
                },
              },
            ]}
          >
            {(fields, { add, remove }, { errors }) => (
              <Space direction="vertical" style={{ width: "100%" }}>
                {fields.map(({ key, ...field }) => (
                  <Space
                    key={key}
                    align="baseline"
                    style={{ display: "flex", width: "100%" }}
                  >
                    <Form.Item
                      {...field}
                      rules={[
                        {
                          required: true,
                          whitespace: true,
                          message: "Enter an author name.",
                        },
                        {
                          max: 150,
                          message: "Author name cannot exceed 150 characters.",
                        },
                      ]}
                      style={{ marginBottom: 8, flex: 1 }}
                    >
                      <Input maxLength={150} />
                    </Form.Item>

                    {fields.length > 1 && (
                      <Button
                        type="text"
                        danger
                        icon={<MinusCircleOutlined />}
                        onClick={() => remove(field.name)}
                        aria-label="Remove author"
                      />
                    )}
                  </Space>
                ))}

                <Form.ErrorList errors={errors} />

                <Button
                  type="dashed"
                  onClick={() => add()}
                  icon={<PlusOutlined />}
                  block
                >
                  Add author
                </Button>
              </Space>
            )}
          </Form.List>
        </Form.Item>

        <Form.Item
          label="ISBN (optional)"
          name="isbn"
          rules={[
            {
              max: 20,
              message: "ISBN input is too long.",
            },
          ]}
        >
          <Input />
        </Form.Item>

        <Form.Item
          label="Publisher (optional)"
          name="publisher"
          rules={[
            {
              max: 255,
              message: "Publisher cannot exceed 255 characters.",
            },
          ]}
        >
          <Input maxLength={255} />
        </Form.Item>

        <Form.Item label="Publication Date (optional)" name="publication_date">
          <DatePicker style={{ width: "100%" }} format="YYYY-MM-DD" />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0 }}>
          <Space
            style={{
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <Button onClick={handleCancel} disabled={submitting}>
              Cancel
            </Button>

            <Button
              type="primary"
              htmlType="submit"
              loading={submitting}
              disabled={!book || loading}
            >
              Save Changes
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default EditBookModal;
