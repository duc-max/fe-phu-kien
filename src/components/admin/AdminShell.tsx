"use client";

import { Layout, Menu } from "antd";
import {
  BarChartOutlined,
  ContactsOutlined,
  PictureOutlined,
  ShoppingCartOutlined,
  TableOutlined,
} from "@ant-design/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const { Header, Sider, Content } = Layout;

interface AdminShellProps {
  children: ReactNode;
}

const menuItems = [
  {
    key: "/admin",
    icon: <BarChartOutlined />,
    label: <Link href="/admin">Dashboard</Link>,
  },
  {
    key: "/admin/products",
    icon: <TableOutlined />,
    label: <Link href="/admin/products">Sản phẩm</Link>,
  },
  {
    key: "/admin/orders",
    icon: <ShoppingCartOutlined />,
    label: <Link href="/admin/orders">Đơn hàng</Link>,
  },
  {
    key: "/admin/contacts",
    icon: <ContactsOutlined />,
    label: <Link href="/admin/contacts">Liên hệ</Link>,
  },
  {
    key: "/admin/page-sections",
    icon: <TableOutlined />,
    label: <Link href="/admin/page-sections">Page sections</Link>,
  },
  {
    key: "/admin/media",
    icon: <PictureOutlined />,
    label: <Link href="/admin/media">Media</Link>,
  },
];

export function AdminShell({ children }: AdminShellProps) {
  const pathname = usePathname();
  const selectedKey =
    menuItems.find((item) => pathname.startsWith(item.key))?.key ?? "/admin";

  return (
    <Layout className="min-h-screen">
      <Sider breakpoint="lg" collapsedWidth="0">
        <div className="h-16 flex items-center justify-center text-white text-lg font-semibold">
          Admin
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
        />
      </Sider>
      <Layout>
        <Header className="bg-white border-b flex items-center px-4">
          <h1 className="text-lg font-semibold">Trang quản trị phụ kiện</h1>
        </Header>
        <Content className="bg-white">
          <div className="min-h-[calc(100vh-64px)] p-4">{children}</div>
        </Content>
      </Layout>
    </Layout>
  );
}

