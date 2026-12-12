import { useState, useEffect } from 'react';
import { Video, Users, Mic, CalendarDays, Heart, Megaphone, Plus, Ticket, X, Loader2, CheckCircle2, Image as ImageIcon, Mail, AlertCircle, CalendarPlus, Download } from 'lucide-react';
import { supabase, makeTicketReference, googleCalendarUrl } from '@/lib/supabase';
import type { EventRow } from '@/lib/supabase';

export const TYPE_STYLES: Record<string, { bg: string; icon: typeof Video }> = {
  Workshop: { bg: 'bg-primary-50 text-primary-700 border-primary-200', icon: Users },
  Webinar: { bg: 'bg-blue-50 text-blue-700 border-blue-200', icon: Video },
  Clinic: { bg: 'bg-success-50 text-success-700 border-success-200', icon: Heart },
  'Town Hall': { bg: 'bg-accent-50 text-accent-700 border-accent-200', icon: Mic },
  Conference: { bg: 'bg-warning-50 text-warning-700 border-warning-200', icon: Users },
  'Political Event': { bg: 'bg-error-50 text-error-700 border-error-200', icon: Megaphone },
  Other: { bg: 'bg-secondary-100 text-secondary-700 border-secondary-200', icon: CalendarDays },
};

export const EVENT_CATEGORIES = ['Town Hall', 'Workshop', 'Webinar', 'Clinic', 'Conference', 'Political Event', 'Other'];

export const INPUT_CLS =
  'w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-900 dark:text-secondary-100 placeholder:text-secondary-400 focus:ring-2 focus:ring-primary-400 outline-none';
export const LABEL_CLS = 'text-xs font-semibold text-secondary-600 dark:text-secondary-300 mb-1.5 block';

