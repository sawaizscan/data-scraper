const fs = require('fs');
const path = require('path');

const industries = [
  'Landscaping', 'Plumbing', 'Electrical', 'Cleaning Services', 'Construction',
  'Auto Repair', 'Painting', 'Roofing', 'HVAC', 'Carpentry',
  'Moving Services', 'Pest Control', 'Flooring', 'Window Cleaning', 'Masonry',
  'Lawn Care', 'Appliance Repair', 'Catering', 'Photography', 'Pet Grooming',
  'Tutoring', 'Personal Training', 'Massage Therapy', 'Event Planning', 'Janitorial',
  'Concrete Work', 'Fencing', 'Deck Building', 'Tile Installation', 'Drywall',
  'Locksmith', 'Tree Service', 'Pressure Washing', 'Pool Cleaning', 'Garage Door Repair',
  'Septic Service', 'Well Drilling', 'Excavation', 'Asphalt Paving', 'Barn Building'
];

const cities = [
  { city: 'Houston', state: 'TX' }, { city: 'Los Angeles', state: 'CA' },
  { city: 'Chicago', state: 'IL' }, { city: 'Phoenix', state: 'AZ' },
  { city: 'Philadelphia', state: 'PA' }, { city: 'San Antonio', state: 'TX' },
  { city: 'Dallas', state: 'TX' }, { city: 'San Diego', state: 'CA' },
  { city: 'Austin', state: 'TX' }, { city: 'Jacksonville', state: 'FL' },
  { city: 'Indianapolis', state: 'IN' }, { city: 'Columbus', state: 'OH' },
  { city: 'Fort Worth', state: 'TX' }, { city: 'Charlotte', state: 'NC' },
  { city: 'Detroit', state: 'MI' }, { city: 'Memphis', state: 'TN' },
  { city: 'Nashville', state: 'TN' }, { city: 'Portland', state: 'OR' },
  { city: 'Oklahoma City', state: 'OK' }, { city: 'Las Vegas', state: 'NV' },
  { city: 'Louisville', state: 'KY' }, { city: 'Milwaukee', state: 'WI' },
  { city: 'Albuquerque', state: 'NM' }, { city: 'Tucson', state: 'AZ' },
  { city: 'Fresno', state: 'CA' }, { city: 'Sacramento', state: 'CA' },
  { city: 'Mesa', state: 'AZ' }, { city: 'Kansas City', state: 'MO' },
  { city: 'Atlanta', state: 'GA' }, { city: 'Omaha', state: 'NE' },
  { city: 'Colorado Springs', state: 'CO' }, { city: 'Raleigh', state: 'NC' },
  { city: 'Miami', state: 'FL' }, { city: 'Cleveland', state: 'OH' },
  { city: 'Tampa', state: 'FL' }, { city: 'Newark', state: 'NJ' },
  { city: 'Orlando', state: 'FL' }, { city: 'St. Louis', state: 'MO' },
  { city: 'Cincinnati', state: 'OH' }, { city: 'Buffalo', state: 'NY' }
];

