import { SERVICES, VEHICLES, ADDONS, type VehicleType } from "./data";

export interface QuoteInput {
  vehicleType: VehicleType;
  serviceSlug: string;
  addonSlugs: string[];
  area: string;
  urgent: boolean;
  weekend: boolean;
  subscription: "none" | "silver" | "gold" | "platinum";
  fleetSize: number; // 0 if not fleet
}

export interface QuoteLine {
  label: string;
  amount: number;
  type: "base" | "addon" | "surcharge" | "discount";
}

export interface QuoteResult {
  lines: QuoteLine[];
  basePrice: number;
  addonsPrice: number;
  surcharge: number;
  discount: number;
  total: number;
  durationMin: number;
  vat: number;
  grandTotal: number;
}

const FLEET_DISCOUNT = 0.15; // 15% per vehicle over 5
const SUB_DISCOUNT: Record<string, number> = {
  none: 0,
  silver: 0.1,
  gold: 0.15,
  platinum: 0.2,
};

export function calculateQuote(input: QuoteInput): QuoteResult {
  const service = SERVICES.find((s) => s.slug === input.serviceSlug) ?? SERVICES[1];
  const vehicle = VEHICLES.find((v) => v.type === input.vehicleType) ?? VEHICLES[0];

  const basePrice = Math.round(service.basePrice * vehicle.multiplier);

  const addonsPrice = input.addonSlugs.reduce((sum, slug) => {
    const a = ADDONS.find((x) => x.slug === slug);
    return sum + (a ? Math.round(a.price * vehicle.multiplier) : 0);
  }, 0);

  let surcharge = 0;
  const lines: QuoteLine[] = [];

  lines.push({ label: `${service.name} — ${vehicle.label}`, amount: basePrice, type: "base" });

  input.addonSlugs.forEach((slug) => {
    const a = ADDONS.find((x) => x.slug === slug);
    if (a) {
      const amt = Math.round(a.price * vehicle.multiplier);
      lines.push({ label: a.name, amount: amt, type: "addon" });
    }
  });

  if (input.urgent) {
    const urgentFee = Math.round(basePrice * 0.2);
    surcharge += urgentFee;
    lines.push({ label: "Urgent / same-day fee (20%)", amount: urgentFee, type: "surcharge" });
  }
  if (input.weekend) {
    const weekendFee = Math.round(basePrice * 0.15);
    surcharge += weekendFee;
    lines.push({ label: "Weekend surcharge (15%)", amount: weekendFee, type: "surcharge" });
  }

  const subtotal = basePrice + addonsPrice + surcharge;

  // Discounts
  let discount = 0;
  if (input.fleetSize >= 5) {
    const fleetDisc = Math.round(subtotal * FLEET_DISCOUNT);
    discount += fleetDisc;
    lines.push({ label: `Fleet discount (15%)`, amount: -fleetDisc, type: "discount" });
  }
  const subRate = SUB_DISCOUNT[input.subscription] ?? 0;
  if (subRate > 0) {
    const subDisc = Math.round(subtotal * subRate);
    discount += subDisc;
    const planName = input.subscription.charAt(0).toUpperCase() + input.subscription.slice(1);
    lines.push({ label: `${planName} member discount (${subRate * 100}%)`, amount: -subDisc, type: "discount" });
  }

  const total = Math.max(0, subtotal - discount);
  const vat = Math.round(total * 0.05); // UAE VAT 5%
  const grandTotal = total + vat;

  const addonDuration = input.addonSlugs.length * 12; // ~12 min per add-on
  const durationMin = service.durationMin + addonDuration;

  return {
    lines,
    basePrice,
    addonsPrice,
    surcharge,
    discount,
    total,
    durationMin,
    vat,
    grandTotal,
  };
}

export function formatAED(n: number): string {
  return "AED " + n.toLocaleString("en-AE");
}
