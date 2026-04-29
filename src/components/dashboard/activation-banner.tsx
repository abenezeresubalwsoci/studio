
"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface ActivationBannerProps {
  depositNumber: string;
  isActive: boolean;
  amount?: number;
}

export function ActivationBanner({ depositNumber, isActive, amount = 300 }: ActivationBannerProps) {
  if (isActive) return null;

  return (
    <Alert className="border-accent/20 bg-accent/5 text-foreground shadow-sm">
      <Info className="size-4 text-accent" />
      <AlertTitle className="font-bold text-accent">Account Activation Required</AlertTitle>
      <AlertDescription className="space-y-3 mt-2">
        <p className="text-sm">
          To start withdrawing your earnings, you must activate your account with a one-time <strong>{amount} Birr</strong> deposit.
        </p>
        <div className="rounded-md border border-accent/20 bg-background p-3 space-y-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Payment Details</p>
          <div className="flex items-center justify-between">
            <span className="text-sm">Telebirr Number:</span>
            <span className="font-mono font-bold text-primary">{depositNumber}</span>
          </div>
        </div>
        <Button className="w-full bg-accent hover:bg-accent/90 text-white" asChild>
          <Link href="https://www.telebirr.com.et/" target="_blank" className="flex items-center gap-2">
            Open Telebirr <ExternalLink className="size-4" />
          </Link>
        </Button>
        <p className="text-[10px] text-muted-foreground text-center italic">
          After payment, your account will be activated within 2-4 hours.
        </p>
      </AlertDescription>
    </Alert>
  );
}
