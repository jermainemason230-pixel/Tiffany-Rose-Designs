"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  addCalendarDays,
  calendarDayOfWeek,
  formatCalendarDate,
  studioDateString,
  studioTimeZoneAbbrev,
} from "@/lib/timezone";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft, Loader2 } from "lucide-react";
import type { TimeSlot } from "@/lib/types";
import type { BookingData } from "./BookingFlow";

interface Props {
  data: Partial<BookingData>;
  onNext: (updates: Partial<BookingData>) => void;
  onBack: () => void;
}

/** Sunday that starts the calendar week a given date falls in. */
function weekStart(date: string) {
  return addCalendarDays(date, -calendarDayOfWeek(date));
}

/**
 * The booking window runs several weeks out, so the dates are chunked into
 * weeks rather than shown as one long wall of buttons.
 */
function groupByWeek(dates: string[]) {
  const today = studioDateString();
  const thisWeek = weekStart(today);
  const nextWeek = addCalendarDays(thisWeek, 7);

  const groups: { key: string; label: string; dates: string[] }[] = [];
  for (const date of dates) {
    const key = weekStart(date);
    let group = groups.find((g) => g.key === key);
    if (!group) {
      const label =
        key === thisWeek
          ? "This Week"
          : key === nextWeek
          ? "Next Week"
          : `Week of ${formatCalendarDate(key, { month: "long", day: "numeric" })}`;
      group = { key, label, dates: [] };
      groups.push(group);
    }
    group.dates.push(date);
  }
  return groups;
}

export function StepDateTime({ data, onNext, onBack }: Props) {
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(data.date ?? "");
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>(data.timeSlot ?? "");
  const [loadingDates, setLoadingDates] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const totalDuration =
    (data.service?.duration_min ?? 0) +
    (data.addons?.reduce((s, a) => s + a.duration_min, 0) ?? 0);

  useEffect(() => {
    async function fetchDates() {
      try {
        const res = await fetch("/api/availability/dates");
        if (!res.ok) throw new Error();
        const json = await res.json();
        setAvailableDates(json.dates ?? []);
      } catch {
        setAvailableDates([]);
      } finally {
        setLoadingDates(false);
      }
    }
    fetchDates();
  }, []);

  useEffect(() => {
    if (!selectedDate || !totalDuration) return;
    setLoadingSlots(true);
    setSlots([]);
    setSelectedSlot("");

    async function fetchSlots() {
      try {
        const res = await fetch(
          `/api/availability/slots?date=${selectedDate}&duration=${totalDuration}`
        );
        if (!res.ok) throw new Error();
        const json = await res.json();
        setSlots(json.slots ?? []);
      } catch {
        setSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    }
    fetchSlots();
  }, [selectedDate, totalDuration]);

  function handleNext() {
    if (!selectedDate || !selectedSlot) return;
    onNext({
      date: selectedDate,
      timeSlot: selectedSlot,
    });
  }

  return (
    <div>
      <h2 className="font-heading text-2xl font-bold mb-6">
        Choose Date &amp; Time
      </h2>

      {/* Service summary */}
      {data.service && (
        <div className="mb-6 p-3 bg-tiffany-light/30 border border-tiffany/30 rounded-xl text-sm">
          <span className="font-medium">{data.service.name}</span>
          {data.addons && data.addons.length > 0 && (
            <span className="text-muted-foreground"> + {data.addons[0].name}</span>
          )}
          <span className="text-muted-foreground ml-2">· {totalDuration} min</span>
        </div>
      )}

      {/* Date picker */}
      <div className="mb-8">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Available Dates
        </h3>

        {loadingDates ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-tiffany" />
          </div>
        ) : availableDates.length === 0 ? (
          <p className="text-muted-foreground text-sm py-4">
            No available dates found. Please check back later or contact us directly.
          </p>
        ) : (
          <div className="space-y-5">
            {groupByWeek(availableDates).map((week) => (
              <div key={week.key}>
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  {week.label}
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {week.dates.map((d) => (
                    <button
                      key={d}
                      onClick={() => setSelectedDate(d)}
                      className={cn(
                        "p-2 rounded-xl border text-center transition-all",
                        selectedDate === d
                          ? "border-tiffany bg-tiffany/10 shadow-sm"
                          : "border-border hover:border-tiffany/50"
                      )}
                    >
                      <p className="text-xs text-muted-foreground">
                        {formatCalendarDate(d, { weekday: "short" })}
                      </p>
                      <p className="font-bold text-base leading-none mt-0.5">
                        {formatCalendarDate(d, { day: "numeric" })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatCalendarDate(d, { month: "short" })}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Time slots */}
      {selectedDate && (
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Available Times for{" "}
            {formatCalendarDate(selectedDate, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </h3>
          <p className="text-xs text-muted-foreground -mt-2 mb-3">
            All times are studio local time ({studioTimeZoneAbbrev()}).
          </p>

          {loadingSlots ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-tiffany" />
            </div>
          ) : slots.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4">
              No available times on this day. Please select another date.
            </p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {slots.map((slot) => (
                <button
                  key={slot.start}
                  onClick={() => setSelectedSlot(slot.start)}
                  className={cn(
                    "py-2.5 px-3 rounded-xl border text-sm font-medium transition-all",
                    selectedSlot === slot.start
                      ? "border-tiffany bg-tiffany/10 shadow-sm text-foreground"
                      : "border-border hover:border-tiffany/50 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {slot.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="rounded-full flex-1">
          <ChevronLeft className="mr-1 w-4 h-4" />
          Back
        </Button>
        <Button
          onClick={handleNext}
          disabled={!selectedDate || !selectedSlot}
          className="flex-1 bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full"
          size="lg"
        >
          Continue
          <ChevronRight className="ml-2 w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
