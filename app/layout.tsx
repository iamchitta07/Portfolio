import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  authors: [{ name: "Chittajit Nath" }],
  creator: "Chittajit Nath",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
