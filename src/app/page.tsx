"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: string;
}

interface CartItem extends MenuItem {
  quantity: number;
}

interface OrderItem {
  menuItem: MenuItem;
  quantity: number;
  price: number;
}

interface Order {
  id: number;
  total: number;
  received: number;
  change: number;
  createdAt: string;
  items: OrderItem[];
}

export default function POSPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [filter, setFilter] = useState<string>("ทั้งหมด");
  const [showPayment, setShowPayment] = useState(false);
  const [receivedAmount, setReceivedAmount] = useState("");
  const [receipt, setReceipt] = useState<Order | null>(null);

  const fetchMenu = useCallback(async () => {
    const res = await fetch("/api/menu");
    const data = await res.json();
    setMenuItems(data);
  }, []);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const changeAmount = Number(receivedAmount) - total;

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.id === id ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const removeFromCart = (id: number) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
  };

  const handlePayment = async () => {
    if (Number(receivedAmount) < total) return;

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        total,
        received: Number(receivedAmount),
        change: changeAmount,
        items: cart.map((c) => ({
          menuItemId: c.id,
          quantity: c.quantity,
          price: c.price,
        })),
      }),
    });

    const order = await res.json();
    setReceipt(order);
    setCart([]);
    setShowPayment(false);
    setReceivedAmount("");
  };

  const filteredItems =
    filter === "ทั้งหมด"
      ? menuItems
      : menuItems.filter((item) => item.category === filter);

  const quickAmounts = [20, 50, 100, 500, 1000];

  if (receipt) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <div className="text-4xl mb-2">☕</div>
            <h2 className="text-2xl font-bold text-coffee-800">
              ใบเสร็จรับเงิน
            </h2>
            <p className="text-coffee-500 text-sm">
              ออเดอร์ #{receipt.id} |{" "}
              {new Date(receipt.createdAt).toLocaleString("th-TH")}
            </p>
          </div>

          <div className="border-t-2 border-dashed border-coffee-200 pt-4 space-y-2">
            {receipt.items.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span>
                  {item.menuItem.name} x{item.quantity}
                </span>
                <span className="font-medium">
                  ฿{(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t-2 border-dashed border-coffee-200 mt-4 pt-4 space-y-1">
            <div className="flex justify-between font-bold text-lg">
              <span>รวมทั้งสิ้น</span>
              <span className="text-coffee-600">
                ฿{receipt.total.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-sm text-coffee-500">
              <span>รับเงิน</span>
              <span>฿{receipt.received.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-coffee-500">
              <span>เงินทอน</span>
              <span>฿{receipt.change.toFixed(2)}</span>
            </div>
          </div>

          <div className="text-center mt-6 text-coffee-400 text-xs">
            ขอบคุณที่อุดหนุนครับ / ค่ะ ☕
          </div>

          <button
            onClick={() => setReceipt(null)}
            className="w-full mt-6 bg-coffee-600 text-white py-3 rounded-xl font-semibold hover:bg-coffee-700 transition-colors cursor-pointer"
          >
            ขายรายการใหม่
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-coffee-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">☕</span>
            <div>
              <h1 className="text-xl font-bold">ระบบขายหน้าร้าน</h1>
              <p className="text-coffee-200 text-xs">Coffee POS System</p>
            </div>
          </div>
          <Link
            href="/admin"
            className="bg-coffee-600 hover:bg-coffee-500 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            🔧 หน้าแอดมิน
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 flex gap-4 flex-col lg:flex-row">
        {/* Menu Section */}
        <div className="flex-1">
          {/* Category Filter */}
          <div className="flex gap-2 mb-4 flex-wrap">
            {["ทั้งหมด", "ร้อน", "เย็น"].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-full font-medium text-sm transition-all cursor-pointer ${
                  filter === cat
                    ? "bg-coffee-600 text-white shadow-md"
                    : "bg-white text-coffee-700 hover:bg-coffee-100 border border-coffee-200"
                }`}
              >
                {cat === "ร้อน" && "🔥 "}
                {cat === "เย็น" && "🧊 "}
                {cat === "ทั้งหมด" && "📋 "}
                {cat}
              </button>
            ))}
          </div>

          {/* Menu Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                onClick={() => addToCart(item)}
                className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md hover:scale-[1.02] transition-all border border-coffee-100 text-left cursor-pointer"
              >
                <div className="text-2xl mb-2">
                  {item.category === "ร้อน" ? "☕" : "🧊"}
                </div>
                <h3 className="font-semibold text-coffee-800 text-sm leading-tight">
                  {item.name}
                </h3>
                <p className="text-coffee-500 font-bold mt-1">
                  ฿{item.price.toFixed(0)}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Cart Section */}
        <div className="w-full lg:w-96 bg-white rounded-2xl shadow-lg p-5 h-fit lg:sticky lg:top-4">
          <h2 className="text-lg font-bold text-coffee-800 mb-4 flex items-center gap-2">
            🛒 ตะกร้าสินค้า
            {cart.length > 0 && (
              <span className="bg-coffee-500 text-white text-xs px-2 py-0.5 rounded-full">
                {cart.reduce((s, c) => s + c.quantity, 0)} รายการ
              </span>
            )}
          </h2>

          {cart.length === 0 ? (
            <p className="text-coffee-300 text-center py-8">
              ยังไม่มีรายการ
              <br />
              กดเลือกเมนูด้านซ้ายเพื่อเพิ่ม
            </p>
          ) : (
            <>
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 bg-coffee-50 rounded-lg p-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-coffee-800 truncate">
                        {item.name}
                      </p>
                      <p className="text-coffee-500 text-xs">
                        ฿{item.price.toFixed(0)} x {item.quantity} ={" "}
                        <span className="font-semibold">
                          ฿{(item.price * item.quantity).toFixed(0)}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-7 h-7 rounded-full bg-coffee-200 text-coffee-700 font-bold text-sm hover:bg-coffee-300 transition-colors cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-semibold text-sm">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-7 h-7 rounded-full bg-coffee-200 text-coffee-700 font-bold text-sm hover:bg-coffee-300 transition-colors cursor-pointer"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="w-7 h-7 rounded-full bg-red-100 text-red-500 font-bold text-xs hover:bg-red-200 transition-colors ml-1 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-coffee-200 mt-4 pt-4">
                <div className="flex justify-between text-xl font-bold text-coffee-800">
                  <span>รวม</span>
                  <span>฿{total.toFixed(2)}</span>
                </div>
              </div>

              {!showPayment ? (
                <button
                  onClick={() => setShowPayment(true)}
                  className="w-full mt-4 bg-coffee-600 text-white py-3 rounded-xl font-semibold text-lg hover:bg-coffee-700 transition-colors cursor-pointer"
                >
                  💰 ชำระเงิน
                </button>
              ) : (
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="text-sm font-medium text-coffee-700 block mb-1">
                      จำนวนเงินที่รับมา (บาท)
                    </label>
                    <input
                      type="number"
                      value={receivedAmount}
                      onChange={(e) => setReceivedAmount(e.target.value)}
                      className="w-full border-2 border-coffee-200 rounded-xl px-4 py-3 text-lg font-bold text-center focus:border-coffee-500 focus:outline-none"
                      placeholder="0.00"
                      autoFocus
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {quickAmounts.map((amt) => (
                      <button
                        key={amt}
                        onClick={() => setReceivedAmount(String(amt))}
                        className="flex-1 min-w-[60px] py-2 bg-coffee-100 text-coffee-700 rounded-lg text-sm font-medium hover:bg-coffee-200 transition-colors cursor-pointer"
                      >
                        ฿{amt}
                      </button>
                    ))}
                    <button
                      onClick={() => setReceivedAmount(String(total))}
                      className="flex-1 min-w-[60px] py-2 bg-coffee-500 text-white rounded-lg text-sm font-medium hover:bg-coffee-600 transition-colors cursor-pointer"
                    >
                      พอดี
                    </button>
                  </div>

                  {Number(receivedAmount) > 0 && (
                    <div
                      className={`text-center p-3 rounded-xl ${
                        changeAmount >= 0
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      <p className="text-sm">เงินทอน</p>
                      <p className="text-2xl font-bold">
                        ฿{changeAmount >= 0 ? changeAmount.toFixed(2) : "—"}
                      </p>
                      {changeAmount < 0 && (
                        <p className="text-xs">
                          เงินไม่พอ ขาดอีก ฿{Math.abs(changeAmount).toFixed(2)}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setShowPayment(false);
                        setReceivedAmount("");
                      }}
                      className="flex-1 py-3 border-2 border-coffee-300 text-coffee-600 rounded-xl font-semibold hover:bg-coffee-50 transition-colors cursor-pointer"
                    >
                      ยกเลิก
                    </button>
                    <button
                      onClick={handlePayment}
                      disabled={changeAmount < 0 || !receivedAmount}
                      className="flex-1 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      ✅ ยืนยัน
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
