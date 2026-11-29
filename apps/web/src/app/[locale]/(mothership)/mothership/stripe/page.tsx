import { resolveLocale } from "@bibi/i18n";
import { setRequestLocale } from "next-intl/server";
import { StripeAdminView } from "@/features/admin/stripe/stripe-admin-view";
import { pageTitle } from "@/lib/page-metadata";

type AdminStripePageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata() {
  return pageTitle({ namespace: "admin", key: "stripe.title" });
}

export default async function AdminStripePage({ params }: AdminStripePageProps) {
  const locale = resolveLocale({ value: (await params).locale });
  setRequestLocale(locale);
  return <StripeAdminView locale={locale} />;
}
