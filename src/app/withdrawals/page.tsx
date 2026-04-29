
"use client";

import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Landmark, ArrowUpRight, History } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const MOCK_WITHDRAWALS = [
  { id: "W1", amount: 500, status: "completed", date: "2024-03-10" },
  { id: "W2", amount: 250, status: "pending", date: "2024-03-25" },
];

export default function WithdrawalsPage() {
  const [amount, setAmount] = useState("");
  const { toast } = useToast();

  const handleRequest = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Request Submitted",
      description: `Your withdrawal request for ${amount} ETB has been received.`,
    });
    setAmount("");
  };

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
              <CardTitle className="flex items-center gap-2">
                <ArrowUpRight className="size-5 text-accent" />
                New Request
              </CardTitle>
              <CardDescription>Available: 1,450 ETB</CardDescription>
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
                  />
                </div>
                <div className="space-y-2">
                  <Label>Payment Method</Label>
                  <div className="flex items-center gap-2 p-3 rounded-md border bg-muted/30">
                    <div className="size-8 bg-primary rounded-full flex items-center justify-center text-[10px] text-white font-bold">TB</div>
                    <span className="text-sm font-medium">Telebirr (Active Wallet)</span>
                  </div>
                </div>
                <Button type="submit" className="w-full bg-accent hover:bg-accent/90">Request Cashout</Button>
              </form>
            </CardContent>
          </Card>

          <Card className="md:col-span-2 shadow-md border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="size-5 text-primary" />
                Recent History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MOCK_WITHDRAWALS.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell className="text-sm">{tx.date}</TableCell>
                      <TableCell className="font-bold">{tx.amount} ETB</TableCell>
                      <TableCell>
                        <Badge variant={tx.status === "completed" ? "default" : "secondary"}>
                          {tx.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
