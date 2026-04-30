
"use client";

import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Landmark, ArrowUpRight, History, Loader2, Wallet, AlertCircle, CheckCircle2 } from "lucide-react";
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
      requestDate: new Date().toISOString(),
      status: "pending",
      createdAt: serverTimestamp(),
      userEmail: user.email,
      username: userData.username
    });

    toast({
      title: "Success",
      description: `Request for ${withdrawalAmount} ETB submitted.`,
    });
    
    setAmount("");
    setIsSubmitting(false);
  };

  if (isUserLoading || isUserDataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="size-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !userData) return null;

  return (
    <div className="min-h-screen bg-muted/20 pb-20 md:pb-0 md:pt-16">
      <Navbar />
      
      <main className="w-full px-6 py-10 space-y-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-black text-primary font-headline tracking-tight">Withdraw Earnings</h1>
            <p className="text-muted-foreground text-lg font-medium">Manage your payouts and financial history</p>
          </div>
          
          <div className="bg-white p-6 rounded-3xl shadow-xl shadow-primary/5 border border-primary/10 flex items-center gap-6 min-w-[300px]">
            <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Wallet className="size-7 text-primary" />
            </div>
            <div>
              <div className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Available Balance</div>
              <div className="text-3xl font-black text-primary">{(userData.balance || 0).toLocaleString()} <span className="text-xl">ETB</span></div>
            </div>
          </div>
        </header>

        {!userData.isAccountActivated && (
          <Alert className="bg-yellow-50 border-yellow-200 text-yellow-900 rounded-3xl p-8 border-2">
            <AlertCircle className="size-6 text-yellow-600" />
            <AlertTitle className="text-xl font-black mb-2">Account Activation Required</AlertTitle>
            <AlertDescription className="text-base font-medium opacity-90 space-y-4">
              <p>Your account is currently in "Limited Access" mode. To enable withdrawals to Telebirr, a one-time activation deposit is required.</p>
              <div className="flex flex-wrap gap-4 pt-2">
                <div className="bg-white/50 px-4 py-2 rounded-xl border border-yellow-300">
                  <span className="text-xs font-bold uppercase block opacity-60">Deposit Amount</span>
                  <span className="font-bold text-lg">{settings?.activationDepositAmount || 300} ETB</span>
                </div>
                <div className="bg-white/50 px-4 py-2 rounded-xl border border-yellow-300">
                  <span className="text-xs font-bold uppercase block opacity-60">Telebirr Number</span>
                  <span className="font-bold text-lg">{settings?.telebirrDepositNumber || "Contact Support"}</span>
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <section className="lg:col-span-1 space-y-6">
            <Card className="border-none shadow-2xl shadow-primary/5 rounded-[40px] overflow-hidden">
              <CardHeader className="bg-primary text-primary-foreground p-10">
                <CardTitle className="text-2xl font-black flex items-center gap-3">
                  <ArrowUpRight className="size-7" /> New Withdrawal
                </CardTitle>
                <CardDescription className="text-primary-foreground/80 font-medium">
                  Requests are usually processed within 24 hours.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-10 space-y-8">
                <form onSubmit={handleRequest} className="space-y-8">
                  <div className="space-y-3">
                    <Label htmlFor="amount" className="text-base font-bold text-muted-foreground">Amount to Withdraw (ETB)</Label>
                    <div className="relative">
                      <Input 
                        id="amount" 
                        type="number" 
                        placeholder="e.g. 500" 
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required 
                        min="100"
                        className="h-16 text-2xl font-black rounded-2xl border-2 focus:border-primary pl-6 bg-muted/30"
                      />
                      <div className="absolute right-6 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">ETB</div>
                    </div>
                    <p className="text-xs font-medium text-muted-foreground">Minimum withdrawal: 100 ETB</p>
                  </div>

                  <div className="space-y-4">
                    <Label className="text-base font-bold text-muted-foreground">Payout Method</Label>
                    <div className="p-6 rounded-2xl border-2 border-primary/20 bg-primary/5 flex items-center gap-4">
                      <div className="size-12 rounded-xl bg-primary flex items-center justify-center text-white font-black">TB</div>
                      <div className="flex-1">
                        <div className="font-bold text-primary">Telebirr Mobile Money</div>
                        <div className="text-xs text-muted-foreground font-medium">Verified Payment Network</div>
                      </div>
                      <CheckCircle2 className="size-6 text-primary" />
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    size="lg"
                    className="w-full h-16 text-xl font-black rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]"
                    disabled={isSubmitting || (userData.balance || 0) < 100 || !userData.isAccountActivated}
                  >
                    {isSubmitting ? <Loader2 className="animate-spin mr-2" /> : "Initiate Cashout"}
                  </Button>

                  {!userData.isAccountActivated && (
                    <p className="text-center text-sm font-bold text-destructive">
                      Withdrawals disabled until activation.
                    </p>
                  )}
                </form>
              </CardContent>
            </Card>
          </section>

          <section className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-2xl shadow-primary/5 rounded-[40px] overflow-hidden bg-white">
              <CardHeader className="p-10 border-b flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-black flex items-center gap-3 text-primary">
                    <History className="size-7" /> Withdrawal History
                  </CardTitle>
                  <CardDescription className="font-medium">Track your previous payout requests and statuses.</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {isWithdrawalsLoading ? (
                  <div className="flex justify-center py-20"><Loader2 className="size-10 animate-spin text-primary" /></div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-muted/30">
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="px-10 py-6 text-sm font-black uppercase tracking-widest text-muted-foreground">Request Date</TableHead>
                          <TableHead className="py-6 text-sm font-black uppercase tracking-widest text-muted-foreground">Amount (ETB)</TableHead>
                          <TableHead className="py-6 text-sm font-black uppercase tracking-widest text-muted-foreground">Status</TableHead>
                          <TableHead className="px-10 py-6 text-right text-sm font-black uppercase tracking-widest text-muted-foreground">Reference</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {withdrawals?.map((tx) => (
                          <TableRow key={tx.id} className="hover:bg-primary/5 transition-colors border-b-muted/20">
                            <TableCell className="px-10 py-6 font-bold text-muted-foreground">
                              {tx.requestDate ? new Date(tx.requestDate).toLocaleDateString(undefined, {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              }) : 'Recent'}
                            </TableCell>
                            <TableCell className="py-6">
                              <span className="text-xl font-black text-primary">{tx.amount?.toLocaleString()}</span>
                            </TableCell>
                            <TableCell className="py-6">
                              <Badge 
                                variant={tx.status === "completed" ? "default" : "secondary"}
                                className={`rounded-full px-4 py-1 text-xs font-black uppercase tracking-wider ${
                                  tx.status === "completed" ? "bg-green-500 hover:bg-green-600" : 
                                  tx.status === "pending" ? "bg-blue-100 text-blue-600 hover:bg-blue-100" :
                                  "bg-red-100 text-red-600"
                                }`}
                              >
                                {tx.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="px-10 py-6 text-right font-mono text-xs opacity-40">
                              {tx.id.substring(0, 12)}
                            </TableCell>
                          </TableRow>
                        ))}
                        {withdrawals?.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={4} className="text-center py-32">
                              <div className="space-y-4">
                                <Landmark className="size-12 text-muted-foreground/20 mx-auto" />
                                <p className="text-muted-foreground font-bold">No withdrawal history available yet.</p>
                                <p className="text-sm text-muted-foreground font-medium">Start earning by referring friends to see your logs here!</p>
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
