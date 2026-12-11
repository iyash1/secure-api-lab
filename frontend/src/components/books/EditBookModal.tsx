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
    : "An unexpected error occurred. Please try again.";
}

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

// Build a PATCH body containing only changed values. Empty optional values
// are sent as null so the API can clear those fields.
function buildUpdatePayload(
  original: Book,
  values: EditBookFormValues,
): BookUpdate {
  const payload: BookUpdate = {};

  const title = values.title.trim();
  if (title !== original.title) payload.title = title;

  const authors = (values.authors ?? [])
    .map((author) => author.trim())
    .filter((author) => author.length > 0);

  if (JSON.stringify(authors) !== JSON.stringify(original.authors)) {
    payload.authors = authors;
  }

  const isbn = values.isbn?.trim() || null;
  if (isbn !== original.isbn) payload.isbn = isbn;

  const publisher = values.publisher?.trim() || null;
  if (publisher !== original.publisher) payload.publisher = publisher;

  const publicationDate = values.publication_date?.format("YYYY-MM-DD") ?? null;

  if (publicationDate !== original.publication_date) {
    payload.publication_date = publicationDate;
  }

  return payload;
}

interface EditBookFormProps {
  bookId: string;
  onCancel: () => void;
  onUpdated: () => void;
}

// This component is keyed by bookId and unmounted when the Modal closes.
// Its form and request state therefore cannot be carried into another edit.
function EditBookForm({ bookId, onCancel, onUpdated }: EditBookFormProps) {
  const [form] = Form.useForm<EditBookFormValues>();
  const [book, setBook] = useState<Book | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Initial loading is derived from the initial state. The effect does not
  // synchronously call a state setter, avoiding react-hooks/set-state-in-effect.
  const loading = book === null && loadError === null;

  useEffect(() => {
    let isActive = true;

    async function fetchBook() {
      try {
        const response = await getBook(bookId);

        if (!isActive) return;

        // Form is mounted before this asynchronous request completes.
        form.setFieldsValue(toFormValues(response));
        setBook(response);
      } catch (requestError) {
        if (isActive) setLoadError(getErrorMessage(requestError));
      }
    }

    void fetchBook();

    return () => {
      isActive = false;
    };
  }, [bookId, form]);

  async function handleSubmit(values: EditBookFormValues) {
    if (!book || submitting) return;

    setSubmitError(null);

    const payload = buildUpdatePayload(book, values);

    // The backend rejects an empty PATCH request.
    if (Object.keys(payload).length === 0) {
      setSubmitError(
        "No changes detected. Modify at least one field before saving.",
      );
      return;
    }

    setSubmitting(true);

    try {
      await updateBook(bookId, payload);
      onUpdated();
    } catch (requestError) {
      setSubmitError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  if (loadError) {
    return (
      <Alert
        type="error"
        showIcon
        message="Unable to load book"
        description={loadError}
        action={
          <Button size="small" onClick={onCancel}>
            Close
          </Button>
        }
      />
    );
  }

  return (
    <>
      {loading && (
        <div style={{ textAlign: "center", padding: 32 }}>
          <Spin description="Loading book details..." />
        </div>
      )}

      {submitError && (
        <Alert
          type="error"
          showIcon
          message="Unable to update book"
          description={submitError}
          closable
          onClose={() => setSubmitError(null)}
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Keep Form mounted while loading so its instance is connected before
          the asynchronous response populates the fields. */}
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        requiredMark="optional"
        disabled={!book || loading || submitting}
        style={{ display: book ? undefined : "none" }}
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
                validator: async (_, authors: string[] | undefined) => {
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
              <Space
                direction="vertical"
                style={{ display: "flex", width: "100%" }}
              >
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
                      style={{ flex: 1, marginBottom: 8 }}
                    >
                      <Input maxLength={150} />
                    </Form.Item>

                    {fields.length > 1 && (
                      <Button
                        type="text"
                        danger
                        icon={<MinusCircleOutlined />}
                        onClick={() => remove(field.name)}
                        aria-label={`Remove author ${field.name + 1}`}
                      />
                    )}
                  </Space>
                ))}

                <Form.ErrorList errors={errors} />

                <Button
                  type="dashed"
                  onClick={() => add("")}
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
              message: "ISBN input cannot exceed 20 characters.",
            },
          ]}
        >
          <Input maxLength={20} />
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
          <DatePicker
            style={{ width: "100%" }}
            format="YYYY-MM-DD"
            allowClear
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0 }}>
          <Space
            style={{
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <Button onClick={onCancel} disabled={submitting}>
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
    </>
  );
}

function EditBookModal({ bookId, onCancel, onUpdated }: EditBookModalProps) {
  return (
    <Modal
      title="Edit Book"
      open={bookId !== null}
      onCancel={onCancel}
      footer={null}
      destroyOnHidden
    >
      {bookId !== null && (
        <EditBookForm
          key={bookId}
          bookId={bookId}
          onCancel={onCancel}
          onUpdated={onUpdated}
        />
      )}
    </Modal>
  );
}

export default EditBookModal;
