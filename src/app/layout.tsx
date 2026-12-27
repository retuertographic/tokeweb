import type { Metadata } from "next";
import { asset } from "@/lib/base-path";
import { CONSENT_BOOT_SCRIPT } from "@/components/sites/toketukcanarias/Consent";
import { SiteShell } from "@/components/sites/toketukcanarias/SiteShell";
import { HIDE_FROM_SEARCH, HOME_DESCRIPTION, HOME_TITLE, SITE_NAME, SITE_URL } from "@/components/sites/toketukcanarias/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  applicationName: SITE_NAME,
  ...(HIDE_FROM_SEARCH && { robots: { index: false, follow: false } }),
  icons: {
    icon: asset("/sites/toketukcanarias/icons/favicon.png"),
    apple: asset("/sites/toketukcanarias/icons/apple-touch-icon.png"),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: CONSENT_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
