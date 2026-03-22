import { useLocation } from "wouter";
import { ArrowLeft, Mail, Phone, MapPin, Clock, MessageCircle } from "lucide-react";
import logoPath from "@assets/24_Manai_Telugu_Chettiar_Matrimony_logos_1773042667859.png";

export default function ContactUs() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border px-6 py-4 flex items-center gap-4 sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="flex items-center gap-2 ml-auto">
          <img src={logoPath} alt="Logo" className="h-7 w-7 object-contain" />
          <span className="text-sm font-semibold" style={{ color: "hsl(43, 85%, 55%)" }}>
            24 Manai Telugu Chettiar Matrimony
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "hsl(43, 70%, 18%)" }}>
            <MessageCircle className="w-5 h-5" style={{ color: "hsl(43, 85%, 55%)" }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Contact Us</h1>
            <p className="text-sm text-muted-foreground">We're here to help you</p>
          </div>
        </div>

        <p className="text-muted-foreground leading-relaxed">
          We value every member of the 24 Manai Telugu Chettiar community. If you have any questions, concerns, or need
          assistance with your account or subscription, please reach out to us through any of the channels below. We are
          committed to responding promptly and helpfully.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              icon: <Mail className="w-5 h-5" style={{ color: "hsl(43, 85%, 55%)" }} />,
              label: "Email Support",
              value: "24manaiteluguchettiyargal@gmail.com",
              sub: "For general queries, account issues & refund requests",
            },
            {
              icon: <Phone className="w-5 h-5" style={{ color: "hsl(43, 85%, 55%)" }} />,
              label: "Phone / WhatsApp",
              value: "+91 89033 03211",
              sub: "Monday to Saturday, 9:00 AM – 6:00 PM IST",
            },
            {
              icon: <MapPin className="w-5 h-5" style={{ color: "hsl(43, 85%, 55%)" }} />,
              label: "Registered Address",
              value: "24 Manai Telugu Chettiar Matrimony",
              sub: "Chennai, Tamil Nadu, India – 600001",
            },
            {
              icon: <Clock className="w-5 h-5" style={{ color: "hsl(43, 85%, 55%)" }} />,
              label: "Support Hours",
              value: "Mon – Sat: 9 AM to 6 PM IST",
              sub: "We aim to respond within 24–48 business hours",
            },
          ].map(item => (
            <div
              key={item.label}
              className="rounded-xl border p-4 space-y-2"
              style={{ background: "hsl(0, 45%, 9%)", borderColor: "hsl(43, 35%, 20%)" }}
            >
              <div className="flex items-center gap-2">
                {item.icon}
                <span className="text-sm font-semibold text-foreground">{item.label}</span>
              </div>
              <p className="text-sm font-medium" style={{ color: "hsl(43, 70%, 65%)" }}>{item.value}</p>
              <p className="text-xs text-muted-foreground">{item.sub}</p>
            </div>
          ))}
        </div>

        {[
          {
            title: "Payment & Subscription Issues",
            content: `If you have made a payment and your account has not been upgraded, or if you wish to raise a refund request, please email us at support@24mtcmatrimony.co.in with the following details:
• Your registered mobile number
• Razorpay Payment ID or Order ID
• Date and amount of transaction
• Brief description of the issue

We will investigate and resolve the matter within 2–5 business days.`,
          },
          {
            title: "Profile & Account Support",
            content: `For assistance with:
• Account login issues or OTP problems
• Profile editing or photo uploads
• Account verification or approval status
• Blocking or reporting another member
• Deleting your account

Please contact us via email or WhatsApp with your registered mobile number and a description of the issue.`,
          },
          {
            title: "Feedback & Suggestions",
            content: `We are constantly working to improve the 24 Manai Telugu Chettiar Matrimony platform for our community. If you have suggestions, feedback, or feature requests, we'd love to hear from you. Please write to us at support@24mtcmatrimony.co.in with the subject line "Feedback".`,
          },
          {
            title: "Reporting Misuse",
            content: `If you encounter a profile that appears fake, fraudulent, or abusive, please report it immediately using the in-app report feature on the profile page, or email us with the profile details. We take community safety very seriously and will act on valid reports promptly.`,
          },
        ].map(section => (
          <section key={section.title} className="space-y-2">
            <h2 className="text-base font-semibold text-foreground">{section.title}</h2>
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{section.content}</p>
          </section>
        ))}
      </main>

      <footer className="border-t border-border px-6 py-4 text-center text-xs text-muted-foreground">
        © 2025 24 Manai Telugu Chettiar Matrimony. All rights reserved.
      </footer>
    </div>
  );
}
