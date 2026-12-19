import type { Metadata, Viewport } from "next";
import "./globals.css";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Meterline: what should your LLM bill be?",
  description: "Describe your LLM workload and get an itemised cost breakdown with cheaper models, caching and batch savings. Free, no login.",
  openGraph: { title: "Meterline: what should your LLM bill be?", description: "Itemise your LLM spend and see what you could save.", type: "website" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="wrap">
          <header className="top">
            <a className="brand" href="/">Meter<span>line</span></a>
            <span className="small">Free tool by Meterline</span>
          </header>
          <main id="main">{children}</main>
          <footer className="small" style={{ marginTop: 40 }}>
            Meterline is a fictional company created for a hiring assignment. Prices are list prices from provider pages; see PRICING_SOURCES.md.
          </footer>
        </div>
      </body>
    </html>
  );
}
