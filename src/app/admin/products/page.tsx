/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Switch,
  Table,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api";

interface Product {
  id: number;
  name: string;
  slug?: string | null;
  description?: string | null;
  price?: string | null;
  thumbnailUrl?: string | null;
  isActive: boolean;
  quantity: number;
  createdAt?: string;
}

type ProductFormValues = {
  name: string;
  slug?: string;
  description?: string;
  price?: string;
  thumbnailUrl?: string;
  isActive?: boolean;
  quantity?: number;
};

export default function ProductsAdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form] = Form.useForm<ProductFormValues>();

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiGet<Product[]>("/products?includeInactive=true");
      setProducts(data);
    } catch (e: any) {
      message.error(e.message || "Không tải được danh sách sản phẩm");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openCreateModal = () => {
    setEditing(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEditModal = (record: Product) => {
    setEditing(record);
    form.setFieldsValue({
      name: record.name,
      slug: record.slug ?? undefined,
      description: record.description ?? undefined,
      price: record.price ?? undefined,
      thumbnailUrl: record.thumbnailUrl ?? undefined,
      isActive: record.isActive,
      quantity: record.quantity,
    });
    setModalOpen(true);
  };

  const handleDelete = async (record: Product) => {
    Modal.confirm({
      title: "Xóa sản phẩm",
      content: `Bạn chắc chắn muốn xóa "${record.name}"?`,
      okText: "Xóa",
      cancelText: "Hủy",
      okType: "danger",
      onOk: async () => {
        try {
          await apiDelete(`/products/${record.id}`);
          message.success("Đã xóa sản phẩm");
          await load();
        } catch (e: any) {
          message.error(e.message || "Không xóa được sản phẩm");
        }
      },
    });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);
      if (editing) {
        await apiPatch(`/products/${editing.id}`, values);
        message.success("Cập nhật sản phẩm thành công");
      } else {
        await apiPost("/products", values);
        message.success("Tạo sản phẩm thành công");
      }
      setModalOpen(false);
      await load();
    } catch (e: any) {
      if (e?.errorFields) {
        return;
      }
      message.error(e.message || "Lưu sản phẩm thất bại");
    } finally {
      setSaving(false);
    }
  };

  const columns: ColumnsType<Product> = [
    {
      title: "ID",
      dataIndex: "id",
      width: 60,
    },
    {
      title: "Tên",
      dataIndex: "name",
    },
    {
      title: "Giá",
      dataIndex: "price",
      render: (value: string | null) =>
        value ? `${Number(value).toLocaleString()} đ` : "-",
    },
    {
      title: "Tồn kho",
      dataIndex: "quantity",
    },
    {
      title: "Hiển thị",
      dataIndex: "isActive",
      render: (value: boolean) => (value ? "Đang bán" : "Ẩn"),
    },
    {
      title: "Thao tác",
      dataIndex: "actions",
      width: 180,
      render: (_, record) => (
        <div className="flex gap-2">
          <Button size="small" onClick={() => openEditModal(record)}>
            Sửa
          </Button>
          <Button
            size="small"
            danger
            onClick={() => {
              void handleDelete(record);
            }}
          >
            Xóa
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <Typography.Title level={3} className="!mb-0">
          Sản phẩm
        </Typography.Title>
        <Button type="primary" onClick={openCreateModal}>
          Thêm sản phẩm
        </Button>
      </div>
      <Table
        rowKey="id"
        loading={loading}
        dataSource={products}
        columns={columns}
      />

      <Modal
        title={editing ? "Cập nhật sản phẩm" : "Thêm sản phẩm"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => {
          void handleSubmit();
        }}
        confirmLoading={saving}
        destroyOnClose
      >
        <Form<ProductFormValues>
          form={form}
          layout="vertical"
          initialValues={{ isActive: true, quantity: 0 }}
        >
          <Form.Item
            label="Tên sản phẩm"
            name="name"
            rules={[{ required: true, message: "Nhập tên sản phẩm" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="Slug" name="slug">
            <Input />
          </Form.Item>
          <Form.Item label="Mô tả" name="description">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item label="Giá" name="price">
            <Input />
          </Form.Item>
          <Form.Item label="Ảnh thumbnail URL" name="thumbnailUrl">
            <Input />
          </Form.Item>
          <Form.Item
            label="Số lượng tồn"
            name="quantity"
            rules={[
              { type: "number", min: 0, message: "Số lượng phải >= 0" },
            ]}
          >
            <InputNumber className="w-full" />
          </Form.Item>
          <Form.Item
            label="Đang hiển thị"
            name="isActive"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

