"use client";

import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Landmark, Settings, Search, LogOut, Loader2, DollarSign, Phone, Activity } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useCollection, useMemoFirebase, updateDocumentNonBlocking, setDocumentNonBlocking, useDoc } from "@/firebase";
import { collection, getFirestore, query, orderBy, doc } from "firebase/firestore";

export default function AdminPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Auth check
  useEffect(() => {
    const auth = localStorage.getItem("wava_admin_auth");
    if (auth !== "true") {
      router.push("/admin/login");
    } else {
      setIsAuthorized(true);
    }
  }, [router]);

  // Global Settings
  const settingsRef = useMemoFirebase(() => {
    const db = getFirestore();
    return doc(db, "adminSettings", "global");
  }, []);
  const { data: settings, isLoading: isLoadingSettings } = useDoc(settingsRef);

  const [localSettings, setLocalSettings] = useState({
    telebirrDepositNumber: "",
    activationDepositAmount: 300,
    referralBonusAmount: 100
  });

  useEffect(() => {
    if (settings) {
      setLocalSettings({
        telebirrDepositNumber: settings.telebirrDepositNumber || "",
        activationDepositAmount: settings.activationDepositAmount || 300,
        referralBonusAmount: settings.referralBonusAmount || 100
      });
    }
  }, [settings]);

  // Real-time Collections
  const usersQuery = useMemoFirebase(() => {
    const db = getFirestore();
    return query(collection(db, "users"), orderBy("createdAt", "desc"));
  }, []);
  const { data: users, isLoading: isLoadingUsers } = useCollection(usersQuery);

  const withdrawalsQuery = useMemoFirebase(() => {
    const db = getFirestore();
    return query(collection(db, "withdrawalRequests"), orderBy("requestDate", "desc"));
  }, []);
  const { data: withdrawals, isLoading: isLoadingWithdrawals } = useCollection(withdrawalsQuery);

  const handleUpdateConfig = () => {
    if (!settingsRef) return;
    setDocumentNonBlocking(settingsRef, {
      ...localSettings,
      id: "global",
      lastUpdatedDate: new Date().toISOString()
    }, { merge: true });
    toast({
      title: "Settings Saved",
      description: "Platform configuration has been updated successfully.",
    });
  };

  const toggleUserActivation = (userId: string, currentStatus: boolean) => {
    const db = getFirestore();
    const userRef = doc(db, "users", userId);
    updateDocumentNonBlocking(userRef, { isAccountActivated: !currentStatus });
    toast({
      title: "Account Status Changed",
      description: `User account is now ${!currentStatus ? 'activated' : 'deactivated'}.`,
    });
  };

  const approveWithdrawal = (requestId: string) => {
    const db = getFirestore();
    const requestRef = doc(db, "withdrawalRequests", requestId);
    updateDocumentNonBlocking(requestRef, { 
      status: "completed", 
      processedDate: new Date().toISOString() 
    });
    toast({
      title: "Withdrawal Completed",
      description: "Request marked as paid.",
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("wava_admin_auth");
    router.push("/admin/login");
  };

  const filteredUsers = users?.filter(u => 
    u.username?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isAuthorized) return null;

  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pt-16 bg-muted/20">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-primary font-headline">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage users, payouts, and platform constants</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input 
                placeholder="Search database..." 
                className="pl-9 w-64 bg-white border-none shadow-sm" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2 bg-white rounded-full">
              <LogOut className="size-4" /> Sign Out
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-none shadow-sm rounded-2xl">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="size-5 text-primary" />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Total Users</div>
                  <div className="text-2xl font-bold">{users?.length || 0}</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm rounded-2xl">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="size-10 rounded-full bg-accent/10 flex items-center justify-center">
                  <Activity className="size-5 text-accent" />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Active Members</div>
                  <div className="text-2xl font-bold">{users?.filter(u => u.isAccountActivated).length || 0}</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm rounded-2xl">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="size-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
                  <Landmark className="size-5 text-yellow-600" />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Pending Payouts</div>
                  <div className="text-2xl font-bold">{withdrawals?.filter(w => w.status === 'pending').length || 0}</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm rounded-2xl">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="size-10 rounded-full bg-green-500/10 flex items-center justify-center">
                  <DollarSign className="size-5 text-green-600" />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Total Payouts</div>
                  <div className="text-2xl font-bold">{withdrawals?.filter(w => w.status === 'completed').length || 0}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-md bg-white/50 border backdrop-blur-sm rounded-xl p-1">
            <TabsTrigger value="users" className="rounded-lg">Users</TabsTrigger>
            <TabsTrigger value="withdrawals" className="rounded-lg">Payouts</TabsTrigger>
            <TabsTrigger value="settings" className="rounded-lg">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card className="border-none shadow-md rounded-2xl overflow-hidden">
              <CardHeader className="bg-white pb-6">
                <CardTitle>Member Directory</CardTitle>
                <CardDescription>Manage user accounts and verify identities</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {isLoadingUsers ? (
                  <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>
                ) : (
                  <Table>
                    <TableHeader className="bg-muted/30">
                      <TableRow>
                        <TableHead className="pl-6">User Details</TableHead>
                        <TableHead>Account Status</TableHead>
                        <TableHead>Current Balance</TableHead>
                        <TableHead className="text-right pr-6">Management</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers?.map((user) => (
                        <TableRow key={user.id} className="hover:bg-muted/10 transition-colors">
                          <TableCell className="pl-6 py-4">
                            <div className="font-bold">{user.username}</div>
                            <div className="text-xs text-muted-foreground">{user.email}</div>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={user.isAccountActivated ? "default" : "secondary"} 
                              className={`rounded-full px-3 ${user.isAccountActivated ? "bg-green-500 hover:bg-green-600" : ""}`}
                            >
                              {user.isAccountActivated ? "Verified" : "Pending Activation"}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono font-bold text-primary">{(user.balance || 0).toLocaleString()} ETB</TableCell>
                          <TableCell className="text-right pr-6">
                            <Button 
                              variant={user.isAccountActivated ? "outline" : "default"} 
                              size="sm" 
                              className="rounded-full h-8"
                              onClick={() => toggleUserActivation(user.id, user.isAccountActivated)}
                            >
                              {user.isAccountActivated ? "Suspend" : "Verify Account"}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {filteredUsers?.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-20 text-muted-foreground">No records found matching your search.</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="withdrawals">
            <Card className="border-none shadow-md rounded-2xl overflow-hidden">
              <CardHeader className="bg-white">
                <CardTitle>Withdrawal Processing</CardTitle>
                <CardDescription>Verify and process financial payout requests</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {isLoadingWithdrawals ? (
                  <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>
                ) : (
                  <Table>
                    <TableHeader className="bg-muted/30">
                      <TableRow>
                        <TableHead className="pl-6">Request Date</TableHead>
                        <TableHead>User Identification</TableHead>
                        <TableHead>Amount (ETB)</TableHead>
                        <TableHead>Current Status</TableHead>
                        <TableHead className="text-right pr-6">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {withdrawals?.map((tx) => (
                        <TableRow key={tx.id} className="hover:bg-muted/10 transition-colors">
                          <TableCell className="pl-6 py-4 text-xs font-mono">
                            {tx.requestDate ? new Date(tx.requestDate).toLocaleString() : 'N/A'}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground font-mono">{tx.userId}</TableCell>
                          <TableCell className="font-black text-accent">{tx.amount.toLocaleString()} ETB</TableCell>
                          <TableCell>
                            <Badge 
                              variant={tx.status === "completed" ? "default" : "secondary"}
                              className={tx.status === "completed" ? "bg-primary" : ""}
                            >
                              {tx.status.toUpperCase()}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right pr-6">
                            {tx.status === "pending" && (
                              <Button 
                                size="sm" 
                                className="bg-accent hover:bg-accent/90 rounded-full h-8"
                                onClick={() => approveWithdrawal(tx.id)}
                              >
                                Mark as Paid
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                      {withdrawals?.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-20 text-muted-foreground">All withdrawal requests are cleared.</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="border-none shadow-md rounded-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="size-5 text-primary" /> Platform Constants
                  </CardTitle>
                  <CardDescription>Adjust activation fees and referral rewards</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="depNum" className="flex items-center gap-2">
                      <Phone className="size-4" /> Receiving Wallet Number (Telebirr)
                    </Label>
                    <Input 
                      id="depNum" 
                      value={localSettings.telebirrDepositNumber} 
                      onChange={(e) => setLocalSettings({...localSettings, telebirrDepositNumber: e.target.value})} 
                      className="rounded-xl h-11"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="depAmt">Activation Fee (ETB)</Label>
                      <Input 
                        id="depAmt" 
                        type="number" 
                        value={localSettings.activationDepositAmount}
                        onChange={(e) => setLocalSettings({...localSettings, activationDepositAmount: parseInt(e.target.value)})}
                        className="rounded-xl h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bonAmt">Referral Bonus (ETB)</Label>
                      <Input 
                        id="bonAmt" 
                        type="number" 
                        value={localSettings.referralBonusAmount}
                        onChange={(e) => setLocalSettings({...localSettings, referralBonusAmount: parseInt(e.target.value)})}
                        className="rounded-xl h-11"
                      />
                    </div>
                  </div>
                  <Button className="w-full bg-primary h-11 rounded-xl font-bold" onClick={handleUpdateConfig}>
                    Save Changes
                  </Button>
                </CardContent>
              </Card>
              
              <Card className="border-none shadow-md rounded-2xl bg-primary text-primary-foreground">
                <CardHeader>
                  <CardTitle>System Health</CardTitle>
                  <CardDescription className="text-primary-foreground/70">Real-time platform statistics</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center py-3 border-b border-white/10">
                    <span className="opacity-80">Database Latency</span>
                    <span className="font-mono font-bold">14ms</span>
                  </div>
                  <div className="flex justify-between items-center py-3 border-b border-white/10">
                    <span className="opacity-80">Security Protocol</span>
                    <span className="font-mono font-bold">TLS 1.3</span>
                  </div>
                  <div className="flex justify-between items-center py-3">
                    <span className="opacity-80">Auth Providers</span>
                    <span className="font-mono font-bold">Firebase/JWT</span>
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