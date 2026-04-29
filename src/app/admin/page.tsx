
"use client";

import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Landmark, Settings, Search, Edit2, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

const MOCK_USERS = [
  { id: 1, name: "Abebe Bekele", phone: "0911223344", balance: 1450, isActive: false },
  { id: 2, name: "Sara Hagos", phone: "0912334455", balance: 3200, isActive: true },
  { id: 3, name: "Kebede Alemu", phone: "0913445566", balance: 0, isActive: true },
];

const MOCK_PENDING_WITHDRAWALS = [
  { id: "W101", user: "Abebe Bekele", amount: 500, date: "2024-03-24" },
  { id: "W102", user: "Sara Hagos", amount: 1200, date: "2024-03-25" },
];

export default function AdminPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [depositNum, setDepositNum] = useState("0911223344");
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    // Basic persistent check for the prototype
    const auth = localStorage.getItem("wava_admin_auth");
    if (auth !== "true") {
      router.push("/admin/login");
    } else {
      setIsAuthorized(true);
    }
  }, [router]);

  const handleUpdateConfig = () => {
    toast({
      title: "Config Updated",
      description: "Deposit number has been successfully updated.",
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("wava_admin_auth");
    router.push("/admin/login");
  };

  if (!isAuthorized) return null;

  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pt-16">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-primary">Admin Control Panel</h1>
            <p className="text-muted-foreground">Manage platform users, finances and settings</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input placeholder="Search users..." className="pl-9 w-64 bg-white" />
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
              <LogOut className="size-4" /> Exit Admin
            </Button>
          </div>
        </header>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-md bg-white border">
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="size-4" /> Users
            </TabsTrigger>
            <TabsTrigger value="withdrawals" className="flex items-center gap-2">
              <Landmark className="size-4" /> Payouts
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="size-4" /> Config
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle>User Directory</CardTitle>
                <CardDescription>Adjust balances and activate accounts manually</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Balance</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MOCK_USERS.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-xs text-muted-foreground">{user.phone}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.isActive ? "default" : "secondary"}>
                            {user.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-bold">{user.balance} ETB</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" className="h-8 gap-1">
                            <Edit2 className="size-3" /> Manage
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="withdrawals">
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle>Pending Withdrawals</CardTitle>
                <CardDescription>Review and approve payout requests</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MOCK_PENDING_WITHDRAWALS.map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell className="font-medium">{tx.user}</TableCell>
                        <TableCell className="font-bold text-accent">{tx.amount} ETB</TableCell>
                        <TableCell className="text-sm">{tx.date}</TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" className="bg-primary hover:bg-primary/90 h-8">Approve</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="border-none shadow-md">
                <CardHeader>
                  <CardTitle>Activation Settings</CardTitle>
                  <CardDescription>Configure the deposit parameters for users</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="depNum">Deposit Receiving Number (Telebirr)</Label>
                    <Input 
                      id="depNum" 
                      value={depositNum} 
                      onChange={(e) => setDepositNum(e.target.value)} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="depAmt">Deposit Amount (ETB)</Label>
                    <Input id="depAmt" type="number" defaultValue={300} disabled />
                  </div>
                  <Button className="w-full bg-primary" onClick={handleUpdateConfig}>Save Settings</Button>
                </CardContent>
              </Card>
              
              <Card className="border-none shadow-md bg-muted/20">
                <CardHeader>
                  <CardTitle>Platform Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b">
                    <span className="text-muted-foreground">Total Users</span>
                    <span className="font-bold">1,248</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b">
                    <span className="text-muted-foreground">Total Payouts</span>
                    <span className="font-bold">45,200 ETB</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground">Active Referrals</span>
                    <span className="font-bold">892</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
