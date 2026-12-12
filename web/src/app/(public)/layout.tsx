import React from "react";
import { getOfficeSettings } from "@/lib/cms/client";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { InitialLoader } from "@/components/layout/initial-loader";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getOfficeSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <InitialLoader settings={settings} />
      <PublicHeader settings={settings} />
      <main id="main-content" className="kseb-subtle-gradient flex-1">
        {children}
      </main>
      <PublicFooter settings={settings} />
    </div>
  );
}
