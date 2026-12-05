"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, KeyRound, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/ToastProvider";
import { LoginRequestSchema, type LoginRequestDto } from "@/contracts";
import { useAuth } from "@/features/auth/AuthProvider";
import { DEMO_USER_CREDENTIALS } from "@/lib/constants";
import { normalizeApiError } from "@/services/http/errors";

function sanitizeRedirectPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/orders";
  }
  return raw;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const { showToast } = useToast();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const redirectTo = sanitizeRedirectPath(searchParams.get("redirect"));

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginRequestDto>({
    resolver: zodResolver(LoginRequestSchema),
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginRequestDto) => {
    setServerError(null);
    try {
      const user = await login(values);
      showToast(`Welcome back, ${user.name}!`, "success");
      router.replace(redirectTo);
    } catch (error) {
      const normalized = normalizeApiError(error);
      setServerError(normalized.message);
    }
  };

  const fillDemoCredentials = () => {
    setValue("email", DEMO_USER_CREDENTIALS.email, { shouldValidate: true });
    setValue("password", DEMO_USER_CREDENTIALS.password, { shouldValidate: true });
    setServerError(null);
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
          <KeyRound className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Sign in to TicketMint
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Access checkout and view your purchased e-tickets and draw numbers.
        </p>
      </div>

      <div className="mb-5 flex flex-col gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-indigo-950">
          <p className="font-bold">Demo Account</p>
          <p className="font-mono text-[11px] text-indigo-800">{DEMO_USER_CREDENTIALS.email}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={fillDemoCredentials}
          leftIcon={<Sparkles className="h-3.5 w-3.5 text-indigo-700" />}
          className="shrink-0 border-indigo-300 bg-white text-indigo-800 hover:bg-indigo-50"
        >
          Fill Demo User
        </Button>
      </div>

      {serverError && (
        <div className="mb-5">
          <ErrorAlert title="Sign-in failed" message={serverError} />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Input
          label="Email address"
          type="email"
          autoComplete="username"
          spellCheck={false}
          autoCapitalize="none"
          enterKeyHint="next"
          placeholder="you@example.com"
          required
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          enterKeyHint="done"
          placeholder="Enter your password"
          required
          error={errors.password?.message}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-indigo-600 cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          }
          {...register("password")}
        />

        <Button type="submit" size="lg" isLoading={isSubmitting} className="mt-2 w-full">
          Sign In
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        New to TicketMint?{" "}
        <Link
          href={`/register${redirectTo !== "/orders" ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
          className="font-semibold text-indigo-700 hover:text-indigo-800 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
