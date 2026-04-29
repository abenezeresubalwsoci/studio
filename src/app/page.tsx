
"use client";

import { Navbar } from "@/components/navbar";
import { BalanceCard } from "@/components/dashboard/balance-card";
import { ReferralCard } from "@/components/dashboard/referral-card";
import { ActivationBanner } from "@/components/dashboard/activation-banner";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Landmark, ArrowRight, Loader2, Sparkles, TrendingUp, Users, ShieldCheck, Zap, Globe, MousePointer2 } from "lucide-react";
import { useUser, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { doc, collection, query, where, getFirestore } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Image from "next/image";

function Dashboard({ user, userData, settings, referrals }: any) {
  return (
    <div className="w-full min-h-screen bg-muted/20 animate-in fade-in duration-700">
      <div className="w-full px-6 py-8">
        <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black text-primary font-headline tracking-tight">
              Dashboard Overview
            </h1>
            <p className="text-muted-foreground text-lg">Welcome back, <span className="text-primary font-bold">{userData.username}</span>. Here is your current standing.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-black border border-primary/20 shadow-sm">
              <ShieldCheck className="size-4" /> <Sparkles className="size-4" /> PREMIER ACCOUNT
            </div>
          </div>
        </header>

        <div className="space-y-8">
          <ActivationBanner 
            depositNumber={settings?.telebirrDepositNumber || "..."} 
            isActive={userData.isAccountActivated} 
            amount={settings?.activationDepositAmount || 300}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <BalanceCard 
              balance={userData.balance || 0} 
              totalEarned={userData.balance || 0} 
            />
            <ReferralCard 
              referralCount={referrals?.length || 0} 
              referralCode={user.uid.substring(0, 8).toUpperCase()} 
            />
            <div className="p-8 rounded-3xl bg-accent text-white shadow-xl shadow-accent/20 flex flex-col justify-between">
               <div>
                  <div className="flex items-center gap-3 mb-3">
                    <Zap className="size-6 fill-white" />
                    <h3 className="font-black text-xl">Quick Growth</h3>
                  </div>
                  <p className="text-sm opacity-90 leading-relaxed font-medium">Build your network faster. Share your link and watch your balance grow in real-time.</p>
               </div>
               <Button variant="secondary" className="mt-6 w-full rounded-2xl h-12 font-bold" asChild>
                  <Link href="/withdrawals">Boost Earnings</Link>
               </Button>
            </div>
            <div className="p-8 rounded-3xl bg-white border-2 border-primary/10 shadow-xl flex flex-col justify-between">
               <div>
                  <div className="flex items-center gap-3 mb-3 text-primary">
                    <Globe className="size-6" />
                    <h3 className="font-black text-xl">Network Hub</h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed font-medium">Join our global community of earners. Access exclusive webinars and strategy guides.</p>
               </div>
               <Button variant="outline" className="mt-6 w-full rounded-2xl h-12 font-bold border-primary text-primary hover:bg-primary/5" asChild>
                  <Link href="/referrals">My Referrals</Link>
               </Button>
            </div>
          </div>

          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-black font-headline text-primary">Earning Insights</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-8 rounded-3xl bg-white border shadow-sm hover:shadow-xl transition-all group">
                <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
                  <TrendingUp className="size-7 text-primary" />
                </div>
                <h3 className="font-black text-xl mb-3">Passive Returns</h3>
                <p className="text-muted-foreground font-medium">Every active referral generates {settings?.referralBonusAmount || 100} ETB instantly. No caps on earnings.</p>
              </div>
              <div className="p-8 rounded-3xl bg-white border shadow-sm hover:shadow-xl transition-all group">
                <div className="size-14 rounded-2xl bg-accent/10 flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
                  <Users className="size-7 text-accent" />
                </div>
                <h3 className="font-black text-xl mb-3">Community First</h3>
                <p className="text-muted-foreground font-medium">Our platform is built on trust. Join thousands of verified users already building their future.</p>
              </div>
              <div className="p-8 rounded-3xl bg-white border shadow-sm hover:shadow-xl transition-all group">
                <div className="size-14 rounded-2xl bg-green-500/10 flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
                  <ShieldCheck className="size-7 text-green-600" />
                </div>
                <h3 className="font-black text-xl mb-3">Verified Payouts</h3>
                <p className="text-muted-foreground font-medium">Withdraw anytime. Most requests are processed to Telebirr within minutes of approval.</p>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-black font-headline text-primary">System Utilities</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Button size="lg" className="h-32 flex-col items-start p-8 bg-white hover:bg-primary/5 text-primary border-2 border-primary/5 shadow-lg rounded-3xl transition-all hover:-translate-y-1" asChild>
                <Link href="/withdrawals" className="w-full h-full flex flex-col justify-between">
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xl font-black">Cashout</span>
                    <Landmark className="size-8 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">Transfer to Telebirr</span>
                </Link>
              </Button>
              <Button size="lg" className="h-32 flex-col items-start p-8 bg-white hover:bg-accent/5 text-accent border-2 border-accent/5 shadow-lg rounded-3xl transition-all hover:-translate-y-1" asChild>
                <Link href="/profile" className="w-full h-full flex flex-col justify-between">
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xl font-black">Settings</span>
                    <MousePointer2 className="size-8 text-accent" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">Modify your profile</span>
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-32 flex-col items-start p-8 rounded-3xl border-2 border-dashed shadow-sm hover:bg-muted/50 transition-all hover:-translate-y-1" asChild>
                 <Link href="/referrals" className="w-full h-full flex flex-col justify-between">
                   <div className="flex items-center justify-between w-full">
                     <span className="text-xl font-black text-foreground">History</span>
                     <Users className="size-8" />
                   </div>
                   <span className="text-sm font-medium text-muted-foreground">View referal logs</span>
                 </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-32 flex-col items-start p-8 rounded-3xl border-2 border-dashed shadow-sm hover:bg-muted/50 transition-all hover:-translate-y-1">
                 <div className="flex items-center justify-between w-full">
                   <span className="text-xl font-black text-foreground">Support</span>
                   <Sparkles className="size-8 text-yellow-500" />
                 </div>
                 <span className="text-sm font-medium text-muted-foreground">Get expert help</span>
              </Button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function LandingPage() {
  return (
    <div className="w-full min-h-screen bg-background overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative w-full min-h-screen flex items-center justify-center hero-gradient pt-20 px-6">
        <div className="w-full flex flex-col items-center text-center space-y-10 z-10">
          <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-primary/10 text-primary text-sm font-black border border-primary/20 animate-bounce">
            <Zap className="size-4 fill-primary" /> NEW: 100 ETB Bonus Activated
          </div>
          
          <h1 className="text-6xl md:text-[120px] font-black tracking-tighter text-primary leading-[0.9] font-headline">
            GENERATE WEALTH <br/>
            <span className="text-accent underline decoration-primary decoration-8 underline-offset-[12px]">THROUGH SOCIAL</span>
          </h1>
          
          <p className="text-xl md:text-3xl text-muted-foreground max-w-5xl mx-auto leading-relaxed font-medium">
            Join the most powerful referral network in Ethiopia. Refer friends, build your network, 
            and cash out directly to Telebirr with instant verification and zero delay.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 w-full max-w-2xl">
            <Button size="lg" className="h-20 px-12 rounded-2xl text-2xl font-black shadow-2xl shadow-primary/30 w-full hover:scale-105 transition-transform" asChild>
              <Link href="/register">Launch My Business <ArrowRight className="ml-3 size-6" /></Link>
            </Button>
            <Button variant="outline" size="lg" className="h-20 px-12 rounded-2xl text-2xl font-black bg-white/50 backdrop-blur-xl border-2 w-full hover:bg-white/80 transition-all" asChild>
              <Link href="/login">Partner Login</Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full pt-20">
            <div className="p-10 rounded-[40px] bg-white shadow-2xl border border-primary/5">
              <div className="text-5xl font-black text-primary font-headline">100 ETB</div>
              <p className="text-xs font-black text-muted-foreground uppercase tracking-widest mt-2">Active Bonus</p>
            </div>
            <div className="p-10 rounded-[40px] bg-primary text-white shadow-2xl">
              <div className="text-5xl font-black font-headline">24/7</div>
              <p className="text-xs font-black opacity-80 uppercase tracking-widest mt-2">Payouts</p>
            </div>
            <div className="p-10 rounded-[40px] bg-white shadow-2xl border border-primary/5">
              <div className="text-5xl font-black text-primary font-headline">10K+</div>
              <p className="text-xs font-black text-muted-foreground uppercase tracking-widest mt-2">Verified Users</p>
            </div>
            <div className="p-10 rounded-[40px] bg-accent text-white shadow-2xl">
              <div className="text-5xl font-black font-headline">100%</div>
              <p className="text-xs font-black opacity-80 uppercase tracking-widest mt-2">Secure</p>
            </div>
          </div>
        </div>

        {/* Decorative background elements */}
        <div className="absolute top-1/4 -left-20 size-[500px] bg-primary/10 rounded-full blur-[120px] -z-10" />
        <div className="absolute bottom-1/4 -right-20 size-[500px] bg-accent/10 rounded-full blur-[120px] -z-10" />
      </section>

      {/* Trust Section */}
      <section className="w-full py-32 bg-primary text-white px-6">
        <div className="w-full grid md:grid-cols-2 gap-20 items-center">
          <div className="space-y-8">
            <h2 className="text-5xl md:text-7xl font-black leading-tight">THE WAVA <br/>ADVANTAGE</h2>
            <p className="text-xl md:text-2xl opacity-90 leading-relaxed font-medium">
              We aren't just another referral site. We're a technology platform designed to empower 
              entrepreneurs through the power of connection. Every transaction is encrypted, 
              and every user is verified.
            </p>
            <ul className="space-y-6">
              {[
                "Instant Telebirr integration",
                "Real-time tracking dashboard",
                "Professional growth strategy tools",
                "Dedicated 24/7 success team"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-4 text-xl font-bold">
                  <div className="size-8 rounded-full bg-accent flex items-center justify-center">
                    <ShieldCheck className="size-5 text-white" />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative aspect-square rounded-[60px] overflow-hidden shadow-2xl shadow-black/20 group">
             <Image 
                src="https://picsum.photos/seed/wava9/1000/1000" 
                fill 
                className="object-cover transition-transform duration-700 group-hover:scale-110" 
                alt="Growth" 
                data-ai-hint="business success"
             />
             <div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent" />
             <div className="absolute bottom-10 left-10">
                <div className="text-6xl font-black">START TODAY.</div>
                <div className="text-2xl font-bold opacity-80 underline decoration-accent decoration-4">NO DELAYS. NO LIMITS.</div>
             </div>
          </div>
        </div>
      </section>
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
        <Loader2 className="size-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="w-full">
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
