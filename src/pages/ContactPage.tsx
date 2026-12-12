import { useState } from 'react';
import { Mail, Send, Loader2, CheckCircle2, AlertCircle, MessageSquare, MapPin, Clock } from 'lucide-react';

const TEAM_EMAIL = 'team.governnext@gmail.com';

type Status = 'form' | 'submitting' | 'done';

export function ContactPage() {
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>('form');
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !subject.trim() || !message.trim()) return;
    setStatus('submitting');
    setError(null);

    try {
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-contact-message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ senderEmail: email.trim(), subject: subject.trim(), message: message.trim() }),
      });
      if (!res.ok) throw new Error('send failed');
      setStatus('done');
    } catch {
      setError('Your message could not be sent right now. Please try again or email us directly.');
      setStatus('form');
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-900 dark:text-secondary-100 placeholder:text-secondary-400 focus:ring-2 focus:ring-primary-400 outline-none';
  const labelCls = 'text-xs font-semibold text-secondary-600 dark:text-secondary-300 mb-1.5 block';

  return (
    <div className="min-h-screen pt-16">
      <div className="bg-gradient-to-br from-primary-800 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          <h1 className="text-2xl md:text-4xl font-bold font-display mb-3">Contact Us</h1>
          <p className="text-sm md:text-base text-primary-100 max-w-2xl leading-relaxed">
            Questions, feedback, partnership ideas or a story to share? Send the GovernNext team a message — we read every one.
          </p>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 p-6 md:p-8">
              {status === 'done' ? (
                <div className="text-center py-10">
                  <div className="w-16 h-16 rounded-full bg-success-100 dark:bg-success-900/40 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-success-600 dark:text-success-400" />
                  </div>
                  <h2 className="text-lg font-bold text-secondary-900 dark:text-secondary-100 font-display mb-2">Message sent</h2>
                  <p className="text-sm text-secondary-500 dark:text-secondary-400 max-w-md mx-auto mb-6">
                    Thank you for reaching out. The GovernNext team will get back to you at <strong>{email.trim()}</strong> as soon as we can.
                  </p>
                  <button
                    onClick={() => {
                      setEmail('');
                      setSubject('');
                      setMessage('');
                      setStatus('form');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-primary-700 text-white text-sm font-medium hover:bg-primary-800 transition-all no-tap"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-5">
                  <div className="flex items-center gap-2 mb-1">
                    <MessageSquare className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    <h2 className="text-lg font-bold text-secondary-900 dark:text-secondary-100 font-display">Send us a message</h2>
                  </div>
                  <div>
                    <label className={labelCls}>Your email address *</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Subject *</label>
                    <input
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Feedback on the voter guide"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Your message *</label>
                    <textarea
                      required
                      rows={7}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your message here..."
                      className={`${inputCls} resize-y`}
                    />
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
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary-700 text-white text-sm font-medium hover:bg-primary-800 transition-all no-tap disabled:opacity-60"
                  >
                    {status === 'submitting' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Send message
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 p-6">
              <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/40 flex items-center justify-center mb-4">
                <Mail className="w-5 h-5 text-primary-700 dark:text-primary-400" />
              </div>
              <h3 className="text-sm font-bold text-secondary-900 dark:text-secondary-100 font-display mb-1">Email us directly</h3>
              <a href={`mailto:${TEAM_EMAIL}`} className="text-sm text-primary-700 dark:text-primary-400 hover:underline break-all">
                {TEAM_EMAIL}
              </a>
            </div>
            <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 p-6">
              <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/40 flex items-center justify-center mb-4">
                <MapPin className="w-5 h-5 text-primary-700 dark:text-primary-400" />
              </div>
              <h3 className="text-sm font-bold text-secondary-900 dark:text-secondary-100 font-display mb-1">Where we work</h3>
              <p className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                GovernNext is a Nigerian civic initiative helping citizens find government services, stay informed and take part in active civic life.
              </p>
            </div>
            <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 p-6">
              <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/40 flex items-center justify-center mb-4">
                <Clock className="w-5 h-5 text-primary-700 dark:text-primary-400" />
              </div>
              <h3 className="text-sm font-bold text-secondary-900 dark:text-secondary-100 font-display mb-1">Response time</h3>
              <p className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                We usually reply within 2 working days. For urgent election or PVC questions, use the INEC portal linked on our Services page.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
