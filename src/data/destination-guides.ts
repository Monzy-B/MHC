export type DestinationPhoto = {
  src: string;
  alt: string;
  location: string;
  position?: string;
};

type DestinationGuide = {
  photo: DestinationPhoto;
  cardPhoto: Pick<DestinationPhoto, 'src' | 'alt'>;
  whyHeading: string;
  whyVisit: string;
  work: string;
  visit: string;
  workSource: string;
  visitSource: string;
};

const guides: Record<string, DestinationGuide | undefined> = {
  turkey: {
    cardPhoto: {
      src: '/assets/destinations/card-ephesus.webp',
      alt: 'The illuminated Library of Celsus at dusk in Ephesus, Türkiye',
    },
    photo: {
      src: '/assets/destinations/turkey.webp',
      alt: 'Ortaköy Mosque and the 15 July Martyrs Bridge on Istanbul’s Bosphorus waterfront',
      location: 'İstanbul, Türkiye',
      position: 'center 63%',
    },
    whyHeading: 'Why visit Türkiye?',
    whyVisit: 'Start in İstanbul with a Bosphorus ferry, the old city and its markets. For a different pace, spend a few days among Cappadocia’s rock formations or follow the Mediterranean coast for seaside towns and ancient sites.',
    work: 'For an employment move to Türkiye, start with the offer and confirm what your employer will file. If you’re applying from abroad, the process generally involves both a Turkish diplomatic mission and the employer in Türkiye. Before preparing translations or setting a start date, check how the application steps fit together.',
    visit: 'Whether you can enter visa-free, apply for an e-Visa or need a consular visa depends on your passport and circumstances. Check your passport against the official guidance, then prepare a short itinerary that reflects your actual purpose, dates and accommodation.',
    workSource: 'https://csgb.gov.tr/en/frequently-asked-questions/directorate-general-of-international-labour-force/work-permit/',
    visitSource: 'https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa',
  },
  uk: {
    cardPhoto: {
      src: '/assets/destinations/card-castle-combe.webp',
      alt: 'Stone cottages along the main street in Castle Combe, England',
    },
    photo: {
      src: '/assets/destinations/uk.webp',
      alt: 'Big Ben, the Palace of Westminster and Westminster Bridge on the River Thames',
      location: 'London, United Kingdom',
      position: 'center 46%',
    },
    whyHeading: 'Why visit the United Kingdom?',
    whyVisit: 'Pair London’s museums, theatres and neighbourhood markets with a rail trip to York or Edinburgh. An extra few days in the Lake District or Scottish Highlands offers a change of scenery and a slower pace.',
    work: 'If your route is Skilled Worker, the employer must be an approved sponsor and provide a certificate of sponsorship for an eligible role. Check the job, salary and sponsorship information together before applying. Other UK work routes have their own criteria and may suit different assignments.',
    visit: 'The Standard Visitor route covers tourism, family visits and certain business activities. Some travellers need a visa before travelling and others may need an electronic travel authorisation (ETA). If you need a visa, be ready to explain the temporary purpose of the trip and how it will be paid for.',
    workSource: 'https://www.gov.uk/skilled-worker-visa',
    visitSource: 'https://www.gov.uk/standard-visitor',
  },
  usa: {
    cardPhoto: {
      src: '/assets/destinations/card-golden-gate.webp',
      alt: 'The Golden Gate Bridge and San Francisco viewed from the Marin Headlands',
    },
    photo: {
      src: '/assets/destinations/usa.webp',
      alt: 'The Statue of Liberty and the Manhattan skyline viewed from New York Harbor',
      location: 'New York, United States',
      position: 'center 63%',
    },
    whyHeading: 'Why visit the United States?',
    whyVisit: 'New York is a strong first stop for museums, Broadway and a ferry to Liberty Island. For a second leg, choose one region and give it time. California’s coast and the national parks of the Southwest make very different trips.',
    work: 'The United States offers several employment visa categories for different roles, including specialty occupations and intra-company transfers. Many temporary worker routes begin with an employer filing a petition. Confirm the visa category and what your sponsor has completed before arranging a consular appointment.',
    visit: 'B-2 generally covers tourism and family visits, while B-1 covers certain temporary business activities. Visas are often issued in a combined B-1/B-2 category. If the Visa Waiver Program applies to your passport and trip, follow its separate ESTA process.',
    workSource: 'https://travel.state.gov/content/travel/en/us-visas/employment/temporary-worker-visas.html',
    visitSource: 'https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html',
  },
  canada: {
    cardPhoto: {
      src: '/assets/destinations/card-quebec-city.webp',
      alt: 'The Château Frontenac rising above the rooftops of Old Québec',
    },
    photo: {
      src: '/assets/destinations/canada.webp',
      alt: 'Glacial waters and mountain peaks at Moraine Lake in Banff National Park',
      location: 'Moraine Lake, Canada',
    },
    whyHeading: 'Why visit Canada?',
    whyVisit: 'Explore Toronto’s waterfront and neighbourhoods, spend time in Montréal’s old city or plan a trip through the Canadian Rockies. If Banff is on your itinerary, allow time for the mountain drives and check seasonal access to places such as Moraine Lake.',
    work: 'An employer-specific work permit normally lists the employer and may include limits on the location or duration of the job. Ask whether the employer needs a Labour Market Impact Assessment or can use an exemption. Open work permits are available to certain eligible applicants and follow different rules.',
    visit: 'The entry document you need can depend on your passport and how you travel to Canada. Check whether you need a visitor visa or an electronic travel authorization (eTA), then put together a clear plan for your stay, including who you’ll visit or where you’ll be staying.',
    workSource: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada/permit.html',
    visitSource: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada.html',
  },
  europe: {
    cardPhoto: {
      src: '/assets/destinations/card-amsterdam.webp',
      alt: 'Canal houses and a bridge in Amsterdam, Netherlands',
    },
    photo: {
      src: '/assets/destinations/europe.webp',
      alt: 'The village of Hallstatt on the shore of an Alpine lake in Austria',
      location: 'Hallstatt, Austria',
    },
    whyHeading: 'Why visit Europe?',
    whyVisit: 'The region rewards choosing a route that matches your interests. You could build a trip around Spanish architecture and museums, a Dutch city break or an Alpine lake town such as Hallstatt. Rail links can make it easy to combine a city with a quieter destination.',
    work: 'Start with the country where your job is based. Spain, Germany, the Netherlands, Greece and other destinations set their own rules for employment and residence. The EU Blue Card is one possible route for eligible roles in participating countries. Local work routes may be more relevant to your offer.',
    visit: 'Decide on your route before researching entry documents. Several European countries follow the Schengen short-stay rules, and others have their own rules. For a trip covering both, list each stop and check its requirements against your passport.',
    workSource: 'https://home-affairs.ec.europa.eu/policies/migration-and-asylum/eu-immigration-portal_en',
    visitSource: 'https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa_en',
  },
  schengen: {
    cardPhoto: {
      src: '/assets/destinations/card-lauterbrunnen.webp',
      alt: 'Green slopes and snow-capped peaks above the Lauterbrunnen Valley in Switzerland',
    },
    photo: {
      src: '/assets/destinations/schengen.webp',
      alt: 'The Eiffel Tower viewed from the Trocadéro in Paris',
      location: 'Paris, France',
      position: 'center 35%',
    },
    whyHeading: 'Why visit the Schengen area?',
    whyVisit: 'A well-planned trip can take in Paris, the canals of Amsterdam or the lakes and mountains of Switzerland. A few nearby stops are often easier to enjoy than a long list. Start with the place where you’ll spend the most time and build the rest of the trip around it.',
    work: 'Employment permission is generally handled by the country where the job is based. For a move to France, Germany or another member country, confirm the national work and residence process with the employer. A Schengen short-stay visa by itself generally does not give you the right to take a job.',
    visit: 'A Schengen short-stay visa, where required, is generally for up to 90 days in any 180-day period. A multi-country application normally goes to the country that is your main destination. Check the consulate’s instructions for evidence of your itinerary, accommodation and travel medical insurance.',
    workSource: 'https://home-affairs.ec.europa.eu/policies/migration-and-asylum/eu-immigration-portal_en',
    visitSource: 'https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/applying-schengen-visa_en',
  },
};

export function getDestinationGuide(slug: string) {
  return guides[slug];
}
