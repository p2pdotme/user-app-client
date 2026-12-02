import {
  assignStoredPaymentIdToFieldValues,
  type CurrencyCode,
  getStoredQrPayload,
  isPaymentIdFieldRequired,
  type PaymentIdFieldConfig,
  packStoredPaymentId,
  uploadsPaymentQR,
  validateCatalogPaymentDraft,
} from "@p2p-foundation/sdk/country";
import { Fragment, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { PaymentQrUpload } from "@/components/payment-qr-upload";
import { Input } from "@/components/ui/input";
import { PAYMENT_ID_FIELDS } from "@/lib/constants";

function fieldError(
  fields: readonly PaymentIdFieldConfig[],
  field: PaymentIdFieldConfig,
  values: Record<string, string>,
  showErrors: boolean,
): string | null {
  if (!showErrors) return null;
  const value = (values[field.key] || "").trim();
  if (value) return field.validate(value) ? null : field.validationErrorMessage;
  // Paired fields (KES paybill + account) become required once a partner is filled.
  if (!isPaymentIdFieldRequired(fields, field, values)) return null;
  return field.validationErrorMessage;
}

/**
 * Catalog-driven payment input: typed fields and optional QR may coexist.
 * QR upload first; one generic fallback hint above the fields.
 */
export function PackedPaymentInput({
  currency,
  value,
  onChange,
}: {
  currency: CurrencyCode;
  value: string;
  onChange: (payload: string) => void;
}) {
  const { t } = useTranslation();
  const fields = PAYMENT_ID_FIELDS[currency] ?? [];
  const allowQr = uploadsPaymentQR(currency);
  const qr = allowQr ? (getStoredQrPayload(currency, value) ?? "") : "";
  const [manualValues, setManualValues] = useState(() =>
    assignStoredPaymentIdToFieldValues(currency, value),
  );
  const lastEmitted = useRef(value || "");

  useEffect(() => {
    if ((value || "") === lastEmitted.current) return;
    lastEmitted.current = value || "";
    setManualValues(assignStoredPaymentIdToFieldValues(currency, value));
  }, [currency, value]);

  const hasQr = qr.length > 0;
  const hasTyped = fields.some(
    (field) => (manualValues[field.key] || "").trim().length > 0,
  );
  const draftOk = validateCatalogPaymentDraft(
    currency,
    allowQr ? qr || null : null,
    manualValues,
  );
  const showFieldErrors = hasTyped && !draftOk;

  const emit = (nextQr: string, nextManual: Record<string, string>) => {
    const payload = packStoredPaymentId(
      currency,
      allowQr ? nextQr || null : null,
      nextManual,
    );
    lastEmitted.current = payload;
    onChange(payload);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      {allowQr ? (
        <>
          <PaymentQrUpload
            currency={currency}
            value={qr}
            onChange={(nextQr) => {
              const extracted = assignStoredPaymentIdToFieldValues(
                currency,
                nextQr,
              );
              const merged = { ...manualValues };
              for (const field of fields) {
                if (!merged[field.key] && extracted[field.key]) {
                  merged[field.key] = extracted[field.key];
                }
              }
              setManualValues(merged);
              emit(nextQr, merged);
            }}
          />
          {hasQr ? (
            <p className="text-muted-foreground text-xs">
              {t("PAYMENT_QR_REMOVE_HINT")}
            </p>
          ) : null}
          <p className="text-muted-foreground text-xs">
            {t("PAYMENT_QR_FALLBACK_HINT")}
          </p>
        </>
      ) : null}
      {fields.map((field, index) => {
        const error = fieldError(fields, field, manualValues, showFieldErrors);
        const next = fields[index + 1];
        const showOr =
          index < fields.length - 1 &&
          field.optional === true &&
          next?.optional === true &&
          !field.requires?.includes(next.key);
        return (
          <Fragment key={field.key}>
            <div className="flex flex-col gap-1">
              <Input
                className="rounded-sm bg-background placeholder:text-primary/30"
                autoComplete="off"
                placeholder={`${t(field.label)} (${t(field.placeholder)})`}
                value={manualValues[field.key] || ""}
                aria-invalid={!!error}
                onChange={(e) => {
                  const next = {
                    ...manualValues,
                    [field.key]: e.target.value.replace(/\|/g, ""),
                  };
                  setManualValues(next);
                  emit(qr, next);
                }}
              />
              {error ? (
                <p className="text-destructive text-xs">
                  {t(error, { defaultValue: error })}
                </p>
              ) : null}
            </div>
            {showOr ? (
              <div className="flex items-center gap-3">
                <span className="h-px flex-1 bg-border" />
                <span className="text-muted-foreground text-xs uppercase">
                  {t("OR")}
                </span>
                <span className="h-px flex-1 bg-border" />
              </div>
            ) : null}
          </Fragment>
        );
      })}
    </div>
  );
}
