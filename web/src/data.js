// Static game data. All monetary values are fictional US dollars.
export const VERSION = '3.0.0';
// Property, vehicle and faction names are carried over from V1/V2 so existing saves map cleanly.

export const GAME = Object.freeze({
  startCash: 5000,
  campaignWeeks: 104,
  victoryWorth: 10_000_000,
  maxLevel: 10,
  saveKey: 'smokeEmpire.save.v3',
  legacySaveKey: 'smokeEmpireV1',
  settingsKey: 'smokeEmpire.settings',
  overdraftWeeksToBankruptcy: 6,
  overdraftInterest: 0.02,
});

// id, name, price, base weekly income, supply crates needed at level 1, extra logistics capacity per level,
// district on the city map, short description.
export const PROPERTIES = [
  { id: 'corner', name: 'Corner Shop', price: 3500, income: 420, crates: 3, capacity: 0, district: 'Old Town', blurb: 'A cramped counter on a busy corner. Every empire starts somewhere.' },
  { id: 'convenience', name: 'Convenience Store', price: 15000, income: 1600, crates: 6, capacity: 0, district: 'Old Town', blurb: 'Late-night trade, neon light and loyal regulars.' },
  { id: 'bakery', name: 'Bakery & Kiosk', price: 35000, income: 3600, crates: 10, capacity: 0, district: 'Riverside', blurb: 'Morning bread, evening papers, and a tobacco counter that never sleeps.' },
  { id: 'warehouse', name: 'Warehouse', price: 65000, income: 5200, crates: 0, capacity: 30, district: 'Docklands', blurb: 'Bonded storage. Adds logistics capacity to your whole network.' },
  { id: 'distribution', name: 'Distribution Centre', price: 150000, income: 12000, crates: 0, capacity: 90, district: 'Docklands', blurb: 'Loading bays around the clock. Big boost to logistics capacity.' },
  { id: 'factory', name: 'Manufacturing Factory', price: 300000, income: 30000, crates: 40, capacity: 0, district: 'Industrial Belt', blurb: 'Rolling lines and blending rooms producing your own brands.' },
  { id: 'nightclub', name: 'Cigar Lounge & Nightclub', price: 450000, income: 45000, crates: 50, capacity: 0, district: 'Neon Quarter', blurb: 'Velvet booths, humidors and the city\'s most exclusive door list.' },
  { id: 'complex', name: 'Shopping Complex', price: 850000, income: 85000, crates: 70, capacity: 0, district: 'Midtown', blurb: 'A glass atrium full of retail tenants paying you rent and margin.' },
  { id: 'hq', name: 'Corporate Headquarters', price: 1500000, income: 150000, crates: 100, capacity: 0, district: 'Financial District', blurb: 'Boardrooms, brand teams and a view over the competition.' },
  { id: 'estate', name: 'Industrial Estate', price: 2500000, income: 250000, crates: 140, capacity: 0, district: 'Industrial Belt', blurb: 'An entire estate of sheds, cranes and processing plants.' },
  { id: 'hotel', name: 'Luxury Hotel', price: 3500000, income: 350000, crates: 180, capacity: 0, district: 'Riverside', blurb: 'Five stars, a rooftop cigar terrace and international guests.' },
  { id: 'tower', name: 'Empire Tower', price: 5000000, income: 500000, crates: 240, capacity: 0, district: 'Financial District', blurb: 'The tallest spire in the city, crowned in gold. Your name on the skyline.' },
];

export const VEHICLES = [
  { id: 'oldvan', name: 'Old Delivery Van', price: 0, crates: 10, running: 60, blurb: 'Rusty, loud and loyal. It starts. Mostly.' },
  { id: 'van', name: 'Commercial Van', price: 12000, crates: 25, running: 140, blurb: 'Reliable panel van with racking and a fresh paint job.' },
  { id: 'cargovan', name: 'Large Cargo Van', price: 35000, crates: 55, running: 300, blurb: 'High-roof long-wheelbase van for multi-drop rounds.' },
  { id: 'lighttruck', name: 'Light Truck', price: 75000, crates: 110, running: 650, blurb: 'Box truck with tail-lift. Serves a whole district.' },
  { id: 'heavytruck', name: 'Heavy Truck', price: 180000, crates: 260, running: 1500, blurb: 'Rigid heavy goods vehicle for wholesale volumes.' },
  { id: 'semi', name: 'Semi-Trailer', price: 350000, crates: 600, running: 3200, blurb: 'Tractor and refrigerated trailer for city-wide supply.' },
  { id: 'fleet', name: 'Corporate Fleet', price: 1200000, crates: 2500, running: 11000, blurb: 'A liveried fleet of trucks and vans run from a control room.' },
];

