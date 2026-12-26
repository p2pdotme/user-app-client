import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { useOrders } from "@p2pdotme/sdk/react";
import { useQuery } from "@tanstack/react-query";
import { LifeBuoy, Share } from "lucide-react";
import moment from "moment";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import ASSETS from "@/assets";
import { DisputeEscalationCard } from "@/components/dispute-escalation-card";
import { DisputeStatusValue } from "@/components/dispute-status-value";
import { PrizerailDrawCard } from "@/components/prizerail-draw-card";
import { ReceiptPaymentIdField } from "@/components/receipt-payment-id-field";
import { RequestProofCard } from "@/components/request-proof-card";
import { TextLogo } from "@/components/text-logo";
import { TipMerchantCard } from "@/components/tip-merchant-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Order } from "@/core/adapters/thirdweb/validation";
import { getOrderFeeDetails } from "@/core/fees";
import { useAnalytics } from "@/hooks";
import { useReceiptShare } from "@/hooks/use-receipt-share";
import { EVENTS } from "@/lib/analytics";
import { INTERNAL_HREFS } from "@/lib/constants";
import {
  formatFiatAmount,
  getPaymentAddressFromOrderDetails,
} from "@/lib/utils";
import { CoinsMeBanner } from "@/pages/help/components/coinsme-banner";
import { HelpDrawer } from "../help-drawer";

