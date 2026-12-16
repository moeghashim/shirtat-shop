import { type ErrorComponentProps, Link } from "@tanstack/react-router";

import { ErrorState } from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { APP_LANDING_ROUTE } from "@/navigation/landing";

export function RootError({ error, reset }: ErrorComponentProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 py-12 text-center">
      <div className="flex max-w-sm flex-col gap-2">
        <h1 className="text-2xl font-medium">Something went wrong.</h1>
        <ErrorState
          message={
            error instanceof Error && error.message.startsWith("Unable to load database data")
              ? "Unable to load database data. Check the connection and migrations, then retry."
              : "This page could not be loaded."
          }
          details={
            import.meta.env.DEV && error instanceof Error
              ? error.message
              : "Check your connection. If the problem persists, contact your workspace administrator."
          }
          retry={reset}
        />
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button nativeButton={false} variant="outline" render={<Link to={APP_LANDING_ROUTE} replace />}>
          Go to dashboard
        </Button>
      </div>
    </main>
  );
}
