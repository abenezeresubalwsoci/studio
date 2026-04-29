
"use client";

import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Landmark, ArrowUpRight, History, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useUser, useDoc, useCollection, useMemoFirebase, addDocumentNonBlocking } from "@/firebase";
import { getFirestore, doc, collection, query, where, orderBy, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";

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

  const handleRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !userData) return;

    const withdrawalAmount = parseFloat(amount);
    
    if (isNaN(withdrawalAmount) || withdrawalAmount <= 0) {
      toast({
        variant: "destructive",
        title: "Invalid Amount",
        description: "Please enter a valid positive number.",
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
        title: "Account Not Activated",
        description: "Please activate your account by making the required deposit first.",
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
    });

    toast({
      title: "Request Submitted",
      description: `Your withdrawal request for ${withdrawalAmount} ETB has been received.`,
    });
    
    setAmount("");
    setIsSubmitting(false);
  };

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
      
      <main className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
        <header>
          <h1 className="text-2xl font-bold text-primary">Withdrawals</h1>
          <p className="text-muted-foreground">Cash out your referral earnings</p>
        </header>

        <div className="grid md:grid-cols-3 gap-8">
          <Card className="md:col-span-1 shadow-md border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <ArrowUpRight className="size-5 text-accent" />
                New Request
              </CardTitle>
              <CardDescription>Available: {(userData.balance || 0).toLocaleString()} ETB</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleRequest} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (ETB)</Label>
                  <Input 
                    id="amount" 
                    type="number" 
                    placeholder="Min. 100" 
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required 
                    min="100"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Payment Method</Label>
                  <div className="flex items-center gap-2 p-3 rounded-md border bg-muted/30">
                    <div className="size-8 bg-primary rounded-full flex items-center justify-center text-[10px] text-white font-bold">TB</div>
                    <span className="text-sm font-medium">Telebirr (Active Wallet)</span>
                  </div>
                </div>
                <Button 
                  type="submit" 
                  className="w-full bg-accent hover:bg-accent/90"
                  disabled={isSubmitting || (userData.balance || 0) < 100}
                >
                  {isSubmitting ? "Processing..." : "Request Cashout"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="md:col-span-2 shadow-md border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <History className="size-5 text-primary" />
                Recent History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isWithdrawalsLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {withdrawals?.map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell className="text-sm">
                          {tx.requestDate ? new Date(tx.requestDate).toLocaleDateString() : 'Pending'}
                        </TableCell>
                        <TableCell className="font-bold">{tx.amount?.toLocaleString()} ETB</TableCell>
                        <TableCell>
                          <Badge variant={tx.status === "completed" ? "default" : "secondary"}>
                            {tx.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                    {withdrawals?.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center py-10 text-muted-foreground">
                          No withdrawal history found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
