"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: string;
  available: boolean;
}

interface OrderItem {
  menuItem: { name: string };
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

interface DashboardData {
  totalSalesToday: number;
  orderCountToday: number;
  topItems: { name: string; quantity: number; revenue: number }[];
}

type Tab = "dashboard" | "menu" | "orders";

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    category: "ร้อน",
  });

  const fetchMenu = useCallback(async () => {
    const res = await fetch("/api/menu");
    setMenuItems(await res.json());
  }, []);

  const fetchOrders = useCallback(async () => {
    const res = await fetch("/api/orders");
    setOrders(await res.json());
  }, []);

  const fetchDashboard = useCallback(async () => {
    const res = await fetch("/api/dashboard");
    setDashboard(await res.json());
  }, []);

  useEffect(() => {
    fetchMenu();
    fetchOrders();
    fetchDashboard();
  }, [fetchMenu, fetchOrders, fetchDashboard]);

  const handleAddMenu = async () => {
    if (!formData.name || !formData.price) return;
    await fetch("/api/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.name,
        price: Number(formData.price),
        category: formData.category,
      }),
    });
    setFormData({ name: "", price: "", category: "ร้อน" });
    setShowAddForm(false);
    fetchMenu();
  };

  const handleUpdateMenu = async () => {
    if (!editingItem) return;
    await fetch(`/api/menu/${editingItem.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editingItem.name,
        price: editingItem.price,
        category: editingItem.category,
        available: editingItem.available,
      }),
    });
    setEditingItem(null);
    fetchMenu();
  };

  const handleDeleteMenu = async (id: number) => {
    if (!confirm("ต้องการลบเมนูนี้ใช่ไหม?")) return;
    await fetch(`/api/menu/${id}`, { method: "DELETE" });
    fetchMenu();
  };

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: "dashboard", label: "สรุปยอดขาย", icon: "📊" },
    { key: "menu", label: "จัดการเมนู", icon: "📝" },
    { key: "orders", label: "ประวัติการขาย", icon: "📋" },
  ];

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-coffee-800 text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">⚙️</span>
            <div>
              <h1 className="text-xl font-bold">หน้าแอดมิน</h1>
              <p className="text-coffee-200 text-xs">จัดการร้านกาแฟ</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="bg-coffee-600 hover:bg-coffee-500 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              ☕ กลับหน้าขาย
            </Link>
            <button
              onClick={async () => {
                await fetch("/api/auth/logout", { method: "POST" });
                router.push("/admin/login");
                router.refresh();
              }}
              className="bg-red-600 hover:bg-red-500 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer"
            >
              🚪 ออกจากระบบ
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-6xl mx-auto px-4 mt-4">
        <div className="flex gap-2 flex-wrap">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-5 py-2.5 rounded-t-xl font-medium text-sm transition-all cursor-pointer ${
                tab === t.key
                  ? "bg-white text-coffee-800 shadow-md"
                  : "bg-coffee-200 text-coffee-600 hover:bg-coffee-100"
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 pb-8">
        <div className="bg-white rounded-b-2xl rounded-tr-2xl shadow-lg p-6 min-h-[500px]">
          {/* Dashboard Tab */}
          {tab === "dashboard" && (
            <div>
              <h2 className="text-xl font-bold text-coffee-800 mb-6">
                📊 สรุปยอดขายวันนี้
              </h2>

              {dashboard ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                    <div className="bg-gradient-to-br from-coffee-500 to-coffee-700 text-white rounded-2xl p-6">
                      <p className="text-coffee-100 text-sm">ยอดขายวันนี้</p>
                      <p className="text-3xl font-bold mt-1">
                        ฿{dashboard.totalSalesToday.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-coffee-300 to-coffee-500 text-white rounded-2xl p-6">
                      <p className="text-coffee-100 text-sm">
                        จำนวนออเดอร์วันนี้
                      </p>
                      <p className="text-3xl font-bold mt-1">
                        {dashboard.orderCountToday} ออเดอร์
                      </p>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-coffee-800 mb-3">
                    🏆 เมนูขายดีวันนี้
                  </h3>
                  {dashboard.topItems.length > 0 ? (
                    <div className="space-y-2">
                      {dashboard.topItems.map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-4 bg-coffee-50 rounded-xl p-4"
                        >
                          <span className="text-2xl font-bold text-coffee-400 w-8">
                            {i + 1}
                          </span>
                          <div className="flex-1">
                            <p className="font-semibold text-coffee-800">
                              {item.name}
                            </p>
                            <p className="text-sm text-coffee-500">
                              ขายได้ {item.quantity} แก้ว | รายได้ ฿
                              {item.revenue.toFixed(0)}
                            </p>
                          </div>
                          <div className="bg-coffee-200 rounded-full px-3 py-1 text-sm font-bold text-coffee-700">
                            {item.quantity} แก้ว
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-coffee-400 text-center py-8">
                      ยังไม่มียอดขายวันนี้
                    </p>
                  )}
                </>
              ) : (
                <p className="text-coffee-400 text-center py-8">
                  กำลังโหลดข้อมูล...
                </p>
              )}
            </div>
          )}

          {/* Menu Management Tab */}
          {tab === "menu" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-coffee-800">
                  📝 จัดการเมนู
                </h2>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="bg-coffee-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-coffee-700 transition-colors cursor-pointer"
                >
                  ➕ เพิ่มเมนูใหม่
                </button>
              </div>

              {/* Add Form */}
              {showAddForm && (
                <div className="bg-coffee-50 rounded-xl p-5 mb-6 border-2 border-coffee-200">
                  <h3 className="font-bold text-coffee-800 mb-3">
                    เพิ่มเมนูใหม่
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="ชื่อเมนู"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="border-2 border-coffee-200 rounded-lg px-3 py-2 focus:border-coffee-500 focus:outline-none"
                    />
                    <input
                      type="number"
                      placeholder="ราคา (บาท)"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({ ...formData, price: e.target.value })
                      }
                      className="border-2 border-coffee-200 rounded-lg px-3 py-2 focus:border-coffee-500 focus:outline-none"
                    />
                    <select
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      className="border-2 border-coffee-200 rounded-lg px-3 py-2 focus:border-coffee-500 focus:outline-none"
                    >
                      <option value="ร้อน">🔥 ร้อน</option>
                      <option value="เย็น">🧊 เย็น</option>
                    </select>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={handleAddMenu}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors cursor-pointer"
                    >
                      ✅ บันทึก
                    </button>
                    <button
                      onClick={() => setShowAddForm(false)}
                      className="border-2 border-coffee-300 text-coffee-600 px-4 py-2 rounded-lg font-medium hover:bg-coffee-50 transition-colors cursor-pointer"
                    >
                      ยกเลิก
                    </button>
                  </div>
                </div>
              )}

              {/* Menu List */}
              <div className="space-y-2">
                {menuItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 bg-coffee-50 rounded-xl p-4"
                  >
                    {editingItem?.id === item.id ? (
                      <>
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={editingItem.name}
                            onChange={(e) =>
                              setEditingItem({
                                ...editingItem,
                                name: e.target.value,
                              })
                            }
                            className="border-2 border-coffee-300 rounded-lg px-3 py-1.5 text-sm focus:border-coffee-500 focus:outline-none"
                          />
                          <input
                            type="number"
                            value={editingItem.price}
                            onChange={(e) =>
                              setEditingItem({
                                ...editingItem,
                                price: Number(e.target.value),
                              })
                            }
                            className="border-2 border-coffee-300 rounded-lg px-3 py-1.5 text-sm focus:border-coffee-500 focus:outline-none"
                          />
                          <select
                            value={editingItem.category}
                            onChange={(e) =>
                              setEditingItem({
                                ...editingItem,
                                category: e.target.value,
                              })
                            }
                            className="border-2 border-coffee-300 rounded-lg px-3 py-1.5 text-sm focus:border-coffee-500 focus:outline-none"
                          >
                            <option value="ร้อน">🔥 ร้อน</option>
                            <option value="เย็น">🧊 เย็น</option>
                          </select>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={handleUpdateMenu}
                            className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-green-700 cursor-pointer"
                          >
                            บันทึก
                          </button>
                          <button
                            onClick={() => setEditingItem(null)}
                            className="bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-300 cursor-pointer"
                          >
                            ยกเลิก
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="text-xl">
                          {item.category === "ร้อน" ? "☕" : "🧊"}
                        </span>
                        <div className="flex-1">
                          <p className="font-semibold text-coffee-800">
                            {item.name}
                          </p>
                          <p className="text-sm text-coffee-500">
                            ฿{item.price.toFixed(0)} | {item.category}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => setEditingItem({ ...item })}
                            className="bg-coffee-200 text-coffee-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-coffee-300 cursor-pointer"
                          >
                            ✏️ แก้ไข
                          </button>
                          <button
                            onClick={() => handleDeleteMenu(item.id)}
                            className="bg-red-100 text-red-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-red-200 cursor-pointer"
                          >
                            🗑️ ลบ
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Orders History Tab */}
          {tab === "orders" && (
            <div>
              <h2 className="text-xl font-bold text-coffee-800 mb-6">
                📋 ประวัติการขาย
              </h2>

              {orders.length === 0 ? (
                <p className="text-coffee-400 text-center py-8">
                  ยังไม่มีประวัติการขาย
                </p>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <details
                      key={order.id}
                      className="bg-coffee-50 rounded-xl overflow-hidden group"
                    >
                      <summary className="flex items-center justify-between p-4 cursor-pointer hover:bg-coffee-100 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="bg-coffee-200 text-coffee-700 px-2 py-1 rounded-lg text-xs font-bold">
                            #{order.id}
                          </span>
                          <span className="text-sm text-coffee-600">
                            {new Date(order.createdAt).toLocaleString("th-TH")}
                          </span>
                        </div>
                        <span className="font-bold text-coffee-800">
                          ฿{order.total.toFixed(2)}
                        </span>
                      </summary>
                      <div className="px-4 pb-4 border-t border-coffee-200">
                        <div className="mt-3 space-y-1">
                          {order.items.map((item, i) => (
                            <div
                              key={i}
                              className="flex justify-between text-sm text-coffee-600"
                            >
                              <span>
                                {item.menuItem.name} x{item.quantity}
                              </span>
                              <span>
                                ฿{(item.price * item.quantity).toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="mt-2 pt-2 border-t border-coffee-200 text-sm text-coffee-500">
                          <span>
                            รับเงิน ฿{order.received.toFixed(2)} | เงินทอน ฿
                            {order.change.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </details>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
