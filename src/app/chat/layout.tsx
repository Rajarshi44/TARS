"use client";

import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import React, { useEffect, Suspense } from "react";
import { useMotionValue, useMotionTemplate, animate, motion } from "framer-motion";
import { Canvas } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { Sidebar } from "@/components/chat/sidebar";
import { useStoreUserEffect } from "@/hooks/useStoreUserEffect";
import { usePresence } from "@/hooks/usePresence";

const COLORS_TOP = ["#06b6d4", "#0891b2", "#10b981", "#0ea5e9"];

function ChatLayoutInner({ children }: { children: React.ReactNode }) {
  const { isLoading, isAuthenticated } = useStoreUserEffect();
  usePresence();

  const color = useMotionValue(COLORS_TOP[0]);

  useEffect(() => {
    animate(color, COLORS_TOP, {
      ease: "easeInOut",
      duration: 10,
      repeat: Infinity,
      repeatType: "mirror",
    });
  }, [color]);

  const backgroundImage = useMotionTemplate`radial-gradient(125% 125% at 50% 0%, #09090b 50%, ${color})`;

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-950">
        <div className="flex flex-col items-center gap-3 animate-pulse">
            <div className="h-10 w-10 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-cyan-400">Loading workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div style={{ backgroundImage }} className="relative flex h-screen overflow-hidden bg-zinc-950 text-zinc-200">
      {/* Stars Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <Suspense fallback={null}>
          <Canvas>
            <Stars radius={50} count={1000} factor={4} fade speed={1} />
          </Canvas>
        </Suspense>
      </div>

      <div className="relative z-10 flex w-full h-full p-2 md:p-4 gap-4 max-w-[1600px] mx-auto">
        {/* Sidebar - Glassmorphism */}
        <div className="w-full md:w-80 lg:w-96 flex-shrink-0 hidden md:flex flex-col bg-zinc-900/60 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
          <Sidebar />
        </div>

        {/* Main content area - Glassmorphism */}
        <div className="flex-1 flex flex-col min-w-0 bg-zinc-900/60 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative">
          {children}
        </div>
      </div>
    </motion.div>
  );
}

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();

  // Redirect unauthenticated users to landing page
  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.replace("/");
    }
  }, [isLoaded, isSignedIn, router]);

  // Show spinner while Clerk loads or while redirecting
  if (!isLoaded || !isSignedIn) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="relative">
          <div className="absolute inset-0 rounded-full blur-md bg-indigo-500/30 animate-spin" />
          <div className="h-12 w-12 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin relative z-10" />
        </div>
      </div>
    );
  }

  return <ChatLayoutInner>{children}</ChatLayoutInner>;
}
