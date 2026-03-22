import { useLocation } from "wouter";
import { ArrowLeft, Package } from "lucide-react";
import logoPath from "@assets/24_Manai_Telugu_Chettiar_Matrimony_logos_1773042667859.png";

export default function ShippingPolicy() {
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
            <Package className="w-5 h-5" style={{ color: "hsl(43, 85%, 55%)" }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Shipping Policy</h1>
            <p className="text-sm text-muted-foreground">Last updated: March 2025</p>
          </div>
        </div>

        <p className="text-muted-foreground leading-relaxed">
          24 Manai Telugu Chettiar Matrimony is a fully digital, online matrimony platform. We do not sell, ship, or
          deliver any physical products. This Shipping Policy explains how our digital services and subscription plans
          are delivered to you.
        </p>

        {[
          {
            title: "1. Nature of Our Services",
            content: `All products and services offered on this platform are entirely digital in nature. This includes:
• Matrimony profile subscriptions (Free, Silver, Gold plans)
• Access to profile listings and matchmaking features
• Messaging and interest notification services
• Premium features unlocked by subscription plans

No physical goods are sold or shipped. There are no delivery charges or logistics involved.`,
          },
          {
            title: "2. Delivery of Digital Services",
            content: `Upon successful payment and confirmation of your subscription plan, access to the upgraded features is granted immediately and automatically. You will receive:
• Instant activation of your selected plan (Silver or Gold)
• An on-screen confirmation of your subscription upgrade
• Access to all plan-specific features without any delay

If your account is not upgraded within 15 minutes of a successful payment, please contact our support team with your payment reference number.`,
          },
          {
            title: "3. Payment Confirmation",
            content: `After a successful transaction through our payment gateway (Razorpay), you will receive:
• An on-screen success confirmation message
• A transaction reference ID for your records
• Your account will be immediately upgraded to the selected plan

We recommend noting your Razorpay payment/order ID for future reference in case of any disputes.`,
          },
          {
            title: "4. Service Availability",
            content: `Our platform services are available 24 hours a day, 7 days a week. However, occasional maintenance windows may temporarily limit access. We will endeavour to notify users in advance of any planned downtime.

Subscription validity begins from the date and time of successful payment and remains active for the subscribed duration.`,
          },
          {
            title: "5. Failed Transactions",
            content: `If your payment is deducted but your account is not upgraded, please do not attempt payment again. Instead:
• Note the Razorpay Order ID or Payment ID from your bank statement or Razorpay receipt
• Contact us at support@24mtcmatrimony.co.in with the payment reference
• We will manually verify and activate your plan within 24 business hours

Duplicate payments made in error will be refunded as per our Cancellation and Refund Policy.`,
          },
          {
            title: "6. No Physical Delivery",
            content: `As there are no physical goods involved, there is no concept of shipping time, tracking, or delivery address. Your "delivery" is instant and electronic — your upgraded account access is your product.

If you believe you have not received what you paid for, please refer to our Cancellation and Refund Policy or contact our support team.`,
          },
          {
            title: "7. Contact for Delivery Issues",
            content: `For any issues related to activation of your subscription or access to paid features, please contact us:

24 Manai Telugu Chettiar Matrimony
Email: 24manaiteluguchettiyargal@gmail.com
Phone / WhatsApp: +91 89033 03211
Response time: Within 24–48 business hours`,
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
