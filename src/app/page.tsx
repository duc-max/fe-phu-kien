/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { apiGet, apiPost } from "@/lib/api";
import { message } from "antd";

interface Product {
  id: number;
  name: string;
  description?: string | null;
  price?: string | null;
  thumbnailUrl?: string | null;
  quantity: number;
  isActive: boolean;
}

interface PageSection {
  sectionKey: string;
  title?: string | null;
  subtitle?: string | null;
  content?: string | null;
  buttonText?: string | null;
  buttonLink?: string | null;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [hero, setHero] = useState<PageSection | null>(null);
  const [loading, setLoading] = useState(true);
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null,
  );

  const [orderForm, setOrderForm] = useState({
    customerName: "",
    phone: "",
    address: "",
    note: "",
  });

  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  useEffect(() => {
    async function load() {
      try {
        const [heroSection, productList] = await Promise.all([
          apiGet<PageSection | null>("/page-sections/hero"),
          apiGet<Product[]>("/products"),
        ]);
        setHero(heroSection);
        setProducts(productList);
      } catch (e: any) {
        message.error(e.message || "Không tải được dữ liệu trang");
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, []);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.isActive && p.quantity > 0).slice(0, 6),
    [products],
  );

  const selectedProduct = useMemo(
    () =>
      featuredProducts.find((p) => p.id === selectedProductId) ??
      featuredProducts[0],
    [featuredProducts, selectedProductId],
  );

  useEffect(() => {
    if (featuredProducts.length && !selectedProductId) {
      setSelectedProductId(featuredProducts[0].id);
    }
  }, [featuredProducts, selectedProductId]);

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) {
      message.error("Vui lòng chọn sản phẩm");
      return;
    }
    if (!orderForm.customerName || !orderForm.phone || !orderForm.address) {
      message.error("Vui lòng điền đủ họ tên, số điện thoại và địa chỉ");
      return;
    }

    try {
      setOrderSubmitting(true);
      await apiPost("/orders", {
        customerName: orderForm.customerName,
        phone: orderForm.phone,
        address: orderForm.address,
        note: orderForm.note,
        productId: selectedProduct.id,
      });
      message.success("Đặt hàng thành công! Chúng tôi sẽ liên hệ sớm.");
      setOrderForm({
        customerName: "",
        phone: "",
        address: "",
        note: "",
      });
    } catch (e: any) {
      message.error(e.message || "Đặt hàng thất bại, vui lòng thử lại");
    } finally {
      setOrderSubmitting(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.phone && !contactForm.email) {
      message.error("Vui lòng nhập ít nhất số điện thoại hoặc email");
      return;
    }
    try {
      setContactSubmitting(true);
      await apiPost("/contacts", contactForm);
      message.success("Gửi liên hệ thành công!");
      setContactForm({
        name: "",
        email: "",
        phone: "",
        message: "",
      });
    } catch (e: any) {
      message.error(e.message || "Gửi liên hệ thất bại, vui lòng thử lại");
    } finally {
      setContactSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-950 to-black text-white">
      {/* Hero */}
      <header className="mx-auto flex w-full max-w-6xl flex-col px-4 pb-10 pt-6">
        <nav className="flex items-center justify-between py-4">
          <div className="text-xl font-bold tracking-tight">
            PhuKien<span className="text-emerald-400">Pro</span>
          </div>
          <div className="hidden items-center gap-6 text-sm md:flex">
            <a href="#products" className="hover:text-emerald-300">
              Sản phẩm
            </a>
            <a href="#order" className="hover:text-emerald-300">
              Đặt hàng
            </a>
            <a href="#contact" className="hover:text-emerald-300">
              Liên hệ
            </a>
            <a
              href="/admin"
              className="rounded-full border border-emerald-500/40 px-4 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/10"
            >
              Admin
            </a>
          </div>
        </nav>

        <section className="grid gap-10 py-10 md:grid-cols-2 md:items-center">
          <div className="space-y-6">
            <p className="inline-flex rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/30">
              Phụ kiện chính hãng · Bảo hành đầy đủ
            </p>
            <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight md:text-4xl lg:text-5xl">
              {hero?.title || "Phụ kiện chất lượng, nâng tầm trải nghiệm."}
            </h1>
            <p className="text-balance text-sm text-slate-300 md:text-base">
              {hero?.subtitle ||
                "Tai nghe, cáp sạc, ốp lưng và nhiều phụ kiện khác với giá tốt, giao hàng nhanh, hỗ trợ đổi trả linh hoạt."}
            </p>
            <ul className="grid gap-2 text-sm text-slate-200">
              <li>✓ Sản phẩm tuyển chọn, rõ nguồn gốc</li>
              <li>✓ Kiểm tra hàng trước khi thanh toán</li>
              <li>✓ Hỗ trợ tư vấn chọn phụ kiện phù hợp nhu cầu</li>
            </ul>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#order"
                className="rounded-full bg-emerald-500 px-6 py-2 text-sm font-semibold text-black shadow-lg shadow-emerald-500/40 hover:bg-emerald-400"
              >
                Đặt hàng ngay
              </a>
              <a
                href="#products"
                className="rounded-full border border-slate-600 px-6 py-2 text-sm font-medium text-slate-100 hover:border-emerald-400 hover:text-emerald-300"
              >
                Xem sản phẩm
              </a>
            </div>
          </div>

          <div className="relative h-64 overflow-hidden rounded-3xl border border-slate-700 bg-gradient-to-br from-slate-800 via-slate-900 to-black p-4 shadow-xl md:h-80">
            {selectedProduct?.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={selectedProduct.thumbnailUrl}
                alt={selectedProduct.name}
                className="h-full w-full rounded-2xl object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-2xl border border-dashed border-slate-600 text-slate-400">
                Hình ảnh sản phẩm sẽ hiển thị tại đây
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            {selectedProduct && (
              <div className="absolute inset-x-4 bottom-4 space-y-1 rounded-2xl bg-black/50 p-3 backdrop-blur">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">
                    {selectedProduct.name}
                  </p>
                  <p className="text-sm font-semibold text-emerald-300">
                    {selectedProduct.price
                      ? `${Number(
                          selectedProduct.price,
                        ).toLocaleString()} đ`
                      : "Liên hệ"}
                  </p>
                </div>
                <p className="line-clamp-2 text-xs text-slate-300">
                  {selectedProduct.description ||
                    "Phụ kiện chất lượng cao, phù hợp nhiều thiết bị."}
                </p>
              </div>
            )}
          </div>
        </section>
      </header>

      {/* Products */}
      <main className="mx-auto w-full max-w-6xl px-4 pb-16">
        <section id="products" className="py-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                Phụ kiện nổi bật
              </h2>
              <p className="text-sm text-slate-300">
                Chọn nhanh sản phẩm và đặt hàng ở bên dưới.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {loading && (
              <p className="col-span-full text-sm text-slate-300">
                Đang tải sản phẩm...
              </p>
            )}
            {!loading && featuredProducts.length === 0 && (
              <p className="col-span-full text-sm text-slate-300">
                Hiện chưa có sản phẩm nào. Hãy thêm sản phẩm trong trang admin.
              </p>
            )}
            {featuredProducts.map((product) => {
              const isSelected = product.id === selectedProductId;
              return (
                <Link
                  key={product.id}
                  href={`/${product.slug || ""}`}
                  className={`flex flex-col rounded-2xl border p-4 text-left transition hover:border-emerald-400 hover:bg-emerald-500/5 ${
                    isSelected
                      ? "border-emerald-400 bg-emerald-500/10"
                      : "border-slate-700 bg-slate-900/40"
                  }`}
                >
                  <div className="mb-3 h-32 overflow-hidden rounded-xl bg-slate-800">
                    {product.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.thumbnailUrl}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                        Không có ảnh
                      </div>
                    )}
                  </div>
                  <p className="text-sm font-semibold">{product.name}</p>
                  <p className="mt-1 text-xs text-slate-300 line-clamp-2">
                    {product.description}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-300">
                      {product.price
                        ? `${Number(product.price).toLocaleString()} đ`
                        : "Liên hệ"}
                    </span>
                    <span className="text-slate-400">
                      {product.quantity > 0
                        ? `Còn ${product.quantity} sp`
                        : "Hết hàng"}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Order form */}
        <section
          id="order"
          className="grid gap-8 rounded-3xl bg-slate-900/70 px-4 py-8 md:grid-cols-[minmax(0,1.3fr),minmax(0,1fr)] md:px-8"
        >
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Đặt hàng nhanh
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Điền thông tin bên dưới, chúng tôi sẽ gọi xác nhận đơn và tư vấn
              thêm nếu cần.
            </p>

            <form onSubmit={handleOrderSubmit} className="mt-5 space-y-3">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-200">
                    Họ tên *
                  </label>
                  <input
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none ring-emerald-500/60 focus:border-emerald-400 focus:ring-1"
                    value={orderForm.customerName}
                    onChange={(e) =>
                      setOrderForm((f) => ({
                        ...f,
                        customerName: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-200">
                    Số điện thoại *
                  </label>
                  <input
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none ring-emerald-500/60 focus:border-emerald-400 focus:ring-1"
                    value={orderForm.phone}
                    onChange={(e) =>
                      setOrderForm((f) => ({ ...f, phone: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-200">
                  Địa chỉ nhận hàng *
                </label>
                <textarea
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none ring-emerald-500/60 focus:border-emerald-400 focus:ring-1"
                  rows={2}
                  value={orderForm.address}
                  onChange={(e) =>
                    setOrderForm((f) => ({ ...f, address: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-200">
                  Ghi chú thêm
                </label>
                <textarea
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none ring-emerald-500/60 focus:border-emerald-400 focus:ring-1"
                  rows={2}
                  value={orderForm.note}
                  onChange={(e) =>
                    setOrderForm((f) => ({ ...f, note: e.target.value }))
                  }
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-6 py-2 text-sm font-semibold text-black shadow-lg shadow-emerald-500/40 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-emerald-500/60"
                disabled={orderSubmitting}
              >
                {orderSubmitting ? "Đang gửi đơn..." : "Gửi đơn đặt hàng"}
              </button>
            </form>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-700 bg-slate-950/60 p-4">
            <h3 className="text-base font-semibold">Thông tin đơn hàng</h3>
            {selectedProduct ? (
              <div className="space-y-2 text-sm">
                <p className="font-semibold text-emerald-300">
                  {selectedProduct.name}
                </p>
                <p className="text-slate-300">
                  Giá:{" "}
                  <span className="font-semibold">
                    {selectedProduct.price
                      ? `${Number(
                          selectedProduct.price,
                        ).toLocaleString()} đ`
                      : "Liên hệ"}
                  </span>
                </p>
                <p className="text-slate-300">
                  Tồn kho:{" "}
                  {selectedProduct.quantity > 0
                    ? `${selectedProduct.quantity} sản phẩm`
                    : "Hết hàng"}
                </p>
                <p className="text-xs text-slate-400">
                  Nhân viên sẽ gọi xác nhận lại đơn, tư vấn phí ship và thời
                  gian giao.
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-300">
                Hãy chọn một sản phẩm trong danh sách để đặt hàng.
              </p>
            )}
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="mt-10 grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Cần tư vấn thêm?
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Để lại thông tin, chúng tôi sẽ gọi lại để tư vấn chọn phụ kiện
              phù hợp với thiết bị và nhu cầu của bạn.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-200">
              <li>✓ Hỗ trợ chọn phụ kiện theo dòng máy</li>
              <li>✓ Tư vấn combo phụ kiện tiết kiệm chi phí</li>
              <li>✓ Chính sách bảo hành rõ ràng, minh bạch</li>
            </ul>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="space-y-3 rounded-2xl border border-slate-700 bg-slate-900/70 p-4"
          >
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-200">
                Họ tên
              </label>
              <input
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none ring-emerald-500/60 focus:border-emerald-400 focus:ring-1"
                value={contactForm.name}
                onChange={(e) =>
                  setContactForm((f) => ({ ...f, name: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-200">
                Email
              </label>
              <input
                type="email"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none ring-emerald-500/60 focus:border-emerald-400 focus:ring-1"
                value={contactForm.email}
                onChange={(e) =>
                  setContactForm((f) => ({ ...f, email: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-200">
                Số điện thoại
              </label>
              <input
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none ring-emerald-500/60 focus:border-emerald-400 focus:ring-1"
                value={contactForm.phone}
                onChange={(e) =>
                  setContactForm((f) => ({ ...f, phone: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-200">
                Nội dung cần tư vấn
              </label>
              <textarea
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none ring-emerald-500/60 focus:border-emerald-400 focus:ring-1"
                rows={3}
                value={contactForm.message}
                onChange={(e) =>
                  setContactForm((f) => ({ ...f, message: e.target.value }))
                }
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-full bg-slate-100 px-6 py-2 text-sm font-semibold text-slate-900 hover:bg-white disabled:cursor-not-allowed disabled:bg-slate-400"
              disabled={contactSubmitting}
            >
              {contactSubmitting ? "Đang gửi..." : "Gửi yêu cầu tư vấn"}
            </button>
          </form>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} PhuKienPro. Đã đăng ký bản quyền.
      </footer>
    </div>
  );
}
