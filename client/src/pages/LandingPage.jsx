import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Wand2,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  ArrowLeftRight,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import BrandLogo from "../components/common/BrandLogo";
import { useAuth } from "../context/AuthContext";

const FEATURES = [
  {
    icon: Wand2,
    title: "AI Background Removal",
    desc: "Isolate products, portraits, and objects with crisp edge detection in seconds for 5 credits per image.",
  },
  {
    icon: Maximize2,
    title: "Image Resizing",
    desc: "Set exact pixel dimensions with aspect-ratio lock or one-click presets for social and storefront slots.",
  },
  {
    icon: Minimize2,
    title: "Smart Compression",
    desc: "Choose Low, Medium, or High compression to shrink file sizes for web speed without visible artifacts.",
  },
  {
    icon: SlidersHorizontal,
    title: "Creative Filters",
    desc: "Fine-tune brightness, contrast, saturation, blur, and sharpen, or apply Grayscale, Sepia, and Vignette presets.",
  },
  {
    icon: ArrowLeftRight,
    title: "Format Conversion",
    desc: "Export seamlessly to JPEG, PNG, WebP, or AVIF with instant file size previews before download.",
  },
];

const FAQS = [
  {
    q: "How do credits work in LensAI?",
    a: "New accounts receive 20 free credits. AI background removal costs 5 credits per successful operation. Standard editing tools—resizing, compression, filters, and format conversion—are free.",
  },
  {
    q: "Which image formats can I upload and export?",
    a: "You can upload JPEG, PNG, and WebP images up to 10 MB (6000 × 6000 px). You can export your edited images in JPEG, PNG, WebP, and AVIF (where supported).",
  },
  {
    q: "What payment methods are supported?",
    a: "Credits can be purchased using Razorpay (UPI, Cards, NetBanking) in Test Mode during the MVP phase.",
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [openFaq, setOpenFaq] = useState(0);
  const ctaTarget = user ? "/dashboard" : "/login";

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col">
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/">
            <BrandLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-on-surface-variant">
            <a href="#features" className="hover:text-on-surface">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-on-surface">
              How It Works
            </a>
            <a href="#pricing" className="hover:text-on-surface">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-hover transition-colors"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-sm font-medium text-on-surface-variant hover:text-on-surface"
                >
                  Login
                </Link>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-hover transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-on-surface leading-tight">
              Your Images. Perfected with AI.
            </h1>
            <p className="text-base text-on-surface-variant mt-4 max-w-lg leading-relaxed">
              Edit, enhance, and optimize your images with AI background removal, smart compression,
              resizing, and format conversion—right in your browser.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={ctaTarget}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-hover transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                {user ? "Open Workspace" : "Start Editing Free"}
              </Link>
              <a
                href="#features"
                className="px-5 py-2.5 rounded-lg bg-surface border border-border text-sm font-medium text-on-surface hover:bg-surface-subtle transition-colors"
              >
                Explore Features
              </a>
            </div>
            <p className="text-xs text-muted-gray mt-3">
              Includes 20 free credits on signup. AI background removal uses 5 credits per image.
            </p>
          </div>

          <div className="bg-surface border border-border rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-on-surface flex items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5 text-primary" />
                AI Background Removal
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary text-[11px] font-medium">
                5 credits
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-border bg-surface-subtle p-4 flex flex-col items-center justify-center min-h-[160px]">
                <div className="w-16 h-16 rounded-xl bg-border-strong/50 mb-2" />
                <span className="text-xs text-on-surface-variant">Original (JPEG/PNG/WebP)</span>
              </div>
              <div className="rounded-lg border border-border bg-[linear-gradient(45deg,#EEF0F6_25%,transparent_25%,transparent_75%,#EEF0F6_75%,#EEF0F6),linear-gradient(45deg,#EEF0F6_25%,transparent_25%,transparent_75%,#EEF0F6_75%,#EEF0F6)] bg-[length:16px_16px] bg-[position:0_0,8px_8px] p-4 flex flex-col items-center justify-center min-h-[160px] relative">
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#BEFFDB] text-[#00885D] text-[10px] font-medium">
                  Transparent PNG
                </span>
                <div className="w-16 h-16 rounded-xl bg-primary/20 border border-primary/40 mb-2" />
                <span className="text-xs font-medium text-on-surface">Background Removed</span>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 border-t border-border">
          <h2 className="text-2xl font-semibold tracking-tight text-on-surface">
            Everything you need for production-ready images
          </h2>
          <p className="text-sm text-on-surface-variant mt-1.5">
            Built for creators, e-commerce teams, and social media managers.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-surface border border-border rounded-xl p-5 shadow-xs"
              >
                <div className="w-9 h-9 rounded-lg bg-secondary text-primary flex items-center justify-center mb-3">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-semibold text-on-surface">{title}</h3>
                <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 border-t border-border">
          <h2 className="text-2xl font-semibold tracking-tight text-on-surface">How It Works</h2>
          <p className="text-sm text-on-surface-variant mt-1.5">
            From raw upload to web-ready export in three straightforward steps.
          </p>
          <div className="grid md:grid-cols-3 gap-4 mt-8">
            <div className="bg-surface border border-border rounded-xl p-5">
              <span className="text-xs font-semibold text-primary">Step 1</span>
              <h3 className="text-sm font-semibold text-on-surface mt-1">Upload your image</h3>
              <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                Drag and drop any JPEG, PNG, or WebP file (up to 10 MB) into your workspace.
              </p>
            </div>
            <div className="bg-surface border border-border rounded-xl p-5">
              <span className="text-xs font-semibold text-primary">Step 2</span>
              <h3 className="text-sm font-semibold text-on-surface mt-1">Edit with powerful tools</h3>
              <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                Remove backgrounds with AI, apply filters, resize to presets, or compress for the web.
              </p>
            </div>
            <div className="bg-surface border border-border rounded-xl p-5">
              <span className="text-xs font-semibold text-primary">Step 3</span>
              <h3 className="text-sm font-semibold text-on-surface mt-1">Download your result</h3>
              <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                Compare Before and After on the canvas, then export as JPEG, PNG, WebP, or AVIF.
              </p>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 border-t border-border">
          <h2 className="text-2xl font-semibold tracking-tight text-on-surface">
            Simple, pay-as-you-go credits
          </h2>
          <p className="text-sm text-on-surface-variant mt-1.5">
            No recurring subscriptions. Standard resizing, compression, filters, and conversion are free.
          </p>
          <div className="grid md:grid-cols-3 gap-4 mt-8">
            {[
              { name: "Starter", price: "₹49", credits: "50 credits", desc: "Up to 10 AI background removals." },
              { name: "Pro", price: "₹99", credits: "150 credits", desc: "Up to 30 AI background removals.", popular: true },
              { name: "Premium", price: "₹199", credits: "400 credits", desc: "Up to 80 AI background removals." },
            ].map((tier) => (
              <div
                key={tier.name}
                className={`bg-surface rounded-xl p-6 flex flex-col justify-between ${
                  tier.popular ? "border-2 border-primary" : "border border-border"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-on-surface">{tier.name}</h3>
                    {tier.popular && (
                      <span className="px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary text-[11px] font-medium">
                        Recommended
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold text-on-surface">{tier.price}</span>
                    <span className="text-xs text-muted-gray">/ {tier.credits}</span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-2">{tier.desc}</p>
                </div>
                <Link
                  to={ctaTarget}
                  className={`mt-6 w-full py-2 rounded-lg text-center text-xs font-medium transition-colors ${
                    tier.popular
                      ? "bg-primary text-white hover:bg-primary-hover"
                      : "bg-surface border border-border text-on-surface hover:bg-surface-subtle"
                  }`}
                >
                  Choose {tier.name}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="text-2xl font-semibold tracking-tight text-on-surface text-center mb-6">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2.5">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="bg-surface border border-border rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full px-5 py-3.5 text-left flex items-center justify-between text-sm font-medium text-on-surface cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted-gray transition-transform ${
                      openFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 text-xs text-on-surface-variant leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo size="sm" />
          <p className="text-xs text-muted-gray">
            © {new Date().getFullYear()} LensAI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
