"use client";

import { Card, Col, Row, Statistic, Typography } from "antd";
import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";

interface Product {
  id: number;
  name: string;
  quantity: number;
  isActive: boolean;
}

interface Order {
  id: number;
}

interface Contact {
  id: number;
}

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalContacts, setTotalContacts] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [outOfStock, setOutOfStock] = useState(0);

  useEffect(() => {
    async function load() {
      try {
        const [orders, contacts, products] = await Promise.all([
          apiGet<Order[]>("/orders"),
          apiGet<Contact[]>("/contacts"),
          apiGet<Product[]>("/products?includeInactive=true"),
        ]);

        setTotalOrders(orders.length);
        setTotalContacts(contacts.length);
        setTotalProducts(products.length);
        setOutOfStock(
          products.filter((p) => !p.isActive || !p.quantity || p.quantity <= 0)
            .length,
        );
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, []);

  return (
    <div>
      <Typography.Title level={3}>Tổng quan</Typography.Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic title="Tổng đơn hàng" value={totalOrders} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic title="Tổng liên hệ" value={totalContacts} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic title="Tổng sản phẩm" value={totalProducts} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic title="Sản phẩm hết / ẩn" value={outOfStock} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

