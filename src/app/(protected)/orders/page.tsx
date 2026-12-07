import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { OrdersTable } from "@/features/orders/OrdersTable";

export const metadata: Metadata = {
  title: "My Orders",
  description: "View your purchased e-tickets, assigned numbers, and digital passes.",
};

export default function OrdersPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          My Orders &amp; E-Tickets
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Inspect your order history, verify claimed draw numbers, and view full order details.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="flex flex-col gap-3">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        }
      >
        <OrdersTable />
      </Suspense>
    </section>
  );
}
