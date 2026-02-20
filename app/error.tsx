"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle size={32} className="text-destructive" />
          </div>
          <CardTitle>Something went wrong</CardTitle>
          <CardDescription>We encountered an error while loading this page.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-muted p-4 rounded-lg">
            <p className="text-sm font-mono text-destructive">{error.message || "Unknown error"}</p>
          </div>
          <Button onClick={reset} className="w-full">
            <RefreshCw size={18} className="mr-2" />
            Try again
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}