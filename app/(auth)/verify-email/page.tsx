"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function VerifyStatus() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("This verification link is missing its token.");
      return;
    }
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) {
          setStatus("success");
          setMessage(json.data?.message ?? "Email verified successfully.");
        } else {
          setStatus("error");
          setMessage(json.error ?? "Verification failed");
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("Something went wrong. Please try again.");
      });
  }, [token]);

  if (status === "loading") {
    return <p className="text-sm text-slate-600">Verifying your email…</p>;
  }
  if (status === "success") {
    return (
      <div>
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{message}</p>
        <Link href="/login" className="mt-4 block rounded-lg bg-brand px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-brand-600">
          Sign in
        </Link>
      </div>
    );
  }
  return (
    <div>
      <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{message}</p>
      <Link href="/login" className="mt-4 block rounded-lg bg-brand px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-brand-600">
        Back to sign in
      </Link>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold text-slate-900">Verify your email</h1>
        <div className="mt-6">
          <Suspense>
            <VerifyStatus />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
