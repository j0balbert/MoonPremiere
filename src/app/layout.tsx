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
  title: "MoonPremiere — OTT & Theatre Movie Releases in India",
  description:
    "Discover OTT release dates, streaming platforms (Netflix, Prime Video, JioHotstar & more), and theatre releases across India in Malayalam, Tamil, Hindi, and English.",
  applicationName: "MoonPremiere",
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
  themeColor: "#040406",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Runs synchronously before first paint so accent rotates between red/blue/green on every visit with zero flash.
const ACCENT_BOOT_SCRIPT = `(function(){try{var c=['red','blue','green'];var p=localStorage.getItem('moonpremiere_last_accent');var pool=c.filter(function(x){return x!==p;});var n=pool[Math.floor(Math.random()*pool.length)]||'red';document.documentElement.dataset.accent=n;localStorage.setItem('moonpremiere_last_accent',n);}catch(e){document.documentElement.dataset.accent='red';}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-accent="red"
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
