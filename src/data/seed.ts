export type ServiceCategory =
  | 'Identity'
  | 'Passports'
  | 'Affidavits'
  | 'Education'
  | 'Business'
  | 'Road Safety'
  | 'Postal'
  | 'Civil Registry'
  | 'Health & Products';

export type PortalStatus = 'Active' | 'Self-Service' | 'Limited';

export interface ChecklistItem {
  label: string;
  required: boolean;
}

export interface ProTip {
  type: 'tip' | 'warning';
  text: string;
}

export interface CivicService {
  id: string;
  name: string;
  agency: string;
  category: ServiceCategory;
  status: PortalStatus;
  feeRange: string;
  processingTime: string;
  overview: string;
  checklist: ChecklistItem[];
  proTips: ProTip[];
  officialUrl: string;
  verifiedDomain: string;
  icon: string;
}

export type ProgramStatus = 'Open Now' | 'Closing Soon' | 'Ongoing';

export type ProgramCategory =
  | 'Grants & Loans'
  | 'Tax & Business'
  | 'Healthcare'
  | 'Housing & Skills';

export type CitizenRole =
  | 'Student'
  | 'Unemployed Youth'
  | 'SME / Business Owner'
  | 'Civil Servant'
  | 'General Citizen';

export interface Program {
  id: string;
  name: string;
  agency: string;
  status: ProgramStatus;
  categories: ProgramCategory[];
  roles: CitizenRole[];
  states: string[];
  summary: string[];
  eligibility: string[];
  officialUrl: string;
  deadline?: string;
}

export interface CommunityStory {
  id: string;
  title: string;
  author: string;
  role: string;
  excerpt: string;
  date: string;
  tags: string[];
}

export const NIGERIAN_STATES: string[] = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
  'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
  'FCT (Abuja)', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina',
  'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo',
  'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
];

