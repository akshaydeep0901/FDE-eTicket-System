"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle2, Copy, ShieldCheck, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/ToastProvider";
import { CreateOrderRequestSchema, type CreateOrderRequestDto } from "@/contracts";
import { useAuth } from "@/features/auth/AuthProvider";
import {
  selectCartTotalCents,
  selectCartTotalTickets,
  useCartStore,
} from "@/features/cart/cart-store";
import { formatCurrency, formatShortDate, formatTicketNumber } from "@/lib/format";
import { useHydrated } from "@/lib/use-hydrated";
import { normalizeApiError } from "@/services/http/errors";
import { useCreateOrder } from "./useCreateOrder";

export function CheckoutForm() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { user } = useAuth();
  const { showToast } = useToast();

  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const totalTickets = useCartStore(selectCartTotalTickets);
  const totalCents = useCartStore(selectCartTotalCents);

  const createOrder = useCreateOrder();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const defaultItems = useMemo(
    () =>
      items.map((cartItem) => ({
        eventId: cartItem.event.id,
        selectedNumbers: cartItem.selectedNumbers,
        holders: cartItem.selectedNumbers.map(() => ({
          fullName: user?.name ?? "",
          email: user?.email ?? "",
        })),
      })),
    [items, user?.email, user?.name]
  );

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateOrderRequestDto>({
    resolver: zodResolver(CreateOrderRequestSchema),
    mode: "onTouched",
    values: {
      buyerName: user?.name ?? "",
      buyerEmail: user?.email ?? "",
      buyerPhone: "",
      acceptTerms: true,
      items: defaultItems,
    },
  });

  const { fields: itemFields } = useFieldArray({
    control,
    name: "items",
  });

  if (!hydrated) {
    return null;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-6 w-6" />}
        title="No selected tickets to check out"
        description="Pick available numbers from an event or lucky draw first, then return to checkout."
        action={
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            Browse E-Ticket Catalogue
          </Link>
        }
      />
    );
  }

  const copyBuyerToAllHolders = () => {
    const buyerName = getValues("buyerName");
    const buyerEmail = getValues("buyerEmail");
    items.forEach((cartItem, itemIdx) => {
      cartItem.selectedNumbers.forEach((_num, holderIdx) => {
        setValue(`items.${itemIdx}.holders.${holderIdx}.fullName`, buyerName, {
          shouldValidate: true,
        });
        setValue(`items.${itemIdx}.holders.${holderIdx}.email`, buyerEmail, {
          shouldValidate: true,
        });
      });
    });
    showToast("Applied buyer details to all ticket holders.", "info");
  };

  const onSubmit = async (values: CreateOrderRequestDto) => {
    setSubmitError(null);
    try {
      const order = await createOrder.mutateAsync(values);
      clearCart();
      showToast(`Order ${order.orderCode} confirmed!`, "success");
      router.replace(`/orders?highlight=${encodeURIComponent(order.id)}`);
    } catch (error) {
      const normalized = normalizeApiError(error);
      setSubmitError(normalized.message);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-6 lg:col-span-8"
      >
        {submitError && <ErrorAlert title="Unable to place order" message={submitError} />}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-extrabold text-slate-900">1. Buyer Contact Details</h2>
          <p className="mt-1 text-sm text-slate-600">
            Order confirmations and digital ticket passes will be linked to these details.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              type="text"
              autoComplete="name"
              required
              error={errors.buyerName?.message}
              {...register("buyerName")}
            />
            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              spellCheck={false}
              required
              error={errors.buyerEmail?.message}
              {...register("buyerEmail")}
            />
            <div className="sm:col-span-2">
              <Input
                label="Contact phone number"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="+1 555 234 5678"
                required
                error={errors.buyerPhone?.message}
                {...register("buyerPhone")}
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                2. Ticket Holder Assignments
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Assign a holder name and email for each selected ticket number.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={copyBuyerToAllHolders}
              leftIcon={<Copy className="h-3.5 w-3.5" />}
            >
              Use my details for all
            </Button>
          </div>

          <div className="mt-5 flex flex-col gap-6">
            {itemFields.map((field, itemIndex) => {
              const cartItem = items[itemIndex];
              if (!cartItem) return null;
              const padLen = cartItem.event.maxPerOrder >= 10 ? 3 : 2;

              return (
                <fieldset
                  key={field.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                >
                  <legend className="px-2 text-sm font-bold text-slate-900">
                    {cartItem.event.title}
                  </legend>
                  <p className="mb-4 text-xs text-slate-500">
                    {cartItem.event.venue} &bull; {formatShortDate(cartItem.event.startsAt)}
                  </p>

                  <div className="flex flex-col gap-4">
                    {cartItem.selectedNumbers.map((ticketNum, holderIndex) => {
                      const holderErr = errors.items?.[itemIndex]?.holders?.[holderIndex];
                      return (
                        <div
                          key={ticketNum}
                          className="rounded-xl border border-slate-200 bg-white p-4"
                        >
                          <p className="mb-3 font-mono text-xs font-bold text-indigo-800">
                            Ticket Number {formatTicketNumber(ticketNum, padLen)}
                          </p>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <Input
                              label="Holder full name"
                              type="text"
                              required
                              error={holderErr?.fullName?.message}
                              {...register(`items.${itemIndex}.holders.${holderIndex}.fullName`)}
                            />
                            <Input
                              label="Holder email"
                              type="email"
                              spellCheck={false}
                              required
                              error={holderErr?.email?.message}
                              {...register(`items.${itemIndex}.holders.${holderIndex}.email`)}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-start gap-3">
            <input
              id="accept-terms"
              type="checkbox"
              className="mt-1 h-5 w-5 rounded border-slate-300 text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-600"
              {...register("acceptTerms")}
            />
            <div>
              <label htmlFor="accept-terms" className="text-sm font-medium text-slate-800">
                I confirm my selected ticket numbers and accept the non-refundable draw/event rules.
              </label>
              {errors.acceptTerms?.message && (
                <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                  {errors.acceptTerms.message}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Keep browsing
            </Link>

            <Button
              type="submit"
              size="lg"
              isLoading={isSubmitting || createOrder.isPending}
              leftIcon={<CheckCircle2 className="h-5 w-5" />}
            >
              Place Order &bull; {formatCurrency(totalCents)}
            </Button>
          </div>
        </section>
      </form>

      <aside className="lg:col-span-4">
        <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-extrabold text-slate-900">Order Summary</h2>
          <p className="mt-0.5 text-xs text-slate-500">{totalTickets} ticket(s) selected</p>

          <ul className="mt-4 flex flex-col gap-3 border-t border-slate-200 pt-4">
            {items.map((item) => {
              const subtotal = item.event.priceCents * item.selectedNumbers.length;
              return (
                <li key={item.event.id} className="flex flex-col gap-1 text-sm">
                  <div className="flex items-start justify-between gap-2 font-semibold text-slate-900">
                    <span>{item.event.title}</span>
                    <span className="shrink-0">
                      {formatCurrency(subtotal, item.event.currency)}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-slate-600">
                    Numbers: {item.selectedNumbers.map((n) => `#${n}`).join(", ")}
                  </p>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4">
            <span className="text-sm font-semibold text-slate-700">Total Due</span>
            <span className="text-2xl font-extrabold text-slate-900">
              {formatCurrency(totalCents)}
            </span>
          </div>

          <p className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-900">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            Availability is verified atomically on submission to prevent duplicate number claims.
          </p>
        </div>
      </aside>
    </div>
  );
}
