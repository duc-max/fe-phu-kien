/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  Modal,
  Radio,
  Table,
  Typography,
  Upload,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { UploadOutlined } from "@ant-design/icons";
import { api, apiDelete, apiGet, apiPost } from "@/lib/api";
import type { RcFile } from "antd/es/upload";

interface Media {
  id: number;
  type: "image" | "video";
  url: string;
  altText?: string | null;
  title?: string | null;
  createdAt?: string;
}

type MediaFormValues = {
  type: "image" | "video";
  url: string;
  altText?: string;
  title?: string;
};

type UploadFormValues = {
  type: "image" | "video";
  altText?: string;
  title?: string;
};

export default function MediaAdminPage() {
  const [media, setMedia] = useState<Media[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [file, setFile] = useState<RcFile | null>(null);
  const [createForm] = Form.useForm<MediaFormValues>();
  const [uploadForm] = Form.useForm<UploadFormValues>();

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiGet<Media[]>("/media");
      setMedia(data);
    } catch (e: any) {
      message.error(e.message || "Không tải được danh sách media");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleDelete = (item: Media) => {
    Modal.confirm({
      title: "Xóa media",
      content: `Bạn chắc chắn muốn xóa media #${item.id}?`,
      okText: "Xóa",
      cancelText: "Hủy",
      okType: "danger",
      onOk: async () => {
        try {
          await apiDelete(`/media/${item.id}`);
          message.success("Đã xóa media");
          await load();
        } catch (e: any) {
          message.error(e.message || "Không xóa được media");
        }
      },
    });
  };

  const handleCreate = async () => {
    try {
      const values = await createForm.validateFields();
      setSaving(true);
      await apiPost("/media", values);
      message.success("Tạo media thành công");
      setCreateModalOpen(false);
      await load();
    } catch (e: any) {
      if (e?.errorFields) return;
      message.error(e.message || "Tạo media thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async () => {
    try {
      const values = await uploadForm.validateFields();
      if (!file) {
        message.error("Chọn file trước khi upload");
        return;
      }
      setUploading(true);
      const formData = new FormData();
      formData.append("file", file);
      if (values.altText) formData.append("altText", values.altText);
      if (values.title) formData.append("title", values.title);

      const path =
        values.type === "video" ? "/media/upload-video" : "/media/upload-image";
      await api.post(path, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      message.success("Upload media thành công");
      setUploadModalOpen(false);
      setFile(null);
      uploadForm.resetFields();
      await load();
    } catch (e: any) {
      if (e?.errorFields) return;
      message.error(e.message || "Upload media thất bại");
    } finally {
      setUploading(false);
    }
  };

  const columns: ColumnsType<Media> = [
    { title: "ID", dataIndex: "id", width: 60 },
    { title: "Loại", dataIndex: "type" },
    {
      title: "Xem",
      dataIndex: "url",
      render: (url: string, record) =>
        record.type === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={record.altText ?? ""} className="h-12 object-cover" />
        ) : (
          <a href={url} target="_blank" rel="noreferrer">
            Xem video
          </a>
        ),
    },
    { title: "Alt text", dataIndex: "altText" },
    { title: "Tiêu đề", dataIndex: "title" },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      render: (value?: string) =>
        value ? new Date(value).toLocaleString("vi-VN") : "-",
    },
    {
      title: "Thao tác",
      dataIndex: "actions",
      width: 120,
      render: (_, record) => (
        <Button danger size="small" onClick={() => handleDelete(record)}>
          Xóa
        </Button>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <Typography.Title level={3} className="!mb-0">
          Media
        </Typography.Title>
        <div className="flex gap-2">
          <Button onClick={() => setCreateModalOpen(true)}>Tạo từ URL</Button>
          <Button type="primary" onClick={() => setUploadModalOpen(true)}>
            Upload file
          </Button>
        </div>
      </div>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={media}
        columns={columns}
      />

      <Modal
        title="Tạo media từ URL"
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        onOk={() => {
          void handleCreate();
        }}
        confirmLoading={saving}
        destroyOnClose
      >
        <Form<MediaFormValues>
          form={createForm}
          layout="vertical"
          initialValues={{ type: "image" }}
        >
          <Form.Item label="Loại" name="type">
            <Radio.Group>
              <Radio value="image">Ảnh</Radio>
              <Radio value="video">Video</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            label="URL"
            name="url"
            rules={[{ required: true, message: "Nhập URL" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="Alt text" name="altText">
            <Input />
          </Form.Item>
          <Form.Item label="Tiêu đề" name="title">
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Upload file lên Cloudinary"
        open={uploadModalOpen}
        onCancel={() => {
          setUploadModalOpen(false);
          setFile(null);
        }}
        onOk={() => {
          void handleUpload();
        }}
        confirmLoading={uploading}
        destroyOnClose
      >
        <Form<UploadFormValues>
          form={uploadForm}
          layout="vertical"
          initialValues={{ type: "image" }}
        >
          <Form.Item label="Loại" name="type">
            <Radio.Group>
              <Radio value="image">Ảnh</Radio>
              <Radio value="video">Video</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item label="File">
            <Upload
              maxCount={1}
              beforeUpload={(f) => {
                setFile(f);
                return false;
              }}
              onRemove={() => {
                setFile(null);
              }}
            >
              <Button icon={<UploadOutlined />}>Chọn file</Button>
            </Upload>
          </Form.Item>
          <Form.Item label="Alt text" name="altText">
            <Input />
          </Form.Item>
          <Form.Item label="Tiêu đề" name="title">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

