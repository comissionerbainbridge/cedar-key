export type CedarKeyChamberListing = {
  name: string;
  details: string;
};

export type CedarKeyChamberCategory = {
  label: string;
  href: string;
  intro: string;
  sampleListings: CedarKeyChamberListing[];
};

export const cedarKeyChamberSource = {
  title: "Visit Cedar Key Florida | Eat, Play, Stay, and Live",
  baseUrl: "https://www.cedarkey.org/",
  aboutUrl: "https://www.cedarkey.org/about/",
  contactUrl: "https://www.cedarkey.org/contact/",
  founded: "1983",
  summary:
    "The Cedar Key Chamber of Commerce is the informational hub for the city and area, with official pages for eating, playing, staying, events, and the member directory.",
  contact: {
    phone: "352-543-5600",
    address: "450 2nd Street Cedar Key, FL 32625",
    hours: "Mon–Sat 10:00am–4:00pm",
  },
  navigation: [
    { label: "Eat & Drink", href: "https://www.cedarkey.org/eat/" },
    { label: "Play", href: "https://www.cedarkey.org/things-to-do/" },
    { label: "Stay", href: "https://www.cedarkey.org/stay/" },
    { label: "Events", href: "https://www.cedarkey.org/calendar/" },
    { label: "Member Directory", href: "https://www.cedarkey.org/directory/" },
  ],
} as const;

export const cedarKeyChamberCategories: CedarKeyChamberCategory[] = [
  {
    label: "Eat & Drink",
    href: "https://www.cedarkey.org/eat/",
    intro:
      "Official chamber listings group food around coffee shops, restaurants, bakery, bars, and food trucks.",
    sampleListings: [
      { name: "The Prickly Palm", details: "495 2nd Street Cedar Key, FL 32625" },
      { name: "2nd Street Cafe", details: "434 2nd Street Cedar Key, FL 32625 · 352-477-5099" },
      { name: "Steamers Clam Bar & Grill", details: "434 2nd Street Cedar Key, FL 32625 · 352-543-5142" },
      { name: "Cedar Key Island Bakery", details: "315 2nd Street Cedar Key, FL 32625 · 352-325-3750" },
    ],
  },
  {
    label: "Play",
    href: "https://www.cedarkey.org/things-to-do/",
    intro:
      "The chamber groups activities into fishing charters, tours, rentals, and visit ideas.",
    sampleListings: [
      { name: "Hook'n It Charters", details: "9060 A Street Cedar Key, FL 32625 · 352-221-3595" },
      { name: "Captain Doug's Cedar Key Boat Tours", details: "15624 Sunset Point Drive Cedar Key, FL 32625 · 352-325-0088" },
      { name: "Cedar Key Clam Tours", details: "385 3rd Street Cedar Key, FL 32625 · 352-212-2555" },
      { name: "Gulf Kart Company", details: "8030 A Street Cedar Key, FL 32625" },
    ],
  },
  {
    label: "Stay",
    href: "https://www.cedarkey.org/stay/",
    intro:
      "Stay listings are organized into management companies, hotels, homes & cottages, RV resorts, and condos.",
    sampleListings: [
      { name: "McCormick Vacation Rentals", details: "4051 D St. Cedar Key, FL 32625 · 352-543-9161" },
      { name: "Harbour Master Suites", details: "390 Dock Street Cedar Key, FL 32625 · 352-543-9161" },
      { name: "Island Hotel & Restaurant", details: "373 Second St. Cedar Key, FL 32625 · 352-543-5111" },
      { name: "Park Place", details: "211 2nd Street Cedar Key, FL 32625 · 352-543-5737" },
    ],
  },
] as const;