export const SERVICES: CivicService[] = [
  {
    id: 'nimc',
    name: 'NIMC Self-Service Mod',
    agency: 'National Identity Management Commission',
    category: 'Identity',
    status: 'Self-Service',
    feeRange: '₦0 – ₦500',
    processingTime: '1–3 minutes (online)',
    overview:
      'Modify or correct your National Identification Number (NIN) details — such as name spelling, date of birth, phone number, or address — directly online without visiting an enrollment centre.',
    checklist: [
      { label: 'Your 11-digit NIN', required: true },
      { label: 'Registered phone number for OTP', required: true },
      { label: 'Valid email address', required: true },
      { label: 'Scanned supporting document (e.g. birth certificate for DOB change)', required: false },
    ],
    proTips: [
      { type: 'tip', text: 'You can only change your date of birth once in a lifetime. Double-check before submitting.' },
      { type: 'warning', text: 'Do not pay anyone to "fast-track" your NIN modification. The self-service portal is free for most corrections.' },
    ],
    officialUrl: 'https://selfservicemodification.nimc.gov.ng/',
    verifiedDomain: 'nimc.gov.ng',
    icon: 'CreditCard',
  },
  {
    id: 'nis',
    name: 'NIS Passport Application',
    agency: 'Nigeria Immigration Service',
    category: 'Passports',
    status: 'Active',
    feeRange: '₦26,000 – ₦70,000',
    processingTime: '2–6 weeks',
    overview:
      'Apply for a new Nigerian passport (32-page or 64-page) online, make payment, and book an enrollment appointment at your chosen passport office.',
    checklist: [
      { label: 'Valid NIN', required: true },
      { label: 'Active email address', required: true },
      { label: 'Guarantor\'s form & documents', required: true },
      { label: 'White-background passport photograph (min 600×600px)', required: true },
      { label: 'Birth certificate or age declaration', required: true },
      { label: 'Payment card (Interswitch / Mastercard / Verve)', required: true },
    ],
    proTips: [
      { type: 'tip', text: 'Book your appointment immediately after payment — slots fill up fast in Lagos and Abuja.' },
      { type: 'warning', text: 'Only use the official .gov.ng portal. Fake passport sites charge 2–3× the real fee and steal your data.' },
    ],
    officialUrl: 'https://passport.immigration.gov.ng/',
    verifiedDomain: 'immigration.gov.ng',
    icon: 'BookUser',
  },
  {
    id: 'fhc',
    name: 'FHC e-Affidavit',
    agency: 'Federal High Court',
    category: 'Affidavits',
    status: 'Self-Service',
    feeRange: '₦1,500 – ₦3,000',
    processingTime: '1–24 hours (online)',
    overview:
      'Swear a Federal High Court affidavit online for age declaration, change of name, loss of documents, or next-of-kin declarations — without visiting a court in person.',
    checklist: [
      { label: 'Valid email address', required: true },
      { label: 'Scanned passport photograph', required: true },
      { label: 'Deponent\'s personal details (full name, address, occupation)', required: true },
      { label: 'Payment card for court fee', required: true },
    ],
    proTips: [
      { type: 'warning', text: 'Unpaid e-affidavit applications expire after 72 hours. Complete payment immediately after filling the form.' },
      { type: 'tip', text: 'Print the affidavit on white A4 paper in colour for best results when submitting to other agencies.' },
    ],
    officialUrl: 'https://portal.fhc.gov.ng/',
    verifiedDomain: 'fhc.gov.ng',
    icon: 'ScrollText',
  },
  {
    id: 'fct-varms',
    name: 'FCT VARMS Land Registration',
    agency: 'Federal Capital Territory Administration',
    category: 'Affidavits',
    status: 'Active',
    feeRange: '₦5,000 – ₦150,000',
    processingTime: '2–8 weeks',
    overview:
      'Register land, verify title documents, and pay ground rent through the FCT Vehicle Administration & Registration / Land Management System.',
    checklist: [
      { label: 'Allocation letter or Certificate of Occupancy', required: true },
      { label: 'Proof of payment of allocation fees', required: true },
      { label: 'Survey plan', required: true },
      { label: 'Tax clearance certificate (3 years)', required: true },
    ],
    proTips: [
      { type: 'tip', text: 'Verify land title at the Area Council office before any private land purchase to avoid scams.' },
    ],
    officialUrl: 'https://varms.fcta.gov.ng/',
    verifiedDomain: 'fcta.gov.ng',
    icon: 'Map',
  },
  {
    id: 'waec',
    name: 'WAEC Digital Certificate',
    agency: 'West African Examinations Council',
    category: 'Education',
    status: 'Self-Service',
    feeRange: '₦7,500 – ₦15,000',
    processingTime: '1–3 hours (digital)',
    overview:
      'Request, verify, and download your WAEC result certificate online. Digital certificates are accepted by embassies and employers nationwide.',
    checklist: [
      { label: 'WAEC examination number', required: true },
      { label: 'Year and diet (May/June or Nov/Dec) of exam', required: true },
      { label: 'Valid email address', required: true },
      { label: 'Payment card', required: true },
    ],
    proTips: [
      { type: 'tip', text: 'The digital certificate carries a QR verification code — employers can scan it to confirm authenticity instantly.' },
      { type: 'warning', text: 'WAEC will never ask for your card PIN or OTP. Report any such request immediately.' },
    ],
    officialUrl: 'https://certificate.waec.ng/',
    verifiedDomain: 'waec.ng',
    icon: 'GraduationCap',
  },
  {
    id: 'jamb',
    name: 'JAMB e-Facility',
    agency: 'Joint Admissions and Matriculation Board',
    category: 'Education',
    status: 'Active',
    feeRange: '₦500 – ₦5,000',
    processingTime: 'Instant – 24 hours',
    overview:
      'Check JAMB results, print admission letters, upload O\'Level results, do change of course/institution, and access your CAPS dashboard — all in one portal.',
    checklist: [
      { label: 'JAMB registration number', required: true },
      { label: 'Email address used for JAMB registration', required: true },
      { label: 'Profile password (sent via SMS during registration)', required: true },
    ],
    proTips: [
      { type: 'tip', text: 'Upload your O\'Level results on the portal before the deadline or your admission may be forfeited.' },
      { type: 'warning', text: 'Change of institution/course has a fee per transaction. Confirm your new choice before paying.' },
    ],
    officialUrl: 'https://efacility.jamb.gov.ng/',
    verifiedDomain: 'jamb.gov.ng',
    icon: 'School',
  },
  {
    id: 'nelfund',
    name: 'NELFUND Student Loan',
    agency: 'Nigerian Education Loan Fund',
    category: 'Education',
    status: 'Active',
    feeRange: '₦0 (interest-free loan)',
    processingTime: '2–4 weeks',
    overview:
      'Apply for an interest-free federal student loan to cover tuition and institutional charges. Loans are repaid after graduation once you earn above the minimum wage.',
    checklist: [
      { label: 'Valid NIN', required: true },
      { label: 'JAMB admission letter', required: true },
      { label: 'Student ID or admission letter from institution', required: true },
      { label: 'BVN (Bank Verification Number)', required: true },
      { label: 'Active bank account', required: true },
    ],
    proTips: [
      { type: 'tip', text: 'Ensure your BVN details match your NIN exactly — mismatches cause automatic rejection.' },
      { type: 'warning', text: 'NELFUND will never ask for an upfront "processing fee." The application is 100% free.' },
    ],
    officialUrl: 'https://nelfund.gov.ng/',
    verifiedDomain: 'nelfund.gov.ng',
    icon: 'HandCoins',
  },
  {
    id: 'cac',
    name: 'CAC Business Registration',
    agency: 'Corporate Affairs Commission',
    category: 'Business',
    status: 'Self-Service',
    feeRange: '₦5,500 – ₦25,000',
    processingTime: '1–5 business days',
    overview:
      'Register a business name, limited liability company (LLC), or incorporated trustee online. Search name availability, submit documents, and download your certificate digitally.',
    checklist: [
      { label: 'Two proposed business names', required: true },
      { label: 'Proprietors\' valid IDs (NIN or voter\'s card)', required: true },
      { label: 'Registered address details', required: true },
      { label: 'Nature of business / objectives', required: true },
      { label: 'Payment card', required: true },
    ],
    proTips: [
      { type: 'tip', text: 'Use the name search tool first to avoid wasting money on a rejected name. Common words like "Nigeria" require special consent.' },
      { type: 'warning', text: 'Avoid agents who charge ₦50,000+ for registration. The CAC portal is designed for self-service.' },
    ],
    officialUrl: 'https://pre.cac.gov.ng/',
    verifiedDomain: 'cac.gov.ng',
    icon: 'Building2',
  },
  {
    id: 'frsc',
    name: 'FRSC License & Plate Registration',
    agency: 'Federal Road Safety Corps',
    category: 'Road Safety',
    status: 'Active',
    feeRange: '₦6,350 – ₦15,000',
    processingTime: '2–4 weeks',
    overview:
      'Apply for a new driver\'s licence, renew an expired one, or register / revalidate your vehicle number plate online through the FRSC portal.',
    checklist: [
      { label: 'Valid NIN', required: true },
      { label: 'Driving school certificate (for new applicants)', required: true },
      { label: 'Vehicle particulars (for plate registration)', required: true },
      { label: 'Blood group information', required: true },
      { label: 'Payment card', required: true },
    ],
    proTips: [
      { type: 'tip', text: 'You can download a temporary driving licence PDF immediately after biometric capture — valid for 60 days.' },
      { type: 'warning', text: 'Licence renewals can be done up to 3 months before expiry. Don\'t wait until it lapses.' },
    ],
    officialUrl: 'https://nvis.frsc.gov.ng/',
    verifiedDomain: 'frsc.gov.ng',
    icon: 'Car',
  },
  {
    id: 'nipost',
    name: 'NIPOST Tracking & Address',
    agency: 'Nigerian Postal Service',
    category: 'Postal',
    status: 'Active',
    feeRange: '₦200 – ₦2,500',
    processingTime: 'Instant tracking',
    overview:
      'Track parcels and registered mail, verify your postcode, and apply for a P.O. Box through the NIPOST online portal.',
    checklist: [
      { label: 'Tracking number (for parcel tracking)', required: false },
      { label: 'Valid home address with postcode', required: true },
      { label: 'Valid email address', required: true },
    ],
    proTips: [
      { type: 'tip', text: 'Your NIPOST postcode is required for CAC business registration and some visa applications. Find yours on the portal.' },
    ],
    officialUrl: 'https://nipost.gov.ng/',
    verifiedDomain: 'nipost.gov.ng',
    icon: 'Package',
  },
  {
    id: 'nafdac',
    name: 'NAFDAC Product Registration (NAPAMS)',
    agency: 'National Agency for Food and Drug Administration and Control',
    category: 'Health & Products',
    status: 'Active',
    feeRange: '₦15,000 – ₦500,000+',
    processingTime: '2–6 months (varies by product)',
    overview:
      'Verify whether a food, drug, cosmetic, medical device or packaged water product is genuinely registered with NAFDAC before you buy or distribute it — the fastest way to spot fake and substandard products. Businesses can also use the same NAPAMS portal to register their products for sale in Nigeria: submit applications, pay fees, respond to queries, and download the certificate online.',
    checklist: [
      { label: 'CAC certificate of incorporation', required: true },
      { label: 'Tax Identification Number (TIN)', required: true },
      { label: 'Product label, formulation & pack sizes', required: true },
      { label: 'Manufacturer\'s details and GMP/facility documents', required: true },
      { label: 'Payment card or bank transfer for processing fees', required: true },
    ],
    proTips: [
      { type: 'tip', text: 'Check if your product is already registered on the NAFDAC Greenbook (greenbook.nafdac.gov.ng) before applying — duplicate applications are rejected.' },
      { type: 'warning', text: 'Facility inspection is mandatory before registration is granted. Prepare your production space to GMP standards before you apply.' },
    ],
    officialUrl: 'https://registration.nafdac.gov.ng/',
    verifiedDomain: 'nafdac.gov.ng',
    icon: 'ShieldPlus',
  },
  {
    id: 'npc-vitalreg',
    name: 'NPC Birth & Death Registration (VitalReg)',
    agency: 'National Population Commission',
    category: 'Civil Registry',
    status: 'Self-Service',
    feeRange: '₦0 – ₦5,000',
    processingTime: 'Instant – 48 hours',
    overview:
      'Register births and deaths, verify an existing birth certificate, or print an attested copy through the National Population Commission\'s VitalReg self-service portal.',
    checklist: [
      { label: 'Child\'s details (name, date and place of birth)', required: true },
      { label: 'Parents\' details and NINs (for birth registration)', required: true },
      { label: 'Deceased\'s details and medical certificate of cause of death (for death registration)', required: false },
      { label: 'Valid email address and phone number', required: true },
    ],
    proTips: [
      { type: 'tip', text: 'Birth registration is free within the first 60 days (0–59 days) of a child\'s birth at NPC centres.' },
      { type: 'warning', text: 'The VitalReg portal is vitalreg-selfservice.nationalpopulation.gov.ng — beware of fake birth certificate sites charging for "express" registration.' },
    ],
    officialUrl: 'https://vitalreg-selfservice.nationalpopulation.gov.ng/login',
    verifiedDomain: 'nationalpopulation.gov.ng',
    icon: 'Baby',
  },
];

