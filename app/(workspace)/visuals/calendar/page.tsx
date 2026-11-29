"use client";

import { CalendarEventPanel } from "./_components/calendar-event-panel";
import { GoogleCalendarBrand } from "@/app/(auth)/onboarding/_components/social-icons";
import { ConnectDialog } from "@/app/integrations/_components/connect-dialog";
import {
  INTEGRATIONS,
  type Integration,
} from "@/app/integrations/integrations-explorer";
import { LocalizedText } from "@/components/localized-text";
import { Button } from "@/components/ui/button";
import {
  EventCalendar,
  type EventCalendarHandle,
} from "@/components/ui/event-calendar";
import { useUserContext } from "@/context/AuthenticatedContext";
import { useIntegrations } from "@/hooks/use-integrations";
import { useToast } from "@/hooks/use-toast";
import {
  type CreateGoogleCalendarEventInput,
  type GoogleCalendarEvent,
  createGoogleCalendarEvent,
  deleteGoogleCalendarEvent,
  listGoogleCalendarEvents,
  listGoogleCalendars,
  updateGoogleCalendarEvent,
} from "@/lib/integrations-api";
import { LoadingFileLoader } from "@/utils/Loading";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon, PlusSignIcon, ArrowDown01Icon, ArrowLeft01Icon, ArrowRight01Icon, RefreshIcon } from "@hugeicons/core-free-icons";
import React, {
  useCallback,
  useDeferredValue,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLanguage } from "@/context/LanguageContext";
import { translateUI } from "@/lib/i18n";

type CalendarView = "dayGridMonth" | "timeGridWeek" | "timeGridDay";

const VIEW_OPTIONS: Array<{
  label: string;
  title: string;
  value: CalendarView;
}> = [
  { label: "M", title: "Month", value: "dayGridMonth" },
  { label: "W", title: "Week", value: "timeGridWeek" },
  { label: "D", title: "Day", value: "timeGridDay" },
];

const EVENT_COLOR = "#60a5fa";

function initialMonthRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(1);
  const end = new Date(start);
  end.setMonth(end.getMonth() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

function eventStart(event: GoogleCalendarEvent) {
  return event.start?.dateTime || event.start?.date;
}

function eventEnd(event: GoogleCalendarEvent) {
  return event.end?.dateTime || event.end?.date;
}

function eventColor(_id?: string) {
  return EVENT_COLOR;
}

function localDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toMovedEventInput(
  event: GoogleCalendarEvent,
  calendarId: string,
  start: Date,
  end: Date | undefined,
  allDay: boolean
): CreateGoogleCalendarEventInput {
  const fallbackEnd = new Date(start.getTime() + 60 * 60_000);
  return {
    calendarId,
    summary: event.summary || "Untitled event",
    description: event.description,
    location: event.location,
    start: allDay
      ? { date: localDateString(start) }
      : { dateTime: start.toISOString() },
    end: allDay
      ? {
          date: localDateString(
            end || new Date(start.getTime() + 24 * 60 * 60_000)
          ),
        }
      : { dateTime: (end || fallbackEnd).toISOString() },
    attendees: event.attendees,
    sendUpdates: "all",
  };
}

export default function CalendarPage() {
  const { t: tUI } = useLanguage();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useUserContext();
  const { byPlatform, isLoading: integrationsLoading } = useIntegrations();
  const googleConnections = byPlatform.get("google_calendar") || [];
  const activeConnection = googleConnections.find(
    (connection) => connection.status === "active"
  );

  const [connectFor, setConnectFor] = useState<Integration | null>(null);
  const [currentView, setCurrentView] = useState<CalendarView>("dayGridMonth");
  const [visibleRange, setVisibleRange] = useState(initialMonthRange);
  const [calendarTitle, setCalendarTitle] = useState(() =>
    new Intl.DateTimeFormat(undefined, {
      month: "long",
      year: "numeric",
    }).format(new Date())
  );
  const [selectedCalendarId, setSelectedCalendarId] = useState("primary");
  const [search, setSearch] = useState("");
  const [eventPanelOpen, setEventPanelOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] =
    useState<GoogleCalendarEvent | null>(null);
  const deferredSearch = useDeferredValue(search.trim());
  const calendarRef = useRef<EventCalendarHandle>(null);

  const handleConnectCalendar = () => {
    const gcalIntegration = INTEGRATIONS.find(
      (i) => i.platform === "google_calendar"
    );
    if (gcalIntegration) {
      setConnectFor(gcalIntegration);
    }
  };

  const calendarsQuery = useQuery({
    queryKey: ["google-calendars", activeConnection?._id],
    queryFn: () => listGoogleCalendars(activeConnection!._id),
    enabled: Boolean(activeConnection),
    staleTime: 5 * 60_000,
  });

  const eventsQuery = useQuery({
    queryKey: [
      "google-calendar-events",
      activeConnection?._id,
      selectedCalendarId,
      visibleRange.start,
      visibleRange.end,
      deferredSearch,
    ],
    queryFn: () =>
      listGoogleCalendarEvents(activeConnection!._id, {
        calendarId: selectedCalendarId,
        q: deferredSearch || undefined,
        timeMin: visibleRange.start,
        timeMax: visibleRange.end,
        maxResults: 2500,
        orderBy: "startTime",
      }),
    enabled: Boolean(activeConnection),
    placeholderData: (previous) => previous,
    staleTime: 30_000,
  });

  const events = useMemo(
    () =>
      (eventsQuery.data?.events || [])
        .filter((event) => event.status !== "cancelled" && eventStart(event))
        .map((event) => ({
          id: event.id,
          start: eventStart(event),
          end: eventEnd(event),
          title: event.summary || "Untitled event",
          allDay: Boolean(event.start?.date && !event.start.dateTime),
          extendedProps: {
            sourceEvent: event,
            htmlLink: event.htmlLink,
            location: event.location,
            accent: eventColor(event.id),
          },
        })),
    [eventsQuery.data]
  );

  const handleDatesSet = useCallback((info: any) => {
    setVisibleRange({
      start: info.start.toISOString(),
      end: info.end.toISOString(),
    });
    setCalendarTitle(info.view?.title || "Calendar");
  }, []);

  const moveEvent = useCallback(
    async (info: any) => {
      if (!activeConnection) return;
      const sourceEvent =
        info.oldEvent?.extendedProps?.sourceEvent ||
        info.event?.extendedProps?.sourceEvent;
      if (!sourceEvent) return;

      try {
        await updateGoogleCalendarEvent(
          activeConnection._id,
          sourceEvent.id,
          toMovedEventInput(
            sourceEvent,
            selectedCalendarId,
            info.newStart,
            info.newEnd,
            Boolean(info.allDay)
          )
        );
        await queryClient.invalidateQueries({
          queryKey: ["google-calendar-events"],
        });
        toast({ title: translateUI("Event moved") });
      } catch (error: any) {
        toast({
          title: translateUI("Could not move event"),
          description: error?.response?.data?.message || error?.message,
          variant: "destructive",
        });
        await queryClient.invalidateQueries({
          queryKey: ["google-calendar-events"],
        });
      }
    },
    [activeConnection, queryClient, selectedCalendarId, toast]
  );

  const calendarOptions = useMemo(
    () => ({
      view: currentView,
      headerToolbar: { start: "", center: "", end: "" },
      events,
      datesSet: handleDatesSet,
      slotMinTime: "06:00:00",
      slotMaxTime: "22:00:00",
      slotDuration: "00:30:00",
      allDaySlot: true,
      editable: true,
      nowIndicator: true,
      firstDay: 1,
      dayHeaderFormat: { weekday: "short" },
      dayClick: ({ date }: { date: Date }) => {
        setCurrentView("timeGridDay");
        calendarRef.current?.getApi().setOption("date", date);
        calendarRef.current?.getApi().setOption("view", "timeGridDay");
      },
      eventDrop: moveEvent,
      eventClick: (info: any) => {
        setSelectedEvent(info.event?.extendedProps?.sourceEvent || null);
        setEventPanelOpen(true);
      },
    }),
    [currentView, events, handleDatesSet, moveEvent]
  );

  const openCreateEvent = () => {
    setSelectedEvent(null);
    setEventPanelOpen(true);
  };

  const saveEvent = async (input: CreateGoogleCalendarEventInput) => {
    if (!activeConnection) return;
    try {
      if (selectedEvent) {
        await updateGoogleCalendarEvent(
          activeConnection._id,
          selectedEvent.id,
          input
        );
      } else {
        await createGoogleCalendarEvent(activeConnection._id, input);
      }
      await queryClient.invalidateQueries({
        queryKey: ["google-calendar-events"],
      });
      setEventPanelOpen(false);
      toast({ title: selectedEvent ? "Event updated" : "Event created" });
    } catch (error: any) {
      toast({
        title: translateUI("Could not save event"),
        description: error?.response?.data?.message || error?.message,
        variant: "destructive",
      });
      throw error;
    }
  };

  const removeEvent = async () => {
    if (!activeConnection || !selectedEvent) return;
    try {
      await deleteGoogleCalendarEvent(
        activeConnection._id,
        selectedEvent.id,
        selectedCalendarId
      );
      await queryClient.invalidateQueries({
        queryKey: ["google-calendar-events"],
      });
      setEventPanelOpen(false);
      toast({ title: translateUI("Event deleted") });
    } catch (error: any) {
      toast({
        title: translateUI("Could not delete event"),
        description: error?.response?.data?.message || error?.message,
        variant: "destructive",
      });
      throw error;
    }
  };

  const calendarApi = () => calendarRef.current?.getApi();
  const changeView = (view: CalendarView) => {
    setCurrentView(view);
    calendarApi()?.setOption("view", view);
  };

  const errorMessage =
    (eventsQuery.error as any)?.response?.data?.message ||
    (eventsQuery.error as Error | null)?.message;
  const eventCount = eventsQuery.data?.events.length || 0;

  return (
    <div className='animate-in fade-in flex min-h-[calc(100dvh-7rem)] w-full flex-col gap-3 rounded-lg bg-zinc-50 px-0 text-zinc-950 duration-500 md:gap-5 md:p-2 lg:p-6 lg:px-0 dark:bg-[#070707] dark:text-white'>
      <section className='p-1'>
        <div className='grid gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.55fr)] lg:items-stretch'>
          <div className='flex min-w-0 flex-col justify-end py-1'>
            <div>
              <h3 className='font-instrument-serif text-2xl font-semibold tracking-tight md:text-3xl'>
                <LocalizedText text={"Brand Events"} />
              </h3>
              <p className='mt-1 text-sm text-zinc-500 dark:text-white/55'>
                <LocalizedText
                  text={"Plan your work and keep every event in sync."}
                />
              </p>
            </div>

            <div className='mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2'>
              <div className='relative min-w-0 sm:w-64'>
                <HugeiconsIcon icon={Search01Icon} className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-white/45' />
                <input
                  type='search'
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={tUI("Search events")}
                  className='h-10 w-full rounded-xl border border-zinc-200 bg-white pr-3 pl-9 text-sm text-zinc-950 transition outline-none placeholder:text-zinc-400 focus:border-sky-400/60 sm:w-64 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-white/35'
                />
              </div>
              {activeConnection ? (
                <Button
                  className='h-10 shrink-0 rounded-xl px-4'
                  onClick={openCreateEvent}
                >
                  <LocalizedText text={"New"} />
                  <HugeiconsIcon icon={PlusSignIcon} className='h-4 w-4' />
                </Button>
              ) : (
                <Button
                  className='h-10 rounded-xl px-4'
                  onClick={handleConnectCalendar}
                >
                  <GoogleCalendarBrand />
                  <span className='sm:hidden'>
                    <LocalizedText text={"Connect"} />
                  </span>
                  <span className='hidden sm:inline'>
                    <LocalizedText text={"Connect calendar"} />
                  </span>
                </Button>
              )}
            </div>
          </div>

          <div className='hidden rounded-lg border border-zinc-200 bg-white p-4 shadow-sm sm:block sm:p-5 dark:border-white/10 dark:bg-[#0c0c0c] dark:shadow-none'>
            <div className='flex items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-white/10'>
              <div className='flex min-w-0 items-center gap-3'>
                <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 dark:bg-white/10'>
                  <GoogleCalendarBrand />
                </div>
                <div className='min-w-0'>
                  <p className='truncate text-sm font-medium'>
                    <LocalizedText text={"Google Calendar"} />
                  </p>
                  <p className='truncate text-xs text-zinc-500 dark:text-white/50'>
                    {activeConnection?.accountName || <LocalizedText text={"Not connected"} />}
                  </p>
                </div>
              </div>
              {/* <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-sm px-2.5 py-1 text-[11px] font-medium ring-1 ${
                  activeConnection
                    ? "bg-emerald-500/10 text-emerald-300 ring-emerald-500/15"
                    : "bg-white/10 text-white/60 ring-white/10"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-sm ${
                    activeConnection ? "bg-emerald-500" : "bg-zinc-400"
                  }`}
                />
                {activeConnection ? "Synced" : "Offline"}
              </span> */}
            </div>

            <div className='mt-4 grid grid-cols-2 gap-3'>
              <div className='rounded-xl bg-zinc-50 p-3 ring-1 ring-zinc-200 dark:bg-white/[0.04] dark:ring-white/10'>
                <p className='text-[11px] text-zinc-500 dark:text-white/50'>
                  <LocalizedText text={"Events in view"} />
                </p>
                <p className='mt-1 text-xl font-semibold'>{eventCount}</p>
              </div>
              <div className='rounded-xl bg-zinc-50 p-3 ring-1 ring-zinc-200 dark:bg-white/[0.04] dark:ring-white/10'>
                <p className='text-[11px] text-zinc-500 dark:text-white/50'>
                  <LocalizedText text={"Current view"} />
                </p>
                <p className='mt-1 truncate text-sm font-semibold'>
                  {VIEW_OPTIONS.find((option) => option.value === currentView)
                    ?.title || <LocalizedText text={"Month"} />}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className='calendar-shell overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.035] dark:shadow-none'>
        <div className='flex flex-wrap items-center gap-2 border-b border-zinc-200 p-2 lg:px-3 dark:border-white/10'>
          <div className='order-1 flex min-w-0 items-center gap-2'>
            <div className='flex rounded-lg bg-zinc-100 p-0.5 dark:bg-white/[0.06]'>
              {VIEW_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  onClick={() => changeView(option.value)}
                  title={option.title}
                  className={`h-9 min-w-9 rounded-md px-2 text-xs font-semibold transition-colors duration-150 active:scale-[0.98] ${
                    currentView === option.value
                      ? "bg-white text-zinc-950 shadow-sm dark:bg-white dark:text-black"
                      : "text-zinc-500 hover:text-zinc-950 dark:text-white/55 dark:hover:text-white"
                  }`}
                >
                  <LocalizedText text={option.label} />
                </button>
              ))}
            </div>

            {activeConnection && (
              <label className='relative hidden min-w-0 sm:block'>
                <select
                  value={selectedCalendarId}
                  onChange={(event) =>
                    setSelectedCalendarId(event.target.value)
                  }
                  disabled={calendarsQuery.isLoading}
                  aria-label={tUI("Google calendar")}
                  className='h-8 max-w-44 appearance-none truncate rounded-lg border border-zinc-200 bg-white py-1 pr-8 pl-3 text-xs font-medium text-zinc-800 outline-none dark:border-white/10 dark:bg-[#0c0c0c] dark:text-white'
                >
                  <option value='primary'>
                    <LocalizedText text={"Primary calendar"} />
                  </option>
                  {(calendarsQuery.data || [])
                    .filter(
                      (calendar) =>
                        !calendar.primary && calendar.id !== "primary"
                    )
                    .map((calendar) => (
                      <option key={calendar.id} value={calendar.id}>
                        {calendar.summary}
                      </option>
                    ))}
                </select>
                <HugeiconsIcon icon={ArrowDown01Icon} className='pointer-events-none absolute top-1/2 right-2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400' />
              </label>
            )}
          </div>

          <div className='order-3 flex w-full items-center justify-center gap-1 lg:order-2 lg:w-auto lg:flex-1'>
            <button
              onClick={() => calendarApi()?.prev()}
              aria-label={tUI("Previous date range")}
              className='flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-950 active:scale-[0.98] dark:text-white/50 dark:hover:bg-white/10 dark:hover:text-white'
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} className='h-4 w-4' />
            </button>
            <button
              onClick={() => calendarApi()?.setOption("date", new Date())}
              className='min-w-36 rounded-lg px-2 py-2 text-center text-sm font-semibold tracking-tight transition-colors duration-150 hover:bg-zinc-100 active:scale-[0.98] sm:min-w-40 dark:hover:bg-white/[0.06]'
            >
              {calendarTitle}
            </button>
            <button
              onClick={() => calendarApi()?.next()}
              aria-label={tUI("Next date range")}
              className='flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-950 active:scale-[0.98] dark:text-white/50 dark:hover:bg-white/10 dark:hover:text-white'
            >
              <HugeiconsIcon icon={ArrowRight01Icon} className='h-4 w-4' />
            </button>
          </div>

          <div className='order-2 ml-auto flex items-center justify-end gap-1 lg:order-3'>
            <button
              onClick={() => calendarApi()?.setOption("date", new Date())}
              className='h-9 rounded-lg border border-zinc-200 px-3 text-xs font-medium text-zinc-700 transition-colors duration-150 hover:bg-zinc-100 active:scale-[0.98] dark:border-white/10 dark:text-white/70 dark:hover:bg-white/[0.06]'
            >
              <LocalizedText text={"Today"} />
            </button>
            <button
              onClick={() => eventsQuery.refetch()}
              disabled={!activeConnection || eventsQuery.isFetching}
              aria-label={tUI("Refresh events")}
              className='flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-950 active:scale-[0.98] disabled:opacity-50 dark:text-white/55 dark:hover:bg-white/10 dark:hover:text-white'
            >
              {eventsQuery.isFetching ? (
                <LoadingFileLoader size={18} />
              ) : (
                <HugeiconsIcon icon={RefreshIcon} className='h-3.5 w-3.5' />
              )}
            </button>
          </div>
        </div>

        {activeConnection && (
          <div className='border-b border-zinc-200 p-2 sm:hidden dark:border-white/10'>
            <select
              value={selectedCalendarId}
              onChange={(event) => setSelectedCalendarId(event.target.value)}
              aria-label={tUI("Google calendar")}
              className='h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm font-medium text-zinc-900 outline-none dark:border-white/10 dark:bg-white/[0.06] dark:text-white'
            >
              <option value='primary'>
                <LocalizedText text={"Primary calendar"} />
              </option>
              {(calendarsQuery.data || [])
                .filter((calendar) => !calendar.primary)
                .map((calendar) => (
                  <option key={calendar.id} value={calendar.id}>
                    {calendar.summary}
                  </option>
                ))}
            </select>
          </div>
        )}

        <div
          className={`relative w-full ${
            currentView === "dayGridMonth"
              ? "h-[580px] sm:h-[680px] lg:h-[720px]"
              : "h-[620px] lg:h-[680px]"
          } calendar-scrollbar-hidden overflow-x-auto bg-transparent`}
        >
          <EventCalendar
            options={calendarOptions}
            ref={calendarRef}
            className={`h-full bg-transparent ${
              currentView === "dayGridMonth"
                ? "min-w-0"
                : "min-w-[680px] sm:min-w-0"
            }`}
          />

          {(integrationsLoading ||
            (activeConnection && eventsQuery.isLoading)) && (
            <LoadingFileLoader />
          )}

          {!integrationsLoading && !activeConnection && (
            <div className='absolute inset-0 z-20 flex items-center justify-center bg-white/70 p-5 text-center backdrop-blur-[2px] dark:bg-black/55'>
              <div className='relative w-full max-w-sm overflow-hidden rounded-lg bg-white p-6 ring-1 ring-zinc-200 dark:bg-[#0c0c0c] dark:ring-white/10'>
                <h3 className='relative text-lg font-semibold'>
                  <LocalizedText text={"Bring your schedule into Genit"} />
                </h3>
                <p className='relative mt-1 mb-5 text-sm text-zinc-500 dark:text-white/55'>
                  <LocalizedText
                    text={
                      "Connect Google Calendar to create, edit, and manage events."
                    }
                  />
                </p>
                <Button
                  className='relative rounded-xl'
                  onClick={handleConnectCalendar}
                >
                  <GoogleCalendarBrand />
                  <LocalizedText text={"Connect Google Calendar"} />
                </Button>
              </div>
            </div>
          )}

          {activeConnection && eventsQuery.isError && (
            <div className='absolute inset-x-4 top-4 z-20 flex items-center justify-between gap-3 rounded-sm border border-red-200 bg-red-50 p-3 text-sm text-red-800 shadow-sm dark:border-red-900 dark:bg-red-950 dark:text-red-200'>
              <span>
                <LocalizedText text={"Could not load events."} />
                {errorMessage}
              </span>
              <button
                onClick={() => eventsQuery.refetch()}
                className='shrink-0 font-semibold'
              >
                <LocalizedText text={"Try again"} />
              </button>
            </div>
          )}
        </div>

        <footer className='flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 px-4 py-3 text-xs text-zinc-500 dark:border-white/10 dark:text-white/45'>
          <span>
            {activeConnection
              ? `Synced with ${activeConnection.accountName}`
              : <LocalizedText text={"Google Calendar is not connected"} />}
          </span>
        </footer>
      </section>

      <ConnectDialog
        open={Boolean(connectFor)}
        onOpenChange={(o) => !o && setConnectFor(null)}
        platform={connectFor?.platform ?? null}
        platformName={connectFor?.name ?? ""}
        platformDescription={connectFor?.description ?? ""}
        Icon={connectFor?.icon ?? (() => null)}
        glow={connectFor?.glow ?? "rgba(113,113,122,0.4)"}
      />
      <CalendarEventPanel
        open={eventPanelOpen}
        event={selectedEvent}
        defaultCalendarId={selectedCalendarId}
        calendars={calendarsQuery.data || []}
        onOpenChange={setEventPanelOpen}
        onSave={saveEvent}
        onDelete={selectedEvent ? removeEvent : undefined}
      />
    </div>
  );
}
