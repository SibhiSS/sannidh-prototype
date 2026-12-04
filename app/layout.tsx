import type { Metadata, Viewport } from "next";
import { Noto_Sans_Tamil, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Shell } from "@/components/ui";
import { PwaRegister } from "@/components/pwa";
import { APP_NAME } from "@/lib/config";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  display: "swap",
});
// Tamil letters only (variable weight), used after Jakarta in --font-sans.
const tamil = Noto_Sans_Tamil({ variable: "--font-tamil", subsets: ["tamil"], display: "swap" });

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Home repairs, groceries and rides for you and your family",
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "black-translucent" },
};

// initialScale 1 and no maximum-scale, so pinch-zoom still works. viewportFit lets the bottom nav use the safe area.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} ${tamil.variable}`} data-simple="">
      <body className="bg-tile font-sans">
        <PwaRegister />
        <StoreProvider>
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  );
}
