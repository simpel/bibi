import type { Locale } from "@bibi/i18n";
import { Alert, AlertDescription } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { ErrorState } from "@/components/states/error-state";
import { handleLoadError } from "@/server/load-error";
import { platformOperations } from "@/server/platform-operations";
import { runPlatformOperation } from "@/server/run-platform-operation";
import { SubscriptionsTable } from "./subscriptions-table";
import { SyncAllButton } from "./sync-all-button";

export type SubscriptionsSectionProps = { locale: Locale };

/** Every Stripe subscription beside its organization; read live from Stripe, so it streams in. */
export async function SubscriptionsSection({ locale }: SubscriptionsSectionProps) {
  const [t, listed] = await Promise.all([
    getTranslations("admin.stripe.subscriptions"),
    runPlatformOperation({ operation: platformOperations().listBillingSubscriptions, input: {} }),
  ]);
  return (
    <section className="grid gap-3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold">{t("title")}</h2>
          <p className="text-sm text-muted-foreground">{t("description")}</p>
        </div>
        {listed.ok && listed.value.configured ? <SyncAllButton /> : null}
      </div>
      {!listed.ok ? (
        <ErrorState inline errorKey={handleLoadError({ error: listed.error, locale })} />
      ) : !listed.value.configured ? (
        <Alert>
          <AlertDescription>{t("notConfigured")}</AlertDescription>
        </Alert>
      ) : (
        <>
          {listed.value.truncated ? (
            <p className="text-sm text-muted-foreground">{t("truncated")}</p>
          ) : null}
          <SubscriptionsTable subscriptions={listed.value.items} />
        </>
      )}
    </section>
  );
}
