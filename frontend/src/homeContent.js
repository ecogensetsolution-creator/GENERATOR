export const homeSections = {
  "hero": [
    "Hero banner",
    {
      "button": "Get a quote",
      "photo": 27
    }
  ],
  "rentals": [
    "Rental range",
    {
      "heading": "Diesel generator rentals",
      "button": "Explore rentals",
      "availabilityHeading": "CPCB IV gensets available",
      "availabilityText": "We provide 10 kVA to 750 kVA gensets for construction, events, industrial work and productions.",
      "specialRatings": "32 kVA\n62 kVA\n82 kVA\n125 kVA\n250 kVA\n320 kVA\n500 kVA\n750 kVA",
      "label1": "Rental range starts at",
      "capacity1": "10 kVA",
      "photo1": 5,
      "description1": "Temporary power for smaller sites, events and productions.",
      "label2": "Rental range up to",
      "capacity2": "750 kVA",
      "photo2": 26,
      "description2": "Rental options for larger construction sites and industrial loads."
    }
  ],
  "intro": [
    "Power introduction",
    {
      "heading": "Find the right power for your site.",
      "note": "Ask about electric, portable and solar generator options.",
      "photo": 12
    }
  ],
  "steps": [
    "Rental process",
    {
      "button": "Get a quote",
      "title1": "Step 1.",
      "description1": "Share your site, dates and the equipment you need to power.",
      "photo1": 33,
      "arrow1": "Power requirements",
      "title2": "Step 2.",
      "description2": "Discuss the generator capacity that fits your needs.",
      "photo2": 26,
      "arrow2": "Rental enquiry",
      "title3": "Step 3.",
      "description3": "Request availability and pricing for your project.",
      "photo3": 21
    }
  ],
  "options": [
    "Generator options",
    {
      "heading": "Generator options",
      "description": "Explore the available generator categories and tell us what you need to power.",
      "button": "Get a quote",
      "label": "GENERATORS",
      "title1": "Diesel Generator Rentals",
      "description1": "Ask about rental sets from 10 to 750 kVA for sites, events and temporary power needs.",
      "title2": "Electric Power Generators",
      "description2": "Discuss generator options for commercial and industrial loads.",
      "title3": "Portable Generators",
      "description3": "Explore movable power options for smaller loads and changing work locations.",
      "title4": "Solar Generators",
      "description4": "Ask about solar generator options for your equipment and site."
    }
  ],
  "featured": [
    "Featured rental",
    {
      "label": "FEATURED RENTAL",
      "heading": "Diesel Generator Rental",
      "description": "Ask about diesel generator rentals from 10 to 750 kVA for your site or event.",
      "servicesButton": "View products",
      "quoteButton": "Get a quote",
      "smallPhoto": 29,
      "largePhoto": 44
    }
  ],
  "applications": [
    "Where we can help",
    {
      "heading": "Where we can help.",
      "button": "Get a quote",
      "title1": "Construction",
      "description1": "Temporary power for site offices, tools and equipment.",
      "title2": "Corporate events",
      "description2": "Power for presentations, lighting and event equipment.",
      "title3": "Film & media",
      "description3": "Temporary power for location shoots and production equipment.",
      "title4": "Weddings",
      "description4": "Power for lighting, sound and catering at your venue."
    }
  ],
  "events": [
    "Power for work and events",
    {
      "label": "APPLICATIONS",
      "heading": "Power for work\n& events.",
      "description": "Tell us what equipment you need to run and when.",
      "button": "Get a quote",
      "cardButton": "Enquire",
      "label1": "TEMPORARY POWER",
      "title1": "Power for construction sites",
      "description1": "Discuss generator capacity for your tools, equipment and work schedule.",
      "photo1": 33,
      "label2": "EVENT POWER",
      "title2": "Power for events and productions",
      "description2": "Ask about temporary power for lighting, sound and production equipment.",
      "photo2": 34
    }
  ],
  "mission": [
    "Project quote panel",
    {
      "label": "ECO GENSET SOLUTION",
      "heading": "Power for your\nnext project.",
      "description": "Tell us your location, dates and expected load so we can discuss a suitable generator.",
      "button": "Request a quote",
      "photo": 23
    }
  ]
};

export function homeSectionContent(name, saved) {
  const content = { ...homeSections[name][1], ...saved?.[name] };
  if (name === 'rentals') {
    if (content.capacity2 === '500 kVA') content.capacity2 = '750 kVA';
  }
  if (name === 'options' && content.description1 === 'Ask about rental sets from 10 to 500 kVA for sites, events and temporary power needs.') {
    content.description1 = homeSections.options[1].description1;
  }
  if (name === 'featured' && content.description === 'Ask about diesel generator rentals from 10 to 500 kVA for your site or event.') {
    content.description = homeSections.featured[1].description;
  }
  return content;
}
