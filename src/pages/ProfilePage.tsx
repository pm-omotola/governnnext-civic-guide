import { useState, useEffect, useCallback } from 'react';
import { UserRound, CalendarDays, Ticket, Plus, Pencil, Trash2, Download, Loader2, AlertCircle, Clock, MapPin, Video, Mail, Users } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { EventRow } from '@/lib/supabase';
import { EventFormModal, AttendeesModal, TYPE_STYLES } from '@/components/EventModals';

interface TicketWithEvent extends EventRow {
  ticketReference: string;
  ticketQuantity: number;
}

function formatFull(iso: string): string {
  return new Date(iso).toLocaleString('en-NG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ProfilePage({ userId, userEmail }: { userId: string; userEmail: string }) {
  const [tab, setTab] = useState<'organizer' | 'tickets'>( userEmail ? 'organizer' : 'tickets');
  const [myEvents, setMyEvents] = useState<EventRow[]>([]);
  const [myTickets, setMyTickets] = useState<TicketWithEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [editEvent, setEditEvent] = useState<EventRow | null>(null);
  const [attendeesEvent, setAttendeesEvent] = useState<EventRow | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    setActionError(null);

    const [eventsRes, ticketsRes] = await Promise.all([
      supabase.from('events').select('*').eq('user_id', userId).order('event_date', { ascending: true }),
      supabase
        .from('tickets')
        .select('reference, quantity, created_at, events!inner(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
    ]);

    if (eventsRes.error || ticketsRes.error) {
      setLoadError(true);
      setMyEvents([]);
      setMyTickets([]);
    } else {
      setMyEvents((eventsRes.data ?? []) as EventRow[]);
      setMyTickets(
        ((ticketsRes.data ?? []) as { reference: string; quantity: number; created_at: string; events: EventRow | EventRow[] }[])
          .filter((t) => t.events)
          .map((t) => ({ ...(Array.isArray(t.events) ? t.events[0] : t.events), ticketReference: t.reference, ticketQuantity: t.quantity })),
      );
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const removeEvent = async (event: EventRow) => {
    if (!window.confirm(`Remove “${event.title}”? This also removes its ticket bookings.`)) return;
    setActionError(null);
    const { error } = await supabase.from('events').delete().eq('id', event.id).eq('user_id', userId);
    if (error) {
      setActionError('This event could not be removed. Please try again.');
      return;
    }
    setMyEvents((current) => current.filter((item) => item.id !== event.id));
  };

  const now = Date.now();
  const upcomingTickets = myTickets.filter((t) => new Date(t.event_date).getTime() >= now - 24 * 60 * 60 * 1000);

  return (
    <div className="min-h-screen pt-16">
      <div className="bg-gradient-to-br from-primary-800 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-12">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 ring-1 ring-white/20 flex items-center justify-center flex-shrink-0">
              <UserRound className="w-7 h-7 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl md:text-3xl font-bold font-display mb-1">My Profile</h1>
              <p className="text-sm text-primary-100 flex items-center gap-1.5 truncate">
                <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                {userEmail}
              </p>
            </div>
          </div>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center gap-2 mb-6 bg-white dark:bg-secondary-800 rounded-xl p-1.5 border border-secondary-100 dark:border-secondary-700 w-fit">
          <button
            onClick={() => setTab('organizer')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all no-tap ${
              tab === 'organizer' ? 'bg-primary-700 text-white' : 'text-secondary-600 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            My Events
          </button>
          <button
            onClick={() => setTab('tickets')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all no-tap ${
              tab === 'tickets' ? 'bg-primary-700 text-white' : 'text-secondary-600 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700'
            }`}
          >
            <Ticket className="w-4 h-4" />
            My Tickets
            {upcomingTickets.length > 0 && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-accent-500 text-secondary-900">{upcomingTickets.length}</span>
            )}
          </button>
        </div>

        {actionError && <div className="mb-4 p-3 rounded-xl bg-error-50 dark:bg-error-900/30 border border-error-200 dark:border-error-800 text-xs text-error-700 dark:text-error-300">{actionError}</div>}

        {loadError ? (
          <div className="flex items-start gap-2 p-4 rounded-xl bg-error-50 dark:bg-error-900/30 border border-error-200 dark:border-error-800">
            <AlertCircle className="w-5 h-5 text-error-600 dark:text-error-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-error-800 dark:text-error-300">Couldn't load your profile</p>
              <button onClick={load} className="text-xs text-error-700 dark:text-error-400 underline mt-0.5">Try again</button>
            </div>
          </div>
        ) : loading ? (
          <div className="space-y-3">
            {[1, 2].map((n) => (
              <div key={n} className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 p-5 animate-pulse">
                <div className="h-4 w-1/3 bg-secondary-100 dark:bg-secondary-700 rounded mb-3" />
                <div className="h-3 w-2/3 bg-secondary-100 dark:bg-secondary-700 rounded" />
              </div>
            ))}
          </div>
        ) : tab === 'organizer' ? (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-secondary-900 dark:text-secondary-100 font-display">Events you organise</h2>
                <p className="text-xs text-secondary-400">Add new events, tweak the details, download attendee lists or remove events.</p>
              </div>
              <button
                onClick={() => setShowCreate(true)}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary-700 text-white text-sm font-semibold hover:bg-primary-800 transition-all no-tap flex-shrink-0"
              >
                <Plus className="w-4 h-4" />
                Add an Event
              </button>
            </div>

            {myEvents.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-secondary-800 rounded-2xl border border-dashed border-secondary-200 dark:border-secondary-700">
                <CalendarDays className="w-10 h-10 text-secondary-300 dark:text-secondary-600 mx-auto mb-3" />
                <p className="text-sm font-medium text-secondary-600 dark:text-secondary-300">You haven't published any events yet.</p>
                <button onClick={() => setShowCreate(true)} className="text-sm font-medium text-primary-700 dark:text-primary-400 hover:text-primary-800 mt-1 no-tap">
                  Publish your first event
                </button>
              </div>
            ) : (
              myEvents.map((event) => {
                const style = TYPE_STYLES[event.category] ?? TYPE_STYLES.Other;
                const Icon = style.icon;
                return (
                  <div key={event.id} className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border inline-flex items-center gap-1 ${style.bg}`}>
                          <Icon className="w-3 h-3" />
                          {event.category}
                        </span>
                        {new Date(event.event_date).getTime() >= now - 24 * 60 * 60 * 1000 ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-success-100 text-success-700">UPCOMING</span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary-100 dark:bg-secondary-700 text-secondary-500 dark:text-secondary-300">ENDED</span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-secondary-900 dark:text-secondary-100 font-display mb-1">{event.title}</h3>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-secondary-500 dark:text-secondary-400">
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{formatFull(event.event_date)}</span>
                        <span className="flex items-center gap-1 truncate max-w-[14rem]">{event.is_online ? <Video className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}{event.location}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => setAttendeesEvent(event)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-secondary-200 dark:border-secondary-700 text-xs font-medium text-secondary-600 dark:text-secondary-300 hover:border-primary-300 hover:text-primary-700 dark:hover:text-primary-400 transition-all no-tap"
                      >
                        <Users className="w-3.5 h-3.5" />
                        Attendees
                      </button>
                      <button
                        onClick={() => setEditEvent(event)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-primary-200 dark:border-primary-800 text-xs font-medium text-primary-700 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-all no-tap"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={() => { void removeEvent(event); }}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-error-200 dark:border-error-800 text-xs font-medium text-error-600 dark:text-error-400 hover:bg-error-50 dark:hover:bg-error-900/30 transition-all no-tap"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-secondary-900 dark:text-secondary-100 font-display">Your tickets</h2>
            {upcomingTickets.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-secondary-800 rounded-2xl border border-dashed border-secondary-200 dark:border-secondary-700">
                <Ticket className="w-10 h-10 text-secondary-300 dark:text-secondary-600 mx-auto mb-3" />
                <p className="text-sm font-medium text-secondary-600 dark:text-secondary-300">No upcoming tickets yet.</p>
                <p className="text-xs text-secondary-400 mt-1">Book a free seat from the Events page — your ticket lands here and in your email.</p>
              </div>
            ) : (
              upcomingTickets.map((t) => {
                const style = TYPE_STYLES[t.category] ?? TYPE_STYLES.Other;
                const Icon = style.icon;
                return (
                  <div key={t.ticketReference} className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 overflow-hidden">
                    <div className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border inline-flex items-center gap-1 ${style.bg}`}>
                            <Icon className="w-3 h-3" />
                            {t.category}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-secondary-900 dark:text-secondary-100 font-display mb-1">{t.title}</h3>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-secondary-500 dark:text-secondary-400">
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{formatFull(t.event_date)}</span>
                          <span className="flex items-center gap-1 truncate max-w-[14rem]">{t.is_online ? <Video className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}{t.location}</span>
                          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{t.ticketQuantity} ticket{t.ticketQuantity > 1 ? 's' : ''}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="bg-secondary-50 dark:bg-secondary-700/50 border-2 border-dashed border-secondary-200 dark:border-secondary-600 rounded-xl px-4 py-2 text-center">
                          <p className="text-[9px] font-semibold uppercase tracking-widest text-secondary-400">Reference</p>
                          <p className="text-sm font-bold text-primary-800 dark:text-primary-300 font-display tracking-widest">{t.ticketReference}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </section>

      {showCreate && (
        <EventFormModal
          userId={userId}
          onClose={() => setShowCreate(false)}
          onSaved={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}
      {editEvent && (
        <EventFormModal
          existing={editEvent}
          userId={userId}
          onClose={() => setEditEvent(null)}
          onSaved={() => {
            setEditEvent(null);
            load();
          }}
        />
      )}
      {attendeesEvent && <AttendeesModal event={attendeesEvent} onClose={() => setAttendeesEvent(null)} />}
    </div>
  );
}
