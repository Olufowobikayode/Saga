import type { Metadata } from "next";
import Script from 'next/script';
import { inter, cormorant } from "./fonts";
import "./globals.css";
import Footer from "@/components/Footer";
import AdBlockerDetector from "@/components/AdBlockerDetector";

export const metadata: Metadata = {
  title: "Saga AI - The Art of Strategy",
  description: "Strategy is an Art. I am its Master.",
  other: {
    "google-adsense-account": process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_ID || "ca-pub-1854820451701861",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* The <head> is for sacred runes of metadata and fonts. The Ad-Scribe's invocation is summoned elsewhere. */}
      </head>
      <body className={`${inter.variable} ${cormorant.variable} antialiased`}>
        <AdBlockerDetector />
        
        {/* The structure of the mortal realm, containing the main prophecies and the footer. */}
        <div className="flex flex-col min-h-screen">
          <main className="flex-grow">
            {children}
          </main>
          <Footer />
        </div>

        {/* 
          Google AdSense script loaded after interactive for optimal performance.
          Its 'afterInteractive' strategy ensures it does not hinder the seeker's initial experience,
          awakening only after the main vessel has fully materialized. This is the sacred rite of Next.js.
        */}
        <Script
            id="saga-adsense-script"
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_ID || 'ca-pub-1854820451701861'}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
        />
      </body>
    </html>
  );
}