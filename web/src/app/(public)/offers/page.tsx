import React from "react";
import type { Metadata } from "next";
import { getPublishedOffers } from "@/lib/cms/client";
import { getServerLanguage } from "@/lib/i18n/server";
import { dictionary, getDictionary } from "@/lib/i18n/dictionary";
import { PageBanner } from "@/components/public/page-banner";
import { OffersBrowser } from "@/components/public/offers-browser";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLanguage();
  const t = getDictionary(lang);
  return { title: t.offers.title, description: t.offers.subtitle };
}

export default async function OffersPage() {
  const offers = await getPublishedOffers();

  return (
    <div>
      <PageBanner
        title={{ ml: dictionary.ml.offers.title, en: dictionary.en.offers.title }}
        subtitle={{ ml: dictionary.ml.offers.subtitle, en: dictionary.en.offers.subtitle }}
      />
      <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 sm:py-10 lg:px-12 xl:px-16">
        <OffersBrowser offers={offers} />
      </div>
    </div>
  );
}
