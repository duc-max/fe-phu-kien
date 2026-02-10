/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  Modal,
  Select,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { apiDelete, apiGet, apiPatch } from "@/lib/api";

interface Product {
  id: number;
  name: string;
}

interface Order {
  id: number;
  customerName: string;
  phone: string;
  address: string;
  status: string;
  note?: string | null;
  createdAt?: string;
  product?: Product | null;
}

type OrderFormValues = {
  status?: string;
  note?: string;
  address?: string;
};

const STATUS_COLORS: Record<string, string> = {
  new: "blue",
  processing: "gold",
  done: "green",
  cancelled: "red",
};

const STATUS_OPTIONS = [
  { value: "new", label: "Mới" },
  { value: "processing", label: "Đang xử lý" },
  { value: "done", label: "Hoàn tất" },
  { value: "cancelled", label: "Hủy" },
];

export default function OrdersAdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Order | null>(null);
  const [form] = Form.useForm<OrderFormValues>();

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiGet<Order[]>("/orders");
      setOrders(data);
    } catch (e: any) {
      message.error(e.message || "Không tải được danh sách đơn hàng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openEditModal = (order: Order) => {
    setEditing(order);
    form.setFieldsValue({
      status: order.status,
      note: order.note ?? undefined,
      address: order.address,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (!editing) return;
      setSaving(true);
      await apiPatch(`/orders/${editing.id}`, values);
      message.success("Cập nhật đơn hàng thành công");
      setModalOpen(false);
      await load();
    } catch (e: any) {
      if (e?.errorFields) return;
      message.error(e.message || "Lưu đơn hàng thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (order: Order) => {
    Modal.confirm({
      title: "Xóa đơn hàng",
      content: `Bạn chắc chắn muốn xóa đơn của ${order.customerName}?`,
      okText: "Xóa",
      cancelText: "Hủy",
      okType: "danger",
      onOk: async () => {
        try {
          await apiDelete(`/orders/${order.id}`);
          message.success("Đã xóa đơn hàng");
          await load();
        } catch (e: any) {
          message.error(e.message || "Không xóa được đơn hàng");
        }
      },
    });
  };

  const columns: ColumnsType<Order> = [
    { title: "ID", dataIndex: "id", width: 60 },
    { title: "Khách hàng", dataIndex: "customerName" },
    { title: "Điện thoại", dataIndex: "phone" },
    { title: "Địa chỉ", dataIndex: "address" },
    {
      title: "Sản phẩm",
      dataIndex: "product",
      render: (product: Product | null) => product?.name ?? "-",
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (status: string) => (
        <Tag color={STATUS_COLORS[status] ?? "default"}>
          {STATUS_OPTIONS.find((s) => s.value === status)?.label ?? status}
        </Tag>
      ),
    },
    {
      title: "Ghi chú",
      dataIndex: "note",
      ellipsis: true,
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      render: (value?: string) =>
        value ? new Date(value).toLocaleString("vi-VN") : "-",
    },
    {
      title: "Thao tác",
      dataIndex: "actions",
      width: 200,
      render: (_, record) => (
        <div className="flex gap-2">
          <Button size="small" onClick={() => openEditModal(record)}>
            Cập nhật
          </Button>
          <Button size="small" danger onClick={() => handleDelete(record)}>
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
          Đơn hàng
        </Typography.Title>
      </div>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={orders}
        columns={columns}
      />

      <Modal
        title="Cập nhật đơn hàng"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => {
          void handleSubmit();
        }}
        confirmLoading={saving}
        destroyOnClose
      >
        <Form<OrderFormValues> form={form} layout="vertical">
          <Form.Item label="Trạng thái" name="status">
            <Select options={STATUS_OPTIONS} />
          </Form.Item>
          <Form.Item label="Địa chỉ" name="address">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item label="Ghi chú" name="note">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

