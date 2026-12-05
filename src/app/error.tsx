"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { Button } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <ErrorAlert
        title="Something went wrong loading this page"
        message={error.message || "An unexpected client error occurred."}
      />
      <div className="mt-6 flex gap-3">
        <Button onClick={reset}>Retry page</Button>
        <Button variant="outline" onClick={() => router.push("/")}>
          Return to catalogue
        </Button>
      </div>
    </div>
  );
}
