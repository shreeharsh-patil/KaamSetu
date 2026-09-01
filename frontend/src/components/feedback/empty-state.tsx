import type { ReactNode } from "react";
import { ToolArt } from "@/components/three/tool-art";
import { Button } from "@/components/ui/button";

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, icon, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex w-full flex-col items-start gap-4 rounded-2xl bg-card p-6 text-card-foreground sm:flex-row sm:items-center sm:p-8">
      {icon ? (
        <span aria-hidden="true" className="shrink-0 text-muted-foreground">
          {icon}
        </span>
      ) : (
        <ToolArt trade="general-handyman" sizes="96px" className="h-20 w-20 shrink-0" />
      )}
      <div className="min-w-0">
        <h3 className="text-xl font-bold">{title}</h3>
        <p className="mt-1 max-w-[55ch] text-muted-foreground">{description}</p>
        {actionLabel && onAction && (
          <Button onClick={onAction} className="mt-4">
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
