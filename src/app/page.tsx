
"use client";

import { Navbar } from "@/components/navbar";
import { BalanceCard } from "@/components/dashboard/balance-card";
import { ReferralCard } from "@/components/dashboard/referral-card";
import { ActivationBanner } from "@/components/dashboard/activation-banner";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Landmark, ArrowRight, Loader2 } from "lucide-react";
import { useUser, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { doc, collection, query, where, getFirestore } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  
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

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || isUserDataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !userData) return null;

  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pt-16">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-primary">Welcome, {userData.username}</h1>
            <p className="text-muted-foreground">Manage your referrals and track your earnings.</p>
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
              balance={userData.balance} 
              totalEarned={userData.balance} // In this MVP, totalEarned is assumed to be the balance or can be derived from transactions
            />
            <ReferralCard 
              referralCount={referrals?.length || 0} 
              referralCode={user.uid.substring(0, 8).toUpperCase()} 
            />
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