export function splitDateTime(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

function buildTicketPayload(event: EventRow, name: string, email: string, phone: string, quantity: number, reference: string) {
  return {
    reference,
    eventTitle: event.title,
    eventDescription: event.description || '',
    eventDate: event.event_date,
    endDate: event.end_date,
    location: event.location,
    isOnline: event.is_online,
    flyerUrl: event.flyer_url,
    calendarUrl: googleCalendarUrl({
      title: event.title,
      start: event.event_date,
      end: event.end_date,
      description: event.description || '',
      location: event.location,
    }),
    organizerName: event.organizer_name,
    organizerEmail: event.organizer_email,
    name,
    email,
    phone,
    quantity,
  };
}

export function TicketModal({ event, defaultEmail = '', onClose }: { event: EventRow; defaultEmail?: string; onClose: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState<'form' | 'submitting' | 'done'>('form');
  const [result, setResult] = useState<{ reference: string; quantity: number; name: string } | null>(null);
  const [emailSent, setEmailSent] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) return;
    setStatus('submitting');
    setError(null);

    const reference = makeTicketReference();
    const payload = buildTicketPayload(event, name.trim(), email.trim().toLowerCase(), phone.trim(), quantity, reference);
    const { error: insertError } = await supabase.from('tickets').insert({
      event_id: event.id,
      reference,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      quantity,
    });

    if (insertError) {
      setError('Could not confirm your booking. Please try again.');
      setStatus('form');
      return;
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ticket-confirmation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => null) as { sent?: boolean } | null;
      setEmailSent(response.ok && body?.sent === true);
    } catch {
      setEmailSent(false);
    }

    setResult({ reference, quantity, name: payload.name });
    setStatus('done');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-secondary-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-secondary-900 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl animate-scale-in max-h-[90vh] overflow-y-auto">
        {status === 'done' && result ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-success-100 dark:bg-success-900/40 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-success-600 dark:text-success-400" />
            </div>
            <h3 className="text-lg font-bold text-secondary-900 dark:text-secondary-100 font-display mb-1">You're booked!</h3>
            <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-5">
              {result.name}, your free ticket{result.quantity > 1 ? `s (${result.quantity})` : ''} for "{event.title}" {result.quantity > 1 ? 'are' : 'is'} confirmed.
            </p>
            <div className="bg-secondary-50 dark:bg-secondary-800 border-2 border-dashed border-secondary-200 dark:border-secondary-700 rounded-2xl p-5 mb-4">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-secondary-400 mb-1">Ticket Reference</p>
              <p className="text-2xl font-bold text-primary-800 dark:text-primary-300 font-display tracking-widest">{result.reference}</p>
            </div>
            <a
              href={googleCalendarUrl({
                title: event.title,
                start: event.event_date,
                end: event.end_date,
                description: event.description || '',
                location: event.location,
              })}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-accent-500 text-secondary-900 text-sm font-semibold hover:bg-accent-400 transition-all no-tap mb-3"
            >
              <CalendarPlus className="w-4 h-4" />
              Add to Google Calendar
            </a>
            <div className={`flex items-start gap-2 text-left rounded-xl p-3 mb-5 ${emailSent ? 'bg-primary-50 dark:bg-primary-900/30' : 'bg-accent-50 dark:bg-accent-900/30'}`}>
              <Mail className={`w-4 h-4 flex-shrink-0 mt-0.5 ${emailSent ? 'text-primary-700 dark:text-primary-400' : 'text-accent-700 dark:text-accent-400'}`} />
              <p className={`text-xs leading-relaxed ${emailSent ? 'text-primary-800 dark:text-primary-200' : 'text-accent-800 dark:text-accent-200'}`}>
                {emailSent ? <>Your PDF ticket and event details are on their way to <strong>{email.trim()}</strong>. You'll also get a reminder one day before the event.</> : <>Your booking is saved. Email delivery is not connected yet, so keep this reference and use the calendar button below.</>}
              </p>
            </div>
            <button onClick={onClose} className="w-full py-3 rounded-xl bg-primary-700 text-white text-sm font-medium hover:bg-primary-800 transition-all no-tap">
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between p-5 border-b border-secondary-100 dark:border-secondary-800">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-900/40 flex items-center justify-center">
                  <Ticket className="w-4 h-4 text-primary-700 dark:text-primary-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-secondary-900 dark:text-secondary-100 font-display">Book Free Tickets</h3>
                  <p className="text-[11px] text-secondary-400">{event.title}</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 no-tap">
                <X className="w-4 h-4 text-secondary-500" />
              </button>
            </div>
            <form onSubmit={submit} className="p-5 space-y-4">
              <div>
                <label className={LABEL_CLS}>Full name</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Chinedu Okafor" className={INPUT_CLS} />
              </div>
              <div>
                <label className={LABEL_CLS}>Email address (your tickets go here)</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={INPUT_CLS} />
              </div>
              <div>
                <label className={LABEL_CLS}>Phone number</label>
                <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0803 000 0000" className={INPUT_CLS} />
              </div>
              <div>
                <label className={LABEL_CLS}>Number of tickets</label>
                <select value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className={INPUT_CLS}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
              {error && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-error-50 dark:bg-error-900/30 border border-error-200 dark:border-error-800">
                  <AlertCircle className="w-4 h-4 text-error-600 dark:text-error-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-error-700 dark:text-error-300">{error}</p>
                </div>
              )}
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary-700 text-white text-sm font-medium hover:bg-primary-800 transition-all no-tap disabled:opacity-60"
              >
                {status === 'submitting' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Confirming...
                  </>
                ) : (
                  <>
                    <Ticket className="w-4 h-4" />
                    Get My Free Ticket
                  </>
                )}
              </button>
              <p className="text-[11px] text-secondary-400 text-center">
                Free event — no payment required, ever. Your PDF ticket and a calendar link arrive by email.
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export function EventFormModal({ existing, userId, onClose, onSaved }: { existing?: EventRow; userId: string; onClose: () => void; onSaved: () => void }) {
  const editing = Boolean(existing);
  const [title, setTitle] = useState(existing?.title ?? '');
  const [organizerName, setOrganizerName] = useState(existing?.organizer_name ?? '');
  const [organizerEmail, setOrganizerEmail] = useState(existing?.organizer_email ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [category, setCategory] = useState(existing?.category ?? 'Town Hall');
  const [date, setDate] = useState(existing ? splitDateTime(existing.event_date).date : '');
  const [time, setTime] = useState(existing ? splitDateTime(existing.event_date).time : '16:00');
  const [endTime, setEndTime] = useState(existing?.end_date ? splitDateTime(existing.end_date).time : '');
  const [isOnline, setIsOnline] = useState(existing?.is_online ?? false);
  const [location, setLocation] = useState(() => {
    if (!existing) return '';
    const m = existing.is_online ? /^Online \((.*)\)$/.exec(existing.location) : null;
    return m ? m[1] : existing.location;
  });
  const [capacity, setCapacity] = useState(existing?.capacity ? String(existing.capacity) : '');
  const [flyerFile, setFlyerFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !organizerName.trim() || !organizerEmail.trim() || !date) return;
    setSubmitting(true);
    setError(null);

    let flyerUrl: string | null = existing?.flyer_url ?? null;
    if (flyerFile) {
      const ext = (flyerFile.name.split('.').pop() || 'jpg').toLowerCase().replace('jpeg', 'jpg');
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('event-flyers')
        .upload(path, flyerFile, { contentType: flyerFile.type, upsert: false });
      if (uploadError) {
        setError('Your flyer could not be uploaded (max 5MB, JPG/PNG/WebP). Remove it or try a different image.');
        setSubmitting(false);
        return;
      }
      const { data: urlData } = supabase.storage.from('event-flyers').getPublicUrl(path);
      flyerUrl = urlData?.publicUrl || null;
    }

    const values = {
      title: title.trim(),
      organizer_name: organizerName.trim(),
      organizer_email: organizerEmail.trim().toLowerCase(),
      description: description.trim(),
      category,
      event_date: new Date(`${date}T${time}:00`).toISOString(),
      end_date: endTime ? new Date(`${date}T${endTime}:00`).toISOString() : null,
      location: isOnline ? `Online (${location.trim() || 'Google Meet'})` : location.trim(),
      is_online: isOnline,
      flyer_url: flyerUrl,
      capacity: capacity ? Number(capacity) : null,
    };

    const { error: saveError } = existing
      ? await supabase.from('events').update(values).eq('id', existing.id).eq('user_id', userId)
      : await supabase.from('events').insert(values);

    if (saveError) {
      setError(existing ? 'Could not save your changes. Please try again.' : 'Could not publish your event. Please check your details and try again.');
      setSubmitting(false);
      return;
    }
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-secondary-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-secondary-900 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl animate-scale-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-secondary-100 dark:border-secondary-800 sticky top-0 bg-white dark:bg-secondary-900 rounded-t-3xl">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-900/40 flex items-center justify-center">
              <Plus className="w-4 h-4 text-primary-700 dark:text-primary-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-secondary-900 dark:text-secondary-100 font-display">{editing ? 'Edit Event' : 'Create an Event'}</h3>
              <p className="text-[11px] text-secondary-400">Free ticketing for civic & community events</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 no-tap">
            <X className="w-4 h-4 text-secondary-500" />
          </button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          <div>
            <label className={LABEL_CLS}>Event title *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Ward C Town Hall on Healthcare" className={INPUT_CLS} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Organizer / organisation *</label>
              <input required value={organizerName} onChange={(e) => setOrganizerName(e.target.value)} placeholder="Your name or group" className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Contact email *</label>
              <input required type="email" value={organizerEmail} onChange={(e) => setOrganizerEmail(e.target.value)} placeholder="organiser@example.com" className={INPUT_CLS} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>About this event</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="What should attendees expect?" className={INPUT_CLS} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Date *</label>
              <input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Start time</label>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={INPUT_CLS} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>End time (optional)</label>
            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className={INPUT_CLS} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={INPUT_CLS}>
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Capacity (optional)</label>
              <input type="number" min={1} value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="e.g. 200" className={INPUT_CLS} />
            </div>
          </div>
          <div>
            <label className="flex items-center gap-2 text-xs font-semibold text-secondary-600 dark:text-secondary-300 cursor-pointer">
              <input type="checkbox" checked={isOnline} onChange={(e) => setIsOnline(e.target.checked)} className="rounded accent-primary-600" />
              This is an online event
            </label>
          </div>
          <div>
            <label className={LABEL_CLS}>{isOnline ? 'Platform (e.g. Zoom, Google Meet)' : 'Venue address'}</label>
            <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder={isOnline ? 'Google Meet' : 'e.g. Lekki Community Hall, Lagos'} className={INPUT_CLS} />
          </div>
          <div>
            <label className={LABEL_CLS}>
              <ImageIcon className="w-3 h-3 inline mr-1" />
              Event flyer / graphic (optional)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setFlyerFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-secondary-500 dark:text-secondary-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-primary-50 dark:file:bg-primary-900/40 file:text-primary-700 dark:file:text-primary-300 file:text-xs file:font-medium file:cursor-pointer cursor-pointer"
            />
            <p className="text-[10px] text-secondary-400 mt-1">JPG, PNG or WebP up to 5MB. Shown on the event card.</p>
          </div>
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-error-50 dark:bg-error-900/30 border border-error-200 dark:border-error-800">
              <AlertCircle className="w-4 h-4 text-error-600 dark:text-error-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-error-700 dark:text-error-300">{error}</p>
            </div>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary-700 text-white text-sm font-medium hover:bg-primary-800 transition-all no-tap disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {editing ? 'Saving...' : 'Publishing...'}
              </>
            ) : (
              <>
                <Megaphone className="w-4 h-4" />
                {editing ? 'Save Changes' : 'Publish Event'}
              </>
            )}
          </button>
          <p className="text-[11px] text-secondary-400 text-center">
            Your event appears publicly and attendees book free tickets with name, email and phone. You get an email for every reservation.
          </p>
        </form>
      </div>
    </div>
  );
}

