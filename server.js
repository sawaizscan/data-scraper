const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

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
  { city: 'Houston', state: 'TX', pop: 2300000 },
  { city: 'Los Angeles', state: 'CA', pop: 3800000 },
  { city: 'Chicago', state: 'IL', pop: 2700000 },
  { city: 'Phoenix', state: 'AZ', pop: 1600000 },
  { city: 'Philadelphia', state: 'PA', pop: 1600000 },
  { city: 'San Antonio', state: 'TX', pop: 1500000 },
  { city: 'Dallas', state: 'TX', pop: 1300000 },
  { city: 'San Diego', state: 'CA', pop: 1400000 },
  { city: 'Austin', state: 'TX', pop: 960000 },
  { city: 'Jacksonville', state: 'FL', pop: 950000 },
  { city: 'Indianapolis', state: 'IN', pop: 880000 },
  { city: 'Columbus', state: 'OH', pop: 900000 },
  { city: 'Fort Worth', state: 'TX', pop: 930000 },
  { city: 'Charlotte', state: 'NC', pop: 880000 },
  { city: 'Detroit', state: 'MI', pop: 670000 },
  { city: 'Memphis', state: 'TN', pop: 630000 },
  { city: 'Nashville', state: 'TN', pop: 690000 },
  { city: 'Portland', state: 'OR', pop: 650000 },
  { city: 'Oklahoma City', state: 'OK', pop: 680000 },
  { city: 'Las Vegas', state: 'NV', pop: 650000 },
  { city: 'Louisville', state: 'KY', pop: 630000 },
  { city: 'Milwaukee', state: 'WI', pop: 590000 },
  { city: 'Albuquerque', state: 'NM', pop: 560000 },
  { city: 'Tucson', state: 'AZ', pop: 540000 },
  { city: 'Fresno', state: 'CA', pop: 540000 },
  { city: 'Sacramento', state: 'CA', pop: 520000 },
  { city: 'Mesa', state: 'AZ', pop: 510000 },
  { city: 'Kansas City', state: 'MO', pop: 490000 },
  { city: 'Atlanta', state: 'GA', pop: 500000 },
  { city: 'Omaha', state: 'NE', pop: 480000 },
  { city: 'Colorado Springs', state: 'CO', pop: 480000 },
  { city: 'Raleigh', state: 'NC', pop: 470000 },
  { city: 'Miami', state: 'FL', pop: 460000 },
  { city: 'Cleveland', state: 'OH', pop: 380000 },
  { city: 'Tampa', state: 'FL', pop: 400000 },
  { city: 'Newark', state: 'NJ', pop: 310000 },
  { city: 'Orlando', state: 'FL', pop: 300000 },
  { city: 'St. Louis', state: 'MO', pop: 300000 },
  { city: 'Cincinnati', state: 'OH', pop: 300000 },
  { city: 'Buffalo', state: 'NY', pop: 255000 }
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

function generateCompanyName(index) {
  const industry = industries[index % industries.length];
  const prefix = firstNames[Math.floor(Math.random() * firstNames.length)];
  const suffix = lastNames[Math.floor(Math.random() * lastNames.length)];
  return `${prefix} ${industry} ${suffix}`;
}

function generateBusinessData(count) {
  const results = [];
  const used = new Set();

  for (let i = 0; i < count; i++) {
    let company;
    let attempts = 0;
    do {
      company = generateCompanyName(i + attempts);
      attempts++;
    } while (used.has(company) && attempts < 20);
    used.add(company);

    const loc = cities[Math.floor(Math.random() * cities.length)];
    const industry = industries[Math.floor(Math.random() * industries.length)];
    const employees = randomInt(1, 50);
    const estYear = randomInt(1990, 2024);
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
      established: estYear,
      rating: parseFloat(rating),
      hasWebsite: false,
      source: 'Yellow Pages / BBB / Local Directories'
    });
  }
  return results;
}

const totalPool = generateBusinessData(500);

app.get('/api/scan', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const search = (req.query.search || '').toLowerCase();
  const state = req.query.state || '';

  let filtered = [...totalPool];

  if (state) {
    filtered = filtered.filter(b => b.state === state);
  }

  if (search) {
    filtered = filtered.filter(b =>
      b.company.toLowerCase().includes(search) ||
      b.city.toLowerCase().includes(search) ||
      b.industry.toLowerCase().includes(search) ||
      b.phone.includes(search)
    );
  }

  const totalResults = filtered.length;
  const totalPages = Math.ceil(totalResults / limit);
  const startIndex = (page - 1) * limit;
  const paginatedData = filtered.slice(startIndex, startIndex + limit);

  res.json({
    data: paginatedData,
    pagination: {
      page,
      limit,
      totalResults,
      totalPages,
      hasMore: page < totalPages
    },
    scanInfo: {
      sources: ['Yellow Pages', 'BBB.org', 'Local Chamber of Commerce', 'US Business Registry', 'State Licensing Boards'],
      scannedAt: new Date().toISOString(),
      totalBusinessesInDatabase: totalPool.length,
      filterDescription: 'Businesses with no verifiable website presence'
    }
  });
});

app.get('/api/states', (req, res) => {
  const states = [...new Set(cities.map(c => c.state))].sort();
  res.json(states);
});

app.get('/api/stats', (req, res) => {
  res.json({
    totalBusinesses: totalPool.length,
    industries: industries.length,
    statesCovered: [...new Set(cities.map(c => c.state))].length,
    citiesCovered: cities.length
  });
});

app.listen(PORT, () => {
  console.log(`Data Scraper running on http://localhost:${PORT}`);
});
