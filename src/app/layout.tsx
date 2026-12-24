import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "./site.css";
import { SITE_URL } from "@/lib/site";
import { DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import { LayoutShell } from "@/components/layout/LayoutShell";
import { buildSearchIndex } from "@/lib/searchIndex";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Ujjwal Jain | Backend and full-stack, looking for SDE internships",
    template: "%s | Ujjwal Jain",
  },
  description: DEFAULT_DESCRIPTION,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
    title: "Ujjwal Jain | Backend and full-stack, looking for SDE internships",
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Ujjwal Jain | Backend and full-stack, looking for SDE internships",
    description: DEFAULT_DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F7F3" },
    { media: "(prefers-color-scheme: dark)", color: "#181916" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            // "js" shows controls that need it. "bands-seen" stops the opening from replaying within a visit.
            __html: `(function(){var r=document.documentElement,d=null;r.classList.add("js");try{d=JSON.parse(localStorage.getItem("pos-darkMode"))}catch(e){}if(d===null?matchMedia("(prefers-color-scheme: dark)").matches:d)r.classList.add("dark");try{if(sessionStorage.getItem("bands"))r.classList.add("bands-seen");else if(location.pathname==="/")sessionStorage.setItem("bands","1")}catch(e){}})();`,
          }}
        />
      </head>
      <body
        className={`${archivo.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <LayoutShell searchEntries={buildSearchIndex()}>{children}</LayoutShell>
      </body>
    </html>
  );
}
