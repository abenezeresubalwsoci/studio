"use client";

import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Landmark, ArrowUpRight, History, Loader2, Wallet, AlertCircle, CheckCircle2, TrendingUp } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useUser, useDoc, useCollection, useMemoFirebase, addDocumentNonBlocking } from "@/firebase";
import { getFirestore, doc, collection, query, where, orderBy, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function WithdrawalsPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
  }, [user, isUserLoading, router]);

  const userRef = useMemoFirebase(() => {
    if (!user) return null;
    const db = getFirestore();
    return doc(db, "users", user.uid);
  }, [user]);

  const { data: userData, isLoading: isUserDataLoading } = useDoc(userRef);

  const withdrawalsQuery = useMemoFirebase(() => {
    if (!user) return null;
    const db = getFirestore();
    return query(
      collection(db, "withdrawalRequests"), 
      where("userId", "==", user.uid),
      orderBy("requestDate", "desc")
    );
  }, [user]);

  const { data: withdrawals, isLoading: isWithdrawalsLoading } = useCollection(withdrawalsQuery);

  const settingsRef = useMemoFirebase(() => {
    const db = getFirestore();
    return doc(db, "adminSettings", "global");
  }, []);
  const { data: settings } = useDoc(settingsRef);

  const handleRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !userData) return;

    const withdrawalAmount = parseFloat(amount);
    
    if (isNaN(withdrawalAmount) || withdrawalAmount < 100) {
      toast({
        variant: "destructive",
        title: "Minimum Withdrawal",
        description: "The minimum withdrawal amount is 100 ETB.",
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
      status: "pending",
      createdAt: serverTimestamp(),
      requestDate: new Date().toISOString(),
      userEmail: user.email,
      username: userData.username
    });

    toast({
      title: "Request Submitted",
      description: `Your withdrawal of ${withdrawalAmount} ETB is now pending.`,
    });
    
    setAmount("");
    setIsSubmitting(false);
  };

  if (isUserLoading || isUserDataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="size-16 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !userData) return null;

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0 md:pt-32">
      <Navbar />
      
      <main className="w-full px-8 md:px-16 space-y-16 max-w-[100vw]">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-12">
          <div className="space-y-4">
            <h1 className="text-6xl md:text-8xl font-black text-primary font-headline tracking-tighter uppercase italic">
              CASH OUT
            </h1>
            <p className="text-muted-foreground text-2xl font-medium max-w-2xl leading-tight">
              Transfer your verified commissions to your secure digital wallet.
            </p>
          </div>
          
          <Card className="border-none shadow-2xl bg-white rounded-[40px] p-12 flex items-center gap-10 min-w-[400px]">
            <div className="size-20 rounded-3xl bg-primary/10 flex items-center justify-center">
              <Wallet className="size-10 text-primary" />
            </div>
            <div>
              <div className="text-xs font-black text-muted-foreground uppercase tracking-[0.3em] mb-2">Available Assets</div>
              <div className="text-5xl font-black text-primary">
                {(userData.balance || 0).toLocaleString()} <span className="text-2xl opacity-50">ETB</span>
              </div>
            </div>
          </Card>
        </header>

        {!userData.isAccountActivated && (
          <Alert className="bg-primary/5 border-primary/20 rounded-[50px] p-16 border-4 shadow-2xl">
            <AlertCircle className="size-12 text-primary mb-6" />
            <AlertTitle className="text-4xl font-black uppercase tracking-tighter mb-4">Integrity Check Required</AlertTitle>
            <AlertDescription className="text-xl font-medium opacity-80 space-y-8">
              <p>Your account is currently in a pre-verified state. To unlock high-frequency withdrawals, please complete the initial integrity deposit.</p>
              <div className="flex flex-wrap gap-8">
                <div className="bg-white/50 px-8 py-6 rounded-[32px] border-2 border-primary/10">
                  <span className="text-xs font-black uppercase block opacity-50 tracking-widest mb-1">Activation Fee</span>
                  <span className="font-black text-3xl text-primary">{settings?.activationDepositAmount || 300} ETB</span>
                </div>
                <div className="bg-white/50 px-8 py-6 rounded-[32px] border-2 border-primary/10">
                  <span className="text-xs font-black uppercase block opacity-50 tracking-widest mb-1">Telebirr Number</span>
                  <span className="font-black text-3xl text-primary">{settings?.telebirrDepositNumber || "PENDING"}</span>
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <section className="lg:col-span-5">
            <Card className="border-none shadow-2xl rounded-[60px] overflow-hidden bg-white">
              <CardHeader className="bg-primary text-primary-foreground p-16 text-center">
                <CardTitle className="text-4xl font-black flex items-center justify-center gap-6 uppercase italic">
                  <ArrowUpRight className="size-10" /> EXECUTE
                </CardTitle>
                <CardDescription className="text-primary-foreground/60 font-bold mt-4 tracking-widest uppercase">
                  Secure Channel Active
                </CardDescription>
              </CardHeader>
              <CardContent className="p-16 space-y-12">
                <form onSubmit={handleRequest} className="space-y-12">
                  <div className="space-y-6">
                    <Label htmlFor="amount" className="text-xs font-black text-muted-foreground uppercase tracking-[0.4em]">Volume to Liquidate</Label>
                    <div className="relative">
                      <Input 
                        id="amount" 
                        type="number" 
                        placeholder="0.00" 
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required 
                        min="100"
                        className="h-24 text-4xl font-black rounded-[32px] border-4 border-muted bg-muted/20 focus:bg-white focus:border-primary px-10 transition-all"
                      />
                      <div className="absolute right-10 top-1/2 -translate-y-1/2 font-black text-muted-foreground text-2xl opacity-40">ETB</div>
                    </div>
                    <div className="flex items-center gap-3 text-sm font-black text-muted-foreground uppercase tracking-widest opacity-60">
                      <TrendingUp className="size-4" /> MINIMUM: 100 ETB
                    </div>
                  </div>

                  <div className="space-y-6">
                    <Label className="text-xs font-black text-muted-foreground uppercase tracking-[0.4em]">Destination</Label>
                    <div className="p-10 rounded-[32px] border-4 border-primary bg-primary/5 flex items-center gap-8">
                      <div className="size-20 rounded-3xl bg-primary flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-primary/30">TB</div>
                      <div className="flex-1">
                        <div className="font-black text-2xl text-primary uppercase italic">Telebirr</div>
                        <div className="text-sm text-muted-foreground font-black uppercase tracking-widest">Instant Fulfillment</div>
                      </div>
                      <CheckCircle2 className="size-10 text-primary" />
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-24 text-3xl font-black rounded-[32px] shadow-2xl shadow-primary/40 transition-all hover:scale-[1.02] active:scale-95 uppercase italic"
                    disabled={isSubmitting || (userData.balance || 0) < 100 || !userData.isAccountActivated}
                  >
                    {isSubmitting ? <Loader2 className="animate-spin mr-4 size-8" /> : "EXECUTE TRANSFER"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </section>

          <section className="lg:col-span-7">
            <Card className="border-none shadow-2xl rounded-[60px] overflow-hidden bg-white">
              <CardHeader className="p-16 border-b flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-4xl font-black flex items-center gap-6 text-primary uppercase italic">
                    <History className="size-10" /> LOGS
                  </CardTitle>
                  <CardDescription className="text-xl font-medium mt-2 opacity-60">Historical financial audit</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {isWithdrawalsLoading ? (
                  <div className="flex justify-center py-40"><Loader2 className="size-20 animate-spin text-primary" /></div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-muted/30">
                        <TableRow className="hover:bg-transparent border-none">
                          <TableHead className="px-16 py-10 text-xs font-black uppercase tracking-[0.4em]">Timestamp</TableHead>
                          <TableHead className="py-10 text-xs font-black uppercase tracking-[0.4em]">Volume</TableHead>
                          <TableHead className="py-10 text-xs font-black uppercase tracking-[0.4em]">Status</TableHead>
                          <TableHead className="px-16 py-10 text-right text-xs font-black uppercase tracking-[0.4em]">Audit ID</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {withdrawals?.map((tx) => (
                          <TableRow key={tx.id} className="hover:bg-primary/5 transition-colors border-b-muted/20 last:border-none">
                            <TableCell className="px-16 py-10 font-bold text-muted-foreground text-lg">
                              {tx.createdAt?.toDate ? tx.createdAt.toDate().toLocaleString() : tx.requestDate ? new Date(tx.requestDate).toLocaleString() : 'PENDING'}
                            </TableCell>
                            <TableCell className="py-10">
                              <span className="text-3xl font-black text-primary">{tx.amount?.toLocaleString()} ETB</span>
                            </TableCell>
                            <TableCell className="py-10">
                              <Badge 
                                className={`rounded-[20px] px-8 py-3 text-xs font-black uppercase tracking-[0.2em] shadow-lg ${
                                  tx.status === "completed" ? "bg-primary text-white" : 
                                  tx.status === "pending" ? "bg-accent text-white" :
                                  "bg-destructive text-white"
                                }`}
                              >
                                {tx.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="px-16 py-10 text-right font-mono text-sm font-bold opacity-20">
                              {tx.id.substring(0, 12).toUpperCase()}
                            </TableCell>
                          </TableRow>
                        ))}
                        {withdrawals?.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={4} className="text-center py-60">
                              <Landmark className="size-32 text-muted-foreground/10 mx-auto mb-10" />
                              <div className="space-y-4">
                                <p className="text-3xl font-black text-muted-foreground uppercase tracking-[0.4em]">No Records Found</p>
                                <p className="text-xl text-muted-foreground/60 font-medium">Your financial movement logs will manifest here.</p>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        </div>
      </main>
    </div>
  );
}