export const PROGRAMS: Program[] = [
  {
    id: 'nelfund-loan',
    name: 'NELFUND Student Loan',
    agency: 'Nigerian Education Loan Fund',
    status: 'Open Now',
    categories: ['Grants & Loans'],
    roles: ['Student'],
    states: NIGERIAN_STATES,
    summary: [
      'Interest-free federal loan covering full tuition at any public university, polytechnic, or college of education.',
      'No repayment until you graduate and start earning above the national minimum wage.',
      'Applications are entirely online — no guarantor required.',
    ],
    eligibility: [
      'Must be a student in a public tertiary institution (federal or state)',
      'Must have a valid NIN and BVN',
      'Must have JAMB admission letter',
      'Must not have previous student loan defaults',
    ],
    officialUrl: 'https://nelfund.gov.ng/',
    deadline: 'Rolling intake — apply anytime during the academic session.',
  },
  {
    id: 'smedan-grant',
    name: 'SMEDAN Conditional Grant',
    agency: 'Small and Medium Enterprises Development Agency',
    status: 'Closing Soon',
    categories: ['Grants & Loans', 'Tax & Business'],
    roles: ['SME / Business Owner', 'Unemployed Youth'],
    states: NIGERIAN_STATES,
    summary: [
      'Non-repayable grants of ₦150,000 – ₦500,000 for registered micro and small businesses.',
      'Includes free business formalisation (CAC registration) and capacity-building training.',
      'Targeted at nano and micro enterprises in agriculture, retail, and services.',
    ],
    eligibility: [
      'Business must be CAC-registered or willing to register through the programme',
      'Business must have 1–10 employees',
      'Annual turnover below ₦10 million',
      'Owner must be 18 years or older with valid NIN',
    ],
    officialUrl: 'https://smedan.gov.ng/',
    deadline: '15 December 2026',
  },
  {
    id: 'consumer-credit',
    name: 'Consumer Credit Scheme',
    agency: 'Federal Ministry of Finance',
    status: 'Ongoing',
    categories: ['Grants & Loans'],
    roles: ['General Citizen', 'Civil Servant', 'SME / Business Owner'],
    states: NIGERIAN_STATES,
    summary: [
      'Access low-interest consumer credit for household appliances, vehicles, and personal needs through approved financial institutions.',
      'Credit scores are built through your NIN and BVN — no collateral needed for amounts under ₦500,000.',
      'Civil servants can opt for salary-deduction repayment plans.',
    ],
    eligibility: [
      'Must have a valid NIN and BVN',
      'Must have a verifiable source of income',
      'Must be 18 years or older',
      'Civil servants must obtain a pay-slips or retirement confirmation letter',
    ],
    officialUrl: 'https://consumercredit.gov.ng/',
  },
  {
    id: 'hafso-housing',
    name: 'Renewed Hope Housing Programme',
    agency: 'Federal Ministry of Housing & Urban Development',
    status: 'Ongoing',
    categories: ['Housing & Skills'],
    roles: ['General Citizen', 'Civil Servant', 'SME / Business Owner'],
    states: NIGERIAN_STATES,
    summary: [
      'Affordable homeownership through single-digit mortgage loans and rent-to-own schemes.',
      'Units available in all 36 states + FCT, from 1-bedroom to 3-bedroom configurations.',
      'Monthly payments from ₦40,000 with 30-year mortgage terms.',
    ],
    eligibility: [
      'Must be 18+ with valid NIN',
      'Must have verifiable income (formal or informal)',
      'Must not currently own a government-subsidised home',
      'Must provide 2 guarantors',
    ],
    officialUrl: 'https://fhb.gov.ng/',
  },
  {
    id: 'nyscp-skills',
    name: 'N-Power / National Skills Programme',
    agency: 'Federal Ministry of Humanitarian Affairs',
    status: 'Open Now',
    categories: ['Housing & Skills'],
    roles: ['Unemployed Youth', 'Student'],
    states: NIGERIAN_STATES,
    summary: [
      'Monthly stipend of ₦30,000 – ₦50,000 for 12–24 months while you learn in-demand digital, technical, or agricultural skills.',
      'Graduates are matched with employers or supported to start micro-businesses.',
      'No application fee — selection is merit-based via online assessment.',
    ],
    eligibility: [
      'Must be 18–35 years old',
      'Must have a minimum of SSCE / O\'Level',
      'Must have a valid NIN and BVN',
      'Must not be in full-time employment at time of application',
    ],
    officialUrl: 'https://npower.fmhds.gov.ng/',
    deadline: '30 November 2026',
  },
];

