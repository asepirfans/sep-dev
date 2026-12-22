import type { Metadata } from "next";
import { Familjen_Grotesk } from "next/font/google";
import "./globals.css";

const familjen = Familjen_Grotesk({
  variable: "--font-site",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Asep Irfan Setiawan — Software & Automation Engineer",
    template: "%s | Asep Irfan Setiawan",
  },
  description:
    "Asep Irfan Setiawan builds software and automation for factories: PLCs, vision inspection, machine monitoring and internal tools.",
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
      "Software and automation for factories: PLCs, vision inspection, machine monitoring and internal tools.",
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
      className={`${familjen.variable} h-full`}
    >
      <head>
        {/* Preconnect to external resources */}
        <link rel="preconnect" href="https://weqnhbkrhwqbbcziyahx.supabase.co" />
        <link rel="dns-prefetch" href="https://weqnhbkrhwqbbcziyahx.supabase.co" />
        <link rel="preconnect" href="https://images.unsplash.com" />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
