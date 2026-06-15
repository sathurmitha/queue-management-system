"use client";

import React, { useState, Suspense } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { FloatingInput } from "@/components/ui/FloatingInput";
import { GradientButton } from "@/components/ui/GradientButton";
import { KeyRound, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useMutation } from "@apollo/client";
import { VERIFY_EMAIL } from "@/graphql/client";
import { useToast } from "@/hooks/useToast";
import { useRouter, useSearchParams } from "next/navigation";

function VerifyEmailForm() {
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") || "";
  
  const [email, setEmail] = useState(emailParam);
  const [code, setCode] = useState("");

  const [verifyEmail, { loading }] = useMutation(VERIFY_EMAIL, {
    onCompleted: (data) => {
      toast("Email Verified!", "Your account is now fully active.", "success");
      if (data.verifyEmail.user.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    },
    onError: (err) => {
      toast("Verification Failed", err.message || "Invalid or expired code.", "error");
    }
  });

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !code) return;
    verifyEmail({ variables: { email, code } });
  };

  return (
    <GlassCard className="w-full">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-[var(--color-text-primary)] mb-2">Verify Your Email</h1>
        <p className="text-[var(--color-text-secondary)]">We sent a 6-digit code to your email</p>
      </div>

      <form className="space-y-4" onSubmit={handleVerify}>
        <FloatingInput
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={!!emailParam}
        />

        <FloatingInput
          label="6-Digit Verification Code"
          type="text"
          icon={KeyRound}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
        />
        
        <div className="pt-2">
          <GradientButton fullWidth type="submit" disabled={loading}>
            {loading ? <Loader2 className="animate-spin mx-auto" size={20} /> : "Verify & Sign In"}
          </GradientButton>
        </div>
      </form>

      <div className="mt-8 text-center">
        <Link href="/login" className="inline-flex items-center gap-2 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-primary-pink)] transition-colors">
          <ArrowLeft size={16} /> Back to Sign In
        </Link>
      </div>
    </GlassCard>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="flex justify-center p-8"><Loader2 className="animate-spin text-[var(--color-primary-pink)]" /></div>}>
      <VerifyEmailForm />
    </Suspense>
  );
}
