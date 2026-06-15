"use client";

import React, { useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { FloatingInput } from "@/components/ui/FloatingInput";
import { GradientButton } from "@/components/ui/GradientButton";
import { PasswordStrengthIndicator } from "@/components/ui/PasswordStrengthIndicator";
import { Mail, Lock, KeyRound, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useMutation } from "@apollo/client";
import { SEND_PASSWORD_RESET_CODE, RESET_PASSWORD_WITH_CODE } from "@/graphql/client";
import { useToast } from "@/hooks/useToast";
import { useRouter } from "next/navigation";

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [sendCode, { loading: sending }] = useMutation(SEND_PASSWORD_RESET_CODE, {
    onCompleted: () => {
      toast("Email Sent", "If an account exists, a verification code was sent to your email.", "success");
      setStep(2);
    },
    onError: (err) => {
      toast("Error", err.message, "error");
    }
  });

  const [resetPassword, { loading: resetting }] = useMutation(RESET_PASSWORD_WITH_CODE, {
    onCompleted: () => {
      toast("Success", "Password reset successfully! You can now sign in.", "success");
      router.push("/login");
    },
    onError: (err) => {
      toast("Verification Failed", "Invalid or expired verification code.", "error");
    }
  });

  const handleRequestCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    sendCode({ variables: { email } });
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !newPassword) return;
    resetPassword({ variables: { email, code, newPassword } });
  };

  return (
    <GlassCard className="w-full">
      {step === 1 ? (
        <>
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[var(--color-text-primary)] mb-2">Reset Password</h1>
            <p className="text-[var(--color-text-secondary)]">Enter your email to receive a verification code</p>
          </div>

          <form className="space-y-6" onSubmit={handleRequestCode}>
            <FloatingInput
              label="Email Address"
              type="email"
              icon={Mail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            
            <GradientButton fullWidth type="submit" disabled={sending}>
              {sending ? <Loader2 className="animate-spin mx-auto" size={20} /> : "Send Verification Code"}
            </GradientButton>
          </form>
        </>
      ) : (
        <>
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[var(--color-text-primary)] mb-2">Enter Code</h1>
            <p className="text-[var(--color-text-secondary)]">We've sent a 6-digit code to {email}</p>
          </div>

          <form className="space-y-4" onSubmit={handleResetPassword}>
            <FloatingInput
              label="6-Digit Verification Code"
              type="text"
              icon={KeyRound}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />

            <div>
              <FloatingInput
                label="New Password"
                type="password"
                icon={Lock}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <PasswordStrengthIndicator password={newPassword} />
            </div>
            
            <div className="pt-2">
              <GradientButton fullWidth type="submit" disabled={resetting}>
                {resetting ? <Loader2 className="animate-spin mx-auto" size={20} /> : "Reset Password"}
              </GradientButton>
            </div>
          </form>
        </>
      )}

      <div className="mt-8 text-center">
        <Link href="/login" className="inline-flex items-center gap-2 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-primary-pink)] transition-colors">
          <ArrowLeft size={16} /> Back to Sign In
        </Link>
      </div>
    </GlassCard>
  );
}
