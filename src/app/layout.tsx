import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
import Link from "next/link";

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: { default: "My Store", template: "%s | My Store" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <nav className="flex gap-4 p-4">
            <Link href="/">Home</Link>
            <Link href="/cart">Cart</Link>
          </nav>
          {children}
        </Providers>
      </body>
    </html>
  );
}