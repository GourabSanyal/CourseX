import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SESSION_HINT_KEY } from "@/lib/session-hint";
import "./globals.css";

const sessionHintScript = `(function(){try{var h=JSON.parse(localStorage.getItem(${JSON.stringify(SESSION_HINT_KEY)})||"null");document.documentElement.dataset.auth=(h&&h.signedIn)?"in":"out";}catch(e){document.documentElement.dataset.auth="out";}})();`;

export const metadata: Metadata = {
  title: {
    default: "CourseX",
    template: "%s · CourseX",
  },
  description: "Master in-demand skills with expert-led courses.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col font-sans">
        <script dangerouslySetInnerHTML={{ __html: sessionHintScript }} />
        <Providers>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
