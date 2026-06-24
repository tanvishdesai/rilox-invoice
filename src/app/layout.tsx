import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rilox EV — Invoice Generator | Marut Enterprise",
  description: "GST tax invoice generator for Marut Enterprise (Rilox EV dealer).",
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
