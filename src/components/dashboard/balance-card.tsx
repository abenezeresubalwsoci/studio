
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Landmark, TrendingUp } from "lucide-react";

interface BalanceCardProps {
  balance: number;
  totalEarned: number;
}

export function BalanceCard({ balance, totalEarned }: BalanceCardProps) {
  return (
    <Card className="overflow-hidden border-none shadow-md bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium opacity-90">Current Balance</CardTitle>
        <Landmark className="size-4 opacity-70" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{balance.toLocaleString()} ETB</div>
        <div className="mt-4 flex items-center gap-2 text-xs opacity-80">
          <TrendingUp className="size-3" />
          <span>Total earned to date: {totalEarned.toLocaleString()} ETB</span>
        </div>
      </CardContent>
    </Card>
  );
}
