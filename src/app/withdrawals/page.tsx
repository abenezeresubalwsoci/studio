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
        <Loader2 className="size-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !userData) return null;

  return (
    <div className="min-h-screen bg-muted/20 pb-24 md:pb-0 md:pt-16">
      <Navbar />
      
      <main className="w-full px-4 sm:px-8 py-10 space-y-12 max-w-[100vw] overflow-x-hidden">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 animate-in slide-in-from-top duration-500">
          <div className="space-y-2">
            <h1 className="text-5xl font-black text-primary font-headline tracking-tighter uppercase">
              CASH OUT
            </h1>
            <p className="text-muted-foreground text-xl font-medium max-w-xl">
              Securely transfer your referral earnings to your Telebirr wallet.
            </p>
          </div>
          
          <Card className="border-none shadow-2xl shadow-primary/10 bg-white rounded-[40px] p-8 flex items-center gap-8 min-w-[320px] transition-transform hover:scale-105">
            <div className="size-16 rounded-3xl bg-primary/10 flex items-center justify-center">
              <Wallet className="size-8 text-primary" />
            </div>
            <div>
              <div className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em] mb-1">Available Funds</div>
              <div className="text-4xl font-black text-primary">
                {(userData.balance || 0).toLocaleString()} <span className="text-xl">ETB</span>
              </div>
            </div>
          </Card>
        </header>

        {!userData.isAccountActivated && (
          <Alert className="bg-yellow-50 border-yellow-200 text-yellow-900 rounded-[40px] p-10 border-2 shadow-xl animate-pulse">
            <AlertCircle className="size-8 text-yellow-600 mb-4" />
            <AlertTitle className="text-2xl font-black mb-3">One Step Remaining</AlertTitle>
            <AlertDescription className="text-lg font-medium opacity-90 space-y-6">
              <p>Your account is waiting for activation. Complete the one-time deposit to unlock unlimited withdrawals.</p>
              <div className="flex flex-wrap gap-6 pt-4">
                <div className="bg-white/70 px-6 py-4 rounded-3xl border border-yellow-300 shadow-sm">
                  <span className="text-xs font-black uppercase block opacity-50 tracking-wider">Required Amount</span>
                  <span className="font-black text-2xl text-yellow-700">{settings?.activationDepositAmount || 300} ETB</span>
                </div>
                <div className="bg-white/70 px-6 py-4 rounded-3xl border border-yellow-300 shadow-sm">
                  <span className="text-xs font-black uppercase block opacity-50 tracking-wider">Receiver Number</span>
                  <span className="font-black text-2xl text-yellow-700">{settings?.telebirrDepositNumber || "PENDING"}</span>
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Withdrawal Form */}
          <section className="lg:col-span-4 space-y-8 animate-in slide-in-from-left duration-700">
            <Card className="border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] rounded-[50px] overflow-hidden bg-white">
              <CardHeader className="bg-primary text-primary-foreground p-12 text-center">
                <CardTitle className="text-3xl font-black flex items-center justify-center gap-4 uppercase italic">
                  <ArrowUpRight className="size-8" /> Request
                </CardTitle>
                <CardDescription className="text-primary-foreground/70 font-bold mt-2">
                  Verified Payment Network
                </CardDescription>
              </CardHeader>
              <CardContent className="p-12 space-y-10">
                <form onSubmit={handleRequest} className="space-y-10">
                  <div className="space-y-4">
                    <Label htmlFor="amount" className="text-sm font-black text-muted-foreground uppercase tracking-widest">Withdrawal Amount</Label>
                    <div className="relative">
                      <Input 
                        id="amount" 
                        type="number" 
                        placeholder="0.00" 
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required 
                        min="100"
                        className="h-20 text-3xl font-black rounded-[30px] border-2 border-muted bg-muted/20 focus:bg-white focus:border-primary px-8 transition-all"
                      />
                      <div className="absolute right-8 top-1/2 -translate-y-1/2 font-black text-muted-foreground text-xl">ETB</div>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                      <TrendingUp className="size-3" /> Minimum limit: 100 ETB
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Label className="text-sm font-black text-muted-foreground uppercase tracking-widest">Recipient Channel</Label>
                    <div className="p-8 rounded-[30px] border-2 border-primary bg-primary/5 flex items-center gap-6">
                      <div className="size-14 rounded-2xl bg-primary flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary/25">TB</div>
                      <div className="flex-1">
                        <div className="font-black text-xl text-primary uppercase">Telebirr</div>
                        <div className="text-sm text-muted-foreground font-bold italic">Fast-Track Processing</div>
                      </div>
                      <CheckCircle2 className="size-8 text-primary" />
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-20 text-2xl font-black rounded-[30px] shadow-2xl shadow-primary/30 transition-all hover:scale-[1.03] active:scale-95 uppercase"
                    disabled={isSubmitting || (userData.balance || 0) < 100 || !userData.isAccountActivated}
                  >
                    {isSubmitting ? <Loader2 className="animate-spin mr-3 size-6" /> : "Send Request"}
                  </Button>

                  {!userData.isAccountActivated && (
                    <p className="text-center text-sm font-black text-destructive animate-pulse uppercase tracking-widest">
                      SYSTEM LOCKED
                    </p>
                  )}
                </form>
              </CardContent>
            </Card>
          </section>

          {/* History Table */}
          <section className="lg:col-span-8 space-y-8 animate-in slide-in-from-right duration-700">
            <Card className="border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] rounded-[50px] overflow-hidden bg-white">
              <CardHeader className="p-12 border-b flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-3xl font-black flex items-center gap-4 text-primary uppercase italic">
                    <History className="size-8" /> Logs
                  </CardTitle>
                  <CardDescription className="text-lg font-medium mt-1">Audit of your financial movements</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {isWithdrawalsLoading ? (
                  <div className="flex justify-center py-32"><Loader2 className="size-16 animate-spin text-primary" /></div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-muted/30">
                        <TableRow className="hover:bg-transparent border-none">
                          <TableHead className="px-12 py-8 text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">Timestamp</TableHead>
                          <TableHead className="py-8 text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">Volume (ETB)</TableHead>
                          <TableHead className="py-8 text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">Status</TableHead>
                          <TableHead className="px-12 py-8 text-right text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">ID</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {withdrawals?.map((tx) => (
                          <TableRow key={tx.id} className="hover:bg-primary/5 transition-colors border-b-muted/20 last:border-none">
                            <TableCell className="px-12 py-8 font-bold text-muted-foreground">
                              {tx.createdAt?.toDate ? tx.createdAt.toDate().toLocaleString() : tx.requestDate ? new Date(tx.requestDate).toLocaleString() : 'Processing...'}
                            </TableCell>
                            <TableCell className="py-8">
                              <span className="text-2xl font-black text-primary">{tx.amount?.toLocaleString()}</span>
                            </TableCell>
                            <TableCell className="py-8">
                              <Badge 
                                className={`rounded-2xl px-6 py-2 text-xs font-black uppercase tracking-widest shadow-sm ${
                                  tx.status === "completed" ? "bg-green-500 text-white" : 
                                  tx.status === "pending" ? "bg-blue-500 text-white" :
                                  "bg-red-500 text-white"
                                }`}
                              >
                                {tx.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="px-12 py-8 text-right font-mono text-[10px] font-bold opacity-30 uppercase">
                              #{tx.id.substring(0, 8)}
                            </TableCell>
                          </TableRow>
                        ))}
                        {withdrawals?.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={4} className="text-center py-40">
                              <div className="space-y-6">
                                <Landmark className="size-20 text-muted-foreground/10 mx-auto" />
                                <div className="space-y-2">
                                  <p className="text-2xl font-black text-muted-foreground uppercase tracking-widest">No Activity Yet</p>
                                  <p className="text-lg text-muted-foreground font-medium max-w-sm mx-auto">Your withdrawal records will appear here as soon as you start your journey.</p>
                                </div>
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