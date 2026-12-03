import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Slowpour",
  description: "A small demo shop. Nothing here is for sale.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-stone-50 text-stone-900 antialiased">
        <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-6">
          <header className="flex justify-between py-6">
            <Link href="/" className="font-semibold">
              Slowpour
            </Link>
            <Link href="/cart">Cart</Link>
          </header>
          <main className="flex-1 py-10">{children}</main>
          <footer className="py-6 text-sm text-stone-500">
            A demo shop. Nothing here is for sale.
          </footer>
        </div>
      </body>
    </html>
  );
}
