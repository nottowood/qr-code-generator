"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error || "เข้าสู่ระบบไม่สำเร็จ");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">☕</div>
          <h1 className="text-2xl font-bold text-coffee-800">
            เข้าสู่ระบบแอดมิน
          </h1>
          <p className="text-coffee-400 text-sm mt-1">
            กรุณากรอกชื่อผู้ใช้และรหัสผ่าน
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-coffee-700 block mb-1">
              ชื่อผู้ใช้
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border-2 border-coffee-200 rounded-xl px-4 py-3 focus:border-coffee-500 focus:outline-none"
              placeholder="ชื่อผู้ใช้"
              autoFocus
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-coffee-700 block mb-1">
              รหัสผ่าน
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border-2 border-coffee-200 rounded-xl px-4 py-3 focus:border-coffee-500 focus:outline-none"
              placeholder="รหัสผ่าน"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-coffee-600 text-white py-3 rounded-xl font-semibold text-lg hover:bg-coffee-700 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? "กำลังเข้าสู่ระบบ..." : "🔓 เข้าสู่ระบบ"}
          </button>
        </form>

        <div className="text-center mt-6">
          <a
            href="/"
            className="text-coffee-400 text-sm hover:text-coffee-600 transition-colors"
          >
            ← กลับหน้าขาย
          </a>
        </div>
      </div>
    </div>
  );
}
