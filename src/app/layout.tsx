import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Literata } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const literata = Literata({ variable: "--font-literata", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "MyNovelList", template: "%s · MyNovelList" },
  description: "Keep track of the novels and webnovels you read.",
};

export const viewport: Viewport = { colorScheme: "light dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={literata.variable}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 outline-none"
        >
          {children}
        </main>
        <Analytics />
      </body>
    </html>
  );
}
