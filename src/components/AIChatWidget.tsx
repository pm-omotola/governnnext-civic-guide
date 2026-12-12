import { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  Sparkles,
  ShieldCheck,
  Bot,
  User,
  ExternalLink,
  ChevronUp,
} from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  links?: string[];
}

const SUGGESTED_PROMPTS = [
  'How do I get an e-affidavit online?',
  'Who qualifies for the NELFUND student loan?',
  'How do I modify my NIN details?',
  'How much does a passport cost?',
];

const KNOWLEDGE_BASE: { keywords: string[]; answer: string; links?: string[] }[] = [
  {
    keywords: ['affidavit', 'e-affidavit', 'federal high court', 'fhc', 'swear'],
    answer:
      'Getting an e-affidavit online is straightforward:\n\n1. Visit the Federal High Court e-affidavit portal (link below).\n2. Create an account or sign in.\n3. Fill in the affidavit type (age declaration, change of name, loss of document, etc.) and your personal details.\n4. Upload your passport photograph.\n5. Pay the court fee (about ₦1,500).\n6. Download and print your affidavit.\n\nImportant: Unpaid applications expire after 72 hours, so pay immediately after filling the form.',
    links: ['https://portal.fhc.gov.ng/']
  },
  {
    keywords: ['nelfund', 'student loan', 'loan', 'tuition'],
    answer:
      'You qualify for the NELFUND Student Loan if:\n\n- You are a student at a public tertiary institution (federal or state)\n- You have a valid NIN and BVN\n- You have a JAMB admission letter\n- You have no previous loan defaults\n\nThe loan is interest-free and you only start repaying after graduation once you earn above the minimum wage. No guarantor needed. Apply at the NELFUND portal below.',
    links: ['https://nelfund.gov.ng/'],
  },
  {
    keywords: ['nin', 'modify', 'correction', 'change name', 'change of name', 'nimc'],
    answer:
      'To modify your NIN details online:\n\n1. Go to the NIMC Self-Service Modification portal.\n2. Enter your 11-digit NIN.\n3. An OTP will be sent to your registered phone number.\n4. Select what you want to change (name, date of birth, phone, address).\n5. Make the changes and submit.\n\nMost corrections are free. Note: You can only change your date of birth once in a lifetime.',
    links: ['https://selfservicemodification.nimc.gov.ng/'],
  },
  {
    keywords: ['passport', 'immigration', 'nis', 'travel document'],
    answer:
      'To apply for a Nigerian passport:\n\n1. Visit the NIS passport portal (link below).\n2. Create an account and fill in your details.\n3. Pay the fee: ₦26,000 (32-page, 5 years) or ₦37,000 (64-page, 5 years).\n4. Book an enrollment appointment at your chosen passport office.\n5. Go to the appointment with your NIN, guarantor\'s form, birth certificate, and white-background photo.\n\nWarning: Only use the official portal. Fake sites charge 2-3x more.',
    links: ['https://passport.immigration.gov.ng/'],
  },
  {
    keywords: ['cac', 'business', 'register', 'company', 'llc', 'incorporate'],
    answer:
      'To register a business with CAC online:\n\n1. Go to the CAC pre-registration portal.\n2. Search for your preferred business name (have 2 options ready).\n3. Pay the name search fee (~₦500).\n4. Once approved, complete the registration form with proprietors\' details.\n5. Pay the registration fee: ₦5,500 (business name) or ₦15,000+ (LLC).\n6. Download your certificate.\n\nNo agent needed — the portal is designed for self-service. Avoid anyone charging ₦50,000+.',
    links: ['https://pre.cac.gov.ng/'],
  },
  {
    keywords: ['waec', 'certificate', 'result', 'exam'],
    answer:
      'To get your WAEC digital certificate:\n\n1. Visit the WAEC certificate portal.\n2. Enter your examination number, year, and diet.\n3. Pay the fee (about ₦7,500).\n4. Download your digital certificate with QR verification code.\n\nThe digital certificate is accepted by embassies and employers nationwide.',
    links: ['https://certificate.waec.ng/'],
  },
  {
    keywords: ['frsc', 'driving licence', 'driver', 'license', 'number plate', 'vehicle'],
    answer:
      'For FRSC driver\'s licence or vehicle plate registration:\n\n1. Visit the NVIS portal.\n2. Enter your NIN and personal details.\n3. Pay the applicable fee (₦6,350 - ₦15,000 for licences).\n4. Book a biometric capture appointment.\n5. Visit the capture centre on your appointment date.\n\nNew applicants need a driving school certificate first.',
    links: ['https://nvis.frsc.gov.ng/'],
  },
  {
    keywords: ['grant', 'smedan', 'free money', 'fund', 'sme'],
    answer:
      'Active federal grant and loan programs include:\n\n- NELFUND Student Loan (interest-free, for students in public institutions)\n- SMEDAN Conditional Grant (₦150,000 - ₦500,000 for micro businesses, closing soon!)\n- Consumer Credit Scheme (low-interest credit for all citizens)\n- N-Power / National Skills Programme (stipend + skills training for youth)\n\nVisit the Programs & Policies page to check your eligibility with the 3-question quiz.',
  },
  {
    keywords: ['scam', 'fake', 'fraud', 'agent', 'tout'],
    answer:
      'To avoid scams:\n\n1. Only use websites ending in .gov.ng for government services.\n2. GovernNext only links to verified official domains.\n3. Never pay anyone an "upfront fee" to fast-track your application.\n4. Government portals never ask for your card PIN or OTP.\n5. If someone offers to "process" your passport, NIN, or CAC for a huge fee, they are likely a scammer.\n\nWhen in doubt, use the "Prepare & Apply" flow on GovernNext to see the verified official link.',
  },
];

