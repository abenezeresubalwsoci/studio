
import { Navbar } from "@/components/navbar";
import { BalanceCard } from "@/components/dashboard/balance-card";
import { ReferralCard } from "@/components/dashboard/referral-card";
import { ActivationBanner } from "@/components/dashboard/activation-banner";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Landmark, ArrowRight } from "lucide-react";

// Mock user data - in a real app this would come from a server component/auth
const MOCK_USER = {
  name: "Abebe Bekele",
  balance: 1450,
  totalEarned: 2200,
  referralCount: 11,
  referralCode: "ABEBE2024",
  isActive: false,
  isAdmin: true, // For demoing admin access
};

// Mock admin config
const MOCK_CONFIG = {
  depositNumber: "0911223344",
};

export default function Home() {
  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pt-16">
      <Navbar isAdmin={MOCK_USER.isAdmin} />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-primary">Welcome, {MOCK_USER.name}</h1>
            <p className="text-muted-foreground">Manage your referrals and track your earnings.</p>
          </div>
        </header>

        <div className="grid gap-6">
          <ActivationBanner depositNumber={MOCK_CONFIG.depositNumber} isActive={MOCK_USER.isActive} />
          
          <div className="grid md:grid-cols-2 gap-6">
            <BalanceCard balance={MOCK_USER.balance} totalEarned={MOCK_USER.totalEarned} />
            <ReferralCard referralCount={MOCK_USER.referralCount} referralCode={MOCK_USER.referralCode} />
          </div>

          <section className="mt-4 space-y-4">
            <h2 className="text-xl font-bold font-headline">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Button size="lg" className="h-24 flex-col items-start gap-1 bg-white hover:bg-primary/5 text-primary border border-primary/20 shadow-sm" asChild>
                <Link href="/withdrawals">
                  <div className="flex items-center justify-between w-full">
                    <span className="text-lg font-bold">Request Withdrawal</span>
                    <Landmark className="size-6 text-primary" />
                  </div>
                  <span className="text-xs font-normal text-muted-foreground">Transfer funds to your mobile wallet</span>
                </Link>
              </Button>
              <Button size="lg" className="h-24 flex-col items-start gap-1 bg-white hover:bg-accent/5 text-accent border border-accent/20 shadow-sm" asChild>
                <Link href="/profile">
                  <div className="flex items-center justify-between w-full">
                    <span className="text-lg font-bold">Account Profile</span>
                    <ArrowRight className="size-6 text-accent" />
                  </div>
                  <span className="text-xs font-normal text-muted-foreground">Update your information and settings</span>
                </Link>
              </Button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
