import type * as React from "react";

import * as CalendarPrimitive from "@ui-sdk/react/calendar";
import { cn } from "cn";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Calendar as BaseCalendar, CalendarDay } from "@/components/ui/calendar";

/**
 * Composing wrapper around the generated UI SDK Calendar primitive.
 *
 * Upstream workaround (https://github.com/vercel-labs/ui/issues): stock `ui-sdk-nova`
 * `calendar.tsx` places `<CalendarHeading>` (`<h2 aria-live="polite">`) inside
 * `<caption>` of `<table role="grid">`, which fails WCAG 2.2 AA `aria-required-children`
 * in axe-core. Rendering the heading in a sibling header above `<CalendarGrid>` keeps
 * `src/components/ui/calendar.tsx` untouched while satisfying axe-core. Remove this
 * wrapper once an upstream `ui:sync` moves the heading outside the grid table.
 */
function Calendar({
  months = 1,
  buttonVariant = "ghost",
  weekdayFormat,
  children,
  ...props
}: React.ComponentProps<typeof BaseCalendar>) {
  return (
    <BaseCalendar months={months} buttonVariant={buttonVariant} weekdayFormat={weekdayFormat} {...props}>
      {children ?? (
        <div className="relative flex flex-col gap-4 md:flex-row">
          <div className="absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1">
            <CalendarPrimitive.CalendarPrevious
              className={cn(
                buttonVariants({ variant: buttonVariant }),
                "z-10 size-(--cell-size) p-0 select-none data-disabled:opacity-50",
              )}
            >
              <ChevronLeftIcon className="size-4" />
            </CalendarPrimitive.CalendarPrevious>
            <CalendarPrimitive.CalendarNext
              className={cn(
                buttonVariants({ variant: buttonVariant }),
                "z-10 size-(--cell-size) p-0 select-none data-disabled:opacity-50",
              )}
            >
              <ChevronRightIcon className="size-4" />
            </CalendarPrimitive.CalendarNext>
          </div>
          {Array.from({ length: months }, (_, offset) => (
            <div key={offset} className="flex w-full flex-col gap-4">
              {offset === 0 ? (
                <div className="flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)">
                  <CalendarPrimitive.CalendarHeading
                    className={cn("text-sm font-medium select-none", months > 1 && "sr-only")}
                  />
                </div>
              ) : (
                <div className="h-(--cell-size)" aria-hidden="true" />
              )}
              <CalendarPrimitive.CalendarGrid offset={offset} className="w-full border-collapse">
                {() => (
                  <>
                    <CalendarPrimitive.CalendarWeekdays className="[&>tr]:flex">
                      {(index) => (
                        <CalendarPrimitive.CalendarWeekday
                          index={index}
                          className="text-muted-foreground flex-1 rounded-(--cell-radius) text-xs leading-normal font-normal select-none"
                        >
                          {weekdayFormat === undefined ? (state) => state.label.slice(0, 2) : undefined}
                        </CalendarPrimitive.CalendarWeekday>
                      )}
                    </CalendarPrimitive.CalendarWeekdays>
                    <CalendarPrimitive.CalendarWeeks className="[&>tr]:mt-2 [&>tr]:flex [&>tr]:w-full [&>tr>td]:flex-1">
                      {(cell) => <CalendarDay value={cell.date} />}
                    </CalendarPrimitive.CalendarWeeks>
                  </>
                )}
              </CalendarPrimitive.CalendarGrid>
            </div>
          ))}
        </div>
      )}
    </BaseCalendar>
  );
}

export { Calendar };
