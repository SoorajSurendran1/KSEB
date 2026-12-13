import React from "react";
import type { Metadata } from "next";
import { getFaqs, getOfficeSettings } from "@/lib/cms/client";
import { getServerLanguage } from "@/lib/i18n/server";
import { dictionary, getDictionary } from "@/lib/i18n/dictionary";
import { PageBanner } from "@/components/public/page-banner";
import { ContactContent } from "@/components/public/contact-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLanguage();
  const t = getDictionary(lang);
  return { title: t.contact.title, description: t.contact.subtitle };
}

export default async function ContactPage() {
  const [settings, faqs] = await Promise.all([getOfficeSettings(), getFaqs()]);

  return (
    <div>
      <PageBanner
        title={{ ml: dictionary.ml.contact.title, en: dictionary.en.contact.title }}
        subtitle={{ ml: dictionary.ml.contact.subtitle, en: dictionary.en.contact.subtitle }}
      />
      <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 sm:py-10 lg:px-12 xl:px-16">
        <ContactContent settings={settings} faqs={faqs} />
      </div>
    </div>
  );
}
