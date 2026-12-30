export const SLEEPING = [
  { room: "Bedroom 1", beds: "1 king bed" },
  {
    room: "Bedroom 2",
    beds: "1 queen bed, 1 single bed, 1 bunk bed (the bunk includes a pull-out trundle)",
  },
  { room: "Bedroom 3", beds: "1 king bed" },
  {
    room: "Bedroom 4",
    beds: "1 single bed, 1 bunk bed (the bunk includes a trundle)",
  },
] as const;

export const AMENITY_GROUPS = [
  {
    title: "The house",
    items: [
      "Entire private villa, 3,000+ sq ft",
      "4 bedrooms, 9 beds, 4 bathrooms",
      "Two separate living rooms",
      "Jerusalem stone dining room",
      "Private entrance",
      "Guests must climb stairs",
    ],
  },
  {
    title: "Views and outdoors",
    items: [
      "Panoramic Old City views from the rooftop deck",
      "Mountain view and valley view",
      "Private patio or balcony",
      "Private fully fenced backyard",
      "Outdoor furniture and outdoor dining area",
      "Private outdoor kitchen and gas BBQ",
      "Private kosher sukkah",
    ],
  },
  {
    title: "Kitchen and dining",
    items: [
      "Kosher kitchen and a second kitchen",
      "Refrigerator, freezer, microwave, dishwasher",
      "Stainless steel electric stove and oven",
      "Cooking basics, dishes, wine glasses",
      "French press, kettle, coffee",
      "Dining table and barbecue utensils",
    ],
  },
  {
    title: "Comfort",
    items: [
      "Central air conditioning and central heating",
      "Portable fans",
      "Fast WiFi",
      '65" HDTV with Amazon Prime Video, Netflix, Hulu, Disney+',
      "Sonos Bluetooth sound system",
      "Washer and dryer in unit",
      "Bed linens, extra pillows and blankets",
      "Room-darkening shades, hangers, iron, drying rack",
    ],
  },
  {
    title: "Family",
    items: [
      "Crib",
      "Pack ’n play / travel crib upon request",
      "Children’s books and toys",
      "Standalone high chair and baby bath",
      "Board games",
    ],
  },
  {
    title: "Bath",
    items: [
      "Hair dryer",
      "Shampoo, conditioner, body soap, shower gel",
      "Cleaning products and hot water",
      "Fresh towels and linens",
      "Eco-friendly, organic soaps",
      "Beach and pool towels",
    ],
  },
  {
    title: "Arrival and parking",
    items: [
      "Self check-in with lockbox",
      "Free parking on premises — 1 space",
      "Paid parking lot off premises",
    ],
  },
  {
    title: "Safety",
    items: [
      "Private Mamad safe room, also rated as a Miklat",
      "Exterior security cameras on the front and back entrances only",
      "Smoke alarm and carbon monoxide alarm",
      "Fire extinguisher",
    ],
  },
] as const;

export const HOUSE_RULES = [
  "Up to 12 overnight guests.",
  "No pets.",
  "No smoking, including vaping and e-cigarettes, inside the house or on the property grounds. A minimum fee of $1,000 applies to replace linens and rent an air scrubber if there is any smoke odor after the stay.",
  "No parties or events.",
  "Quiet hours 10:00 PM–8:00 AM. No loud music or activities that disturb neighbors.",
  "The number of guests on the property at any time must match the reservation. No extra visitors without prior written approval.",
  "No commercial use, filming, photography, or any non-standard use of the property without prior written authorization. Extra fees start at 3× the nightly rate.",
  "When available, early check-in or late checkout is $100 and must be pre-approved.",
  "Kids are welcome, but the property is not kid-proofed or baby-proofed. There are steps and a rooftop deck that could be dangerous to children.",
  "Please do not feed the neighborhood stray cats, and keep ground-floor doors and windows closed at night.",
  "There is no luggage storage before check-in or after checkout.",
] as const;
