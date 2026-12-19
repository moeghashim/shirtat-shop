import * as React from "react";

import { format, parseISO, subDays } from "date-fns";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui-ext/calendar";

export interface DateRange {
  from: Date | undefined;
  to?: Date | undefined;
}

interface DateRangePickerProps {
  value?: DateRange;
  onChange?: (value: DateRange | undefined) => void;
}

function toIsoDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [internalDateRange, setInternalDateRange] = React.useState<DateRange | undefined>(() => {
    const to = new Date();
    const from = subDays(to, 29);
    return { from, to };
  });
  const dateRange = value ?? internalDateRange;
  let dateRangeLabel = "Select date";

  if (dateRange?.from) {
    dateRangeLabel = format(dateRange.from, "d MMM yyyy");
  }

  if (dateRange?.from && dateRange.to) {
    dateRangeLabel = `${format(dateRange.from, "d MMM yyyy")} - ${format(dateRange.to, "d MMM yyyy")}`;
  }

  const calendarValue: [string, string] | null =
    dateRange?.from && dateRange?.to ? [toIsoDate(dateRange.from), toIsoDate(dateRange.to)] : null;
  const defaultMonth = dateRange?.from ? format(dateRange.from, "yyyy-MM") : undefined;

  const handleDateChange = (nextValue: DateRange | undefined) => {
    if (!value) {
      setInternalDateRange(nextValue);
    }
    onChange?.(nextValue);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button variant="outline" id="date" className="font-normal">
            {dateRangeLabel}
          </Button>
        }
      />
      <PopoverContent className="w-auto overflow-hidden p-0" align="end">
        <Calendar
          mode="range"
          defaultMonth={defaultMonth}
          value={calendarValue}
          onValueChange={(next) => {
            if (Array.isArray(next) && next.length === 2) {
              handleDateChange({ from: parseISO(next[0]), to: parseISO(next[1]) });
            } else {
              handleDateChange(undefined);
            }
          }}
          months={2}
        />
      </PopoverContent>
    </Popover>
  );
}
