import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { RegisterForm } from "@/features/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create a TicketMint account to reserve numbers and manage e-tickets.",
};

export default function RegisterPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense fallback={<Skeleton className="mx-auto h-120 max-w-md" />}>
        <RegisterForm />
      </Suspense>
    </section>
  );
}