function findAnswer(query: string): { text: string; links?: string[] } {
  const q = query.toLowerCase();
  let bestMatch: (typeof KNOWLEDGE_BASE)[0] | null = null;
  let bestScore = 0;

  for (const entry of KNOWLEDGE_BASE) {
    let score = 0;
    for (const keyword of entry.keywords) {
      if (q.includes(keyword)) {
        score += keyword.length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }

  if (bestMatch && bestScore > 0) {
    return { text: bestMatch.answer, links: bestMatch.links };
  }

  return {
    text:
      "I'm here to help with Nigerian government services and policies. I can answer questions about:\n\n- NIN enrollment and modification\n- Passport applications\n- e-Affidavits\n- WAEC and JAMB\n- CAC business registration\n- NELFUND student loans\n- SMEDAN grants\n- FRSC driver's licence\n- And more...\n\nTry one of the suggested questions below, or ask in your own words.",
  };
}

interface AIChatWidgetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AIChatWidget({ isOpen, onClose }: AIChatWidgetProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! I\'m Ask GovernNext — your civic co-pilot. I can help you understand government services, programs, and policies in plain English (or Pidgin). What would you like to know?',
    },
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [showPrompts, setShowPrompts] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, thinking]);

  const send = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Date.now() + '-u', role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setShowPrompts(false);
    setThinking(true);

    setTimeout(() => {
      const result = findAnswer(text);
      const assistantMsg: Message = {
        id: Date.now() + '-a',
        role: 'assistant',
        text: result.text,
        links: result.links,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setThinking(false);
    }, 800 + Math.random() * 600);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-secondary-900/40 backdrop-blur-sm animate-fade-in" onClick={onClose} />

      {/* Chat window */}
      <div className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col h-[85vh] sm:h-[600px] max-h-[85vh] animate-fade-in-up overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary-800 to-primary-700 text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold font-display flex items-center gap-2">
                Ask GovernNext
                <span className="w-2 h-2 rounded-full bg-accent-400 animate-pulse-soft" />
              </h2>
              <p className="text-[10px] text-primary-100">Plain-English civic assistant</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 no-tap">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-secondary-50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4 text-primary-700" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-primary-700 text-white rounded-tr-sm'
                    : 'bg-white text-secondary-700 border border-secondary-100 rounded-tl-sm'
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>
                {msg.links && msg.links.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-secondary-100 space-y-2">
                    {msg.links.map((link, i) => (
                      <a
                        key={i}
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-xs font-medium text-primary-700 hover:text-primary-800 no-tap"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate">{link}</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-lg bg-secondary-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User className="w-4 h-4 text-secondary-600" />
                </div>
              )}
            </div>
          ))}

          {thinking && (
            <div className="flex gap-2.5 justify-start">
              <div className="w-7 h-7 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4 text-primary-700" />
              </div>
              <div className="bg-white rounded-2xl rounded-tl-sm border border-secondary-100 px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse-soft" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse-soft" style={{ animationDelay: '300ms' }} />
                  <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse-soft" style={{ animationDelay: '600ms' }} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Suggested prompts */}
        {showPrompts && messages.length <= 1 && (
          <div className="px-4 pb-2 bg-secondary-50">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-secondary-400 mb-2">Suggested questions</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => send(prompt)}
                  className="text-xs font-medium px-3 py-2 rounded-full bg-white border border-secondary-200 text-secondary-700 hover:border-primary-300 hover:text-primary-700 transition-all no-tap"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="px-4 py-3 bg-white border-t border-secondary-100">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send(input)}
              placeholder="Ask anything about government services..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-secondary-50 border border-secondary-200 text-sm placeholder:text-secondary-400 focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
            />
            <button
              onClick={() => send(input)}
              disabled={!input.trim() || thinking}
              className="w-10 h-10 rounded-xl bg-primary-700 text-white flex items-center justify-center hover:bg-primary-800 transition-all no-tap disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[10px] text-secondary-400 text-center mt-2">
            GovernNext provides general civic guidance, not legal advice. Always confirm on official .gov.ng portals.
          </p>
        </div>
      </div>
    </div>
  );
}
