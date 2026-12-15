"use client";

import { useEffect } from "react";
import { CircleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type ErrorPageProps = {
  error: unknown;
  retry: () => void;
};

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <Alert variant="destructive">
        <CircleAlert aria-hidden />
        <AlertTitle>We couldn&apos;t load products</AlertTitle>
        <AlertDescription>
          <p>Something went wrong while fetching the catalog. Please try again.</p>
          <Button type="button" variant="outline" onClick={() => retry()}>
            Try again
          </Button>
        </AlertDescription>
      </Alert>
    </main>
  );
}
