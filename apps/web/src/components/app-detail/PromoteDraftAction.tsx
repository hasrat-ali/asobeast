"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Rocket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiErrorMessage, promoteApp } from "@/lib/api";
import {
  appKeys,
  invalidateAppListing,
  invalidateWorkspaceChecklist,
  portfolioKey,
} from "@/lib/queries";
import { useSingleFlight } from "@/lib/single-flight";

export function PromoteDraftAction({ appId }: { appId: string }) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: ["app-action", appId, "promote"],
    mutationFn: () => promoteApp(appId),
    onSuccess: (app) => {
      invalidateAppListing(queryClient, appId);
      void queryClient.invalidateQueries({ queryKey: appKeys.all });
      void queryClient.invalidateQueries({ queryKey: portfolioKey });
      invalidateWorkspaceChecklist(queryClient);
      toast.success(`${app.name ?? "App"} is now live`);
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, "Could not mark this app as live"));
    },
  });
  const promoteOnce = useSingleFlight(mutation);

  return (
    <Button
      aria-disabled={mutation.isPending || undefined}
      onClick={() => {
        if (!mutation.isPending) promoteOnce(undefined);
      }}
    >
      {mutation.isPending ? (
        <Loader2 className="animate-spin" />
      ) : (
        <Rocket />
      )}
      <span>{mutation.isPending ? "Publishing…" : "Mark as live"}</span>
    </Button>
  );
}
