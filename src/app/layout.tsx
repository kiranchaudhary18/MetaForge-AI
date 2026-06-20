import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MetaForge AI – Professional SEO Meta Tag Generator",
  description: "Generate production-ready SEO meta tags, Open Graph tags, Twitter cards, robots.txt, sitemap.xml, and JSON-LD schema in seconds. Free, responsive, and easy to use.",
  keywords: ["SEO generator", "meta tags", "Open Graph", "Twitter cards", "robots.txt generator", "sitemap generator", "JSON-LD schema", "web development tools"],
  authors: [{ name: "Kiran Dekaliya" }],
  openGraph: {
    title: "MetaForge AI – Professional SEO Meta Tag Generator",
    description: "Generate production-ready SEO meta tags, Open Graph tags, Twitter cards, robots.txt, sitemap.xml, and JSON-LD schema in seconds.",
    type: "website",
    url: "https://metaforge-ai.vercel.app",
    siteName: "MetaForge AI",
  },
  twitter: {
    card: "summary_large_image",
    title: "MetaForge AI – Professional SEO Meta Tag Generator",
    description: "Generate production-ready SEO meta tags, Open Graph tags, Twitter cards, robots.txt, sitemap.xml, and JSON-LD schema in seconds.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.getItem('theme') === 'light' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: light)').matches)) {
                  document.documentElement.classList.remove('dark');
                  localStorage.setItem('theme', 'light');
                } else {
                  document.documentElement.classList.add('dark');
                  localStorage.setItem('theme', 'dark');
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased font-sans bg-background text-foreground min-h-screen flex flex-col`}
      >
        {children}
      </body>
    </html>
  );
}