// incomeMult: weekly income multiplier. Other keys modify costs or risk.
export const FACTIONS = [
  {
    id: 'nicotina', name: 'Nicotina Corp', tagline: 'Old money. Old brands. Iron discipline.',
    blurb: 'A legacy manufacturer with lawyers on retainer. Cheaper property deals and softer regulatory hits.',
    incomeMult: 1.07, propertyCostMult: 0.9, upgradeCostMult: 1, vehicleCostMult: 1, upkeepMult: 1, volatility: 0.8, regulationShield: 0.5,
    perks: ['Income +7%', 'Property prices -10%', 'Regulatory penalties halved', 'Calmer markets'],
    palette: { primary: '#d4a64a', accent: '#7a1f1f', glow: '#ffcf7a' },
  },
  {
    id: 'cloud', name: 'Cloud Cartel', tagline: 'New flavours. Fast money. High risk.',
    blurb: 'Vapour-age upstarts chasing trends. Highest income, wildest markets and pricier upkeep.',
    incomeMult: 1.2, propertyCostMult: 1, upgradeCostMult: 1, vehicleCostMult: 1, upkeepMult: 1.15, volatility: 1.5, regulationShield: 1,
    perks: ['Income +20%', 'Market swings +50%', 'Upkeep +15%'],
    palette: { primary: '#5fd3d8', accent: '#24405e', glow: '#9ff3ff' },
  },
  {
    id: 'independent', name: 'Independent', tagline: 'Family trade. Street smarts. No bosses.',
    blurb: 'A self-made operator who knows every shopkeeper by name. Cheaper upgrades and vehicles.',
    incomeMult: 1.12, propertyCostMult: 1, upgradeCostMult: 0.85, vehicleCostMult: 0.8, upkeepMult: 1, volatility: 1, regulationShield: 1,
    perks: ['Income +12%', 'Upgrades -15%', 'Vehicles -20%'],
    palette: { primary: '#e08a3c', accent: '#3b2a1a', glow: '#ffc07a' },
  },
];

// Random events. weight: relative frequency. effect fields:
//  incomeMult + weeks -> temporary modifier; cash: fraction of weekly gross (negative = cost);
//  marketShift: added to market index; regulation: affected by faction regulationShield;
//  closeProperty: shuts the highest-earning property for N weeks; choice: two options with effects.
export const EVENTS = [
  { id: 'stable', title: 'Steady Trading', art: 'skyline', weight: 10, text: 'A quiet week. Shelves turn over, invoices get paid.', effect: {} },
  { id: 'surge', title: 'Demand Surge', art: 'surge', weight: 5, text: 'A heatwave fills the streets and every counter is busy.', effect: { incomeMult: 1.3, weeks: 1 } },
  { id: 'retail', title: 'Strong Retail Quarter', art: 'retail', weight: 4, text: 'Consumer confidence is up across the city.', effect: { incomeMult: 1.15, weeks: 3, marketShift: 0.04 } },
  { id: 'costs', title: 'Operating Costs Rise', art: 'costs', weight: 5, text: 'Energy and wage bills climb across the network.', effect: { cash: -0.25 } },
  { id: 'awareness', title: 'Health Awareness Campaign', art: 'billboard', weight: 4, regulation: true, text: 'A city-wide public health campaign cuts demand.', effect: { incomeMult: 0.75, weeks: 2 } },
  { id: 'tax', title: 'Excise Duty Increase', art: 'tax', weight: 3, regulation: true, text: 'The government raises tobacco excise duty. Margins tighten.', effect: { incomeMult: 0.88, weeks: 4, marketShift: -0.03 } },
  { id: 'inspection', title: 'Licence Inspection', art: 'inspection', weight: 3, regulation: true, minWeek: 6, text: 'Inspectors close one of your sites while paperwork is reviewed.', effect: { closeProperty: 2 } },
  { id: 'strike', title: 'Port Strike', art: 'port', weight: 3, minWeek: 8, text: 'Dock workers walk out. Imported stock is stuck on the quay.', effect: { incomeMult: 0.8, weeks: 2, marketShift: -0.04 } },
  { id: 'festival', title: 'City Festival', art: 'festival', weight: 3, text: 'Fireworks over the river and crowds in every district.', effect: { incomeMult: 1.25, weeks: 1, marketShift: 0.02 } },
  { id: 'pricewar', title: 'Price War', art: 'pricewar', weight: 3, minWeek: 10, text: 'A rival slashes prices across the city.', effect: { incomeMult: 0.85, weeks: 3, marketShift: -0.05 } },
  { id: 'press', title: 'Business Press Feature', art: 'press', weight: 2, minWeek: 12, text: 'A glossy magazine profiles your rise. Investors take note.', effect: { marketShift: 0.08 } },
  { id: 'storm', title: 'Storm Damage', art: 'storm', weight: 2, minWeek: 4, text: 'A storm tears through the city. Repairs are needed.', effect: { cash: -0.4 } },
  {
    id: 'bulk', title: 'Bulk Supplier Offer', art: 'port', weight: 3, minWeek: 5,
    text: 'A leaf importer offers a bulk contract: pay up front for fatter margins.',
    choice: [
      { label: 'Sign the contract', cost: 1.0, effect: { incomeMult: 1.2, weeks: 4 } },
      { label: 'Decline politely', effect: {} },
    ],
  },
  {
    id: 'brand', title: 'Brand Campaign Pitch', art: 'press', weight: 2, minWeek: 15,
    text: 'An agency pitches a premium packaging redesign for your house brands.',
    choice: [
      { label: 'Fund the campaign', cost: 1.5, effect: { incomeMult: 1.12, weeks: 8, marketShift: 0.03 } },
      { label: 'Not this quarter', effect: {} },
    ],
  },
];

export const RANKS = [
  { min: 10_000_000, title: 'Tobacco Emperor' },
  { min: 5_000_000, title: 'Industry Baron' },
  { min: 1_000_000, title: 'Regional Magnate' },
  { min: 250_000, title: 'City Wholesaler' },
  { min: 50_000, title: 'Shop Owner' },
  { min: 0, title: 'Street Trader' },
];
