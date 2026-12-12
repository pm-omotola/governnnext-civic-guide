import { useState, useEffect, useCallback } from 'react';
import { CalendarDays, MapPin, Video, Users, Clock, ArrowRight, Tag, Quote, MessageCircle, Heart, Megaphone, AlertCircle, History, FileText, Trash2, Pencil, Download, Plus } from 'lucide-react';
import { COMMUNITY_STORIES } from '@/data/seed';
import { PAST_EVENTS } from '@/data/pastEvents';
import { supabase } from '@/lib/supabase';
import type { EventRow } from '@/lib/supabase';
import { EventFormModal, TicketModal, AttendeesModal, TYPE_STYLES } from '@/components/EventModals';

function formatDate(iso: string): { day: string; month: string; time: string } {
  const d = new Date(iso);
  return {
    day: d.toLocaleDateString('en-NG', { day: 'numeric' }),
    month: d.toLocaleDateString('en-NG', { month: 'short' }).toUpperCase(),
    time: d.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' }),
  };
}

function EventCard({ event, onBook, isOwner, onEdit, onDelete, onAttendees }: { event: EventRow; onBook: () => void; isOwner: boolean; onEdit: () => void; onDelete: () => void; onAttendees: () => void }) {
  const d = formatDate(event.event_date);
  const style = TYPE_STYLES[event.category] ?? TYPE_STYLES.Other;
  const Icon = style.icon;

  return (
    <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 hover:shadow-lg hover:border-primary-200 dark:hover:border-primary-700 transition-all group overflow-hidden">
      <div className="flex">
        {event.flyer_url ? (
          <div className="flex-shrink-0 w-24 md:w-36 bg-secondary-100 dark:bg-secondary-700">
            <img src={event.flyer_url} alt={`${event.title} flyer`} className="w-full h-full object-cover" loading="lazy" />
          </div>
        ) : (
          <div className="flex-shrink-0 w-16 md:w-20 bg-primary-800 text-white flex flex-col items-center justify-center py-5">
            <span className="text-[10px] font-medium uppercase tracking-wider opacity-70">{d.month}</span>
            <span className="text-2xl md:text-3xl font-bold font-display leading-none mt-1">{d.day}</span>
          </div>
        )}
        <div className="flex-1 p-4 md:p-5 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <span className={`text-[10px] font-semibold px-2 py-1 rounded-full border inline-flex items-center gap-1 ${style.bg}`}>
              <Icon className="w-3 h-3" />
              {event.category}
            </span>
            <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-success-100 text-success-700">FREE</span>
          </div>
          <h3 className="text-sm md:text-base font-bold text-secondary-900 dark:text-secondary-100 font-display mb-1">{event.title}</h3>
          <p className="text-xs text-secondary-400 mb-2">Organised by {event.organizer_name}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-2">
            <span className="flex items-center gap-1 text-xs text-secondary-500 dark:text-secondary-400">
              {event.is_online ? <Video className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
              <span className="truncate max-w-[16rem]">{event.location}</span>
            </span>
            <span className="flex items-center gap-1 text-xs text-secondary-500 dark:text-secondary-400">
              <Clock className="w-3.5 h-3.5" />
              {d.day} {d.month.charAt(0) + d.month.slice(1).toLowerCase()}, {d.time}
            </span>
            {event.capacity && (
              <span className="flex items-center gap-1 text-xs text-secondary-500 dark:text-secondary-400">
                <Users className="w-3.5 h-3.5" />
                {event.capacity} max
              </span>
            )}
          </div>
          {event.description && (
            <p className="text-xs text-secondary-600 dark:text-secondary-300 leading-relaxed mb-3 line-clamp-2">{event.description}</p>
          )}
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300 inline-flex items-center gap-1">
              <Tag className="w-2.5 h-2.5" />
              E-tickets by email
            </span>
            <div className="flex items-center gap-3">
              {isOwner && (
                <>
                  <button
                    onClick={onAttendees}
                    className="flex items-center gap-1 text-xs font-medium text-secondary-600 dark:text-secondary-300 hover:text-primary-700 dark:hover:text-primary-400 no-tap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Attendees
                  </button>
                  <button
                    onClick={onEdit}
                    className="flex items-center gap-1 text-xs font-medium text-primary-700 dark:text-primary-400 hover:text-primary-800 no-tap"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={onDelete}
                    className="flex items-center gap-1 text-xs font-medium text-error-600 dark:text-error-400 hover:text-error-700 no-tap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </>
              )}
              <button
                onClick={onBook}
                className="flex items-center gap-1 text-xs font-medium text-primary-700 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 no-tap group/btn"
              >
                Get Free Ticket
                <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PastEventCard({ event }: { event: (typeof PAST_EVENTS)[0] }) {
  return (
    <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 overflow-hidden hover:shadow-lg transition-all">
      <div className="h-44 md:h-56 bg-secondary-100 dark:bg-secondary-700">
        <img src={event.image} alt={event.title} className="w-full h-full object-cover" loading="lazy" />
      </div>
      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300 inline-flex items-center gap-1">
            <History className="w-3 h-3" />
            Past event
          </span>
          <span className="text-[11px] text-secondary-400">{event.date} • {event.location}</span>
        </div>
        <h3 className="text-base font-bold text-secondary-900 dark:text-secondary-100 font-display mb-2">{event.title}</h3>
        <p className="text-sm text-secondary-600 dark:text-secondary-300 leading-relaxed mb-3">{event.summary}</p>
        <ul className="space-y-1.5 mb-4">
          {event.outcomes.map((o, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-secondary-600 dark:text-secondary-400">
              <FileText className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400 flex-shrink-0 mt-0.5" />
              {o}
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1 text-[11px] font-medium text-primary-700 dark:text-primary-400">
          <MessageCircle className="w-3.5 h-3.5" />
          A formal report was prepared for the Bariga LCDA Chairman
        </div>
      </div>
    </div>
  );
}

function StoryCard({ story }: { story: (typeof COMMUNITY_STORIES)[0] }) {
  const [liked, setLiked] = useState(false);

  return (
    <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 hover:shadow-md transition-all p-5 flex flex-col">
      <Quote className="w-6 h-6 text-primary-200 dark:text-primary-800 mb-3" />
      <h3 className="text-sm font-bold text-secondary-900 dark:text-secondary-100 font-display mb-2">{story.title}</h3>
      <p className="text-sm text-secondary-600 dark:text-secondary-300 leading-relaxed flex-1 mb-4">{story.excerpt}</p>
      <div className="flex items-center justify-between pt-3 border-t border-secondary-50 dark:border-secondary-700">
        <div>
          <p className="text-xs font-semibold text-secondary-800 dark:text-secondary-200">{story.author}</p>
          <p className="text-[11px] text-secondary-400">{story.role}</p>
        </div>
        <button onClick={() => setLiked(!liked)} className="flex items-center gap-1 text-xs no-tap">
          <Heart className={`w-4 h-4 transition-all ${liked ? 'text-error-500 fill-current' : 'text-secondary-300 hover:text-error-400'}`} />
          <span className="text-secondary-400">{liked ? '1' : '0'}</span>
        </button>
      </div>
    </div>
  );
}

export function EventsPage({ userId, userEmail }: { userId: string; userEmail: string }) {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [bookEvent, setBookEvent] = useState<EventRow | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editEvent, setEditEvent] = useState<EventRow | null>(null);
  const [attendeesEvent, setAttendeesEvent] = useState<EventRow | null>(null);
  const [query, setQuery] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .gte('event_date', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
      .order('event_date', { ascending: true });
    if (error || !data) {
      setLoadError(true);
      setEvents([]);
    } else {
      setEvents(data as EventRow[]);
    }
    setLoading(false);
  }, []);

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
    setEvents((current) => current.filter((item) => item.id !== event.id));
  };

  const filtered = events.filter((e) =>
    query.trim()
      ? e.title.toLowerCase().includes(query.toLowerCase()) ||
        e.organizer_name.toLowerCase().includes(query.toLowerCase()) ||
        e.location.toLowerCase().includes(query.toLowerCase())
      : true,
  );

  return (
    <div className="min-h-screen pt-16">
      <div className="bg-gradient-to-br from-primary-800 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-4xl font-bold font-display mb-3">Events & Ticketing</h1>
              <p className="text-sm md:text-base text-primary-100 max-w-2xl leading-relaxed">
                Town halls, workshops, conferences and civic engagements — free tickets booked in seconds, delivered to your email with a Google Calendar link,
                plus a reminder one day before. Organising something? Publish your event here for free.
              </p>
            </div>
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-primary-800 text-sm font-semibold hover:bg-primary-50 transition-all no-tap flex-shrink-0 shadow-lg"
            >
              <Plus className="w-4 h-4" />
              Create an Event
            </button>
          </div>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
          <div className="flex items-center gap-2 flex-1">
            <CalendarDays className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            <h2 className="text-lg font-bold text-secondary-900 dark:text-secondary-100 font-display">Upcoming Events</h2>
            <span className="text-xs text-secondary-400 ml-1">{filtered.length} event{filtered.length !== 1 ? 's' : ''}</span>
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events, organisers, venues..."
            className="w-full sm:w-72 px-3.5 py-2.5 rounded-xl bg-white dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-900 dark:text-secondary-100 placeholder:text-secondary-400 focus:ring-2 focus:ring-primary-400 outline-none"
          />
        </div>

        {actionError && <div className="mb-3 p-3 rounded-xl bg-error-50 dark:bg-error-900/30 border border-error-200 dark:border-error-800 text-xs text-error-700 dark:text-error-300">{actionError}</div>}
        {loadError ? (
          <div className="flex items-start gap-2 p-4 rounded-xl bg-error-50 dark:bg-error-900/30 border border-error-200 dark:border-error-800">
            <AlertCircle className="w-5 h-5 text-error-600 dark:text-error-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-error-800 dark:text-error-300">Couldn't load events</p>
              <button onClick={load} className="text-xs text-error-700 dark:text-error-400 underline mt-0.5">Try again</button>
            </div>
          </div>
        ) : loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 p-5 flex gap-4 animate-pulse">
                <div className="w-20 h-24 rounded-xl bg-secondary-100 dark:bg-secondary-700 flex-shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3 w-24 bg-secondary-100 dark:bg-secondary-700 rounded" />
                  <div className="h-4 w-3/4 bg-secondary-100 dark:bg-secondary-700 rounded" />
                  <div className="h-3 w-1/2 bg-secondary-100 dark:bg-secondary-700 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-secondary-800 rounded-2xl border border-dashed border-secondary-200 dark:border-secondary-700">
            <CalendarDays className="w-10 h-10 text-secondary-300 dark:text-secondary-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-secondary-600 dark:text-secondary-300">No upcoming events{query ? ' match your search' : ''}.</p>
            <button onClick={() => setShowCreate(true)} className="text-sm font-medium text-primary-700 dark:text-primary-400 hover:text-primary-800 mt-1 no-tap">
              Be the first to publish one
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onBook={() => setBookEvent(event)}
                isOwner={event.user_id === userId}
                onEdit={() => setEditEvent(event)}
                onDelete={() => { void removeEvent(event); }}
                onAttendees={() => setAttendeesEvent(event)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-2 mb-5">
          <History className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          <h2 className="text-lg font-bold text-secondary-900 dark:text-secondary-100 font-display">Past Events</h2>
          <span className="text-xs text-secondary-400 ml-2">What team GovernNext has done in the community</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {PAST_EVENTS.map((event) => (
            <PastEventCard key={event.id} event={event} />
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-2 mb-5">
          <Megaphone className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          <h2 className="text-lg font-bold text-secondary-900 dark:text-secondary-100 font-display">Community Stories</h2>
          <span className="text-xs text-secondary-400 ml-2">Real experiences from citizens</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COMMUNITY_STORIES.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-secondary-800 to-secondary-900 p-6 md:p-8">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl" />
          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-white font-display mb-2">
                Hosting a civic event, political meeting or conference?
              </h3>
              <p className="text-sm text-secondary-300 max-w-lg">
                Publish it in minutes with your own flyer. Collect RSVPs, get emailed on every booking, and every attendee gets a PDF ticket and reminder — completely free.
              </p>
            </div>
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-secondary-900 text-sm font-medium hover:bg-secondary-50 transition-all no-tap flex-shrink-0"
            >
              <Plus className="w-4 h-4" />
              Publish Your Event
            </button>
          </div>
        </div>
      </section>

      {bookEvent && <TicketModal event={bookEvent} defaultEmail={userEmail} onClose={() => setBookEvent(null)} />}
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
