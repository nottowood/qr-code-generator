import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "QR Code Generator",
  description: "สร้าง QR Code สำหรับ URL, ข้อความ, WiFi, vCard พร้อมปรับแต่งสีและ Export",
};

export default function QRGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