export function SellCompleted({ order }: { order: Order }) {
  const { t } = useTranslation();
  const orders = useOrders();
  const navigate = useNavigate();
  const { track, trackWithDedupe } = useAnalytics();
  const [showHelpDrawer, setShowHelpDrawer] = useState(false);

  const handleDidntReceive = () => {
    track(EVENTS.TRANSACTION, {
      transaction_type: "sell",
      status: "didnt_receive_tapped",
      orderId: order.id.toString(),
      currency: order.currency,
    });
    setShowHelpDrawer(true);
  };
  const {
    data: orderFeeDetails,
    isLoading: isLoadingOrderFeeDetails,
    error: orderFeeDetailsError,
  } = useQuery({
    queryKey: ["orderFeeDetails", order.id],
    queryFn: () =>
      getOrderFeeDetails(Number(order.id)).match(
        (details) => details,
        (error) => {
          throw error;
        },
      ),
    enabled: !!order.id,
  });

  // Extract values from the combined query result
  const fixedFeePaid = orderFeeDetails?.fixedFeePaid ?? 0;
  const actualUsdcAmount = orderFeeDetails?.actualUsdtAmount;
  const actualFiatAmount = orderFeeDetails?.actualFiatAmount;
  const [decryptedPaidBy, setDecryptedPaidBy] = useState<string | undefined>(
    undefined,
  );
  const storedPaidTo = getPaymentAddressFromOrderDetails(order.id.toString());
  const [showPaidBy, setShowPaidBy] = useState(false);
  const [showPaidTo, setShowPaidTo] = useState(!storedPaidTo);

  // Track sell transaction completed view
  useEffect(() => {
    const completedTimestamp = Number(order.completedTimestamp);
    const placedTimestamp = Number(order.placedTimestamp);
    const totalTime = completedTimestamp - placedTimestamp;

    trackWithDedupe(EVENTS.TRANSACTION, `transaction_${order.id}_completed`, {
      transaction_type: "sell",
      status: "completed",
      orderId: order.id.toString(),
      currency: order.currency,
      amount: Number(order.amount),
      fiatAmount: Number(order.fiatAmount),
      placedToCompletedTimeInSeconds: totalTime,
    });
  }, [order, trackWithDedupe]);

  const completionTimeDisplay = useMemo(() => {
    const completed = Number(order.completedTimestamp);
    const placed = Number(order.placedTimestamp);
    const delta = Math.max(0, completed - placed);
    if (delta < 60) return `${t("COMPLETED_IN")} ${delta}s`;
    const minutes = Math.floor(delta / 60);
    const seconds = delta % 60;
    return `${t("COMPLETED_IN")} ${minutes}m${seconds}s`;
  }, [order.completedTimestamp, order.placedTimestamp, t]);

  const handleCopy = async (value?: string, nameKey: string = "PAID_TO") => {
    if (!value) {
      toast.warning(t("NO_ADDRESS_TO_COPY"));
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      toast.success(
        t("PAYMENT_ADDRESS_COPIED_TO_CLIPBOARD", {
          paymentAddressName: t(nameKey),
        }),
      );
    } catch {
      toast.error(
        t("FAILED_TO_COPY_PAYMENT_ADDRESS", { paymentAddressName: t(nameKey) }),
      );
    }
  };

  useEffect(() => {
    const decryptPaymentAddressAsync = async () => {
      const decrypted = await orders.decryptPaymentAddress({
        encrypted: order.encMerchantUpi,
      });
      if (decrypted.isErr()) {
        setDecryptedPaidBy(t("SESSION_CHANGED"));
        setShowPaidBy(true);
      } else {
        setDecryptedPaidBy(decrypted.value);
      }
    };
    decryptPaymentAddressAsync();
  }, [order.encMerchantUpi, t, orders.decryptPaymentAddress]);

  const togglePaidBy = () => {
    setShowPaidBy(!showPaidBy);
  };

  const togglePaidTo = () => {
    setShowPaidTo(!showPaidTo);
  };

  const { shareReceipt, isSharing } = useReceiptShare({ order });

  // Branding row shows: Sold via P2P.me

  return (
    <>
      <HelpDrawer
        open={showHelpDrawer}
        onOpenChange={setShowHelpDrawer}
        order={order}
      />
      <main className="no-scrollbar container-narrow flex h-full w-full flex-col gap-4 overflow-y-auto">
        <section className="flex flex-col items-center justify-center gap-2 py-2">
          {/* Same size as the Buy/Pay completed animation. The copy below
              still asks the user to confirm the money actually arrived. */}
          <div className="relative overflow-hidden">
            <DotLottieReact
              className="h-40 w-80 origin-center scale-200"
              src={ASSETS.ANIMATIONS.COMPLETED}
              autoplay
            />
          </div>
          <p className="text-center font-medium text-4xl text-primary">
            {formatFiatAmount(order.fiatAmount, order.currency)}
          </p>
        </section>
        <div className="items-center-safe justify-center-safe flex gap-2 py-2">
          <ASSETS.ICONS.Logo className="size-7 text-primary" />
          <p className="font-medium text-foreground text-sm">
            {t("SOLD_VIA")} P2P.me
          </p>
        </div>
        <section className="flex flex-col items-center justify-center gap-2">
          <p className="text-center text-muted-foreground text-sm">
            {t("SELL_UX_COMPLETED_DESCRIPTION", {
              amount: formatFiatAmount(order.fiatAmount, order.currency),
            })}
          </p>
          <Button
            variant="outline"
            className="mt-1 gap-2"
            onClick={handleDidntReceive}>
            <LifeBuoy className="size-4" />
            {t("SELL_UX_DIDNT_RECEIVE_IT")}
          </Button>
        </section>

        {/* Prizerail draw card. Entries are sent server-side on completed
            non-B2B SELLs — no on-chain hook to wait on, so the UI promises them
            on every SELL completion in a market that earns them. Rate is per
            currency (2% in every market; the card hides itself at 0%) and one
            entry per whole USDC, mirroring the executor. */}
        <PrizerailDrawCard
          currency={order.currency}
          usdcAmount={order.amount}
        />

        {/* Savings challenge, below the "didn't receive it" help so it never
            gets in its way. shrink-0: the banner clips its art, so this
            scrolling column would squash it. */}
        <section className="w-full shrink-0">
          <CoinsMeBanner location="sell_completed" />
        </section>

        {/* Tip Card */}
        <TipMerchantCard orderId={Number(order.id)} />

        {/* Ask the merchant for an encrypted payment proof */}
        <RequestProofCard
          orderId={order.id.toString()}
          completedTimestamp={order.completedTimestamp}
          currency={order.currency}
        />

        <Card className="w-full gap-2 shadow-none sm:gap-4">
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-medium">{t("ORDER_ID")} </span>
                <span className="text-muted-foreground">{order.id}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-medium">{t("TYPE")} </span>
                <span className="text-muted-foreground">{order.orderType}</span>
              </div>

              {isLoadingOrderFeeDetails || orderFeeDetailsError ? (
                <div className="flex items-center justify-between">
                  <span className="font-medium">{t("YOU_SEND")} </span>
                  <Skeleton className="h-4 w-20" />
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="font-medium">{t("YOU_SEND")} </span>
                  <span className="text-muted-foreground">
                    {actualUsdcAmount
                      ? `${actualUsdcAmount.toFixed(3)} USDC`
                      : null}
                  </span>
                </div>
              )}

              {isLoadingOrderFeeDetails || orderFeeDetailsError ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{t("FEE")} </span>
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{t("YOU_RECEIVE")} </span>
                    <Skeleton className="h-4 w-20" />
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{t("FEE")} </span>
                    <span className="text-muted-foreground">
                      {fixedFeePaid.toFixed(3)} USDC
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-medium">{t("YOU_RECEIVE")} </span>
                    <span className="text-muted-foreground">
                      {actualFiatAmount
                        ? formatFiatAmount(actualFiatAmount, order.currency)
                        : null}
                    </span>
                  </div>
                </>
              )}

              <ReceiptPaymentIdField
                labelKey="PAID_BY"
                paymentId={decryptedPaidBy}
                currency={order.currency}
                show={showPaidBy}
                onToggleShow={togglePaidBy}
                onCopy={(value) => handleCopy(value, "PAID_BY")}
              />

              <ReceiptPaymentIdField
                labelKey="PAID_TO"
                paymentId={storedPaidTo || t("NOT_FOUND")}
                currency={order.currency}
                show={showPaidTo}
                onToggleShow={togglePaidTo}
                onCopy={(value) => handleCopy(value, "PAID_TO")}
              />

              <div className="flex items-center justify-between">
                <span className="font-medium">{t("COMPLETED_IN")} </span>
                <span className="animate-pulse font-medium text-primary/90">
                  {completionTimeDisplay.replace(`${t("COMPLETED_IN")} `, "")}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-medium">{t("COMPLETED_AT")} </span>
                <span className="text-muted-foreground">
                  {moment
                    .unix(Number(order.completedTimestamp))
                    .format("DD MMM YYYY, hh:mm A")}
                </span>
              </div>

              {/* Dispute Status */}
              {order.disputeInfo.status !== "DEFAULT" && (
                <div className="flex items-center justify-between">
                  <span className="font-medium">{t("DISPUTE_STATUS")} </span>
                  <DisputeStatusValue
                    orderId={order.id.toString()}
                    disputeStatus={order.disputeInfo.status}
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Tiered dispute escalation: challenge / escalate / finalize */}
        <DisputeEscalationCard
          orderId={order.id.toString()}
          disputeStatus={order.disputeInfo.status}
        />

        {/* <Card className="w-full gap-4 shadow-none sm:gap-4">
          <div className="flex items-center justify-start gap-2 px-4 py-2">
            <div className="bg-primary/30 flex items-center justify-center gap-2 rounded-full p-2">
              <User className="text-primary size-6" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">{t("MERCHANT_PLACEHOLDER")}</p>
              <div className="text-muted-foreground flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1">
                  <Star
                    className="size-4 text-yellow-500"
                    fill="currentColor"
                  />
                  <p className="text-muted-foreground text-xs">4.3</p>
                </div>
                <p className="text-muted-foreground text-xs">
                  {t("ORDERS_COUNT", { count: 100 })}
                </p>
              </div>
            </div>
          </div>
          <CardContent>
            <p>{t("HOW_WAS_YOUR_EXPERIENCE")}</p>
          </CardContent>
          <CardFooter>
            <div className="flex w-full items-center justify-between gap-2">
              <p className="text-muted-foreground text-sm">
                {t("DROP_A_QUICK_RATING")}
              </p>
              <div className="flex items-center gap-2">
                <Star className="text-foreground size-4" />
                <Star className="text-foreground size-4" />
                <Star className="text-foreground size-4" />
                <Star className="text-foreground size-4" />
                <Star className="text-foreground size-4" />
              </div>
            </div>
          </CardFooter>
        </Card> */}

        <div className="screenshot-only-logo mt-auto hidden justify-center pt-8 pb-4">
          <TextLogo />
        </div>
      </main>
      <footer className="container-narrow flex w-full items-center justify-center gap-2 p-4">
        <Button
          onClick={() => navigate(INTERNAL_HREFS.HOME)}
          className="w-1/2 bg-muted p-6 hover:bg-muted/80">
          <p className="whitespace-nowrap font-medium text-foreground text-sm">
            {t("RETURN_HOME")}
          </p>
        </Button>
        <Button
          className="w-1/2 p-6"
          onClick={shareReceipt}
          disabled={isSharing}>
          <Share className="size-4" />
          <p className="font-medium text-sm">{t("SHARE")}</p>
        </Button>
      </footer>
    </>
  );
}
