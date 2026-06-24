import type { Metadata } from "next";
import { PortalShell } from "./_components/portal-shell";

export const metadata: Metadata = {
  title: "My Portal",
  description: "View your bookings, vehicles, subscription, rewards and support tickets.",
  robots: { index: false, follow: false },
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return <PortalShell>{children}</PortalShell>;
}
