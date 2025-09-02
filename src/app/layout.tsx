import "./globals.css";
import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import QueryProvider from "@/components/layout/QueryProvider"; // Client wrapper
import { ReactNode } from "react";
import { ToastContainer } from 'react-toastify';

export const metadata: Metadata = {
  title: "Gatherly",
  description: "Gatherly - Event Management Platform",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex flex-col min-h-screen">
        <QueryProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <ToastContainer position="top-right" autoClose={3000} />
          {/* <Footer /> */}
        </QueryProvider>
      </body>
    </html>
  );
}
