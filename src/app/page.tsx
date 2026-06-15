"use client";

import React, { useEffect, useRef } from "react";
import HeroScene from "@/components/three/HeroScene";
import GlobalBackground from "@/components/three/GlobalBackground";
import { GradientButton } from "@/components/ui/GradientButton";
import Link from "next/link";
import gsap from "gsap";

export default function LandingPage() {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentRef.current) {
      gsap.fromTo(
        contentRef.current.children,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, stagger: 0.2, ease: "power3.out" }
      );
    }
  }, []);

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[var(--color-background)]">
      {/* Abstract Background */}
      <div className="absolute inset-0 z-0">
        <GlobalBackground />
      </div>

      {/* Navigation */}
      <nav className="relative z-20 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="text-2xl font-bold text-[var(--color-text-primary)]">
          Smart<span className="text-[var(--color-primary-pink)]">Queue</span>
        </div>
        <div className="flex gap-4">
          <Link href="/login">
            <GradientButton>Client Login</GradientButton>
          </Link>
          <Link href="/login">
            <GradientButton>Admin Login</GradientButton>
          </Link>
        </div>
      </nav>

      {/* Hero Content */}
      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between min-h-[calc(100vh-100px)] max-w-7xl mx-auto px-8">
        
        <div ref={contentRef} className="lg:w-1/2 flex flex-col gap-6 pt-20 lg:pt-0">
          <div className="inline-block px-4 py-2 rounded-full bg-white/40 backdrop-blur-md border border-white/40 text-[var(--color-primary-pink)] font-medium text-sm w-fit">
            Next Generation Queue Management
          </div>
          
          <h1 className="text-5xl lg:text-7xl font-extrabold text-[var(--color-text-primary)] leading-tight">
            Reduce Waiting Time. <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary-pink)] to-[var(--color-secondary-peach)]">
              Improve Experience.
            </span>
          </h1>
          
          <p className="text-lg text-[var(--color-text-secondary)] max-w-xl">
            Eliminate physical queues and waiting uncertainty with our real-time token booking and tracking platform. Designed for modern enterprises.
          </p>
          
          <div className="flex gap-4 mt-4">
            <Link href="/login">
              <GradientButton>Client Login</GradientButton>
            </Link>
            <Link href="/login">
              <GradientButton>Admin Login</GradientButton>
            </Link>
          </div>
          
          <div className="mt-12 flex gap-8">
            <div>
              <h3 className="text-3xl font-bold text-[var(--color-text-primary)]">99%</h3>
              <p className="text-[var(--color-text-secondary)]">Queue Reduction</p>
            </div>
            <div>
              <h3 className="text-3xl font-bold text-[var(--color-text-primary)]">10x</h3>
              <p className="text-[var(--color-text-secondary)]">Efficiency Boost</p>
            </div>
            <div>
              <h3 className="text-3xl font-bold text-[var(--color-text-primary)]">24/7</h3>
              <p className="text-[var(--color-text-secondary)]">Real-time Tracking</p>
            </div>
          </div>
        </div>

        {/* 3D Scene */}
        <div className="lg:w-1/2 h-[600px] w-full mt-12 lg:mt-0 relative">
          <HeroScene />
        </div>
        
      </div>
    </main>
  );
}
