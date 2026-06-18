import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ระบบขายหน้าร้าน - ร้านกาแฟ",
  description: "ระบบ POS สำหรับร้านกาแฟ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className="h-full antialiased">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
