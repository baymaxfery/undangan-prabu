import type { Metadata } from "next";
import { Geist, Geist_Mono, Great_Vibes, Cormorant_Garamond, Poppins } from "next/font/google";
import "./globals.css";

const script = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--script" });
const elegant = Cormorant_Garamond({ subsets: ["latin"], variable: "--elegant" });
const modern = Poppins({ weight: ["400","600"], subsets: ["latin"], variable: "--modern" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Undangan Prabu",
  applicationName: "Undangan Prabu",
  robots: { index: false },
  description: "Undangan pernikahan digital",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} ${script.variable} ${elegant.variable} ${modern.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
