
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ServiceWorkerRegistration from "./components/ServiceWorkerRegistration";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://pdflunaro.pages.dev"),

  title: {
    default: "PDFLunaro – Free Online PDF Tools",
    template: "%s | PDFLunaro",
  },

  description:
    "Merge, split, compress, rotate and convert PDF files online with PDFLunaro. Simple, fast and free PDF tools.",

  applicationName: "PDFLunaro",

  manifest: "/manifest.webmanifest",

  appleWebApp: {
    capable: true,
    title: "PDFLunaro",
    statusBarStyle: "black-translucent",
  },

  keywords: [
    "free PDF tools",
    "PDF merger",
    "PDF splitter",
    "PDF compressor",
    "PDF to JPG",
    "JPG to PDF",
    "rotate PDF",
    "online PDF tools",
  ],

  verification: {
    google: "oRXVj_QyUkYDcr2hz_Ko_KRbQqpMG9NKA2zp6dVqvTA",
  },

  openGraph: {
    title: "PDFLunaro – Free Online PDF Tools",
    description:
      "Manage your PDF documents with simple and powerful online tools.",
    url: "https://pdflunaro.pages.dev",
    siteName: "PDFLunaro",
    type: "website",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#090817",
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "PDFLunaro",
  alternateName: "PDFLunaro PDF Tools",
  url: "https://pdflunaro.pages.dev/",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema),
          }}
        />

        {children}

        <script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "2a2f478122ea472283cf0fb98d25e834"}'
        />
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
