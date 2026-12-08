import type { Metadata } from "next";
import { Bagel_Fat_One, Figtree } from "next/font/google";
import "./globals.css";

const display = Bagel_Fat_One({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
});

const body = Figtree({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kecek: Malay to Kelantan and Sarawak dialect",
  description: "Type Standard Malay and get it back in Kelantan or Sarawak dialect.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
