import type { Metadata } from "next";
import { asset } from "@/lib/base-path";
import { SiteShell } from "@/components/sites/toketukcanarias/SiteShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "TokeTuk Canarias - Descubre Tenerife en Tuk Tuk - TokeTuk Canarias",
  description:
    "Tours en tuk tuk 100% eléctricos por Tenerife y Gran Canaria. Descubre los rincones con más encanto, secretos escondidos y monumentos.",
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
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
