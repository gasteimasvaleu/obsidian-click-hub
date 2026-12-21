import { Button } from '@/components/ui/button';
import { openManageSubscriptions, type SubscriptionStore } from '@/lib/revenuecat';

const STORE_LABEL: Record<SubscriptionStore, string> = {
  app_store: 'na App Store',
  play_store: 'no Google Play',
};

interface Props {
  /** The person has an active subscription billed by a store. */
  hasStoreSubscription: boolean;
  /** Store that bills it, when known. */
  subscriptionStore: SubscriptionStore | null;
  /** Store of the device the app is running on (null on the web). */
  deviceStore: SubscriptionStore | null;
}

/**
 * Shown in the "delete account" dialog: deleting the account does not cancel
 * a store subscription, only the person can cancel it in the store.
 */
export function SubscriptionDeletionNotice({ hasStoreSubscription, subscriptionStore, deviceStore }: Props) {
  if (hasStoreSubscription) {
    return (
      <div className="rounded-xl border border-warning/40 bg-warning/10 p-3 text-sm">
        <p className="font-semibold text-foreground">Excluir a conta não cancela a sua assinatura.</p>
        <p className="mt-1 text-muted-foreground">
          Se você ainda não cancelou, a cobrança continua{' '}
          {subscriptionStore ? STORE_LABEL[subscriptionStore] : 'na loja onde você assinou (App Store ou Google Play)'}{' '}
          mesmo depois de excluir a conta. Cancele lá antes de continuar.
        </p>
        {subscriptionStore && (
          <Button
            type="button"
            variant="outline"
            className="mt-3 h-10 w-full"
            onClick={() => openManageSubscriptions(subscriptionStore)}
          >
            Gerenciar assinatura {STORE_LABEL[subscriptionStore]}
          </Button>
        )}
      </div>
    );
  }

  if (!deviceStore) return null;

  return (
    <p className="text-sm text-muted-foreground">
      Se você tem uma assinatura, ela não é cancelada ao excluir a conta.{' '}
      <button
        type="button"
        className="font-medium text-primary underline underline-offset-2"
        onClick={() => openManageSubscriptions(deviceStore)}
      >
        Ver minhas assinaturas
      </button>
    </p>
  );
}
