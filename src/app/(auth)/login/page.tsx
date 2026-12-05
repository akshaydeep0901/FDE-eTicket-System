import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { LoginForm } from "@/features/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to complete ticket checkout and view your purchased e-tickets.",
};

export default function LoginPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense fallback={<Skeleton className="mx-auto h-112 max-w-md" />}>
        <LoginForm />
      </Suspense>
    </section>
  );
}
