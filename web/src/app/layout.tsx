import type { Metadata, Viewport } from "next";
import React, { Suspense } from "react";
import { Plus_Jakarta_Sans, Noto_Sans_Malayalam } from "next/font/google";
import "./globals.css";
import { getServerLanguage } from "@/lib/i18n/server";
import { LanguageProvider } from "@/components/providers/language-provider";
import { NavigationLoader } from "@/components/layout/navigation-loader";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

const notoMalayalam = Noto_Sans_Malayalam({
  subsets: ["malayalam", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-malayalam",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#176B45",
};

export const metadata: Metadata = {
  title: {
    default: "KSEB",
    template: "%s | KSEB",
  },
  description:
    "പൊതുജനങ്ങൾക്കായുള്ള ഔദ്യോഗിക ഓഫീസ് വിവരങ്ങളും പദ്ധതികളും അറിയിപ്പുകളും | Official public information, schemes, and announcements portal.",
  icons: {
    icon: "/images/kseb-official-logo.svg",
    shortcut: "/images/kseb-official-logo.svg",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getServerLanguage();

  return (
    <html
      lang={lang}
      className={`${plusJakarta.variable} ${notoMalayalam.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#F7F9F7] text-[#17231D] antialiased">
        <LanguageProvider initialLang={lang}>
          <Suspense fallback={null}>
            <NavigationLoader />
          </Suspense>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
