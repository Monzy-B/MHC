import type { DestinationPhoto } from './destination-guides';

export const umrahPath = '/services/umrah-packages';

export const umrahInclusions = ['Visa', 'Hotel', 'Transport', 'Ziyarat', 'Umrah guide', 'Shuttle service'] as const;

export const umrahDescription = 'Umrah is a journey of the heart. At MH Consultancy, we take care of the arrangements so you can give your full attention to your worship, your reflection and your time in the holy cities. Our team in Doha guides you from your first question to the day you set off.';

type UmrahPackage = {
  slug: string;
  title: string;
  headline: string;
  price: number;
  summary: string;
  intro: string;
  audience: readonly string[];
  reserveLabel: string;
  card: DestinationPhoto;
  photo: DestinationPhoto;
};

export const umrahPackages: readonly UmrahPackage[] = [
  {
    slug: '5-days',
    title: 'Umrah 5 Days Package',
    headline: 'Umrah in 5 days: short on time, full of meaning',
    price: 1149,
    summary: 'For busy schedules and a focused trip.',
    intro: 'Few days, deep purpose. Our 5-day package is made for pilgrims who want to perform Umrah with ease and focus, without long time away from work or family. Everything is arranged, so your days go to what matters most.',
    audience: [
      'First-time pilgrims who want a gentle start',
      'Working professionals with limited leave',
      'Families on a short break',
    ],
    reserveLabel: 'Reserve your 5-day Umrah on WhatsApp',
    card: {
      src: '/assets/umrah/prayer-at-the-kaaba.webp',
      alt: 'Pilgrims gathered in prayer around the Kaaba',
      location: 'The Kaaba, Makkah',
    },
    photo: {
      src: '/assets/umrah/grand-mosque-day.webp',
      alt: 'Worshippers gathered around the Kaaba in the courtyard of the Grand Mosque',
      location: 'Masjid al-Haram, Makkah',
    },
  },
  {
    slug: '7-days',
    title: 'Umrah 7 Days Package',
    headline: 'Umrah in 7 days: the perfect balance',
    price: 1249,
    summary: 'For a calm, balanced pace.',
    intro: 'A full week gives you room to breathe. Our 7-day package lets you perform Umrah without rushing, rest properly between your acts of worship, and spend meaningful time in the holy cities.',
    audience: [
      'Pilgrims who want a calm pace',
      'Families and couples travelling together',
      'Anyone who wants a little more time for prayer and visits',
    ],
    reserveLabel: 'Reserve your 7-day Umrah on WhatsApp',
    card: {
      src: '/assets/umrah/grand-mosque-arches.webp',
      alt: 'Illuminated arches and minarets at the Grand Mosque after dark',
      location: 'Masjid al-Haram, Makkah',
    },
    photo: {
      src: '/assets/umrah/kaaba-at-night.webp',
      alt: 'The Kaaba and the illuminated Grand Mosque courtyard at night',
      location: 'The Kaaba, Makkah',
    },
  },
  {
    slug: '10-days',
    title: 'Umrah 10 Days Package',
    headline: 'Umrah in 10 days: a journey without rush',
    price: 1349,
    summary: 'For a deeper, unhurried experience.',
    intro: 'When you have the time, give your journey the space it deserves. Our 10-day package lets you slow down, pray in peace, visit the holy sites with a calm heart, and return home feeling renewed.',
    audience: [
      'Pilgrims who want a deeper, more reflective experience',
      'Older travellers who prefer a gentle pace',
      'Anyone who wants the most time for worship and visits',
    ],
    reserveLabel: 'Reserve your 10-day Umrah on WhatsApp',
    card: {
      src: '/assets/umrah/prophets-mosque-sunset.webp',
      alt: 'The courtyard and umbrellas of the Prophet’s Mosque at sunset',
      location: 'Al-Masjid an-Nabawi, Madinah',
    },
    photo: {
      src: '/assets/umrah/prophets-mosque-courtyard.webp',
      alt: 'The open courtyard and green dome of the Prophet’s Mosque in daylight',
      location: 'Al-Masjid an-Nabawi, Madinah',
    },
  },
];

const priceFormat = new Intl.NumberFormat('en-QA');

export function formatUmrahPrice(price: number) {
  return `QAR ${priceFormat.format(price)}`;
}

export function umrahWhatsAppLink(message: string) {
  return `https://wa.me/97450326523?text=${encodeURIComponent(message)}`;
}
