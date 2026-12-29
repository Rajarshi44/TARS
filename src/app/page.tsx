"use client";

import { Stars } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import React, { useEffect, Suspense } from "react";
import { FiArrowRight, FiMessageSquare, FiStar, FiZap, FiAward, FiPackage, FiTruck, FiShield, FiCheck, FiUsers, FiHeart, FiCode, FiGlobe } from "react-icons/fi";
import {
  useMotionTemplate,
  useMotionValue,
  motion,
  animate,
} from "framer-motion";
import Link from "next/link";
import { useAuth, SignInButton } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useStoreUserEffect } from "@/hooks/useStoreUserEffect";

// DevRelSquad Theming - Teal/Cyan/Emerald
const COLORS_TOP = ["#06b6d4", "#0891b2", "#10b981", "#0ea5e9"];

// Floating particles component
const FloatingParticle = ({ delay, duration, size, left, top }: {
  delay: number;
  duration: number;
  size: number;
  left: string;
  top: string;
}) => (
  <motion.div
    className="absolute rounded-full bg-cyan-400/20 blur-sm"
    style={{ width: size, height: size, left, top }}
    animate={{
      y: [0, -30, 0],
      opacity: [0.3, 0.6, 0.3],
      scale: [1, 1.2, 1],
    }}
    transition={{
      duration,
      delay,
      repeat: Infinity,
      ease: "easeInOut",
    }}
  />
);

// Statistics component
const StatItem = ({ icon, value, label, delay }: {
  icon: React.ReactNode;
  value: string;
  label: string;
  delay: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.6 }}
    className="flex flex-col items-center gap-2"
  >
    <div className="p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
      {icon}
    </div>
    <span className="text-2xl md:text-3xl font-bold text-white">{value}</span>
    <span className="text-xs text-gray-400 uppercase tracking-wider">{label}</span>
  </motion.div>
);

// Feature card component
const FeatureCard = ({ icon, title, description, delay }: {
  icon: React.ReactNode;
  title: string;
  description: string;
  delay: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay }}
    className="group p-8 rounded-3xl bg-white dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 hover:border-cyan-300 dark:hover:border-cyan-600 transition-all duration-500 hover:shadow-2xl hover:shadow-cyan-500/10 hover:-translate-y-2"
  >
    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-100 to-teal-100 dark:from-cyan-900/30 dark:to-teal-900/30 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
      {icon}
    </div>
    <h3 className="text-xl font-semibold text-zinc-900 dark:text-white mb-3">
      {title}
    </h3>
    <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
      {description}
    </p>
  </motion.div>
);

// Testimonial component
const TestimonialCard = ({ quote, author, role, company, delay }: {
  quote: string;
  author: string;
  role: string;
  company: string;
  delay: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay }}
    className="p-8 rounded-3xl bg-zinc-50 dark:bg-zinc-800/30 border border-zinc-100 dark:border-zinc-700/50"
  >
    <div className="flex gap-1 mb-4">
      {[...Array(5)].map((_, i) => (
        <FiStar key={i} className="w-4 h-4 text-emerald-500 fill-emerald-500" />
      ))}
    </div>
    <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed mb-6 italic">
      "{quote}"
    </p>
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-teal-500 flex items-center justify-center text-white font-bold">
        {author.split(' ').map(n => n[0]).join('')}
      </div>
      <div>
        <p className="font-medium text-zinc-900 dark:text-white">{author}</p>
        <p className="text-sm text-zinc-500">{role} at {company}</p>
      </div>
    </div>
  </motion.div>
);

