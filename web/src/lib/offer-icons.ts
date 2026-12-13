import {
  Award,
  BadgePercent,
  BatteryCharging,
  Lightbulb,
  Sprout,
  Sun,
  Zap,
} from "lucide-react";
import type { Offer } from "@/types/cms";

/**
 * Returns a semantic Lucide icon component matching the scheme/offer topic.
 */
export function getOfferIcon(offer: Offer) {
  const text = `${offer.title_en} ${offer.title_ml} ${offer.description_en}`.toLowerCase();
  if (/(solar|surya|rooftop|സോളാർ|സൂര്യ)/.test(text)) return Sun;
  if (/(ots|settlement|arrear|waiver|rebate|subsidy|കുടിശ്ശിക|ഇളവ്)/.test(text))
    return BadgePercent;
  if (/(agricultur|pump|farm|irrigation|കാർഷിക|പമ്പ്)/.test(text)) return Sprout;
  if (/(ev\b|electric vehicle|charging|ചാർജിംഗ്)/.test(text)) return BatteryCharging;
  if (/(led|bulb|lighting|appliance|ബൾബ്)/.test(text)) return Lightbulb;
  if (/(power|energy|electricity|വൈദ്യുതി)/.test(text)) return Zap;
  return Award;
}
