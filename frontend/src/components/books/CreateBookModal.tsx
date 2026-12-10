import { useState } from "react";
import { Alert, Button, DatePicker, Form, Input, Modal, Space } from "antd";
import { MinusCircleOutlined, PlusOutlined } from "@ant-design/icons";
import type { Dayjs } from "dayjs";

import { ApiError, createBook } from "../../services/books";
import type { BookCreate } from "../../types/book";

interface CreateBookModalProps {
  open: boolean;
  onCancel: () => void;
  onCreated: () => void;
}

// Values collected by the Ant Design form.
// DatePicker returns a Dayjs object, not a string.
interface CreateBookFormValues {
  title: string;
  authors: string[];
  isbn?: string;
  publisher?: string;
  publication_date?: Dayjs | null;
}

function getErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return error instanceof Error
      ? error.message
      : "An unexpected error occurred.";
  }

  // FastAPI returns a string for errors such as duplicate ISBN.
  if (typeof error.detail === "string") {
    return error.detail;
  }

  // FastAPI/Pydantic typically returns an array for HTTP 422.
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

// Modal for creating a new book.
function CreateBookModal({ open, onCancel, onCreated }: CreateBookModalProps) {
  const [form] = Form.useForm<CreateBookFormValues>();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(values: CreateBookFormValues) {
    setSubmitting(true);
    setError(null);

    // Convert form values into the backend's expected request format.
    const payload: BookCreate = {
      title: values.title.trim(),
      authors: values.authors.map((author) => author.trim()).filter(Boolean),
      isbn: values.isbn?.trim() || null,
      publisher: values.publisher?.trim() || null,
      publication_date: values.publication_date?.format("YYYY-MM-DD") ?? null,
    };

    try {
      await createBook(payload);

      // Notify the parent component that a book was created.
      onCreated();

      // Reset the form after a successful submission.
      form.resetFields();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  function handleCancel() {
    setError(null);
    form.resetFields();
    onCancel();
  }

  return (
    <Modal
      title="Create Book"
      open={open}
      onCancel={handleCancel}
      footer={null}
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{ authors: [""] }}
        onFinish={handleSubmit}
        requiredMark="optional"
      >
        {error && (
          <Alert
            type="error"
            showIcon
            message="Unable to create book"
            description={error}
            style={{ marginBottom: 16 }}
          />
        )}

        <Form.Item
          label="Title"
          name="title"
          rules={[
            {
              required: true,
              whitespace: true,
              message: "Enter a book title.",
            },
            { max: 255, message: "Title cannot exceed 255 characters." },
          ]}
        >
          <Input placeholder="Enter book title" maxLength={255} />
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
                {fields.map((field) => (
                  <Space key={field.key} align="baseline">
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
                      <Input placeholder="Author name" maxLength={150} />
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
          <Input placeholder="ISBN-10 or ISBN-13" />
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
          <Input placeholder="Enter publisher" maxLength={255} />
        </Form.Item>

        <Form.Item label="Publication Date (optional)" name="publication_date">
          <DatePicker
            style={{ width: "100%" }}
            format="YYYY-MM-DD"
            placeholder="Select publication date"
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0 }}>
          <Space style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button onClick={handleCancel}>Cancel</Button>

            <Button type="primary" htmlType="submit" loading={submitting}>
              Create Book
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default CreateBookModal;
