"use client";

import { Navbar } from "@/components/navbar";
import { BalanceCard } from "@/components/dashboard/balance-card";
import { ReferralCard } from "@/components/dashboard/referral-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { 
  ArrowRight, 
  Loader2, 
  Zap, 
  ShieldCheck, 
  Wallet, 
  ArrowUpRight, 
  CheckCircle2, 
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
    <div className="w-full min-h-screen bg-background page-transition">
      <div className="w-full px-8 sm:px-16 py-12 space-y-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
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
          <Alert className="bg-primary/5 border-primary/20 rounded-[50px] p-10 border-4 shadow-2xl max-w-7xl mx-auto">
            <AlertCircle className="size-10 text-primary mb-6" />
            <AlertTitle className="text-3xl font-black uppercase tracking-tighter mb-4">Integrity Check Required</AlertTitle>
            <AlertDescription className="text-lg font-medium opacity-80 space-y-6">
              <p>Your account is in a pre-verified state. To unlock high-frequency withdrawals, please complete the initial integrity deposit.</p>
              <div className="flex flex-wrap gap-6">
                <div className="bg-white/50 px-6 py-4 rounded-[24px] border-2 border-primary/10">
                  <span className="text-[10px] font-black uppercase block opacity-50 tracking-widest mb-1">Activation Fee</span>
                  <span className="font-black text-2xl text-primary">{settings?.activationDepositAmount || 300} ETB</span>
                </div>
                <div className="bg-white/50 px-6 py-4 rounded-[24px] border-2 border-primary/10">
                  <span className="text-[10px] font-black uppercase block opacity-50 tracking-widest mb-1">Telebirr Number</span>
                  <span className="font-black text-2xl text-primary">{settings?.telebirrDepositNumber || "PENDING"}</span>
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Withdrawal Section */}
        <section className="w-full max-w-7xl mx-auto space-y-10">
          <div className="space-y-4">
            <h2 className="text-5xl font-black text-primary font-headline uppercase italic tracking-tighter">Liquidate Assets</h2>
            <p className="text-muted-foreground text-xl font-medium">Transfer your verified commissions to your Telebirr wallet.</p>
          </div>

          <Card className="border-none shadow-2xl rounded-[60px] overflow-hidden bg-white">
            <div className="grid lg:grid-cols-2">
              <div className="bg-primary text-primary-foreground p-16 flex flex-col justify-between">
                <div className="space-y-8">
                  <div className="size-20 rounded-3xl bg-white/10 flex items-center justify-center">
                    <Wallet className="size-10" />
                  </div>
                  <h3 className="text-6xl font-black uppercase italic tracking-tighter leading-none">Instant <br/>Payouts</h3>
                  <p className="text-xl opacity-70 font-medium">Secure Telebirr channel active. Minimum requirement: 300 ETB.</p>
                </div>
                <div className="pt-10 space-y-4">
                  <div className="flex items-center gap-4 text-sm font-black uppercase tracking-widest bg-white/10 p-4 rounded-2xl border border-white/10">
                    <Smartphone className="size-5" /> Telebirr Fulfillment
                  </div>
                </div>
              </div>
              
              <CardContent className="p-16 space-y-10">
                <form onSubmit={handleWithdrawal} className="space-y-10">
                  <div className="space-y-6">
                    <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">Beneficiary Name</Label>
                    <Input 
                      placeholder="Full Name as per ID" 
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      required 
                      className="h-16 text-xl font-bold rounded-[20px] border-2 border-muted bg-muted/20 focus:bg-white focus:border-primary px-6"
                    />
                  </div>

                  <div className="space-y-6">
                    <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">Telebirr Number</Label>
                    <Input 
                      placeholder="0911XXXXXX" 
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      required 
                      className="h-16 text-xl font-bold rounded-[20px] border-2 border-muted bg-muted/20 focus:bg-white focus:border-primary px-6"
                    />
                  </div>

                  <div className="space-y-6">
                    <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">Volume (ETB)</Label>
                    <div className="relative">
                      <Input 
                        type="number" 
                        placeholder="300.00" 
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required 
                        min="300"
                        className="h-20 text-3xl font-black rounded-[20px] border-2 border-muted bg-muted/20 focus:bg-white focus:border-primary px-6"
                      />
                      <div className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-muted-foreground text-xl opacity-40">ETB</div>
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-20 text-2xl font-black rounded-[24px] shadow-2xl shadow-primary/40 transition-all hover:scale-[1.02] active:scale-95 uppercase italic"
                    disabled={isSubmitting || (userData.balance || 0) < 300 || !userData.isAccountActivated}
                  >
                    {isSubmitting ? <Loader2 className="animate-spin mr-4 size-6" /> : "EXECUTE WITHDRAWAL"}
                  </Button>
                </form>
              </CardContent>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}

function LandingPage() {
  return (
    <div className="w-full min-h-screen bg-background overflow-x-hidden">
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
        </div>

        <div className="absolute top-1/4 -left-60 size-[900px] bg-primary/10 rounded-full blur-[200px] -z-10" />
        <div className="absolute bottom-1/4 -right-60 size-[900px] bg-accent/10 rounded-full blur-[200px] -z-10" />
      </section>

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
