import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: {
    default: "Asep Irfan Setiawan — Software & Automation Engineer",
    template: "%s | Asep Irfan Setiawan",
  },
  description:
    "Personal portfolio and engineering case studies of Asep Irfan Setiawan. Specializing in industrial automation, PLC programming, computer vision inspection, and scalable backend software systems.",
  keywords: [
    "Asep Irfan Setiawan",
    "Software Engineer",
    "Automation Engineer",
    "PLC Programming",
    "Modbus",
    "Industrial IoT",
    "Computer Vision",
    "YOLO",
    "OCR Inspection",
    "Next.js",
    "Python",
    "FastAPI",
    "PT Samjin Indonesia",
  ],
  authors: [{ name: "Asep Irfan Setiawan" }],
  creator: "Asep Irfan Setiawan",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://asepirfan.dev",
    siteName: "Asep Irfan Setiawan Portfolio",
    title: "Asep Irfan Setiawan — Software & Automation Engineer",
    description:
      "Reliable software systems, automation workflows, and internal tools engineered with practical precision.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <head>
        {/* Preconnect to external resources */}
        <link rel="preconnect" href="https://weqnhbkrhwqbbcziyahx.supabase.co" />
        <link rel="dns-prefetch" href="https://weqnhbkrhwqbbcziyahx.supabase.co" />
        <link rel="preconnect" href="https://images.unsplash.com" />
      </head>
      <body className="min-h-full flex flex-col bg-[#0d0f12] text-[#f0f3f6]">{children}</body>
    </html>
  );
}
