
"use client";

import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Landmark, Settings, Search, Edit2, LogOut, Loader2, CheckCircle, XCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useCollection, useMemoFirebase, updateDocumentNonBlocking } from "@/firebase";
import { collection, getFirestore, query, orderBy, doc } from "firebase/firestore";

export default function AdminPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Authorization check
  useEffect(() => {
    const auth = localStorage.getItem("wava_admin_auth");
    if (auth !== "true") {
      router.push("/admin/login");
    } else {
      setIsAuthorized(true);
    }
  }, [router]);

  // Real-time Users Collection
  const usersQuery = useMemoFirebase(() => {
    const db = getFirestore();
    return query(collection(db, "users"), orderBy("createdAt", "desc"));
  }, []);
  const { data: users, isLoading: isLoadingUsers } = useCollection(usersQuery);

  // Real-time Withdrawals Collection
  const withdrawalsQuery = useMemoFirebase(() => {
    const db = getFirestore();
    return query(collection(db, "withdrawalRequests"), orderBy("requestDate", "desc"));
  }, []);
  const { data: withdrawals, isLoading: isLoadingWithdrawals } = useCollection(withdrawalsQuery);

  // Settings
  const [depositNum, setDepositNum] = useState("0911223344");

  const handleUpdateConfig = () => {
    toast({
      title: "Config Updated",
      description: "Deposit number has been successfully updated.",
    });
  };

  const toggleUserActivation = (userId: string, currentStatus: boolean) => {
    const db = getFirestore();
    const userRef = doc(db, "users", userId);
    updateDocumentNonBlocking(userRef, { isAccountActivated: !currentStatus });
    toast({
      title: "User Updated",
      description: `Account ${!currentStatus ? 'activated' : 'deactivated'} successfully.`,
    });
  };

  const approveWithdrawal = (requestId: string) => {
    const db = getFirestore();
    const requestRef = doc(db, "withdrawalRequests", requestId);
    updateDocumentNonBlocking(requestRef, { status: "completed", processedDate: new Date().toISOString() });
    toast({
      title: "Withdrawal Approved",
      description: "Payout status marked as completed.",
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
              <Input 
                placeholder="Search users..." 
                className="pl-9 w-64 bg-white" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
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
                <CardDescription>Manage user accounts and view balances</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingUsers ? (
                  <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User Details</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Balance</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers?.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="font-medium">{user.username}</div>
                            <div className="text-xs text-muted-foreground">{user.email}</div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={user.isAccountActivated ? "default" : "secondary"} className="cursor-pointer" onClick={() => toggleUserActivation(user.id, user.isAccountActivated)}>
                              {user.isAccountActivated ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-bold">{(user.balance || 0).toLocaleString()} ETB</TableCell>
                          <TableCell className="text-right">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className={user.isAccountActivated ? "text-destructive" : "text-primary"}
                              onClick={() => toggleUserActivation(user.id, user.isAccountActivated)}
                            >
                              {user.isAccountActivated ? "Deactivate" : "Activate"}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {filteredUsers?.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">No users found</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="withdrawals">
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle>Withdrawal Requests</CardTitle>
                <CardDescription>Review and process pending payout requests</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingWithdrawals ? (
                  <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Request ID</TableHead>
                        <TableHead>User ID</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {withdrawals?.map((tx) => (
                        <TableRow key={tx.id}>
                          <TableCell className="font-mono text-xs">{tx.id.substring(0, 8)}</TableCell>
                          <TableCell className="text-xs">{tx.userId}</TableCell>
                          <TableCell className="font-bold text-accent">{tx.amount} ETB</TableCell>
                          <TableCell>
                            <Badge variant={tx.status === "completed" ? "default" : "secondary"}>
                              {tx.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {tx.status === "pending" && (
                              <Button 
                                size="sm" 
                                className="bg-primary hover:bg-primary/90 h-8"
                                onClick={() => approveWithdrawal(tx.id)}
                              >
                                Approve
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                      {withdrawals?.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">No withdrawal requests found</TableCell>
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
                    <span className="text-muted-foreground">Total Registered Users</span>
                    <span className="font-bold">{users?.length || 0}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b">
                    <span className="text-muted-foreground">Active Accounts</span>
                    <span className="font-bold">{users?.filter(u => u.isAccountActivated).length || 0}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground">Pending Withdrawals</span>
                    <span className="font-bold">{withdrawals?.filter(w => w.status === 'pending').length || 0}</span>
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
