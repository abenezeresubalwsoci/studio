"use client";

import { Navbar } from "@/components/navbar";
import { BalanceCard } from "@/components/dashboard/balance-card";
import { ReferralCard } from "@/components/dashboard/referral-card";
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
    <div className="w-full min-h-screen bg-background page-transition">
      <div className="w-full px-4 sm:px-10 py-10 space-y-12">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-1">
            <h1 className="text-5xl font-black text-primary font-headline tracking-tighter uppercase">
              NET OVERVIEW
            </h1>
            <p className="text-muted-foreground text-xl font-medium max-w-xl">
              Real-time monitoring of your financial growth and network expansion.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3 px-6 py-3 rounded-full bg-primary/10 text-primary text-xs font-black border border-primary/20 shadow-xl shadow-primary/5">
              <ShieldCheck className="size-4" /> <Sparkles className="size-4" /> PREMIER ACCOUNT
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <BalanceCard 
            balance={userData.balance || 0} 
            totalEarned={userData.balance || 0} 
          />
          <ReferralCard 
            referralCount={referrals?.length || 0} 
            referralCode={user.uid.substring(0, 8).toUpperCase()} 
          />
          <div className="p-10 rounded-[40px] bg-accent text-white shadow-2xl shadow-accent/20 flex flex-col justify-between group hover:scale-[1.02] transition-transform">
             <div>
                <div className="flex items-center gap-3 mb-4">
                  <Zap className="size-7 fill-white animate-pulse" />
                  <h3 className="font-black text-2xl uppercase tracking-tighter">Accelerate</h3>
                </div>
                <p className="text-lg opacity-90 leading-tight font-medium">Unlock higher referral commissions and priority cashouts.</p>
             </div>
             <Button variant="secondary" className="mt-8 w-full rounded-[24px] h-14 font-black text-lg shadow-xl" asChild>
                <Link href="/withdrawals">BOOST NOW</Link>
             </Button>
          </div>
          <div className="p-10 rounded-[40px] bg-white border-2 border-primary/10 shadow-2xl flex flex-col justify-between group hover:scale-[1.02] transition-transform">
             <div>
                <div className="flex items-center gap-3 mb-4 text-primary">
                  <Globe className="size-7" />
                  <h3 className="font-black text-2xl uppercase tracking-tighter">Global Hub</h3>
                </div>
                <p className="text-lg text-muted-foreground leading-tight font-medium">Access exclusive networking events and masterclasses.</p>
             </div>
             <Button variant="outline" className="mt-8 w-full rounded-[24px] h-14 font-black text-lg border-primary text-primary hover:bg-primary/5" asChild>
                <Link href="/referrals">VIEW HUB</Link>
             </Button>
          </div>
        </div>

        <section className="space-y-8">
          <h2 className="text-3xl font-black font-headline text-primary uppercase tracking-tighter">Market Insights</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="p-10 rounded-[50px] bg-white border shadow-xl hover:shadow-2xl transition-all group">
              <div className="size-16 rounded-3xl bg-primary/10 flex items-center justify-center mb-8 transition-transform group-hover:scale-110 group-hover:rotate-6">
                <TrendingUp className="size-8 text-primary" />
              </div>
              <h3 className="font-black text-2xl mb-4 uppercase tracking-tighter">Passive Gains</h3>
              <p className="text-muted-foreground text-lg font-medium leading-relaxed">Earn {settings?.referralBonusAmount || 100} ETB for every verified referral. No earning ceiling.</p>
            </div>
            <div className="p-10 rounded-[50px] bg-white border shadow-xl hover:shadow-2xl transition-all group">
              <div className="size-16 rounded-3xl bg-accent/10 flex items-center justify-center mb-8 transition-transform group-hover:scale-110 group-hover:rotate-6">
                <Users className="size-8 text-accent" />
              </div>
              <h3 className="font-black text-2xl mb-4 uppercase tracking-tighter">Trusted Network</h3>
              <p className="text-muted-foreground text-lg font-medium leading-relaxed">Join 15,000+ verified professionals building their future today.</p>
            </div>
            <div className="p-10 rounded-[50px] bg-white border shadow-xl hover:shadow-2xl transition-all group">
              <div className="size-16 rounded-3xl bg-orange-500/10 flex items-center justify-center mb-8 transition-transform group-hover:scale-110 group-hover:rotate-6">
                <ShieldCheck className="size-8 text-orange-600" />
              </div>
              <h3 className="font-black text-2xl mb-4 uppercase tracking-tighter">Instant Payouts</h3>
              <p className="text-muted-foreground text-lg font-medium leading-relaxed">Verified Telebirr cashouts processed within minutes, 24/7.</p>
            </div>
          </div>
        </section>

        <section className="space-y-8">
          <h2 className="text-3xl font-black font-headline text-primary uppercase tracking-tighter">Management Console</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <Button size="lg" className="h-40 flex-col items-start p-10 bg-white hover:bg-primary/5 text-primary border-2 border-primary/5 shadow-2xl rounded-[40px] transition-all hover:-translate-y-2 group" asChild>
              <Link href="/withdrawals" className="w-full h-full flex flex-col justify-between">
                <div className="flex items-center justify-between w-full">
                  <span className="text-2xl font-black uppercase tracking-tighter italic">Cashout</span>
                  <Landmark className="size-10 text-primary transition-transform group-hover:scale-110" />
                </div>
                <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest">To Telebirr Wallet</span>
              </Link>
            </Button>
            <Button size="lg" className="h-40 flex-col items-start p-10 bg-white hover:bg-accent/5 text-accent border-2 border-accent/5 shadow-2xl rounded-[40px] transition-all hover:-translate-y-2 group" asChild>
              <Link href="/profile" className="w-full h-full flex flex-col justify-between">
                <div className="flex items-center justify-between w-full">
                  <span className="text-2xl font-black uppercase tracking-tighter italic">Identity</span>
                  <MousePointer2 className="size-10 text-accent transition-transform group-hover:scale-110" />
                </div>
                <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Update Settings</span>
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-40 flex-col items-start p-10 rounded-[40px] border-2 border-dashed shadow-xl hover:bg-muted/50 transition-all hover:-translate-y-2 group" asChild>
               <Link href="/referrals" className="w-full h-full flex flex-col justify-between">
                 <div className="flex items-center justify-between w-full">
                   <span className="text-2xl font-black uppercase tracking-tighter italic text-foreground">Logs</span>
                   <Users className="size-10 text-muted-foreground transition-transform group-hover:scale-110" />
                 </div>
                 <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Referral History</span>
               </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-40 flex-col items-start p-10 rounded-[40px] border-2 border-dashed shadow-xl hover:bg-muted/50 transition-all hover:-translate-y-2 group">
               <div className="flex items-center justify-between w-full">
                 <span className="text-2xl font-black uppercase tracking-tighter italic text-foreground">Support</span>
                 <Sparkles className="size-10 text-yellow-500 transition-transform group-hover:scale-110" />
               </div>
               <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest">24/7 Agent Help</span>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}

