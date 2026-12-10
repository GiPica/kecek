import type { Metadata } from "next";
import { DM_Sans, IBM_Plex_Mono, Manrope, Nunito, Space_Grotesk } from "next/font/google";
import { SETTINGS_KEY } from "@/lib/settings";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"] });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kecek: Malay to Kelantan and Sarawak dialect",
  description: "Type Standard Malay and get it back in Kelantan or Sarawak dialect.",
};

// Runs before paint so a saved appearance does not flash the default colours first.
const applySavedSettings = `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(SETTINGS_KEY)})||"{}");if(s.appearance==="kopitiam"||s.appearance==="kamus")document.documentElement.dataset.appearance=s.appearance;if(s.lang==="bm")document.documentElement.lang="ms"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = [spaceGrotesk, dmSans, nunito, manrope, plexMono].map((f) => f.variable).join(" ");
  return (
    <html lang="en" data-appearance="pelikat" className={`${fonts} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applySavedSettings }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
