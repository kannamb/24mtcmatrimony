import { useLocation } from "wouter";
import { ArrowLeft, Shield } from "lucide-react";
import logoPath from "@assets/24_Manai_Telugu_Chettiar_Matrimony_logos_1773042667859.png";

export default function PrivacyPolicy() {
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
            <Shield className="w-5 h-5" style={{ color: "hsl(43, 85%, 55%)" }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Privacy Policy</h1>
            <p className="text-sm text-muted-foreground">Last updated: March 2025</p>
          </div>
        </div>

        <p className="text-muted-foreground leading-relaxed">
          24 Manai Telugu Chettiar Matrimony ("we", "our", or "us") is committed to protecting your privacy. This Privacy
          Policy explains how we collect, use, disclose, and safeguard your information when you use our matrimony
          platform, available at this domain and our associated mobile applications.
        </p>

        {[
          {
            title: "1. Information We Collect",
            content: `We collect information you provide directly to us when you create an account or fill out your profile, including:
• Full name, date of birth, gender, and religion
• Contact information such as your phone number
• Education, profession, and income details
• Family background and community details (24 Manai Telugu Chettiar)
• Profile photographs you choose to upload
• Preferences and interests you share for matchmaking
• Messages you send to other members through our platform

We also automatically collect certain technical information when you use our app, including device type, IP address, browser type, and usage data.`,
          },
          {
            title: "2. How We Use Your Information",
            content: `We use the information we collect to:
• Create and manage your account
• Provide matchmaking services and display your profile to potential matches within the 24 Manai Telugu Chettiar community
• Send you notifications about profile interests, matches, and messages
• Verify your identity using phone number OTP (One-Time Password)
• Improve our platform and develop new features
• Communicate with you about our services, updates, and support
• Comply with legal obligations`,
          },
          {
            title: "3. Sharing of Your Information",
            content: `We do not sell your personal information to third parties. We may share your information in the following limited circumstances:
• With other registered members of the platform strictly for the purpose of matchmaking
• With trusted service providers (such as Firebase/Google) that assist in operating our platform under strict confidentiality agreements
• When required by law, regulation, or valid legal process
• To protect the rights, property, or safety of our users or the public

Your profile is only visible to verified, logged-in members of the 24 Manai Telugu Chettiar community.`,
          },
          {
            title: "4. Phone Number Verification",
            content: `We use Firebase Phone Authentication to verify your mobile phone number via OTP. This verification helps ensure that only genuine community members can access the platform. Your phone number is used solely for authentication and communication within the platform. It will not be shared publicly on your profile unless you explicitly choose to do so.`,
          },
          {
            title: "5. Data Security",
            content: `We implement appropriate technical and organizational measures to protect your personal information against unauthorised access, alteration, disclosure, or destruction. Your data is stored securely in Google Firebase (Firestore). However, no method of transmission over the internet or electronic storage is 100% secure, and we cannot guarantee absolute security.`,
          },
          {
            title: "6. Data Retention",
            content: `We retain your personal information for as long as your account is active or as needed to provide our services. You may request deletion of your account and associated data at any time by contacting us. We will respond to such requests within a reasonable timeframe, subject to legal retention requirements.`,
          },
          {
            title: "7. Your Rights",
            content: `You have the right to:
• Access and review the personal information we hold about you
• Correct inaccurate or incomplete information in your profile
• Request deletion of your account and personal data
• Withdraw consent for processing where consent is the legal basis
• Lodge a complaint with a relevant data protection authority

To exercise these rights, please contact us using the details below.`,
          },
          {
            title: "8. Children's Privacy",
            content: `Our platform is intended for adults aged 18 and above seeking matrimonial alliances. We do not knowingly collect personal information from anyone under the age of 18. If we become aware that a minor has provided us personal information, we will delete such information promptly.`,
          },
          {
            title: "9. Changes to This Policy",
            content: `We may update this Privacy Policy from time to time. We will notify you of significant changes by posting the updated policy on this page with a revised date. Your continued use of the platform after any changes constitutes acceptance of the updated policy.`,
          },
          {
            title: "10. Contact Us",
            content: `If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, please contact us at:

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
