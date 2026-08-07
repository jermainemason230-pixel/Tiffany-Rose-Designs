"use client";

import { useState } from "react";
import { format, addDays } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import {
  addCalendarDays,
  formatCalendarDate,
  studioDateString,
} from "@/lib/timezone";
import type { AvailabilityTemplate, AvailabilityOverride } from "@/lib/types";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface Props {
  initialTemplate: AvailabilityTemplate[];
  initialOverrides: AvailabilityOverride[];
  initialBookingWindowDays: number;
  initialMinNoticeHours: number;
}

export function AvailabilityEditor({
  initialTemplate,
  initialOverrides,
  initialBookingWindowDays,
  initialMinNoticeHours,
}: Props) {
  const [template, setTemplate] = useState(initialTemplate);
  const [overrides, setOverrides] = useState(initialOverrides);
  const [saving, setSaving] = useState(false);
  const [windowDays, setWindowDays] = useState(String(initialBookingWindowDays));
  const [noticeHours, setNoticeHours] = useState(String(initialMinNoticeHours));
  const [savingWindow, setSavingWindow] = useState(false);
  const [newOverride, setNewOverride] = useState({
    date: format(addDays(new Date(), 1), "yyyy-MM-dd"),
    is_open: false,
    custom_open_time: "10:00",
    custom_close_time: "17:00",
    note: "",
  });

  async function saveTemplate() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/availability/template", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template }),
      });
      if (!res.ok) throw new Error();
      toast.success("Weekly schedule saved");
    } catch {
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function saveSetting(key: string, value: string) {
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error);
  }

  async function saveBookingWindow() {
    setSavingWindow(true);
    try {
      await saveSetting("booking_window_days", windowDays);
      await saveSetting("min_notice_hours", noticeHours);
      toast.success(`Clients can now book up to ${windowDays} days ahead`);
    } catch (err) {
      toast.error(
        err instanceof Error && err.message ? err.message : "Failed to save"
      );
    } finally {
      setSavingWindow(false);
    }
  }

  async function addOverride() {
    try {
      const res = await fetch("/api/admin/availability/overrides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newOverride),
      });
      if (!res.ok) throw new Error();
      const { data } = await res.json();
      setOverrides((o) => [...o, data]);
      toast.success("Override added");
    } catch {
      toast.error("Failed to add override");
    }
  }

  async function removeOverride(id: string) {
    try {
      const res = await fetch(`/api/admin/availability/overrides/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      setOverrides((o) => o.filter((ov) => ov.id !== id));
      toast.success("Override removed");
    } catch {
      toast.error("Failed to remove override");
    }
  }

  function updateDay(dayOfWeek: number, updates: Partial<AvailabilityTemplate>) {
    setTemplate((t) =>
      t.map((d) => (d.day_of_week === dayOfWeek ? { ...d, ...updates } : d))
    );
  }

  // getAvailableDates offers today through today + windowDays, so the preview
  // has to count the same way.
  const parsedWindow = Number(windowDays);
  const lastBookableDate =
    Number.isFinite(parsedWindow) && parsedWindow >= 1 && parsedWindow <= 120
      ? addCalendarDays(studioDateString(), Math.round(parsedWindow))
      : null;

  return (
    <div className="space-y-8">
      {/* Booking window */}
      <div className="bg-white rounded-2xl border border-border p-6">
        <h2 className="font-heading font-semibold text-xl mb-2">Booking Window</h2>
        <p className="text-muted-foreground text-sm mb-6">
          How far ahead clients can reserve, and how much warning you need before an
          appointment.
        </p>

        <div className="flex flex-wrap items-end gap-4">
          <div>
            <Label className="text-xs">Book up to (days ahead)</Label>
            <Input
              type="number"
              min={1}
              max={120}
              value={windowDays}
              onChange={(e) => setWindowDays(e.target.value)}
              className="mt-1 w-32 text-sm"
            />
          </div>
          <div>
            <Label className="text-xs">Minimum notice (hours)</Label>
            <Input
              type="number"
              min={0}
              max={336}
              value={noticeHours}
              onChange={(e) => setNoticeHours(e.target.value)}
              className="mt-1 w-32 text-sm"
            />
          </div>
          <Button
            onClick={saveBookingWindow}
            disabled={savingWindow}
            className="bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full px-6"
          >
            {savingWindow ? "Saving…" : "Save Booking Window"}
          </Button>
        </div>

        {lastBookableDate && (
          <p className="text-muted-foreground text-sm mt-4">
            Clients can currently book through{" "}
            <strong className="text-foreground">
              {formatCalendarDate(lastBookableDate, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </strong>
            . Only days you&apos;re open below will actually show up.
          </p>
        )}
      </div>

      {/* Weekly template */}
      <div className="bg-white rounded-2xl border border-border p-6">
        <h2 className="font-heading font-semibold text-xl mb-6">Weekly Schedule</h2>
        <div className="space-y-3">
          {DAY_NAMES.map((day, i) => {
            const dayData = template.find((d) => d.day_of_week === i);
            if (!dayData) return null;
            return (
              <div
                key={i}
                className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${
                  dayData.active ? "border-tiffany/30 bg-tiffany-light/10" : "border-border bg-muted/20"
                }`}
              >
                <Switch
                  checked={dayData.active}
                  onCheckedChange={(v) => updateDay(i, { active: v })}
                />
                <span className="w-28 font-medium text-sm">{day}</span>
                {dayData.active ? (
                  <div className="flex items-center gap-2 flex-1">
                    <Input
                      type="time"
                      value={dayData.open_time}
                      onChange={(e) => updateDay(i, { open_time: e.target.value })}
                      className="w-32 text-sm"
                    />
                    <span className="text-muted-foreground text-sm">to</span>
                    <Input
                      type="time"
                      value={dayData.close_time}
                      onChange={(e) => updateDay(i, { close_time: e.target.value })}
                      className="w-32 text-sm"
                    />
                  </div>
                ) : (
                  <span className="text-muted-foreground text-sm flex-1">Closed</span>
                )}
              </div>
            );
          })}
        </div>
        <Button
          onClick={saveTemplate}
          disabled={saving}
          className="mt-6 bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full px-8"
        >
          {saving ? "Saving…" : "Save Weekly Schedule"}
        </Button>
      </div>

      {/* Per-day overrides */}
      <div className="bg-white rounded-2xl border border-border p-6">
        <h2 className="font-heading font-semibold text-xl mb-2">Day Overrides</h2>
        <p className="text-muted-foreground text-sm mb-6">
          Close a specific day or open/customize hours for a day that&apos;s
          normally closed.
        </p>

        {/* Add override form */}
        <div className="p-4 bg-muted/30 rounded-xl border border-border mb-6 space-y-3">
          <h3 className="font-semibold text-sm">Add Override</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <Label className="text-xs">Date</Label>
              <Input
                type="date"
                value={newOverride.date}
                onChange={(e) => setNewOverride((n) => ({ ...n, date: e.target.value }))}
                className="mt-1 text-sm"
              />
            </div>
            <div>
              <Label className="text-xs">Status</Label>
              <div className="mt-2 flex items-center gap-2">
                <Switch
                  checked={newOverride.is_open}
                  onCheckedChange={(v) => setNewOverride((n) => ({ ...n, is_open: v }))}
                />
                <span className="text-sm">{newOverride.is_open ? "Open" : "Closed"}</span>
              </div>
            </div>
            {newOverride.is_open && (
              <>
                <div>
                  <Label className="text-xs">Open</Label>
                  <Input
                    type="time"
                    value={newOverride.custom_open_time}
                    onChange={(e) => setNewOverride((n) => ({ ...n, custom_open_time: e.target.value }))}
                    className="mt-1 text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs">Close</Label>
                  <Input
                    type="time"
                    value={newOverride.custom_close_time}
                    onChange={(e) => setNewOverride((n) => ({ ...n, custom_close_time: e.target.value }))}
                    className="mt-1 text-sm"
                  />
                </div>
              </>
            )}
          </div>
          <div>
            <Label className="text-xs">Note (optional)</Label>
            <Input
              value={newOverride.note}
              onChange={(e) => setNewOverride((n) => ({ ...n, note: e.target.value }))}
              placeholder="e.g. Personal appointment"
              className="mt-1 text-sm"
            />
          </div>
          <Button
            onClick={addOverride}
            className="bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Override
          </Button>
        </div>

        {/* Existing overrides */}
        {overrides.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-4">
            No upcoming overrides.
          </p>
        ) : (
          <div className="space-y-2">
            {overrides.map((ov) => (
              <div
                key={ov.id}
                className={`flex items-center justify-between p-3 rounded-xl border ${
                  ov.is_open
                    ? "border-green-200 bg-green-50"
                    : "border-red-100 bg-red-50"
                }`}
              >
                <div>
                  <p className="font-medium text-sm">{ov.date}</p>
                  <p className="text-xs text-muted-foreground">
                    {ov.is_open
                      ? `Open ${ov.custom_open_time ?? "10:00"} – ${ov.custom_close_time ?? "17:00"}`
                      : "Closed"}
                    {ov.note && ` · ${ov.note}`}
                  </p>
                </div>
                <button
                  onClick={() => removeOverride(ov.id)}
                  className="p-1.5 rounded-lg hover:bg-white/80 text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
