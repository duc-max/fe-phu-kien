/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  Select,
  Typography,
  message,
} from "antd";
import { apiGet, apiPut } from "@/lib/api";

interface PageSection {
  id: number;
  sectionKey: string;
  title?: string | null;
  subtitle?: string | null;
  content?: string | null;
  buttonText?: string | null;
  buttonLink?: string | null;
}

type SectionFormValues = {
  title?: string;
  subtitle?: string;
  content?: string;
  buttonText?: string;
  buttonLink?: string;
};

const SECTION_KEYS = [
  { value: "hero", label: "Hero" },
  { value: "about", label: "Giới thiệu" },
  { value: "features", label: "Tính năng" },
  { value: "cta", label: "CTA" },
  { value: "footer", label: "Footer" },
];

export default function PageSectionsAdminPage() {
  const [currentKey, setCurrentKey] = useState<string>("hero");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm<SectionFormValues>();

  const load = async (key: string) => {
    setLoading(true);
    try {
      const data = await apiGet<PageSection | null>(`/page-sections/${key}`);
      if (data) {
        form.setFieldsValue({
          title: data.title ?? undefined,
          subtitle: data.subtitle ?? undefined,
          content: data.content ?? undefined,
          buttonText: data.buttonText ?? undefined,
          buttonLink: data.buttonLink ?? undefined,
        });
      } else {
        form.resetFields();
      }
    } catch (e: any) {
      message.error(e.message || "Không tải được nội dung section");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(currentKey);
  }, [currentKey]);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);
      await apiPut(`/page-sections/${currentKey}`, values);
      message.success("Lưu nội dung section thành công");
    } catch (e: any) {
      if (e?.errorFields) return;
      message.error(e.message || "Lưu nội dung section thất bại");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Typography.Title level={3} className="!mb-0">
          Page sections
        </Typography.Title>
        <Select
          value={currentKey}
          onChange={setCurrentKey}
          options={SECTION_KEYS}
          className="w-56"
        />
      </div>

      <Form<SectionFormValues>
        form={form}
        layout="vertical"
        disabled={loading}
        className="max-w-3xl"
      >
        <Form.Item label="Tiêu đề" name="title">
          <Input />
        </Form.Item>
        <Form.Item label="Phụ đề" name="subtitle">
          <Input />
        </Form.Item>
        <Form.Item label="Nội dung" name="content">
          <Input.TextArea rows={6} />
        </Form.Item>
        <Form.Item label="Nút - text" name="buttonText">
          <Input />
        </Form.Item>
        <Form.Item label="Nút - link" name="buttonLink">
          <Input />
        </Form.Item>
        <Button
          type="primary"
          onClick={() => {
            void handleSave();
          }}
          loading={saving}
        >
          Lưu
        </Button>
      </Form>
    </div>
  );
}

