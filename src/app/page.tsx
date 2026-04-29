"use client";

import { Navbar } from "@/components/navbar";
import { BalanceCard } from "@/components/dashboard/balance-card";
import { ReferralCard } from "@/components/dashboard/referral-card";
import { ActivationBanner } from "@/components/dashboard/activation-banner";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Landmark, ArrowRight, Loader2, Sparkles, TrendingUp, Users, ShieldCheck } from "lucide-react";
import { useUser, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { doc, collection, query, where, getFirestore } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

function Dashboard({ user, userData, settings, referrals }: any) {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary font-headline">Hello, {userData.username}</h1>
          <p className="text-muted-foreground">Your financial overview for today</p>
        </div>
        <div className="hidden sm:block">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20">
            <Sparkles className="size-3" /> PREMIER ACCOUNT
          </div>
        </div>
      </header>

      <div className="grid gap-6">
        <ActivationBanner 
          depositNumber={settings?.telebirrDepositNumber || "..."} 
          isActive={userData.isAccountActivated} 
          amount={settings?.activationDepositAmount || 300}
        />
        
        <div className="grid md:grid-cols-2 gap-6">
          <BalanceCard 
            balance={userData.balance || 0} 
            totalEarned={userData.balance || 0} 
          />
          <ReferralCard 
            referralCount={referrals?.length || 0} 
            referralCode={user.uid.substring(0, 8).toUpperCase()} 
          />
        </div>

        <section className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold font-headline">Platform Features</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-white border shadow-sm hover:shadow-md transition-shadow">
              <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <TrendingUp className="size-5 text-primary" />
              </div>
              <h3 className="font-bold mb-1">High Returns</h3>
              <p className="text-xs text-muted-foreground">Earn up to 100 ETB for every active referral you bring.</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border shadow-sm hover:shadow-md transition-shadow">
              <div className="size-10 rounded-full bg-accent/10 flex items-center justify-center mb-3">
                <Users className="size-5 text-accent" />
              </div>
              <h3 className="font-bold mb-1">Growing Network</h3>
              <p className="text-xs text-muted-foreground">Build your team and watch your passive income grow daily.</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border shadow-sm hover:shadow-md transition-shadow">
              <div className="size-10 rounded-full bg-green-500/10 flex items-center justify-center mb-3">
                <ShieldCheck className="size-5 text-green-600" />
              </div>
              <h3 className="font-bold mb-1">Instant Payouts</h3>
              <p className="text-xs text-muted-foreground">Verified requests are processed directly to your Telebirr wallet.</p>
            </div>
          </div>
        </section>

        <section className="mt-4 space-y-4">
          <h2 className="text-xl font-bold font-headline">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Button size="lg" className="h-24 flex-col items-start gap-1 bg-white hover:bg-primary/5 text-primary border border-primary/20 shadow-sm rounded-2xl" asChild>
              <Link href="/withdrawals">
                <div className="flex items-center justify-between w-full">
                  <span className="text-lg font-bold">Withdraw Funds</span>
                  <Landmark className="size-6 text-primary" />
                </div>
                <span className="text-xs font-normal text-muted-foreground">Transfer earnings to your wallet</span>
              </Link>
            </Button>
            <Button size="lg" className="h-24 flex-col items-start gap-1 bg-white hover:bg-accent/5 text-accent border border-accent/20 shadow-sm rounded-2xl" asChild>
              <Link href="/profile">
                <div className="flex items-center justify-between w-full">
                  <span className="text-lg font-bold">Settings</span>
                  <ArrowRight className="size-6 text-accent" />
                </div>
                <span className="text-xs font-normal text-muted-foreground">Update your profile information</span>
              </Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}

function LandingPage() {
  return (
    <div className="min-h-screen hero-gradient">
      <div className="container mx-auto px-4 py-20 text-center max-w-4xl space-y-12">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold border border-primary/20 mb-4 animate-bounce">
            <Sparkles className="size-4" /> Trusted by 10,000+ Users
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-primary font-headline leading-tight">
            Earn Money with <br/><span className="text-accent">Wava Referral</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            The simplest way to grow your income. Refer friends, build your network, and withdraw directly to your Telebirr account.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button size="lg" className="h-14 px-8 rounded-full text-lg font-bold shadow-lg shadow-primary/25 w-full sm:w-auto" asChild>
            <Link href="/register">Get Started Now</Link>
          </Button>
          <Button variant="outline" size="lg" className="h-14 px-8 rounded-full text-lg font-bold bg-white/50 w-full sm:w-auto" asChild>
            <Link href="/login">Sign In</Link>
          </Button>
        </div>

        <div className="grid sm:grid-cols-3 gap-8 pt-12">
          <div className="space-y-2">
            <div className="text-4xl font-black text-primary font-headline">100 ETB</div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Per Active Referral</p>
          </div>
          <div className="space-y-2">
            <div className="text-4xl font-black text-primary font-headline">24/7</div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Withdrawal Access</p>
          </div>
          <div className="space-y-2">
            <div className="text-4xl font-black text-primary font-headline">0.1s</div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Real-time Tracking</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { user, isUserLoading } = useUser();
  
  const userRef = useMemoFirebase(() => {
    if (!user) return null;
    const db = getFirestore();
    return doc(db, "users", user.uid);
  }, [user]);

  const { data: userData, isLoading: isUserDataLoading } = useDoc(userRef);

  const referralsQuery = useMemoFirebase(() => {
    if (!user) return null;
    const db = getFirestore();
    return query(collection(db, "referrals"), where("referrerId", "==", user.uid));
  }, [user]);

  const { data: referrals } = useCollection(referralsQuery);

  const settingsRef = useMemoFirebase(() => {
    const db = getFirestore();
    return doc(db, "adminSettings", "global");
  }, []);

  const { data: settings } = useDoc(settingsRef);

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pt-16 bg-background">
      <Navbar />
      <main>
        {user && userData ? (
          <Dashboard 
            user={user} 
            userData={userData} 
            settings={settings} 
            referrals={referrals} 
          />
        ) : (
          <LandingPage />
        )}
      </main>
    </div>
  );
}