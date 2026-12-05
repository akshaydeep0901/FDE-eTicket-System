"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/ToastProvider";
import { RegisterRequestSchema, type RegisterRequestDto } from "@/contracts";
import { useAuth } from "@/features/auth/AuthProvider";
import { normalizeApiError } from "@/services/http/errors";

function sanitizeRedirectPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/orders";
  }
  return raw;
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register: registerAccount } = useAuth();
  const { showToast } = useToast();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const redirectTo = sanitizeRedirectPath(searchParams.get("redirect"));

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterRequestDto>({
    resolver: zodResolver(RegisterRequestSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: RegisterRequestDto) => {
    setServerError(null);
    try {
      const user = await registerAccount(values);
      showToast(`Account created for ${user.name}!`, "success");
      router.replace(redirectTo);
    } catch (error) {
      const normalized = normalizeApiError(error);
      setServerError(normalized.message);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
          <UserPlus className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Keep all your event passes and numbered draw tickets in one place.
        </p>
      </div>

      {serverError && (
        <div className="mb-5">
          <ErrorAlert title="Registration failed" message={serverError} />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Input
          label="Full name"
          type="text"
          autoComplete="name"
          enterKeyHint="next"
          placeholder="Jordan Taylor"
          required
          error={errors.name?.message}
          {...register("name")}
        />

        <Input
          label="Email address"
          type="email"
          autoComplete="username"
          spellCheck={false}
          autoCapitalize="none"
          enterKeyHint="next"
          placeholder="jordan@example.com"
          required
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          enterKeyHint="done"
          hint="Minimum 8 characters with at least 1 uppercase letter and 1 number."
          placeholder="Create a strong password"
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
          Create Account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          href={`/login${redirectTo !== "/orders" ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
          className="font-semibold text-indigo-700 hover:text-indigo-800 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
