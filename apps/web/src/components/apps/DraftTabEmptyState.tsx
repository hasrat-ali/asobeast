import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function DraftTabEmptyState({
  title,
  description,
  href,
  actionLabel,
}: {
  title: string;
  description: string;
  href: string;
  actionLabel: string;
}) {
  return (
    <div className="page-wide flex flex-col gap-6">
      <Card className="flex flex-col items-start gap-4 p-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-heading font-semibold">
            <span>{title}</span>
          </h2>
          <p className="max-w-prose text-body text-muted-foreground">
            <span>{description}</span>
          </p>
        </div>
        <Button asChild>
          <Link href={href}>
            <span>{actionLabel}</span>
          </Link>
        </Button>
      </Card>
    </div>
  );
}
