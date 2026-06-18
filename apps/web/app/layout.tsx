import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "Seloko Artspace — Tiket Event Seni & Pertunjukan",
  description:
    "Platform tiket untuk semua jenis event: musik, pameran, teater, dan lainnya. Pesan tiket dengan mudah di Seloko Artspace.",
  openGraph: {
    title: "Seloko Artspace",
    description: "Tiket untuk semua jenis event seni & pertunjukan.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