export const COMMUNITY_STORIES: CommunityStory[] = [
  {
    id: 'story-1',
    title: 'How I registered my business with CAC in 3 days — without an agent',
    author: 'Aisha Bello',
    role: 'SME Owner, Kaduna',
    excerpt:
      'I was told it would cost ₦80,000 and take two months. The GovernNext checklist showed me the exact steps, and I paid ₦12,000 total on the CAC portal. Certificate arrived in 72 hours.',
    date: '2026-11-10',
    tags: ['Business', 'CAC'],
  },
  {
    id: 'story-2',
    title: 'My NELFUND loan was rejected twice — here\'s what I fixed',
    author: 'Emeka Okafor',
    role: '200-Level Student, UNN',
    excerpt:
      'The third time, I discovered my BVN phone number didn\'t match my NIN. One visit to my bank fixed it, and my loan was approved within a week. Don\'t skip the document verification step!',
    date: '2026-11-15',
    tags: ['Education', 'NELFUND'],
  },
  {
    id: 'story-3',
    title: 'I almost lost ₦40,000 to a fake passport agent',
    author: 'Fatima Musa',
    role: 'Civil Servant, Sokoto',
    excerpt:
      'Someone on Facebook offered to "process my passport fast" for ₦120,000. GovernNext\'s verified link showed the real fee was ₦26,000. I applied myself and got it in two weeks.',
    date: '2026-10-28',
    tags: ['Passports', 'Scam Alert'],
  },
];