export interface AttendeeRow {
  id: string;
  reference: string;
  name: string;
  email: string;
  phone: string;
  quantity: number;
  created_at: string;
}

function toCsv(rows: AttendeeRow[]): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const header = 'Reference,Name,Email,Phone,Tickets,Booked At';
  const lines = rows.map((r) => [esc(r.reference), esc(r.name), esc(r.email), esc(r.phone), r.quantity, esc(r.created_at)].join(','));
  return [header, ...lines].join('\n');
}

function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AttendeesModal({ event, onClose }: { event: EventRow; onClose: () => void }) {
  const [rows, setRows] = useState<AttendeeRow[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [emailState, setEmailState] = useState<'idle' | 'sending' | 'sent' | 'unavailable' | 'error'>('idle');

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('tickets')
        .select('id, reference, name, email, phone, quantity, created_at')
        .eq('event_id', event.id)
        .order('created_at', { ascending: true });
      if (error || !data) {
        setLoadError(true);
        setRows([]);
      } else {
        setRows(data as AttendeeRow[]);
      }
    })();
  }, [event.id]);

  const emailList = async () => {
    setEmailState('sending');
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) {
        setEmailState('error');
        return;
      }
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-attendee-list`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ eventId: event.id }),
      });
      const body = await response.json().catch(() => null) as { sent?: boolean; reason?: string } | null;
      if (response.ok && body?.sent === true) setEmailState('sent');
      else if (body?.reason === 'email provider unavailable') setEmailState('unavailable');
      else setEmailState('error');
    } catch {
      setEmailState('error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-secondary-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-secondary-900 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl animate-scale-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-secondary-100 dark:border-secondary-800 sticky top-0 bg-white dark:bg-secondary-900 rounded-t-3xl">
          <div>
            <h3 className="text-sm font-bold text-secondary-900 dark:text-secondary-100 font-display">Registered attendees</h3>
            <p className="text-[11px] text-secondary-400 truncate max-w-xs">{event.title}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 no-tap">
            <X className="w-4 h-4 text-secondary-500" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          {loadError ? (
            <p className="text-sm text-error-600 dark:text-error-400">Could not load the attendee list. Please try again.</p>
          ) : rows === null ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-primary-600" />
            </div>
          ) : rows.length === 0 ? (
            <p className="text-sm text-secondary-500 dark:text-secondary-400 text-center py-6">No bookings yet. Every reservation will appear here with the attendee's name, email and phone.</p>
          ) : (
            <div className="border border-secondary-100 dark:border-secondary-700 rounded-xl overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-secondary-50 dark:bg-secondary-800 text-secondary-500 dark:text-secondary-400">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold">Name</th>
                    <th className="text-left px-3 py-2 font-semibold">Email</th>
                    <th className="text-left px-3 py-2 font-semibold hidden sm:table-cell">Phone</th>
                    <th className="text-right px-3 py-2 font-semibold">Tickets</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-t border-secondary-50 dark:border-secondary-800 text-secondary-700 dark:text-secondary-200">
                      <td className="px-3 py-2 font-medium">{r.name}</td>
                      <td className="px-3 py-2 break-all">{r.email}</td>
                      <td className="px-3 py-2 hidden sm:table-cell">{r.phone}</td>
                      <td className="px-3 py-2 text-right">{r.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {emailState === 'sent' && (
            <p className="text-xs text-primary-700 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 rounded-xl p-3">The attendee list was emailed to {event.organizer_email}.</p>
          )}
          {emailState === 'unavailable' && (
            <p className="text-xs text-accent-800 dark:text-accent-200 bg-accent-50 dark:bg-accent-900/30 rounded-xl p-3">Email delivery is not connected yet — use "Download spreadsheet" to get the list now.</p>
          )}
          {emailState === 'error' && (
            <p className="text-xs text-error-700 dark:text-error-300 bg-error-50 dark:bg-error-900/30 rounded-xl p-3">Could not email the list right now. Please try again or use the download button.</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => rows && rows.length > 0 && downloadCsv(`attendees-${event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}.csv`, toCsv(rows))}
              disabled={!rows || rows.length === 0}
              className="flex items-center justify-center gap-2 py-3 rounded-xl bg-primary-700 text-white text-sm font-medium hover:bg-primary-800 transition-all no-tap disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Download spreadsheet
            </button>
            <button
              onClick={() => { void emailList(); }}
              disabled={!rows || rows.length === 0 || emailState === 'sending'}
              className="flex items-center justify-center gap-2 py-3 rounded-xl border border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-400 text-sm font-medium hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-all no-tap disabled:opacity-50"
            >
              {emailState === 'sending' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
              Email me the list
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
