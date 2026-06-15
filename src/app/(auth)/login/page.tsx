"use client";

import React, { useEffect, useRef, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { FloatingInput } from "@/components/ui/FloatingInput";
import { GradientButton } from "@/components/ui/GradientButton";
import { Mail, Lock, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useMutation } from "@apollo/client";
import { LOGIN_USER, GOOGLE_LOGIN } from "@/graphql/client";
import { useToast } from "@/hooks/useToast";
import { GoogleLogin } from "@react-oauth/google";

export default function LoginPage() {
  const cardRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loginUser, { loading }] = useMutation(LOGIN_USER, {
    onCompleted: (data) => {
      toast("Welcome Back!", `Signed in as ${data.loginUser.user.role}`, "success");
      if (data.loginUser.user.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    },
    onError: (error) => {
      toast("Login Failed", error.message, "error");
    }
  });

  const [googleLoginMutate, { loading: googleLoading }] = useMutation(GOOGLE_LOGIN, {
    onCompleted: (data) => {
      toast("Welcome Back!", `Signed in with Google as ${data.googleLogin.user.role}`, "success");
      if (data.googleLogin.user.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    },
    onError: (error) => {
      toast("Google Login Failed", error.message, "error");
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

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginUser({ variables: { email, password } });
  };

  return (
    <GlassCard ref={cardRef} className="w-full">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-[var(--color-text-primary)] mb-2">Welcome Back</h1>
        <p className="text-[var(--color-text-secondary)]">Sign in to your account to continue</p>
      </div>

      <form className="space-y-4" onSubmit={handleLogin} autoComplete="off">
        <FloatingInput
          label="Email Address"
          type="email"
          icon={Mail}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="new-email"
        />
        
        <FloatingInput
          label="Password"
          type="password"
          icon={Lock}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="new-password"
        />

        <div className="flex justify-end mt-2 mb-6">
          <Link href="/forgot-password" className="text-sm text-[var(--color-primary-pink)] hover:underline">
            Forgot Password?
          </Link>
        </div>

        <GradientButton fullWidth type="submit" disabled={loading || googleLoading}>
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              Signing In...
            </>
          ) : (
            "Sign In"
          )}
        </GradientButton>
      </form>

      <div className="mt-6 flex items-center justify-between">
        <hr className="w-full border-gray-300" />
        <span className="p-2 text-sm text-gray-400 mb-1">OR</span>
        <hr className="w-full border-gray-300" />
      </div>

      <div className="mt-6 flex justify-center">
        {(!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID === "mock-client-id") ? (
          <button
            type="button"
            onClick={() => {
              const selectedEmail = window.prompt("Mock Google Login\n\nEnter the email address you want to sign in as:", "admin@hospital.com");
              if (selectedEmail) {
                googleLoginMutate({ variables: { credential: `mock-credential-token:${selectedEmail}` } });
              }
            }}
            className="w-full flex items-center justify-center gap-3 py-2.5 px-4 bg-white border border-gray-300 rounded-full text-sm font-medium text-gray-700 hover:bg-gray-50 hover:shadow-sm transition-all"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Sign in with Google (Mock Mode)
          </button>
        ) : (
          <GoogleLogin
            onSuccess={(credentialResponse) => {
              if (credentialResponse.credential) {
                googleLoginMutate({ variables: { credential: credentialResponse.credential } });
              }
            }}
            onError={() => {
              toast("Google Auth Failed", "An error occurred with Google Sign-In", "error");
            }}
            useOneTap
            shape="pill"
            size="large"
            theme="outline"
            width="100%"
          />
        )}
      </div>

      <div className="mt-8 text-center text-sm text-[var(--color-text-secondary)]">
        Don't have an account?{" "}
        <Link href="/register" className="text-[var(--color-primary-pink)] font-medium hover:underline">
          Create an account
        </Link>
      </div>
    </GlassCard>
  );
}
