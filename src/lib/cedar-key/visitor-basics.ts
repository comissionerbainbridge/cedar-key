export const cedarKeyVisitorBasics = {
  parking: {
    title: "Parking",
    intro:
      "Treat parking as part of the arrival plan. Use the chamber address and map link as your anchor, then decide whether you want to park once and walk the core or keep the car nearby.",
    sourceLabel: "Official chamber contact",
    sourceHref: "https://www.cedarkey.org/contact/",
    mapHref: "https://www.google.com/maps/dir/?api=1&destination=29.136608,-83.03178",
    notes: [
      "Start with the official chamber contact page so you have a current address and phone number before you leave.",
      "If your visit is mostly downtown or waterfront time, plan for the car to be an arrival tool rather than the thing you keep using all day.",
      "Confirm parking expectations with your lodging or the business you are visiting if you need a specific spot or accessibility support.",
    ],
  },
  gettingAround: {
    title: "Getting around",
    intro:
      "Cedar Key is small enough that your transportation choice should match the kind of day you want: walk, keep the car for short hops, or use a golf cart where that fits the plan.",
    sourceLabel: "Chamber play listings",
    sourceHref: "https://www.cedarkey.org/things-to-do/",
    notes: [
      "The chamber directory includes Gulf Kart Company, which is a useful signal that golf carts belong in the local mobility conversation.",
      "If you want a slower visit, combine walking with short drives instead of expecting a large-town transit setup.",
      "Keep the route simple: lodging, food, the waterfront, and one or two activity stops are usually enough for a Cedar Key day.",
    ],
  },
  bestTimeToVisit: {
    title: "Best time to visit",
    intro:
      "The best window depends on whether you want a quieter trip, an event-heavy trip, or a more flexible overnight. Use the chamber calendar first and decide from there.",
    sourceLabel: "Official events calendar",
    sourceHref: "https://www.cedarkey.org/calendar/",
    notes: [
      "Check the events calendar before booking if you want to avoid arriving on a busy weekend by accident.",
      "If your goal is calm, plan around quieter weekdays and leave some room in the schedule instead of overpacking the day.",
      "If your goal is activity, let the calendar decide the date and build the rest of the trip around it.",
    ],
  },
  weatherAndSeasonality: {
    title: "Weather and seasonality",
    intro:
      "Seasonality matters most when it changes how you spend the day: heat, wind, rain, and weekend traffic all affect whether Cedar Key feels easy or rushed.",
    sourceLabel: "Forecast + calendar",
    sourceHref: "https://forecast.weather.gov/MapClick.php?lat=29.1386&lon=-83.0351",
    notes: [
      "Check the forecast the week of travel instead of assuming the weather will match your memory of Florida.",
      "If you are sensitive to heat or storms, plan the day so you can pivot indoors or keep the schedule flexible.",
      "Let the season shape the trip type: quieter, slower, and more open-ended when you want breathing room.",
    ],
  },
  accessibility: {
    title: "Accessibility",
    intro:
      "Accessibility is easiest when you ask specific questions before you arrive: parking, entry, restrooms, distance, and how much of the visit is walkable.",
    sourceLabel: "Chamber contact",
    sourceHref: "https://www.cedarkey.org/contact/",
    notes: [
      "Call ahead for the places you care about most; small destinations are better handled with direct questions than assumptions.",
      "Ask lodging and restaurant operators about ramps, bathroom access, seating, and parking before you commit.",
      "Build the trip around the minimum movement needed to enjoy it, not the longest possible walk.",
    ],
  },
} as const;

export const cedarKeyBeforeYouGoLinks = [
  { label: "Parking", href: "/cedar-key/parking" },
  { label: "Getting around", href: "/cedar-key/getting-around" },
  { label: "Best time to visit", href: "/cedar-key/when-to-visit" },
] as const;

export const cedarKeyVisitorHelpLinks = [
  { label: "Weather and seasonality", href: "/cedar-key/weather" },
  { label: "Accessibility", href: "/cedar-key/accessibility" },
  { label: "Visitor FAQ", href: "/cedar-key/faq" },
] as const;
