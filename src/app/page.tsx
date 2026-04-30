"use client";

import { Navbar } from "@/components/navbar";
import { BalanceCard } from "@/components/dashboard/balance-card";
import { ReferralCard } from "@/components/dashboard/referral-card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Landmark, ArrowRight, Loader2, Sparkles, TrendingUp, Users, ShieldCheck, Zap, Globe, MousePointer2 } from "lucide-react";
import { useUser, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { doc, collection, query, where, getFirestore } from "firebase/firestore";
import Image from "next/image";

function Dashboard({ user, userData, settings, referrals }: any) {
  return (
    <div className="w-full min-h-screen bg-background page-transition">
      <div className="w-full px-8 sm:px-16 py-12 space-y-16">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-10">
          <div className="space-y-2">
            <h1 className="text-6xl md:text-8xl font-black text-primary font-headline tracking-tighter uppercase italic">
              DASHBOARD
            </h1>
            <p className="text-muted-foreground text-2xl font-medium max-w-2xl leading-tight">
              Real-time monitor of your network expansion and asset accumulation.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-4 px-8 py-4 rounded-[24px] bg-primary/10 text-primary text-sm font-black border-2 border-primary/20 shadow-2xl shadow-primary/10">
              <ShieldCheck className="size-6" /> <Sparkles className="size-6" /> VERIFIED PREMIER
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          <BalanceCard 
            balance={userData.balance || 0} 
            totalEarned={userData.balance || 0} 
          />
          <ReferralCard 
            referralCount={referrals?.length || 0} 
            referralCode={user.uid.substring(0, 8).toUpperCase()} 
          />
          <div className="p-12 rounded-[50px] bg-accent text-white shadow-2xl shadow-accent/30 flex flex-col justify-between group hover:scale-[1.03] transition-all duration-500 border-4 border-white/20">
             <div>
                <div className="flex items-center gap-4 mb-6">
                  <Zap className="size-10 fill-white animate-pulse" />
                  <h3 className="font-black text-3xl uppercase tracking-tighter italic">Accelerator</h3>
                </div>
                <p className="text-xl opacity-90 leading-snug font-medium">Unlock 2x commission rates and exclusive network access.</p>
             </div>
             <Button variant="secondary" className="mt-10 w-full rounded-[30px] h-20 font-black text-2xl shadow-2xl uppercase tracking-widest bg-white text-accent hover:bg-white/90" asChild>
                <Link href="/profile">ACTIVATE NOW</Link>
             </Button>
          </div>
        </div>

        <section className="space-y-12">
          <h2 className="text-4xl font-black font-headline text-primary uppercase tracking-tighter italic border-l-8 border-primary pl-8">Network Insights</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            <div className="p-12 rounded-[60px] bg-white border-2 border-primary/5 shadow-2xl hover:shadow-[0_40px_80px_-20px_rgba(163,126,41,0.2)] transition-all duration-700 group">
              <div className="size-20 rounded-[30px] bg-primary/10 flex items-center justify-center mb-10 transition-transform group-hover:scale-110 group-hover:rotate-6">
                <TrendingUp className="size-10 text-primary" />
              </div>
              <h3 className="font-black text-3xl mb-4 uppercase tracking-tighter italic text-primary">High Yield</h3>
              <p className="text-muted-foreground text-xl font-medium leading-relaxed">Secure {settings?.referralBonusAmount || 100} ETB for every verified connection. Infinite scale.</p>
            </div>
            <div className="p-12 rounded-[60px] bg-white border-2 border-primary/5 shadow-2xl hover:shadow-[0_40px_80px_-20px_rgba(163,126,41,0.2)] transition-all duration-700 group">
              <div className="size-20 rounded-[30px] bg-accent/10 flex items-center justify-center mb-10 transition-transform group-hover:scale-110 group-hover:rotate-6">
                <Users className="size-10 text-accent" />
              </div>
              <h3 className="font-black text-3xl mb-4 uppercase tracking-tighter italic text-accent">Elite Hub</h3>
              <p className="text-muted-foreground text-xl font-medium leading-relaxed">Join 15,000+ top-tier partners across the global Wava network.</p>
            </div>
            <div className="p-12 rounded-[60px] bg-white border-2 border-primary/5 shadow-2xl hover:shadow-[0_40px_80px_-20px_rgba(163,126,41,0.2)] transition-all duration-700 group">
              <div className="size-20 rounded-[30px] bg-orange-500/10 flex items-center justify-center mb-10 transition-transform group-hover:scale-110 group-hover:rotate-6">
                <ShieldCheck className="size-10 text-orange-600" />
              </div>
              <h3 className="font-black text-3xl mb-4 uppercase tracking-tighter italic text-orange-600">Zero Trust</h3>
              <p className="text-muted-foreground text-xl font-medium leading-relaxed">Encrypted ledger ensures 100% accurate commission tracking and distribution.</p>
            </div>
          </div>
        </section>

        <section className="space-y-12 pb-32">
          <h2 className="text-4xl font-black font-headline text-primary uppercase tracking-tighter italic border-l-8 border-primary pl-8">Operations</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-10">
            <Button size="lg" className="h-48 flex-col items-start p-12 bg-white hover:bg-primary/5 text-primary border-4 border-primary/5 shadow-2xl rounded-[60px] transition-all hover:-translate-y-3 group" asChild>
              <Link href="/profile" className="w-full h-full flex flex-col justify-between">
                <div className="flex items-center justify-between w-full">
                  <span className="text-4xl font-black uppercase tracking-tighter italic">IDENTITY</span>
                  <MousePointer2 className="size-14 text-primary transition-transform group-hover:scale-110" />
                </div>
                <span className="text-lg font-bold text-muted-foreground uppercase tracking-[0.4em]">Manage Credentials</span>
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-48 flex-col items-start p-12 rounded-[60px] border-4 border-dashed border-primary/20 shadow-2xl hover:bg-muted/50 transition-all hover:-translate-y-3 group" asChild>
               <Link href="/profile" className="w-full h-full flex flex-col justify-between">
                 <div className="flex items-center justify-between w-full">
                   <span className="text-4xl font-black uppercase tracking-tighter italic text-foreground">HUB LOGS</span>
                   <Globe className="size-14 text-muted-foreground transition-transform group-hover:scale-110" />
                 </div>
                 <span className="text-lg font-bold text-muted-foreground uppercase tracking-[0.4em]">Historical Audits</span>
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
    <div className="w-full min-h-screen bg-background overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative w-full min-h-screen flex items-center justify-center hero-gradient px-8 sm:px-16">
        <div className="w-full flex flex-col items-center text-center space-y-16 z-10 pt-32">
          <div className="inline-flex items-center gap-4 px-8 py-3 rounded-full bg-primary/10 text-primary text-sm font-black border-2 border-primary/20 animate-bounce tracking-widest uppercase italic">
            <Zap className="size-6 fill-primary" /> BONUS: 100 ETB PER CONNECTION
          </div>
          
          <h1 className="text-[12vw] md:text-[180px] font-black tracking-tighter text-primary leading-[0.8] font-headline uppercase italic">
            GENUINE <br/>
            <span className="text-accent underline decoration-primary decoration-[24px] underline-offset-[30px]">WEALTH</span>
          </h1>
          
          <p className="text-3xl md:text-5xl text-muted-foreground max-w-7xl mx-auto leading-tight font-medium">
            Join the most exclusive referral ecosystem in the region. 
            Leverage social capital into liquid assets.
          </p>

          <div className="flex flex-col md:flex-row items-center justify-center gap-12 w-full max-w-6xl">
            <Button size="lg" className="h-32 px-20 rounded-[40px] text-4xl font-black shadow-[0_40px_80px_-20px_rgba(163,126,41,0.4)] w-full hover:scale-105 transition-transform uppercase italic" asChild>
              <Link href="/register">JOIN NOW <ArrowRight className="ml-6 size-10" /></Link>
            </Button>
            <Button variant="outline" size="lg" className="h-32 px-20 rounded-[40px] text-4xl font-black bg-white/50 backdrop-blur-3xl border-4 w-full hover:bg-white/80 transition-all uppercase italic" asChild>
              <Link href="/login">LOGIN</Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-10 w-full pt-32 pb-20">
            <div className="p-16 rounded-[80px] bg-white shadow-2xl border-2 border-primary/5">
              <div className="text-8xl font-black text-primary font-headline">100+</div>
              <p className="text-sm font-black text-muted-foreground uppercase tracking-[0.5em] mt-6">ACTIVE BONUS</p>
            </div>
            <div className="p-16 rounded-[80px] bg-primary text-white shadow-2xl">
              <div className="text-8xl font-black font-headline">24/7</div>
              <p className="text-sm font-black opacity-80 uppercase tracking-[0.5em] mt-6">OPS UPTIME</p>
            </div>
            <div className="p-16 rounded-[80px] bg-white shadow-2xl border-2 border-primary/5">
              <div className="text-8xl font-black text-primary font-headline">15K+</div>
              <p className="text-sm font-black text-muted-foreground uppercase tracking-[0.5em] mt-6">ELITE USERS</p>
            </div>
            <div className="p-16 rounded-[80px] bg-accent text-white shadow-2xl">
              <div className="text-8xl font-black font-headline">100%</div>
              <p className="text-sm font-black opacity-80 uppercase tracking-[0.5em] mt-6">ENCRYPTED</p>
            </div>
          </div>
        </div>

        <div className="absolute top-1/4 -left-60 size-[900px] bg-primary/10 rounded-full blur-[200px] -z-10" />
        <div className="absolute bottom-1/4 -right-60 size-[900px] bg-accent/10 rounded-full blur-[200px] -z-10" />
      </section>

      {/* Advantage Section */}
      <section className="w-full py-60 bg-primary text-primary-foreground px-8 sm:px-16">
        <div className="w-full grid lg:grid-cols-2 gap-40 items-center">
          <div className="space-y-16">
            <h2 className="text-8xl md:text-[140px] font-black leading-[0.75] uppercase italic tracking-tighter">THE <br/>WAVA <br/>CORE</h2>
            <p className="text-3xl md:text-5xl opacity-90 leading-tight font-medium max-w-4xl">
              We provide the blueprint for financial leverage. Verified, high-frequency connections building the future of asset distribution.
            </p>
            <ul className="space-y-12">
              {[
                "High-velocity commission engine",
                "Advanced performance telemetry",
                "Premier network integration",
                "Military-tier security stack"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-10 text-3xl font-black italic uppercase tracking-tighter">
                  <div className="size-14 rounded-3xl bg-accent flex items-center justify-center shadow-2xl shadow-black/30">
                    <ShieldCheck className="size-8 text-white" />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative aspect-[3/4] rounded-[100px] overflow-hidden shadow-[0_80px_160px_-40px_rgba(0,0,0,0.6)] group">
             <Image 
                src="https://picsum.photos/seed/genuine-hub/1200/1600" 
                fill 
                className="object-cover transition-transform duration-1000 group-hover:scale-110" 
                alt="Growth" 
                data-ai-hint="business wealth"
             />
             <div className="absolute inset-0 bg-gradient-to-t from-primary/90 to-transparent" />
             <div className="absolute bottom-24 left-24 right-24">
                <div className="text-8xl font-black uppercase leading-[0.8]">EXECUTE.</div>
                <div className="text-4xl font-bold opacity-80 mt-6 underline decoration-accent decoration-[12px] underline-offset-[16px]">NO BOUNDARIES ON GROWTH.</div>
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
        <Loader2 className="size-16 animate-spin text-primary" />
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