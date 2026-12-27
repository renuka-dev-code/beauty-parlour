export const STUDIO_INFO = {
  name: 'Glamour Glow Beauty Studio',
  shortName: 'Glamour Glow',
  tagline: 'Enhance Your Beauty, Embrace Your Confidence',
  phone: '+1 (555) 284-9100',
  email: 'hello@glamourglowstudio.com',
  address: '248 Rosemont Avenue, Suite 12, Beverly Gardens',
  hours: [
    { days: 'Tuesday – Friday', time: '9:30 AM – 8:00 PM' },
    { days: 'Saturday – Sunday', time: '9:00 AM – 7:00 PM' },
    { days: 'Monday', time: 'By Private Bridal Appointment' },
  ],
};

export const SERVICE_CATEGORIES = ['All', 'Hair', 'Makeup', 'Skincare', 'Nails'];

export const SALON_SERVICES = [
  {
    id: 'hair-silk-blowout',
    category: 'Hair',
    title: 'Silk Blowout & Botanical Hair Spa',
    duration: '75 mins',
    price: '$85',
    badge: 'Most Popular',
    imageKey: 'hair',
    description:
      'Deep-nourishing keratin & rosehip oil ritual followed by our signature bouncy silk blowout for mirror-like shine.',
  },
  {
    id: 'bridal-soft-glam',
    category: 'Makeup',
    title: 'Bridal & Soft-Glam Makeup Artistry',
    duration: '90 mins',
    price: '$145',
    badge: 'Signature',
    imageKey: 'makeup',
    description:
      'Luminous, photo-ready airbrush complexion, rose-gold shimmer eyes, and custom lash styling tailored to your features.',
  },
  {
    id: 'rose-quartz-facial',
    category: 'Skincare',
    title: 'Rose Quartz Radiance Facial',
    duration: '60 mins',
    price: '$110',
    badge: 'Glow Ritual',
    imageKey: 'facial',
    description:
      'Lymphatic rose-quartz sculpting massage, gentle enzyme polish, and hyaluronic peptide infusion for lit-from-within skin.',
  },
  {
    id: 'rosegold-gel-manicure',
    category: 'Nails',
    title: 'Rose-Gold Chrome & Gel Manicure',
    duration: '55 mins',
    price: '$65',
    badge: 'Trending',
    imageKey: 'nails',
    description:
      'Precision Russian cuticle care, strengthening builder gel in sheer blush, and delicate hand-painted rose-gold foil accents.',
  },
];

export const STUDIO_PILLARS = [
  {
    title: 'Bespoke Beauty Consultations',
    description:
      'Every appointment begins with an unhurried skin, tone, and style assessment tailored exclusively to you.',
  },
  {
    title: 'Clean, Cruelty-Free Luxury',
    description:
      'We curate salon-grade botanical formulas free from harsh sulfates, parabens, and unnecessary irritants.',
  },
  {
    title: 'Hospital-Grade Hygiene',
    description:
      'Sterilized tools, single-use spa linens, and serene private treatment suites for total peace of mind.',
  },
];

export const TESTIMONIALS = [
  {
    name: 'Sophia Bennett',
    service: 'Bridal & Soft-Glam Makeup',
    quote:
      'From the moment I stepped into the rose-lit studio, I felt pampered. My bridal glow lasted 14 hours and looked effortless in every photo.',
  },
  {
    name: 'Amara Patel',
    service: 'Rose Quartz Radiance Facial',
    quote:
      'The calmest 60 minutes of my month. My skin looked noticeably brighter and hydrated immediately after my facial.',
  },
  {
    name: 'Elena Morales',
    service: 'Silk Blowout & Gel Manicure',
    quote:
      'Booking my slot took seconds, the stylists actually listen, and the blush rose-gold manicure stayed flawless for three weeks.',
  },
];

export const STYLISTS = [
  'Any Available Artist',
  'Camille Laurent — Master Makeup Artist',
  'Nadia Kapoor — Senior Hair Stylist',
  'Claire Vance — Holistic Aesthetician',
  'Maya Lin — Nail Art Director',
];

export const TIME_SLOTS = [
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:30 PM',
  '03:00 PM',
  '04:30 PM',
  '06:00 PM',
  '07:30 PM',
];
