"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import QRCode from "qrcode";

type InputType = "url" | "text" | "wifi" | "vcard";
type WifiEncryption = "WPA" | "WEP" | "nopass";

interface WifiData {
  ssid: string;
  password: string;
  encryption: WifiEncryption;
  hidden: boolean;
}

interface VCardData {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  company: string;
  title: string;
  url: string;
}

const INPUT_TABS: { type: InputType; label: string; icon: string }[] = [
  { type: "url", label: "URL", icon: "🔗" },
  { type: "text", label: "Text", icon: "📝" },
  { type: "wifi", label: "WiFi", icon: "📶" },
  { type: "vcard", label: "vCard", icon: "👤" },
];

function buildWifiString(data: WifiData): string {
  const escaped = (s: string) =>
    s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/:/g, "\\:").replace(/"/g, '\\"');
  return `WIFI:T:${data.encryption};S:${escaped(data.ssid)};P:${escaped(data.password)};H:${data.hidden ? "true" : ""};;`;
}

function buildVCardString(data: VCardData): string {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${data.lastName};${data.firstName};;;`,
    `FN:${data.firstName} ${data.lastName}`,
  ];
  if (data.company) lines.push(`ORG:${data.company}`);
  if (data.title) lines.push(`TITLE:${data.title}`);
  if (data.phone) lines.push(`TEL:${data.phone}`);
  if (data.email) lines.push(`EMAIL:${data.email}`);
  if (data.url) lines.push(`URL:${data.url}`);
  lines.push("END:VCARD");
  return lines.join("\n");
}

export default function QRGeneratorPage() {
  const [inputType, setInputType] = useState<InputType>("url");
  const [urlText, setUrlText] = useState("https://");
  const [plainText, setPlainText] = useState("");
  const [wifi, setWifi] = useState<WifiData>({
    ssid: "",
    password: "",
    encryption: "WPA",
    hidden: false,
  });
  const [vcard, setVcard] = useState<VCardData>({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    company: "",
    title: "",
    url: "",
  });
  const [fgColor, setFgColor] = useState("#1e1b4b");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [frameText, setFrameText] = useState("");
  const [frameColor, setFrameColor] = useState("#6366f1");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [svgString, setSvgString] = useState("");

  const getQRData = useCallback((): string => {
    switch (inputType) {
      case "url":
        return urlText;
      case "text":
        return plainText;
      case "wifi":
        return buildWifiString(wifi);
      case "vcard":
        return buildVCardString(vcard);
    }
  }, [inputType, urlText, plainText, wifi, vcard]);

  useEffect(() => {
    const data = getQRData();
    if (!data || data === "https://") return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const qrSize = 280;
    const frameHeight = frameText ? 40 : 0;
    const padding = 16;
    const totalWidth = qrSize + padding * 2;
    const totalHeight = qrSize + padding * 2 + frameHeight;

    canvas.width = totalWidth;
    canvas.height = totalHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(0, 0, totalWidth, totalHeight, 16);
    ctx.fill();

    const offscreen = document.createElement("canvas");
    QRCode.toCanvas(offscreen, data, {
      width: qrSize,
      margin: 2,
      color: { dark: fgColor, light: bgColor },
      errorCorrectionLevel: "M",
    }).then(() => {
      ctx.drawImage(offscreen, padding, padding, qrSize, qrSize);

      if (frameText) {
        ctx.fillStyle = frameColor;
        ctx.beginPath();
        ctx.roundRect(0, qrSize + padding, totalWidth, frameHeight + padding, [0, 0, 16, 16]);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 16px 'Sarabun', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(frameText, totalWidth / 2, qrSize + padding + (frameHeight + padding) / 2, totalWidth - 32);
      }
    });

    QRCode.toString(data, {
      type: "svg",
      width: qrSize,
      margin: 2,
      color: { dark: fgColor, light: bgColor },
      errorCorrectionLevel: "M",
    }).then((svg) => setSvgString(svg));
  }, [getQRData, fgColor, bgColor, frameText, frameColor]);

  const exportPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "qrcode.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const exportSVG = () => {
    if (!svgString) return;
    let finalSvg = svgString;
    if (frameText) {
      const match = svgString.match(/width="(\d+)"/);
      const w = match ? parseInt(match[1]) : 280;
      const frameH = 40;
      const newH = w + frameH;
      finalSvg = svgString
        .replace(/height="(\d+)"/, `height="${newH}"`)
        .replace(
          "</svg>",
          `<rect x="0" y="${w - frameH}" width="${w}" height="${frameH * 2}" rx="0" fill="${frameColor}"/>` +
            `<text x="${w / 2}" y="${w + frameH / 2}" text-anchor="middle" dominant-baseline="central" ` +
            `fill="#fff" font-size="14" font-weight="bold" font-family="sans-serif">${frameText}</text></svg>`
        );
    }
    const blob = new Blob([finalSvg], { type: "image/svg+xml" });
    const link = document.createElement("a");
    link.download = "qrcode.svg";
    link.href = URL.createObjectURL(blob);
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const hasData =
    (inputType === "url" && urlText && urlText !== "https://") ||
    (inputType === "text" && plainText) ||
    (inputType === "wifi" && wifi.ssid) ||
    (inputType === "vcard" && (vcard.firstName || vcard.lastName));

  const COLOR_PRESETS = [
    { fg: "#1e1b4b", bg: "#ffffff", label: "Indigo" },
    { fg: "#dc2626", bg: "#fff1f2", label: "Rose" },
    { fg: "#059669", bg: "#ecfdf5", label: "Emerald" },
    { fg: "#7c3aed", bg: "#f5f3ff", label: "Violet" },
    { fg: "#ea580c", bg: "#fff7ed", label: "Orange" },
    { fg: "#0284c7", bg: "#f0f9ff", label: "Sky" },
    { fg: "#000000", bg: "#ffffff", label: "Classic" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-indigo-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl shadow-lg">
            ⬛
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              QR Code Generator
            </h1>
            <p className="text-xs text-gray-500">สร้าง QR Code ได้ง่ายๆ ฟรี!</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left Panel - Input */}
          <div className="lg:col-span-3 space-y-6">
            {/* Input Type Tabs */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-1.5">
              <div className="grid grid-cols-4 gap-1">
                {INPUT_TABS.map((tab) => (
                  <button
                    key={tab.type}
                    onClick={() => setInputType(tab.type)}
                    className={`py-3 px-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                      inputType === tab.type
                        ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md scale-[1.02]"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <span className="block text-lg mb-0.5">{tab.icon}</span>
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Fields */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                ข้อมูล {INPUT_TABS.find((t) => t.type === inputType)?.label}
              </h2>

              {inputType === "url" && (
                <input
                  type="url"
                  value={urlText}
                  onChange={(e) => setUrlText(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-gray-800"
                />
              )}

              {inputType === "text" && (
                <textarea
                  value={plainText}
                  onChange={(e) => setPlainText(e.target.value)}
                  placeholder="พิมพ์ข้อความที่ต้องการ..."
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition resize-none text-gray-800"
                />
              )}

              {inputType === "wifi" && (
                <div className="space-y-4">
                  <input
                    type="text"
                    value={wifi.ssid}
                    onChange={(e) => setWifi({ ...wifi, ssid: e.target.value })}
                    placeholder="ชื่อ WiFi (SSID)"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-gray-800"
                  />
                  <input
                    type="password"
                    value={wifi.password}
                    onChange={(e) => setWifi({ ...wifi, password: e.target.value })}
                    placeholder="รหัสผ่าน"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-gray-800"
                  />
                  <div className="flex gap-3 flex-wrap">
                    {(["WPA", "WEP", "nopass"] as WifiEncryption[]).map((enc) => (
                      <button
                        key={enc}
                        onClick={() => setWifi({ ...wifi, encryption: enc })}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                          wifi.encryption === enc
                            ? "bg-indigo-100 text-indigo-700 ring-2 ring-indigo-300"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {enc === "nopass" ? "ไม่มีรหัส" : enc}
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={wifi.hidden}
                      onChange={(e) => setWifi({ ...wifi, hidden: e.target.checked })}
                      className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    เครือข่ายซ่อนอยู่ (Hidden Network)
                  </label>
                </div>
              )}

              {inputType === "vcard" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={vcard.firstName}
                      onChange={(e) => setVcard({ ...vcard, firstName: e.target.value })}
                      placeholder="ชื่อ"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-gray-800"
                    />
                    <input
                      type="text"
                      value={vcard.lastName}
                      onChange={(e) => setVcard({ ...vcard, lastName: e.target.value })}
                      placeholder="นามสกุล"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-gray-800"
                    />
                  </div>
                  <input
                    type="tel"
                    value={vcard.phone}
                    onChange={(e) => setVcard({ ...vcard, phone: e.target.value })}
                    placeholder="เบอร์โทรศัพท์"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-gray-800"
                  />
                  <input
                    type="email"
                    value={vcard.email}
                    onChange={(e) => setVcard({ ...vcard, email: e.target.value })}
                    placeholder="อีเมล"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-gray-800"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={vcard.company}
                      onChange={(e) => setVcard({ ...vcard, company: e.target.value })}
                      placeholder="บริษัท"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-gray-800"
                    />
                    <input
                      type="text"
                      value={vcard.title}
                      onChange={(e) => setVcard({ ...vcard, title: e.target.value })}
                      placeholder="ตำแหน่ง"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-gray-800"
                    />
                  </div>
                  <input
                    type="url"
                    value={vcard.url}
                    onChange={(e) => setVcard({ ...vcard, url: e.target.value })}
                    placeholder="เว็บไซต์"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-gray-800"
                  />
                </div>
              )}
            </div>

            {/* Customization */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                ปรับแต่ง
              </h2>

              {/* Color Presets */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ธีมสี
                </label>
                <div className="flex gap-2 flex-wrap">
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => {
                        setFgColor(preset.fg);
                        setBgColor(preset.bg);
                      }}
                      className={`w-10 h-10 rounded-full border-2 transition-transform hover:scale-110 ${
                        fgColor === preset.fg && bgColor === preset.bg
                          ? "border-indigo-500 scale-110 shadow-md"
                          : "border-gray-200"
                      }`}
                      style={{
                        background: `conic-gradient(${preset.fg} 0% 50%, ${preset.bg} 50% 100%)`,
                      }}
                      title={preset.label}
                    />
                  ))}
                </div>
              </div>

              {/* Custom Colors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    สี QR Code
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm font-mono text-gray-700 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    สีพื้นหลัง
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm font-mono text-gray-700 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Frame Text */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ข้อความใต้ QR Code (Frame)
                </label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={frameText}
                    onChange={(e) => setFrameText(e.target.value)}
                    placeholder="เช่น Scan Me!, WiFi ร้าน..."
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-gray-800"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={frameColor}
                      onChange={(e) => setFrameColor(e.target.value)}
                      className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - Preview & Export */}
          <div className="lg:col-span-2">
            <div className="sticky top-24 space-y-6">
              {/* Preview */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                  Preview
                </h2>
                <div className="flex justify-center">
                  {hasData ? (
                    <div className="rounded-2xl shadow-lg overflow-hidden inline-block">
                      <canvas ref={canvasRef} className="block max-w-full h-auto" />
                    </div>
                  ) : (
                    <div className="w-64 h-64 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-50 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200">
                      <span className="text-5xl mb-3">📱</span>
                      <p className="text-sm font-medium">กรอกข้อมูลเพื่อสร้าง QR</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Export Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={exportPNG}
                  disabled={!hasData}
                  className="py-3.5 px-4 rounded-xl font-semibold text-sm transition-all duration-200 bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-md"
                >
                  📥 Export PNG
                </button>
                <button
                  onClick={exportSVG}
                  disabled={!hasData}
                  className="py-3.5 px-4 rounded-xl font-semibold text-sm transition-all duration-200 bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-md"
                >
                  📥 Export SVG
                </button>
              </div>

              {/* Quick Tips */}
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-5 border border-indigo-100">
                <h3 className="text-sm font-semibold text-indigo-700 mb-2">💡 Tips</h3>
                <ul className="text-xs text-indigo-600/80 space-y-1.5">
                  <li>• ใช้สีเข้ม-อ่อน contrast สูงเพื่อให้สแกนง่าย</li>
                  <li>• PNG เหมาะสำหรับใช้งานทั่วไป</li>
                  <li>• SVG เหมาะสำหรับพิมพ์ขนาดใหญ่</li>
                  <li>• WiFi QR สแกนแล้วเชื่อมต่ออัตโนมัติ</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 py-6 text-center text-xs text-gray-400 border-t border-gray-100">
        QR Code Generator &mdash; Built with Next.js &amp; qrcode.js
      </footer>
    </div>
  );
}
