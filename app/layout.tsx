import type { Metadata } from "next";
import { project } from "@/config/project";
import "./globals.css";
export const metadata: Metadata = project;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
