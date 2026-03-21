import { useLocation } from "wouter";
import { ArrowLeft, FileText } from "lucide-react";
import logoPath from "@assets/24_Manai_Telugu_Chettiar_Matrimony_logos_1773042667859.png";

export default function TermsOfService() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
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

      {/* Content */}
      <main className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "hsl(43, 70%, 18%)" }}>
            <FileText className="w-5 h-5" style={{ color: "hsl(43, 85%, 55%)" }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Terms of Service</h1>
            <p className="text-sm text-muted-foreground">Last updated: March 2025</p>
          </div>
        </div>

        <p className="text-muted-foreground leading-relaxed">
          Welcome to 24 Manai Telugu Chettiar Matrimony. By accessing or using our platform, you agree to be bound by
          these Terms of Service. Please read them carefully before using the service. If you do not agree with any part
          of these terms, you may not use our platform.
        </p>

        {[
          {
            title: "1. Eligibility",
            content: `To use our platform, you must:
• Be at least 18 years of age
• Be a member of the 24 Manai Telugu Chettiar community, or be registering on behalf of an eligible community member
• Provide accurate, complete, and truthful information during registration
• Have a valid mobile phone number capable of receiving OTP verification
• Not be currently married (unless widowed or divorced)

We reserve the right to verify eligibility and deny access to any person who does not meet these criteria.`,
          },
          {
            title: "2. Account Registration",
            content: `You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to:
• Provide accurate and up-to-date information
• Not share your account credentials with any third party
• Notify us immediately of any unauthorised access or security breach
• Use your account solely for personal matrimonial purposes

Each person may maintain only one active account on the platform.`,
          },
          {
            title: "3. Acceptable Use",
            content: `You agree to use the platform only for lawful matrimonial purposes within the 24 Manai Telugu Chettiar community. You must not:
• Post false, misleading, or fraudulent information on your profile
• Harass, abuse, threaten, or intimidate other members
• Use the platform for commercial solicitation, spam, or advertising
• Collect or store personal data about other members without their consent
• Impersonate any person or misrepresent your identity
• Attempt to gain unauthorised access to any part of the platform
• Use automated means (bots, scrapers) to access or collect data from the platform

Violation of these rules may result in immediate account suspension or termination.`,
          },
          {
            title: "4. Profile Content",
            content: `You are solely responsible for all content you upload, including profile photos, personal descriptions, and any information shared with other members. By uploading content, you grant us a limited, non-exclusive licence to display that content to other verified members for the purpose of matchmaking.

You must not upload content that is obscene, defamatory, discriminatory, or infringes any third-party rights. We reserve the right to remove any content that violates these terms without prior notice.`,
          },
          {
            title: "5. Subscription Plans",
            content: `The platform offers tiered subscription plans (Free, Silver, Gold) that unlock different features and levels of access. By subscribing to a paid plan, you agree to the applicable fees and billing terms. Payments are non-refundable except where required by law. We reserve the right to modify plan features and pricing with reasonable notice.`,
          },
          {
            title: "6. Privacy",
            content: `Your use of the platform is also governed by our Privacy Policy, which is incorporated into these Terms by reference. By using the platform, you consent to the collection and use of your information as described in the Privacy Policy.`,
          },
          {
            title: "7. Disclaimer of Warranties",
            content: `The platform is provided "as is" and "as available" without warranties of any kind, express or implied. We do not guarantee that the platform will be uninterrupted, error-free, or that matches found through the platform will result in successful matrimonial alliances. We are a facilitator, not a party to any relationship formed through the platform.`,
          },
          {
            title: "8. Limitation of Liability",
            content: `To the fullest extent permitted by applicable law, 24 Manai Telugu Chettiar Matrimony shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of or inability to use the platform, including damages for loss of data, goodwill, or other intangible losses.`,
          },
          {
            title: "9. Account Termination",
            content: `We reserve the right to suspend or terminate your account at any time if you violate these Terms of Service, provide false information, or engage in behaviour harmful to other members or the community. You may also delete your account at any time through the platform settings.`,
          },
          {
            title: "10. Governing Law",
            content: `These Terms of Service shall be governed by and construed in accordance with the laws of India. Any disputes arising out of or in connection with these terms shall be subject to the exclusive jurisdiction of the courts in India.`,
          },
          {
            title: "11. Changes to Terms",
            content: `We may revise these Terms of Service at any time. Changes will be effective upon posting the updated terms on this page with a revised date. Your continued use of the platform after any such changes constitutes your acceptance of the new terms.`,
          },
          {
            title: "12. Contact Us",
            content: `If you have any questions or concerns about these Terms of Service, please contact us at:

24 Manai Telugu Chettiar Matrimony
Email: support@24manaitelugumatrimony.com
Platform: Available through your registered account`,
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
