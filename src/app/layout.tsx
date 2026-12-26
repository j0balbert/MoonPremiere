import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { StarfieldBackground } from "@/components/StarfieldBackground";
import { IntroAnimation } from "@/components/IntroAnimation";
import { Navbar } from "@/components/Navbar";
import { AttributionFooter } from "@/components/AttributionFooter";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Moon Premiere — Your Universe of Cinema",
    template: "%s | Moon Premiere",
  },
  description:
    "Discover upcoming theatre releases, confirmed OTT dates, where to watch across India and worldwide, live release countdowns, box office rankings, and daily movie quizzes.",
  applicationName: "MoonPremiere",
  openGraph: {
    title: "Moon Premiere — Your Universe of Cinema",
    description:
      "Track Malayalam, Tamil, Telugu, Hindi & English theatrical and OTT movie releases, live countdowns, streaming platforms, box office, and daily movie quizzes.",
    siteName: "Moon Premiere",
    type: "website",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "MoonPremiere",
  },
};

export const viewport: Viewport = {
  themeColor: "#050508",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Synchronously rotates refined cinema accents on each fresh visit (purple, blue, red, green) with zero flash.
const ACCENT_BOOT_SCRIPT = `(function(){try{var c=['purple','blue','red','green'];var p=localStorage.getItem('moonpremiere_last_accent');var pool=c.filter(function(x){return x!==p;});var n=pool[Math.floor(Math.random()*pool.length)]||'purple';document.documentElement.dataset.accent=n;localStorage.setItem('moonpremiere_last_accent',n);}catch(e){document.documentElement.dataset.accent='purple';}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-accent="purple"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: ACCENT_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-void font-sans text-zinc-100 antialiased selection:bg-accent/30 selection:text-white">
        <Providers>
          <StarfieldBackground />
          <IntroAnimation />
          <div className="relative z-10 flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <AttributionFooter />
          </div>
        </Providers>
      </body>
    </html>
  );
}
