import { useLocation } from "wouter";
import { ArrowLeft, RefreshCcw } from "lucide-react";
import logoPath from "@assets/24_Manai_Telugu_Chettiar_Matrimony_logos_1773042667859.png";

export default function CancellationRefunds() {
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
            <RefreshCcw className="w-5 h-5" style={{ color: "hsl(43, 85%, 55%)" }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Cancellation & Refund Policy</h1>
            <p className="text-sm text-muted-foreground">Last updated: March 2025</p>
          </div>
        </div>

        <p className="text-muted-foreground leading-relaxed">
          This Cancellation and Refund Policy governs all subscription purchases made on the 24 Manai Telugu Chettiar
          Matrimony platform ("Platform") processed via Razorpay. Please read this policy carefully before making any
          payment. By completing a purchase, you agree to the terms described below.
        </p>

        <div className="rounded-xl border p-4" style={{ background: "hsl(43, 60%, 10%)", borderColor: "hsl(43, 50%, 22%)" }}>
          <p className="text-sm font-semibold" style={{ color: "hsl(43, 85%, 60%)" }}>Important Note</p>
          <p className="text-sm text-muted-foreground mt-1">
            All subscription plans on this platform are for digital services that are activated immediately upon
            payment. Since the service is delivered instantly and digitally, refunds are subject to the conditions
            listed in this policy.
          </p>
        </div>

        {[
          {
            title: "1. Subscription Plans",
            content: `We offer the following subscription plans:
• Free Plan – No payment required; basic profile access
• Silver Plan – Paid monthly/annual subscription; enhanced features
• Gold Plan – Paid monthly/annual subscription; full access to all premium features

All paid plans are activated immediately upon successful payment processing through Razorpay.`,
          },
          {
            title: "2. Cancellation Policy",
            content: `You may cancel your subscription at any time by contacting our support team. However, please note the following:

• Cancellation stops future auto-renewals (if applicable) but does not entitle you to a refund for the current billing period already paid.
• Once a plan is activated and you have accessed the premium features, the subscription is considered consumed and is non-refundable for that period.
• If you cancel before your plan is activated or within 24 hours of payment and have not used any premium features, you may be eligible for a full refund (see Section 3).

To cancel, please email 24manaiteluguchettiyargal@gmail.com with your registered mobile number and Razorpay Payment ID.`,
          },
          {
            title: "3. Refund Eligibility",
            content: `Refunds will be considered under the following circumstances only:

✅ ELIGIBLE FOR REFUND:
• Duplicate payment made for the same plan (both transactions charged by Razorpay)
• Payment deducted but subscription not activated within 24 hours despite contacting support
• Technical error causing incorrect plan activation
• Cancellation request made within 24 hours of first-time purchase, provided no premium features were accessed

❌ NOT ELIGIBLE FOR REFUND:
• Change of mind after subscription activation
• Failure to use the platform after subscribing
• Dissatisfaction with matches or results (we are a facilitator, not a guarantor of matches)
• Account blocked or suspended due to violation of our Terms of Service
• Partial period refunds for mid-cycle cancellations`,
          },
          {
            title: "4. How to Request a Refund",
            content: `To initiate a refund request, please follow these steps:

Step 1: Email us at 24manaiteluguchettiyargal@gmail.com within 7 days of the transaction
Step 2: Use the subject line: "Refund Request – [Your Mobile Number]"
Step 3: Include the following in your email:
   • Your registered mobile number
   • Razorpay Payment ID or Order ID
   • Date and amount of the transaction
   • Reason for the refund request
   • Screenshot of the payment confirmation (if available)

We will acknowledge your request within 48 business hours and communicate the outcome within 5–7 business days.`,
          },
          {
            title: "5. Refund Processing",
            content: `If your refund request is approved:
• Refunds will be processed via the original payment method used at the time of purchase (credit card, debit card, UPI, net banking, or wallet)
• Refund to credit/debit card: 5–10 business days
• Refund to UPI/bank account: 3–5 business days
• Refund to Razorpay wallet: 1–2 business days

Refund timelines depend on your bank or payment provider and are outside our direct control once initiated by us.`,
          },
          {
            title: "6. Duplicate Payments",
            content: `If you have been charged more than once for the same order due to a technical error or network issue:
• Do not attempt the payment again
• Note the Razorpay Payment ID(s) from your bank statement
• Contact us immediately at 24manaiteluguchettiyargal@gmail.com

We will verify both transactions and issue a full refund for the duplicate charge within 5–7 business days.`,
          },
          {
            title: "7. Failed Transactions",
            content: `If your bank has debited the amount but the payment status shows as failed or pending:
• In most cases, your bank will automatically reverse the amount within 5–7 business days
• If the amount is not reversed within 7 business days, please contact us with your bank reference number and Razorpay Order ID
• We will coordinate with Razorpay to resolve the issue on your behalf`,
          },
          {
            title: "8. Subscription Auto-Renewal",
            content: `If your subscription plan includes auto-renewal:
• You will be notified before the renewal date via your registered contact
• You may opt out of auto-renewal at any time by contacting our support team before the renewal date
• Refunds will not be issued for renewals that have already been processed unless you notify us within 24 hours of the renewal charge and have not accessed premium features in the renewed period`,
          },
          {
            title: "9. Changes to This Policy",
            content: `We reserve the right to modify this Cancellation and Refund Policy at any time. Changes will be posted on this page with an updated date. Your continued use of the platform after any changes constitutes acceptance of the revised policy.`,
          },
          {
            title: "10. Contact Us for Refund Support",
            content: `For all refund-related queries, please reach out to:

24 Manai Telugu Chettiar Matrimony
Email: 24manaiteluguchettiyargal@gmail.com
Phone / WhatsApp: +91 89033 03211
Address: Chennai, Tamil Nadu, India – 600001
Support Hours: Monday to Saturday, 9:00 AM – 6:00 PM IST

We are committed to resolving all disputes fairly and in good faith.`,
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
