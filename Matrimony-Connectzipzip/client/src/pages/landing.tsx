import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Shield, Users, Star, MessageCircle, Search, Phone } from "lucide-react";
import logoPath from "@assets/24_Manai_Telugu_Chettiar_Matrimony_logos_1773042667859.png";

const features = [
  { icon: Users, title: "Community Only", desc: "Exclusively for 24 Manai Telugu Chettiar families — 8 Manai & 16 Manai matches" },
  { icon: Shield, title: "100% Admin Verified", desc: "Every profile is personally reviewed and approved by our team" },
  { icon: Phone, title: "OTP Verification", desc: "Secure phone OTP login — no passwords needed" },
  { icon: Search, title: "Filter by Manai", desc: "Find matches within your specific Manai or across all 24 Manaigals" },
  { icon: MessageCircle, title: "Direct Chat", desc: "Chat privately with your approved matches" },
  { icon: Star, title: "Horoscope Upload", desc: "Share and view horoscope details for your match" },
];

const stats = [
  { value: "5,000+", label: "Community Members" },
  { value: "1,200+", label: "Successful Matches" },
  { value: "24", label: "Manaigal Covered" },
  { value: "100%", label: "Admin Verified" },
];

export default function Landing() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen" style={{ background: "hsl(0, 55%, 5%)" }}>
      {/* Header */}
      <header className="sticky top-0 z-50 border-b" style={{ background: "hsl(0, 60%, 4%)", borderColor: "hsl(43, 50%, 20%)" }}>
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src={logoPath} alt="24 Manai Telugu Chettiar" className="h-9 w-9 object-contain" />
            <div>
              <span className="font-bold text-sm" style={{ color: "hsl(43, 85%, 55%)" }}>24 Manai Telugu Chettiar</span>
              <p className="text-xs" style={{ color: "hsl(43, 60%, 45%)" }}>Matrimony</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate("/login")} data-testid="button-login-header"
              className="text-xs" style={{ color: "hsl(43, 60%, 75%)" }}>
              Login with OTP
            </Button>
            <Button size="sm" onClick={() => navigate("/register")} data-testid="button-register-header"
              className="text-xs font-semibold" style={{ background: "hsl(43, 85%, 52%)", color: "hsl(0, 60%, 5%)" }}>
              Create Account
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{
          background: "radial-gradient(ellipse at 50% 0%, hsl(0, 55%, 14%) 0%, transparent 70%)"
        }} />

        <div className="max-w-5xl mx-auto px-4 py-16 text-center relative">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 rounded-full blur-2xl opacity-30" style={{ background: "hsl(43, 85%, 52%)" }} />
              <img src={logoPath} alt="24 Manai Telugu Chettiar Matrimony" className="relative h-28 w-28 object-contain" />
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold mb-5 border"
            style={{ background: "hsl(0, 50%, 12%)", borderColor: "hsl(43, 50%, 28%)", color: "hsl(43, 80%, 65%)" }}>
            <Shield className="w-3 h-3" />
            Trusted Community Matrimony — 8 Manai & 16 Manai
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight" style={{ color: "hsl(43, 85%, 55%)" }}>
            24 Manai Telugu Chettiar
          </h1>
          <h2 className="text-2xl sm:text-3xl font-semibold mb-4" style={{ color: "hsl(40, 60%, 88%)" }}>
            Matrimony
          </h2>
          <p className="text-base mb-8 max-w-lg mx-auto" style={{ color: "hsl(40, 30%, 60%)" }}>
            Find your perfect life partner within the 24 Manai Telugu Chettiar community.
            Photo & Horoscope verified. Admin approved profiles only.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button size="lg" onClick={() => navigate("/login")} data-testid="button-login-otp"
              className="w-full sm:w-auto px-8 font-bold text-sm"
              style={{ background: "hsl(43, 85%, 52%)", color: "hsl(0, 60%, 5%)" }}>
              <Phone className="w-4 h-4 mr-2" />
              Login with OTP
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/register")} data-testid="button-create-account"
              className="w-full sm:w-auto px-8 font-semibold text-sm"
              style={{ borderColor: "hsl(43, 60%, 35%)", color: "hsl(43, 80%, 65%)", background: "transparent" }}>
              Create Account
            </Button>
          </div>

        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-8 border-y" style={{ background: "hsl(0, 55%, 8%)", borderColor: "hsl(43, 40%, 18%)" }}>
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl font-bold mb-0.5" style={{ color: "hsl(43, 85%, 55%)" }}>{stat.value}</div>
                <div className="text-xs" style={{ color: "hsl(40, 30%, 55%)" }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold mb-3" style={{ color: "hsl(43, 80%, 60%)" }}>
              Why Choose Our Platform?
            </h2>
            <p className="text-sm" style={{ color: "hsl(40, 25%, 55%)" }}>
              Built exclusively for the 24 Manai Telugu Chettiar community
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feat) => (
              <div key={feat.title} className="p-5 rounded-xl border"
                style={{ background: "hsl(0, 55%, 9%)", borderColor: "hsl(43, 40%, 18%)" }}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3"
                  style={{ background: "hsl(0, 50%, 15%)" }}>
                  <feat.icon className="w-4 h-4" style={{ color: "hsl(43, 85%, 55%)" }} />
                </div>
                <h3 className="font-semibold text-sm mb-1.5" style={{ color: "hsl(43, 70%, 70%)" }}>{feat.title}</h3>
                <p className="text-xs leading-relaxed" style={{ color: "hsl(40, 20%, 55%)" }}>{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 border-t" style={{ background: "hsl(0, 55%, 7%)", borderColor: "hsl(43, 40%, 18%)" }}>
        <div className="max-w-lg mx-auto px-4 text-center">
          <img src={logoPath} alt="Logo" className="h-16 w-16 object-contain mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-3" style={{ color: "hsl(43, 80%, 60%)" }}>
            Begin Your Journey Today
          </h2>
          <p className="text-sm mb-6" style={{ color: "hsl(40, 25%, 55%)" }}>
            Join thousands of Telugu Chettiar families who have found their perfect matches through our platform.
          </p>
          <Button size="lg" onClick={() => navigate("/register")} data-testid="button-cta-register"
            className="px-10 font-bold"
            style={{ background: "hsl(43, 85%, 52%)", color: "hsl(0, 60%, 5%)" }}>
            Register Free
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-6" style={{ background: "hsl(0, 60%, 4%)", borderColor: "hsl(43, 40%, 15%)" }}>
        <div className="max-w-5xl mx-auto px-4 flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <img src={logoPath} alt="Logo" className="h-6 w-6 object-contain" />
            <span className="text-sm font-semibold" style={{ color: "hsl(43, 70%, 55%)" }}>
              24 Manai Telugu Chettiar Matrimony
            </span>
          </div>
          <div className="flex items-center gap-3 flex-wrap justify-center">
            {[
              { href: "/terms", label: "Terms & Conditions" },
              { href: "/privacy", label: "Privacy Policy" },
              { href: "/shipping-policy", label: "Shipping Policy" },
              { href: "/contact", label: "Contact Us" },
              { href: "/cancellation-refunds", label: "Cancellation & Refunds" },
            ].map((link, i, arr) => (
              <span key={link.href} className="flex items-center gap-3">
                <Link href={link.href}
                  className="text-xs underline underline-offset-2 hover:opacity-80 transition-opacity"
                  style={{ color: "hsl(43, 60%, 50%)" }}>
                  {link.label}
                </Link>
                {i < arr.length - 1 && <span style={{ color: "hsl(40, 20%, 30%)" }}>·</span>}
              </span>
            ))}
            <span style={{ color: "hsl(40, 20%, 30%)" }}>·</span>
            <button className="text-xs underline underline-offset-2 hover:opacity-80 transition-opacity"
              style={{ color: "hsl(40, 20%, 40%)" }} onClick={() => navigate("/admin/login")}>
              Admin Panel
            </button>
          </div>
          <p className="text-xs" style={{ color: "hsl(40, 20%, 35%)" }}>
            © 2026 24 Manai Telugu Chettiar Matrimony. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
