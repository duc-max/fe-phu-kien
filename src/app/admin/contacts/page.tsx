/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { Button, Modal, Table, Typography, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import { apiDelete, apiGet } from "@/lib/api";

interface Contact {
  id: number;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  message?: string | null;
  createdAt?: string;
}

export default function ContactsAdminPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiGet<Contact[]>("/contacts");
      setContacts(data);
    } catch (e: any) {
      message.error(e.message || "Không tải được danh sách liên hệ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleDelete = (contact: Contact) => {
    Modal.confirm({
      title: "Xóa liên hệ",
      content: `Bạn chắc chắn muốn xóa liên hệ của ${
        contact.name || contact.email || contact.phone || "khách hàng"
      }?`,
      okText: "Xóa",
      cancelText: "Hủy",
      okType: "danger",
      onOk: async () => {
        try {
          await apiDelete(`/contacts/${contact.id}`);
          message.success("Đã xóa liên hệ");
          await load();
        } catch (e: any) {
          message.error(e.message || "Không xóa được liên hệ");
        }
      },
    });
  };

  const columns: ColumnsType<Contact> = [
    { title: "ID", dataIndex: "id", width: 60 },
    { title: "Tên", dataIndex: "name" },
    { title: "Email", dataIndex: "email" },
    { title: "Điện thoại", dataIndex: "phone" },
    {
      title: "Nội dung",
      dataIndex: "message",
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
          Liên hệ
        </Typography.Title>
      </div>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={contacts}
        columns={columns}
      />
    </div>
  );
}

