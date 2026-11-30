"use client";

import { ChevronsDownUp, ChevronsUpDown, Maximize2 } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Badge, Button, cn, Tooltip, TooltipContent, TooltipTrigger } from "ui";

import { useTrace, useView } from "./Trace";
import { areAllCollapsed, formatDuration, getTraceDepth } from "./utils";

export function Header({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-trace-header
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    />
  );
}

export function Title() {
  const { roots, byId } = useTrace();
  const root = roots.length > 0 ? byId.get(roots[0]) : undefined;

  return (
    <h2
      data-trace-title
      className="truncate text-sm font-medium text-foreground"
    >
      {root?.name ?? "Trace"}
    </h2>
  );
}

export function Status() {
  const { roots, byId, isLive } = useTrace();
  const root = roots.length > 0 ? byId.get(roots[0]) : undefined;
  const label = isLive ? "Live" : root?.status === "error" ? "Failed" : "Done";
  const variant = isLive
    ? "success"
    : root?.status === "error"
      ? "destructive"
      : "default";

  return (
    <Badge variant={variant} role="status" aria-live="polite" data-trace-status>
      {label}
    </Badge>
  );
}

export function Summary({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-trace-summary
      className={cn(
        "flex flex-wrap items-center gap-y-1 divide-x divide-muted border-b bg-card px-4 py-2 text-xs text-foreground-lighter [&>*]:px-3 [&>*:first-child]:pl-0",
        className,
      )}
      {...props}
    />
  );
}

export function SummaryItem({
  label,
  className,
  children,
  ...props
}: ComponentProps<"span"> & { label: string }) {
  return (
    <span className={cn("whitespace-nowrap", className)} {...props}>
      {label} <span className="font-medium text-foreground">{children}</span>
    </span>
  );
}

export function TotalDuration() {
  const { bounds } = useTrace();
  return <>{formatDuration(bounds[1] - bounds[0])}</>;
}

export function SpanCount() {
  const { spans } = useTrace();
  return <>{spans.length}</>;
}

export function Depth() {
  const index = useTrace();
  return <>{getTraceDepth(index)}</>;
}

function ControlTooltip({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}

export function CollapseAll() {
  const index = useTrace();
  const { collapsed, toggleCollapseAll } = useView();
  const allCollapsed = areAllCollapsed(index, collapsed);

  const label = allCollapsed ? "Expand all" : "Collapse all";

  return (
    <ControlTooltip label={label}>
      <Button
        variant="text"
        size="tiny"
        className="size-5 p-0 [&_svg]:!size-3"
        disabled={index.childrenOf.size === 0}
        focusableWhenDisabled
        icon={allCollapsed ? <ChevronsUpDown /> : <ChevronsDownUp />}
        aria-label={label}
        data-trace-collapse-all
        onClick={toggleCollapseAll}
      />
    </ControlTooltip>
  );
}

export function ResetZoom() {
  const { isZoomed, resetWindow } = useView();

  return (
    <ControlTooltip label="Reset zoom">
      <Button
        variant="text"
        size="tiny"
        className="size-5 p-0 [&_svg]:!size-3"
        disabled={!isZoomed}
        focusableWhenDisabled
        icon={<Maximize2 />}
        aria-label="Reset zoom"
        data-trace-reset-zoom
        onClick={resetWindow}
      />
    </ControlTooltip>
  );
}