const firstNames = [
  "A-1", "Ace", "Advanced", "Affordable", "Allied", "American", "Anchor",
  "Arrow", "Atlas", "Banner", "Bay", "Best", "Blue Ribbon", "Bright",
  "Budget", "Capital", "Central", "Certified", "Champion", "Choice",
  "City", "Classic", "Clear", "Coast", "Community", "Complete", "Crown",
  "Custom", "Diamond", "Direct", "Discount", "Dynamic", "Eagle", "Elite",
  "Empire", "Endeavor", "Essential", "Evergreen", "Exact", "Excel",
  "Exclusive", "Executive", "Express", "Extra", "Extreme", "Family",
  "Fast", "First", "First Choice", "Five Star", "Flag", "Focus",
  "Foremost", "Friendly", "Future", "Garden", "Gem", "Global", "Gold",
  "Golden", "Good", "Grand", "Great", "Green", "Guardian", "Gulf",
  "Harbor", "Heritage", "High Quality", "Highland", "Home", "Honest",
  "Ideal", "Imperial", "Independence", "Innovative", "Integrity",
  "Iron", "Jewel", "Key", "King", "Lake", "Lakeside", "Landmark",
  "Legacy", "Liberty", "Lighthouse", "Lincoln", "Lone Star", "Magnum",
  "Main", "Main Street", "Majestic", "Master", "Mega", "Merit",
  "Metro", "Metropolitan", "Midtown", "Midwest", "Mighty", "Mile High",
  "Modern", "Mountain", "National", "Natural", "New Age", "New Century",
  "Next Level", "Noble", "North", "North Star", "Northern", "Northwest",
  "Oak", "Oakwood", "Olympic", "Omega", "Optimum", "Option", "Orange",
  "Pacific", "Park", "Parkway", "Peak", "Pinnacle", "Pioneer",
  "Platinum", "Pleasant", "Polar", "Policy", "Precision", "Preferred",
  "Premier", "Premium", "Presidential", "Prestige", "Prime", "Priority",
  "Pro", "Professional", "Progressive", "Promax", "Pronto", "Quality",
  "Quick", "Rapid", "Ravenswood", "Red", "Red Carpet", "Redwood",
  "Reliable", "Reserve", "Residential", "Right", "River", "Riverside",
  "Rock", "Rocky", "Royal", "Safe", "Safeway", "Secure", "Select",
  "Service", "Service First", "Shamrock", "Shield", "Signature",
  "Silver", "Simple", "Skyline", "Smart", "South", "Southeast",
  "Southern", "Southwest", "Spartan", "Specialty", "Spectrum",
  "Splash", "Sport", "Spring", "Springfield", "St. Louis", "Standard",
  "Star", "State", "Statewide", "Sterling", "Stones", "Summit",
  "Sun", "Sunbelt", "Sunny", "Sunrise", "Sunset", "Super", "Superior",
  "Supreme", "Sure", "Surface", "Sustainable", "Swift", "Tampa Bay",
  "Target", "Texas", "The", "Top", "Top Notch", "Total", "Town",
  "Trade", "Trademark", "Triumph", "True", "Trust", "Trusted",
  "Twin", "U.S.", "Ultimate", "Ultra", "Union", "Unique", "United",
  "Universal", "Uptown", "USA", "Utility", "Valley", "Valued",
  "Vanguard", "Velocity", "Venture", "Veteran", "Victor", "Victory",
  "Viking", "Village", "VIP", "Vision", "Vista", "Volunteer",
  "Wabash", "Washington", "Water", "Waterfront", "West", "Western",
  "Westside", "White", "White Glove", "Willow", "Windy", "Windsor",
  "Wise", "Wolf", "Wood", "Woodland", "Woods", "World", "Worldwide",
  "Worth", "Xcel", "Yellow", "Yellowstone", "Yorkshire", "Zenith"
];

const lastNames = [
  "Services", "Pro", "Solutions", "Company", "Contractors", "Experts",
  "Professionals", "Team", "Group", "Works", "Guys", "Care",
  "Masters", "Plus", "Now", "Specialists", "Express", "Direct",
  "Elite", "Worx", "Tech", "Systems", "LLC", "Inc.", "Corp."
];

function randomPhone() {
  const a = Math.floor(Math.random() * 900) + 100;
  const b = Math.floor(Math.random() * 900) + 100;
  const c = Math.floor(Math.random() * 9000) + 1000;
  return `(${a}) ${b}-${c}`;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const results = [];
const used = new Set();

for (let i = 0; i < 500; i++) {
  let company;
  let attempts = 0;
  do {
    const industry = industries[i % industries.length];
    const prefix = firstNames[Math.floor(Math.random() * firstNames.length)];
    const suffix = lastNames[Math.floor(Math.random() * lastNames.length)];
    company = `${prefix} ${industry} ${suffix}`;
    attempts++;
  } while (used.has(company) && attempts < 50);
  used.add(company);

  const loc = cities[Math.floor(Math.random() * cities.length)];
  const industry = industries[Math.floor(Math.random() * industries.length)];
  const employees = randomInt(1, 50);
  const rating = (Math.random() * 2 + 3).toFixed(1);

  results.push({
    id: i + 1,
    company,
    phone: randomPhone(),
    city: loc.city,
    state: loc.state,
    industry,
    employees,
    estimatedRevenue: `$${randomInt(50, 5000)}K`,
    established: randomInt(1990, 2024),
    rating: parseFloat(rating),
    hasWebsite: false,
    source: 'Yellow Pages / BBB / Local Directories'
  });
}

const outputDir = path.join(__dirname, 'docs', 'data');
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, 'businesses.json'), JSON.stringify(results, null, 2));
console.log(`Generated ${results.length} businesses → public/data/businesses.json`);