function LandingPage() {
  return (
    <div className="w-full min-h-screen bg-background overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative w-full min-h-screen flex items-center justify-center hero-gradient px-4 sm:px-10">
        <div className="w-full flex flex-col items-center text-center space-y-12 z-10 pt-20">
          <div className="inline-flex items-center gap-3 px-6 py-2.5 rounded-full bg-primary/10 text-primary text-sm font-black border border-primary/20 animate-bounce">
            <Zap className="size-5 fill-primary" /> NEW: REFERRAL BONUS NOW 100 ETB
          </div>
          
          <h1 className="text-7xl md:text-[160px] font-black tracking-tighter text-primary leading-[0.85] font-headline uppercase italic">
            GENERATE <br/>
            <span className="text-accent underline decoration-primary decoration-[16px] underline-offset-[20px]">NET WEALTH</span>
          </h1>
          
          <p className="text-2xl md:text-4xl text-muted-foreground max-w-6xl mx-auto leading-tight font-medium">
            Join Ethiopia's premier social network. Leverage your connections, 
            build a network, and cash out to Telebirr instantly.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 w-full max-w-4xl">
            <Button size="lg" className="h-24 px-16 rounded-[32px] text-3xl font-black shadow-[0_32px_64px_-16px_rgba(163,126,41,0.4)] w-full hover:scale-105 transition-transform uppercase" asChild>
              <Link href="/register">GET STARTED <ArrowRight className="ml-4 size-8" /></Link>
            </Button>
            <Button variant="outline" size="lg" className="h-24 px-16 rounded-[32px] text-3xl font-black bg-white/50 backdrop-blur-3xl border-2 w-full hover:bg-white/80 transition-all uppercase" asChild>
              <Link href="/login">PARTNER LOGIN</Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 w-full pt-20 pb-10">
            <div className="p-12 rounded-[60px] bg-white shadow-2xl border border-primary/5">
              <div className="text-6xl font-black text-primary font-headline">100+</div>
              <p className="text-xs font-black text-muted-foreground uppercase tracking-[0.3em] mt-3">Active Bonus</p>
            </div>
            <div className="p-12 rounded-[60px] bg-primary text-white shadow-2xl">
              <div className="text-6xl font-black font-headline">24/7</div>
              <p className="text-xs font-black opacity-80 uppercase tracking-[0.3em] mt-3">Verified Payouts</p>
            </div>
            <div className="p-12 rounded-[60px] bg-white shadow-2xl border border-primary/5">
              <div className="text-6xl font-black text-primary font-headline">15K+</div>
              <p className="text-xs font-black text-muted-foreground uppercase tracking-[0.3em] mt-3">Verified Users</p>
            </div>
            <div className="p-12 rounded-[60px] bg-accent text-white shadow-2xl">
              <div className="text-6xl font-black font-headline">100%</div>
              <p className="text-xs font-black opacity-80 uppercase tracking-[0.3em] mt-3">Secured Encryption</p>
            </div>
          </div>
        </div>

        <div className="absolute top-1/4 -left-40 size-[700px] bg-primary/5 rounded-full blur-[160px] -z-10" />
        <div className="absolute bottom-1/4 -right-40 size-[700px] bg-accent/5 rounded-full blur-[160px] -z-10" />
      </section>

      {/* Advantage Section */}
      <section className="w-full py-40 bg-primary text-primary-foreground px-4 sm:px-10">
        <div className="w-full grid lg:grid-cols-2 gap-32 items-center">
          <div className="space-y-12">
            <h2 className="text-7xl md:text-9xl font-black leading-[0.8] uppercase italic tracking-tighter">THE WAVA <br/>EDGE</h2>
            <p className="text-2xl md:text-3xl opacity-90 leading-relaxed font-medium">
              We provide the infrastructure for financial independence. Every transaction is verifiable, and every member is part of a secure, growth-oriented ecosystem.
            </p>
            <ul className="space-y-8">
              {[
                "Instant Telebirr integration",
                "Advanced performance analytics",
                "Priority withdrawal processing",
                "Military-grade security protocols"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-6 text-2xl font-black italic uppercase tracking-tighter">
                  <div className="size-10 rounded-xl bg-accent flex items-center justify-center shadow-lg shadow-black/20">
                    <ShieldCheck className="size-6 text-white" />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative aspect-[4/5] rounded-[80px] overflow-hidden shadow-[0_64px_128px_-32px_rgba(0,0,0,0.5)] group">
             <Image 
                src="https://picsum.photos/seed/genuine9/1200/1500" 
                fill 
                className="object-cover transition-transform duration-1000 group-hover:scale-110" 
                alt="Growth" 
                data-ai-hint="business success"
             />
             <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
             <div className="absolute bottom-16 left-16 right-16">
                <div className="text-7xl font-black uppercase leading-none">START NOW.</div>
                <div className="text-3xl font-bold opacity-80 mt-2 underline decoration-accent decoration-[8px] underline-offset-8">NO LIMITS ON SUCCESS.</div>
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
    <div className="min-h-screen bg-background w-full">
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