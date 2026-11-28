import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { PageTransitionProvider } from "@/components/PageTransition";
import { site } from "@/content/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { title: site.title, description: site.description, url: site.url, siteName: site.name, type: "website" },
  icons: {
    icon: [
      { url: "/favicon/favicon.ico", sizes: "any" },
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/favicon/apple-touch-icon.png",
  },
  manifest: "/favicon/site.webmanifest",
};

// Runs before paint:
// 1. sets the saved theme (dark by default), so there is no flash of the wrong one;
// 2. marks JS as available, which enables the scroll reveals;
// 3. when someone lands at the top of the home page (no #link, not back/forward, first visit this
//    session, no reduced motion), holds the page back
//    so the headline can type in first. If the typing hasn't started after 6s (scripts failed),
//    the page is released so nobody is left looking at an empty screen.
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');var t;try{t=localStorage.getItem('theme')}catch(e){}if(!t){t='dark'}d.setAttribute('data-theme',t);try{if(location.pathname==='/'&&!location.hash&&(performance.getEntriesByType('navigation')[0]||{}).type!=='back_forward'&&!sessionStorage.getItem('intro-seen')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('intro-pending');setTimeout(function(){if(!window.__introStarted)d.classList.remove('intro-pending')},6000)}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <PageTransitionProvider>
          <Nav />
          <main className="flex-1">{children}</main>
          <Footer />
        </PageTransitionProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
