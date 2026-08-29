import React from "react";

export function LoadingSkeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-slate-800/60 ${className}`} />;
}

export function CardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <LoadingSkeleton className="h-5 w-28" />
        <LoadingSkeleton className="h-5 w-16" />
      </div>
      <LoadingSkeleton className="h-32 w-full rounded-lg" />
      <LoadingSkeleton className="h-4 w-3/4" />
      <LoadingSkeleton className="h-4 w-1/2" />
    </div>
  );
}

export function TableRowSkeleton() {
  return (
    <tr className="border-b border-slate-800/60 animate-pulse">
      <td className="py-4 px-4"><LoadingSkeleton className="h-4 w-20" /></td>
      <td className="py-4 px-4"><LoadingSkeleton className="h-4 w-40" /></td>
      <td className="py-4 px-4"><LoadingSkeleton className="h-4 w-24" /></td>
      <td className="py-4 px-4"><LoadingSkeleton className="h-4 w-20" /></td>
      <td className="py-4 px-4"><LoadingSkeleton className="h-6 w-16" /></td>
      <td className="py-4 px-4"><LoadingSkeleton className="h-4 w-12" /></td>
    </tr>
  );
}
