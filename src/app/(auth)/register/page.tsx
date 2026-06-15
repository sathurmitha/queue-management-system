"use client";

import React, { useEffect, useRef, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { FloatingInput } from "@/components/ui/FloatingInput";
import { GradientButton } from "@/components/ui/GradientButton";
import { PasswordStrengthIndicator } from "@/components/ui/PasswordStrengthIndicator";
import { User, Mail, Lock, Loader2, Phone } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useMutation } from "@apollo/client";
import { REGISTER_USER } from "@/graphql/client";
import { useToast } from "@/hooks/useToast";

export default function RegisterPage() {
  const cardRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { toast } = useToast();
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [registerUser, { loading }] = useMutation(REGISTER_USER, {
    onCompleted: (data) => {
      toast("Almost there!", "Please check your email for the verification code.", "info");
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
    },
    onError: (error) => {
      toast("Registration Failed", error.message, "error");
    }
  });

  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: "power3.out", delay: 0.2 }
      );
    }
  }, []);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast("Error", "Passwords do not match", "error");
      return;
    }
    // format phone number if needed, but we pass it as string
    registerUser({ variables: { name, email, phoneNumber, password } });
  };

  return (
    <GlassCard ref={cardRef} className="w-full">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-[var(--color-text-primary)] mb-2">Create Account</h1>
        <p className="text-[var(--color-text-secondary)]">Join the smart queue experience</p>
      </div>

      <form className="space-y-4" onSubmit={handleRegister}>
        <FloatingInput
          label="Full Name"
          type="text"
          icon={User}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <FloatingInput
          label="Email Address"
          type="email"
          icon={Mail}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        
        <FloatingInput
          label="WhatsApp Phone Number (Optional)"
          type="tel"
          icon={Phone}
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
        />
        
        <div>
          <FloatingInput
            label="Password"
            type="password"
            icon={Lock}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <PasswordStrengthIndicator password={password} />
        </div>

        <FloatingInput
          label="Confirm Password"
          type="password"
          icon={Lock}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />

        <div className="mt-6 mb-6">
          <GradientButton fullWidth type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Creating Account...
              </>
            ) : (
              "Sign Up"
            )}
          </GradientButton>
        </div>
      </form>

      <div className="mt-8 text-center text-sm text-[var(--color-text-secondary)]">
        Already have an account?{" "}
        <Link href="/login" className="text-[var(--color-primary-pink)] font-medium hover:underline">
          Sign In
        </Link>
      </div>
    </GlassCard>
  );
}
