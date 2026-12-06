"use client";

import { Check } from "lucide-react";
import { memo } from "react";
import type { TicketNumberSlotDto } from "@/contracts";
import { cn } from "@/lib/cn";

export interface NumberCellProps {
  slot: TicketNumberSlotDto;
  isSelected: boolean;
  onToggle: (ticketNumber: number) => void;
}

export const NumberCell = memo(function NumberCell({
  slot,
  isSelected,
  onToggle,
}: NumberCellProps) {
  const isTaken = slot.status === "taken";

  return (
    <button
      type="button"
      disabled={isTaken}
      aria-pressed={isSelected}
      aria-label={
        isTaken
          ? `Number ${slot.label}, unavailable`
          : isSelected
            ? `Number ${slot.label}, selected`
            : `Number ${slot.label}, available`
      }
      onClick={() => onToggle(slot.number)}
      className={cn(
        "relative flex min-h-12 flex-col items-center justify-center rounded-xl border font-mono text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600",
        isTaken &&
          "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through opacity-75",
        !isTaken &&
          !isSelected &&
          "cursor-pointer border-slate-300 bg-white text-slate-800 hover:border-indigo-500 hover:bg-indigo-50/50",
        !isTaken &&
          isSelected &&
          "cursor-pointer border-indigo-700 bg-indigo-700 text-white shadow-sm ring-2 ring-indigo-200"
      )}
    >
      <span>{slot.label}</span>
      {slot.section && (
        <span
          className={cn(
            "font-sans text-[10px] font-medium",
            isSelected ? "text-indigo-100" : "text-slate-500"
          )}
        >
          {slot.section.replace("Section ", "Sec ")}
        </span>
      )}
      {isSelected && (
        <Check className="absolute top-1 right-1 h-3 w-3 text-indigo-100" aria-hidden="true" />
      )}
    </button>
  );
});