export default function LandingPage() {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  const { isAuthenticated } = useStoreUserEffect();

  const color = useMotionValue(COLORS_TOP[0]);

  useEffect(() => {
    animate(color, COLORS_TOP, {
      ease: "easeInOut",
      duration: 10,
      repeat: Infinity,
      repeatType: "mirror",
    });
  }, [color]);

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.replace("/chat");
    }
  }, [isLoaded, isSignedIn, router]);

  const backgroundImage = useMotionTemplate`radial-gradient(125% 125% at 50% 0%, #09090b 50%, ${color})`;
  const border = useMotionTemplate`1px solid ${color}`;
  const boxShadow = useMotionTemplate`0px 4px 24px ${color}`;

  const features = [
    {
      icon: <FiCode className="w-6 h-6" />,
      title: "Developer First",
      description: "Designed by devs, for devs. We understand what the community actually needs for seamless communication."
    },
    {
      icon: <FiGlobe className="w-6 h-6" />,
      title: "Global Reach",
      description: "Chat with your remote team members and community contributors anywhere in the world instantly."
    },
    {
      icon: <FiZap className="w-6 h-6" />,
      title: "Zero Latency",
      description: "Experience lightning-fast messaging with real-time sync powered by modern web technologies."
    },
    {
      icon: <FiShield className="w-6 h-6" />,
      title: "Secure & Private",
      description: "Enterprise-grade security ensuring your conversations and data remain private and protected."
    }
  ];

  const testimonials = [
    {
      quote: "The interface is incredibly clean and fast. It feels like a premium product from day one.",
      author: "Alex Rivera",
      role: "Engineering Manager",
      company: "CloudScale"
    },
    {
      quote: "Finally, a chat application that doesn't feel bloated. TARS gets developer communication right.",
      author: "Sarah Chen",
      role: "Lead Developer",
      company: "OpenSource Hub"
    },
    {
      quote: "We've moved our entire team over to TARS. The real-time sync is flawless.",
      author: "Mike Ross",
      role: "CTO",
      company: "TechNexus"
    }
  ];


  if (!isLoaded || isSignedIn) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-3 animate-pulse">
            <div className="h-10 w-10 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-cyan-600 dark:text-cyan-400">
              {isSignedIn ? "Loading workspace..." : "Initializing..."}
            </p>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link href="/" className="text-2xl font-bold font-display text-white hover:text-cyan-300 transition-colors">
              TARS
            </Link>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-gray-300 hover:text-white transition-colors">Features</a>
              <a href="#testimonials" className="text-sm text-gray-300 hover:text-white transition-colors">Community</a>
              <SignInButton mode="modal">
                 <button className="text-sm text-gray-300 hover:text-white transition-colors">Sign In</button>
              </SignInButton>
              <SignInButton mode="modal">
                 <button className="px-5 py-2.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-sm text-white hover:bg-white/20 transition-all">
                    Start Chatting
                 </button>
              </SignInButton>
            </div>
            <SignInButton mode="modal">
                <button className="md:hidden px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm text-white">
                Enter
                </button>
            </SignInButton>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <motion.section
        style={{ backgroundImage }}
        className="relative grid min-h-screen place-content-center overflow-hidden bg-zinc-950 px-4 py-24 text-gray-200"
      >
        {/* Floating particles */}
        <FloatingParticle delay={0} duration={4} size={8} left="10%" top="20%" />
        <FloatingParticle delay={0.5} duration={5} size={6} left="80%" top="15%" />
        <FloatingParticle delay={1} duration={4.5} size={10} left="70%" top="70%" />
        <FloatingParticle delay={1.5} duration={3.5} size={7} left="15%" top="80%" />
        <FloatingParticle delay={2} duration={5} size={9} left="50%" top="10%" />
        <FloatingParticle delay={2.5} duration={4} size={8} left="30%" top="60%" />
        <FloatingParticle delay={3} duration={5.5} size={6} left="85%" top="50%" />

        <div className="relative z-10 flex flex-col items-center max-w-5xl mx-auto">
          {/* Badge */}
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 px-4 py-2 text-sm backdrop-blur-sm"
          >
            <FiZap className="text-cyan-400" />
            <span className="text-cyan-300">Fast, Reliable, Secure</span>
          </motion.span>

          {/* Main Heading */}
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-4xl bg-gradient-to-br from-white via-gray-200 to-gray-400 bg-clip-text text-center text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-medium leading-tight text-transparent font-display"
          >
            Connect in{' '}
            <span className="font-cursive italic bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text">
              Real Time
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="my-8 max-w-2xl text-center text-lg md:text-xl leading-relaxed text-gray-400"
          >
            Experience lightning-fast messaging with live typing indicators, instant online status, and seamless group chats. Engineered for speed and beauty.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 items-center"
          >
            <motion.div
              style={{ border, boxShadow }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="rounded-full"
            >
              <SignInButton mode="modal">
                 <button className="group relative flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-600 to-teal-600 px-8 py-4 text-white font-medium transition-all hover:shadow-lg hover:shadow-cyan-500/25">
                   <FiMessageSquare className="w-5 h-5" />
                     Start Chatting
                   <FiArrowRight className="transition-transform group-hover:translate-x-1" />
                 </button>
              </SignInButton>
            </motion.div>
          </motion.div>

          {/* Stats Section */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-20 grid grid-cols-3 gap-8 md:gap-16"
          >
            <StatItem
              icon={<FiUsers className="w-5 h-5 text-cyan-400" />}
              value="Unlimited"
              label="Users"
              delay={0.8}
            />
            <StatItem
              icon={<FiZap className="w-5 h-5 text-cyan-400" />}
              value="0ms"
              label="Latency"
              delay={0.9}
            />
            <StatItem
              icon={<FiShield className="w-5 h-5 text-cyan-400" />}
              value="100%"
              label="Secure"
              delay={1.0}
            />
          </motion.div>

          {/* Scroll indicator */}
          <motion.a
            href="#features"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, y: [0, 10, 0] }}
            transition={{ 
              opacity: { delay: 1.2 },
              y: { duration: 2, repeat: Infinity, ease: "easeInOut" }
            }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-500 hover:text-cyan-400 transition-colors cursor-pointer"
          >
            <span className="text-xs uppercase tracking-widest"></span>
            <div className="w-px h-8 bg-gradient-to-b from-cyan-500/50 to-transparent" />
          </motion.a>
        </div>

        {/* Stars Background */}
        <div className="absolute inset-0 z-0">
          <Suspense fallback={null}>
            <Canvas>
              <Stars radius={50} count={2000} factor={4} fade speed={2} />
            </Canvas>
          </Suspense>
        </div>

        {/* Gradient overlays for depth */}
        <div className="absolute inset-0 z-[1] pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-zinc-950 to-transparent" />
        </div>
      </motion.section>

      {/* Features Section */}
      <section id="features" className="py-32 bg-zinc-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <span className="text-sm uppercase tracking-[0.3em] text-cyan-600 dark:text-cyan-400 font-medium">
              Why Choose TARS
            </span>
            <h2 className="mt-4 text-4xl md:text-5xl lg:text-6xl font-medium text-white font-display">
              Built for{' '}
              <span className="font-cursive italic text-cyan-600 dark:text-cyan-400">
                Speed
              </span>
            </h2>
            <p className="mt-6 text-lg text-zinc-400 max-w-2xl mx-auto">
               Engineered with Convex and Next.js to provide an unparalleled user experience.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                delay={index * 0.1}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-32 bg-zinc-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <span className="text-sm uppercase tracking-[0.3em] text-cyan-600 dark:text-cyan-400 font-medium">
              What Users Say
            </span>
            <h2 className="mt-4 text-4xl md:text-5xl lg:text-6xl font-medium text-white font-display">
              Loved by{' '}
              <span className="font-cursive italic text-cyan-600 dark:text-cyan-400">
                Teams
              </span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <TestimonialCard
                key={testimonial.author}
                quote={testimonial.quote}
                author={testimonial.author}
                role={testimonial.role}
                company={testimonial.company}
                delay={index * 0.1}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-zinc-950 py-16 border-t border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-2">
              <Link href="/" className="text-3xl font-display font-bold text-white hover:text-cyan-400 transition-colors">
                TARS
              </Link>
              <p className="mt-4 text-zinc-400 max-w-sm leading-relaxed">
                Connect and communicate in real-time with an elegant, focused experience.
              </p>
            </div>
            
            <div>
              <h4 className="font-medium text-white mb-4">Quick Links</h4>
              <ul className="space-y-3">
                <li><a href="#features" className="text-zinc-400 hover:text-white transition-colors text-sm">Features</a></li>
                <li><a href="#testimonials" className="text-zinc-400 hover:text-white transition-colors text-sm">Community</a></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-zinc-500">
              © 2026 <span className="font-display font-bold text-zinc-400">TARS</span>. All rights reserved.
            </p>
            <p className="text-sm text-zinc-500">
              Built by <a href="https://rajarshimondal.com" className="text-zinc-400 hover:text-white transition-colors">Rajarshi Mondal</a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
