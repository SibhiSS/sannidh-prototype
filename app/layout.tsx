import type { Metadata } from "next";
import { Hind_Madurai } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Shell } from "@/components/ui";
import { APP_NAME } from "@/lib/config";

// Indian-designed typeface with Tamil coverage, ready for Tamil labels later.
const bodyFont = Hind_Madurai({
  variable: "--font-body",
  subsets: ["latin", "tamil"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Home services for you and your family",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bodyFont.variable} antialiased`}>
      <body className="bg-zinc-100 font-sans">
        <StoreProvider>
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  );
}
