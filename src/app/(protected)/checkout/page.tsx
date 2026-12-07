import type { Metadata } from "next";
import { CheckoutForm } from "@/features/checkout/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Assign ticket holders and confirm your selected e-tickets.",
};

export default function CheckoutPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Complete Your Ticket Order
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review your reserved numbers and confirm holder details.
        </p>
      </div>
      <CheckoutForm />
    </section>
  );
}
