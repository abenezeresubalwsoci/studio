"use client";

import { Navbar } from "@/components/navbar";
import { BalanceCard } from "@/components/dashboard/balance-card";
import { ReferralCard } from "@/components/dashboard/referral-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { 
  ArrowRight, 
  Loader2, 
  Zap, 
  ShieldCheck, 
  Wallet, 
  AlertCircle,
  Smartphone
} from "lucide-react";
import { useUser, useDoc, useMemoFirebase, useCollection, addDocumentNonBlocking } from "@/firebase";
import { doc, collection, query, where, getFirestore, serverTimestamp } from "firebase/firestore";
import Image from "next/image";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

function Dashboard({ user, userData, settings, referrals }: any) {
  const [amount, setAmount] = useState("");
  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleWithdrawal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !userData) return;

    const withdrawalAmount = parseFloat(amount);
    
    if (isNaN(withdrawalAmount) || withdrawalAmount < 300) {
      toast({
        variant: "destructive",
        title: "Minimum Withdrawal",
        description: "The minimum withdrawal amount is 300 ETB.",
      });
      return;
    }

    if (withdrawalAmount > (userData.balance || 0)) {
      toast({
        variant: "destructive",
        title: "Insufficient Balance",
        description: "You cannot withdraw more than your current balance.",
      });
      return;
    }

    if (!userData.isAccountActivated) {
      toast({
        variant: "destructive",
        title: "Activation Required",
        description: "Please activate your account first to enable withdrawals.",
      });
      return;
    }

    setIsSubmitting(true);
    const db = getFirestore();
    const colRef = collection(db, "withdrawalRequests");

    addDocumentNonBlocking(colRef, {
      userId: user.uid,
      amount: withdrawalAmount,
      accountName,
      accountNumber,
      provider: "Telebirr",
      status: "pending",
      createdAt: serverTimestamp(),
      requestDate: new Date().toISOString(),
      userEmail: user.email,
      username: userData.username
    });

    toast({
      title: "Request Submitted",
      description: `Your withdrawal of ${withdrawalAmount} ETB via Telebirr is now pending.`,
    });
    
    setAmount("");
    setAccountName("");
    setAccountNumber("");
    setIsSubmitting(false);
  };

  return (
    <div className="w-full min-h-screen bg-background pt-24 pb-32 px-4 md:px-16 page-transition">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <BalanceCard 
            balance={userData.balance || 0} 
            totalEarned={userData.balance || 0} 
          />
          <ReferralCard 
            referralCount={referrals?.length || 0} 
            referralCode={user.uid.substring(0, 8).toUpperCase()} 
          />
        </div>

        {/* Activation Alert */}
        {!userData.isAccountActivated && (
          <Alert className="bg-primary/5 border-primary/20 rounded-3xl p-6 border-2 shadow-xl">
            <AlertCircle className="size-6 text-primary mb-3" />
            <AlertTitle className="text-xl font-black uppercase tracking-tighter mb-1">Activation Required</AlertTitle>
            <AlertDescription className="text-sm font-medium opacity-80 space-y-4">
              <p>Your account is in a pre-verified state. To unlock withdrawals, please complete the activation deposit.</p>
              <div className="flex flex-wrap gap-4">
                <div className="bg-white/50 px-5 py-3 rounded-2xl border border-primary/10">
                  <span className="text-[10px] font-black uppercase block opacity-50 tracking-widest mb-0.5">Activation Fee</span>
                  <span className="font-black text-xl text-primary">{settings?.activationDepositAmount || 300} ETB</span>
                </div>
                <div className="bg-white/50 px-5 py-3 rounded-2xl border border-primary/10">
                  <span className="text-[10px] font-black uppercase block opacity-50 tracking-widest mb-0.5">Telebirr Number</span>
                  <span className="font-black text-xl text-primary">{settings?.telebirrDepositNumber || "PENDING"}</span>
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Withdrawal Section */}
        <section className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-black text-primary font-headline uppercase italic tracking-tighter">CASH OUT</h2>
            <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest">Liquidate Assets to Telebirr</p>
          </div>

          <Card className="border-none shadow-2xl rounded-[32px] overflow-hidden bg-white">
            <CardContent className="p-6 md:p-8 space-y-6">
              <form onSubmit={handleWithdrawal} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Beneficiary Name</Label>
                    <Input 
                      placeholder="Full Name" 
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      required 
                      className="h-11 text-sm font-bold rounded-xl border-2 border-muted bg-muted/20 focus:bg-white focus:border-primary px-4"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Telebirr Number</Label>
                    <Input 
                      placeholder="0911XXXXXX" 
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      required 
                      className="h-11 text-sm font-bold rounded-xl border-2 border-muted bg-muted/20 focus:bg-white focus:border-primary px-4"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Volume (ETB)</Label>
                  <div className="relative">
                    <Input 
                      type="number" 
                      placeholder="300" 
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required 
                      min="300"
                      className="h-14 text-xl font-black rounded-xl border-2 border-muted bg-muted/20 focus:bg-white focus:border-primary px-4"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-muted-foreground text-sm opacity-40">ETB</div>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-14 text-xl font-black rounded-xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.01] uppercase italic"
                  disabled={isSubmitting || (userData.balance || 0) < 300 || !userData.isAccountActivated}
                >
                  {isSubmitting ? <Loader2 className="animate-spin mr-2 size-5" /> : "EXECUTE"}
                </Button>
                
                <p className="text-[10px] text-center text-muted-foreground font-bold uppercase tracking-widest">
                  Minimum: 300 ETB • Instant Processing
                </p>
              </form>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}

function LandingPage() {
  return (
    <div className="w-full min-h-screen bg-background overflow-x-hidden">
      <section className="relative w-full min-h-screen flex items-center justify-center hero-gradient px-4 md:px-16">
        <div className="w-full flex flex-col items-center text-center space-y-12 z-10 pt-20">
          <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-primary/10 text-primary text-[10px] md:text-xs font-black border-2 border-primary/20 animate-bounce tracking-widest uppercase italic">
            <Zap className="size-4 md:size-5 fill-primary" /> BONUS: 100 ETB PER CONNECTION
          </div>
          
          <h1 className="text-[15vw] md:text-[160px] font-black tracking-tighter text-primary leading-[0.8] font-headline uppercase italic">
            GENUINE <br/>
            <span className="text-accent underline decoration-primary decoration-[12px] md:decoration-[20px] underline-offset-[10px] md:underline-offset-[20px]">WEALTH</span>
          </h1>
          
          <p className="text-xl md:text-3xl text-muted-foreground max-w-4xl mx-auto leading-tight font-medium px-4">
            Join the most exclusive referral ecosystem in the region. 
            Leverage social capital into liquid assets.
          </p>

          <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8 w-full max-w-4xl px-4">
            <Button size="lg" className="h-20 md:h-24 px-12 rounded-3xl text-2xl md:text-3xl font-black shadow-2xl shadow-primary/30 w-full hover:scale-105 transition-transform uppercase italic" asChild>
              <Link href="/register">JOIN NOW <ArrowRight className="ml-4 size-6 md:size-8" /></Link>
            </Button>
            <Button variant="outline" size="lg" className="h-20 md:h-24 px-12 rounded-3xl text-2xl md:text-3xl font-black bg-white/50 backdrop-blur-3xl border-4 w-full hover:bg-white/80 transition-all uppercase italic" asChild>
              <Link href="/login">LOGIN</Link>
            </Button>
          </div>
        </div>

        <div className="absolute top-1/4 -left-40 size-[600px] md:size-[900px] bg-primary/10 rounded-full blur-[200px] -z-10" />
        <div className="absolute bottom-1/4 -right-40 size-[600px] md:size-[900px] bg-accent/10 rounded-full blur-[200px] -z-10" />
      </section>

      <section className="w-full py-24 md:py-40 bg-primary text-primary-foreground px-4 md:px-16">
        <div className="w-full grid lg:grid-cols-2 gap-20 md:gap-40 items-center max-w-7xl mx-auto">
          <div className="space-y-8 md:space-y-16">
            <h2 className="text-6xl md:text-9xl font-black leading-[0.8] uppercase italic tracking-tighter">THE <br/>WAVA <br/>CORE</h2>
            <p className="text-2xl md:text-4xl opacity-90 leading-tight font-medium">
              We provide the blueprint for financial leverage. Verified, high-frequency connections building the future of asset distribution.
            </p>
            <ul className="space-y-8 md:space-y-12">
              {[
                "High-velocity commission engine",
                "Premier network integration",
                "Military-tier security stack"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-6 md:gap-10 text-xl md:text-2xl font-black italic uppercase tracking-tighter">
                  <div className="size-10 md:size-12 rounded-2xl bg-accent flex items-center justify-center shadow-xl">
                    <ShieldCheck className="size-5 md:size-6 text-white" />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative aspect-[3/4] rounded-[60px] md:rounded-[100px] overflow-hidden shadow-2xl group">
             <Image 
                src="https://picsum.photos/seed/genuine-hub/1200/1600" 
                fill 
                className="object-cover transition-transform duration-1000 group-hover:scale-110" 
                alt="Growth" 
                data-ai-hint="business wealth"
             />
             <div className="absolute inset-0 bg-gradient-to-t from-primary/90 to-transparent" />
             <div className="absolute bottom-12 md:bottom-20 left-12 md:left-20 right-12 md:right-20">
                <div className="text-6xl md:text-8xl font-black uppercase leading-[0.8]">EXECUTE.</div>
                <div className="text-2xl md:text-3xl font-bold opacity-80 mt-4 underline decoration-accent decoration-[8px] underline-offset-[10px]">NO BOUNDARIES ON GROWTH.</div>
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
