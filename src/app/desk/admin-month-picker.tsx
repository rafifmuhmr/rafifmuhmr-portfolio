"use client";

import { useState } from "react";
import { CalendarDaysIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { experienceMonth } from "@/lib/experience-content";

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const months = monthNames.map((label, index) => ({ value: String(index + 1).padStart(2, "0"), label }));

export function AdminMonthPicker({ id, label, initialValue, disabled, clearable, describedBy, displayValue }: {
  id: string;
  label: string;
  initialValue?: string;
  disabled: boolean;
  clearable?: boolean;
  describedBy?: string;
  displayValue?: (value: string) => string;
}) {
  const [value, setValue] = useState(initialValue ?? "");
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState<string | null>(null);
  const [year, setYear] = useState<string | null>(null);
  const displayed = displayValue?.(value) ?? value;
  const [savedMonth, savedYear] = experienceMonth.test(displayed) ? displayed.split(".") : [];
  const currentYear = new Date().getFullYear();
  const latestYear = Math.max(currentYear + 10, Number(savedYear ?? currentYear));
  const oldestYear = Math.min(currentYear - 100, Number(savedYear ?? currentYear));
  const years = Array.from({ length: latestYear - oldestYear + 1 }, (_, index) => {
    const value = String(latestYear - index).padStart(4, "0");
    return { value, label: value };
  });
  const selectedLabel = savedMonth ? `${monthNames[Number(savedMonth) - 1]} ${savedYear}` : value;

  return (
    <>
      <input type="hidden" name={id} value={value} />
      <Popover open={open && !disabled} onOpenChange={(nextOpen) => {
        if (nextOpen) {
          setMonth(savedMonth ?? null);
          setYear(savedYear ?? String(currentYear));
        }
        setOpen(nextOpen);
      }}>
        <PopoverTrigger render={<Button type="button" variant="outline" id={id} className="w-full min-w-0 justify-between font-normal" />}
          aria-describedby={describedBy} disabled={disabled}>
          <span className={selectedLabel ? "truncate" : "truncate text-muted-foreground"}>{selectedLabel || "Select month"}</span>
          <CalendarDaysIcon aria-hidden className="shrink-0 text-muted-foreground" />
        </PopoverTrigger>
        <PopoverContent align="start">
          <PopoverTitle>{label}</PopoverTitle>
          <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-2">
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-month`}>Month</Label>
              <Select items={months} value={month} onValueChange={setMonth}>
                <SelectTrigger id={`${id}-month`} className="w-full"><SelectValue placeholder="Select month" /></SelectTrigger>
                <SelectContent>
                  {months.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-year`}>Year</Label>
              <Select items={years} value={year} onValueChange={setYear}>
                <SelectTrigger id={`${id}-year`} className="w-full"><SelectValue placeholder="Year" /></SelectTrigger>
                <SelectContent>
                  {years.map(({ value }) => <SelectItem key={value} value={value}>{value}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            {clearable && value && <Button type="button" variant="ghost" size="sm" onClick={() => {
              setValue("");
              setOpen(false);
            }}>Clear</Button>}
            <Button type="button" size="sm" disabled={!month || !year} onClick={() => {
              setValue(`${month}.${year}`);
              setOpen(false);
            }}>Apply</Button>
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}
