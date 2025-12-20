import React, { useState, useEffect, createContext, useContext, useCallback, useRef } from 'react';
import { Sun, Cloud, Wind, Droplets, MapPin, Clock, Star, Heart, Calendar, Users, Camera, ChevronRight, ChevronLeft, ChevronDown, Menu, X, Search, Filter, Phone, Navigation, Car, Utensils, Coffee, Moon, Sparkles, Mountain, TreePine, ShoppingBag, Gem, Home, Map, Compass, Plus, Check, ThumbsUp, ThumbsDown, MessageCircle, DollarSign, Wifi, WifiOff, Share2, BookOpen, Trophy, Zap, Sunset, Volume2, ExternalLink, Image, AlertTriangle, Award, Target, Waves, Trees, Dog, Backpack, Ticket, Building2, Palette, ShoppingCart, Leaf, TrendingDown, Copy, Globe, Trash2, Edit3, UserPlus, LogOut, Download, Settings } from 'lucide-react';
import { translations, getTranslation } from './translations';

// ==================== FUZZY SEARCH UTILITY ====================
// Simple fuzzy match: checks if search terms appear in text with tolerance for typos
const fuzzyMatch = (text, query) => {
  if (!query || !text) return true;
  if (!query.trim()) return true;

  const normalizedText = text.toLowerCase().replace(/[^a-z0-9\s]/g, '');
  const searchTerms = query.toLowerCase().trim().split(/\s+/).filter(term => term.length > 0);

  // For each search term, check if it matches (exact or fuzzy)
  return searchTerms.every(term => {
    // Exact substring match
    if (normalizedText.includes(term)) return true;

    // For short terms (1-2 chars), only exact match
    if (term.length <= 2) return false;

    // Fuzzy match: check if the term is "close enough" to any word in the text
    const textWords = normalizedText.split(/\s+/);
    return textWords.some(word => {
      // Skip very short words
      if (word.length < 2) return false;

      // Check Levenshtein-like similarity
      // Allow 1 error for terms 3-5 chars, 2 errors for longer terms
      const maxErrors = term.length <= 5 ? 1 : 2;
      return levenshteinDistance(term, word) <= maxErrors ||
             word.startsWith(term.slice(0, -1)) || // Handles missing last char
             term.startsWith(word.slice(0, -1));   // Handles extra char in search
    });
  });
};

// Simple Levenshtein distance calculation
const levenshteinDistance = (a, b) => {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix = [];

  // Initialize first column
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  // Initialize first row
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  // Fill in the rest
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
};

// ==================== ACCOMMODATION DATA ====================
const ACCOMMODATION = {
  name: "Mountain Gate Desert Oasis",
  address: "847 Mira Grande, Palm Springs, CA 92262",
  checkIn: "Dec 16, 3:00 PM",
  checkOut: "Jan 6, 10:00 AM",
  contact: {
    name: "Brett",
    phone: "1.310.569.7880",
    email: "brettgrodeck@gmail.com"
  },
  wifi: {
    network: "Mira Grande",
    password: "3105697880"
  },
  codes: {
    gateEntry: "1159",
    frontDoor: "8803",
    insideGarage: "8803",
    outsideGarage: "7880"
  },
  airbnbUrl: "https://www.airbnb.com/rooms/52685883",
  gatedCommunity: true,
  parking: "3 spots in driveway"
};

// ==================== ENHANCED GOLF DATA ====================
const GOLF_COURSES = [
  {
    id: 1,
    name: "Desert Willow - Firecliff",
    type: "Public",
    price: "$",
    priceRange: "$160-190",
    difficulty: "Hard",
    slope: "140",
    par: 72,
    yardage: "7,056",
    architect: "Hurdzan/Fry/Cook (1997)",
    signature: {
      hole: "#14",
      par: 5,
      description: "Ravine carry with 100-ft drop—brutal slice punishment amid native scrub"
    },
    bestTime: "7 AM dawn calm",
    bestTimeDetail: "Dawn calm for elevation tees, golden hour on boulders",
    vibe: "Rugged explorer's challenge; eco-purists and locals dodging tourist hordes",
    windProtection: "Low",
    decemberSuitability: "Top pick: Cooler air tames desert waste; wildflowers emerge, adding color without distracting from strategy",
    phone: "(760) 346-7060",
    address: "38-995 Desert Willow Dr, Palm Desert, CA 92260",
    bookingUrl: "https://www.desertwillow.com/",
    lat: 33.758423,
    lng: -116.360881,
    clubhouse: {
      name: "The Terrace at Desert Willow",
      style: "Scenic outdoor dining with mountain views",
      signature: "California cuisine with desert-inspired cocktails",
      hours: "6 AM - 6 PM",
      tip: "Post-round drinks on the patio overlooking #18"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800", caption: "Firecliff #14 ravine carry" },
      { url: "https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=800", caption: "Desert landscape" },
      { url: "https://images.unsplash.com/photo-1592919505780-303950717480?w=800", caption: "Mountain backdrop" }
    ],
    insiderTip: "Only course featured on Smithsonian Magazine cover for environmental design. 100+ bunkers teach wind play—essential for December's subtle shifts.",
    awards: ["Golf Digest 'Places To Play'", "Smithsonian Magazine Cover"],
    amenities: ["GPS Carts", "Practice Range", "Putting Green", "Club Rentals $75"],
    featured: true,
    status: "Opens Dec 19 (closed Nov 3-Dec 18 for overseeding)"
  },
  {
    id: 2,
    name: "Desert Willow - Mountain View",
    type: "Public",
    price: "$",
    priceRange: "$150-180",
    difficulty: "Moderate",
    slope: "130",
    par: 72,
    yardage: "6,913",
    architect: "Hurdzan/Fry/Cook (1998)",
    signature: {
      hole: "#9",
      par: 4,
      description: "Dogleg hugging San Jacinto base—cut corner for eagle chance with epic vista"
    },
    bestTime: "9-11 AM",
    bestTimeDetail: "Balanced light/shadow for reading contours",
    vibe: "Approachable sibling to Firecliff; family groups and birdie hunters",
    windProtection: "Medium",
    decemberSuitability: "Strong: Forgiving for holiday rust; December's even temps suit all-day 36-hole loops",
    phone: "(760) 346-7060",
    address: "38-995 Desert Willow Dr, Palm Desert, CA 92260",
    bookingUrl: "https://www.desertwillow.com/",
    lat: 33.758423,
    lng: -116.360881,
    clubhouse: {
      name: "The Terrace at Desert Willow",
      style: "Scenic outdoor dining with mountain views",
      signature: "California cuisine with desert-inspired cocktails",
      hours: "6 AM - 6 PM",
      tip: "Share clubhouse with Firecliff—perfect for 36-hole days"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1596727362302-b8d891c42ab8?w=800", caption: "Mountain View fairway" },
      { url: "https://images.unsplash.com/photo-1600005082646-5be0ce5aa57c?w=800", caption: "San Jacinto views" }
    ],
    insiderTip: "Play both courses for $300 combo deal. More forgiving than Firecliff with 98 bunkers vs 100+.",
    awards: ["Top Public Course California"],
    amenities: ["GPS Carts", "Practice Range", "Putting Green", "Club Rentals $75"],
    valueTier: "Scenery Value King",
    dealStrategy: "Combo deal with Firecliff for $300 total; early bird specials",
    primeRate: "$180-200",
    twilightRate: "$100-130",
    bestBooking: "Direct for combo deals, GolfNow for singles",
    valueReason: "San Jacinto views + forgiving Hurdzan design at 20% less than Firecliff"
  },
  {
    id: 3,
    name: "Indian Wells - Players Course",
    type: "Resort",
    price: "$",
    priceRange: "$150-180",
    difficulty: "Moderate",
    slope: "132",
    par: 72,
    yardage: "7,050",
    architect: "John Fought (2007, renovating 2025)",
    signature: {
      hole: "#18",
      par: 4,
      description: "Island green over water—nerve-testing carry with palm-framed backdrop"
    },
    bestTime: "7-10 AM",
    bestTimeDetail: "Calm breezes, soft morning light on Santa Rosas",
    vibe: "Upscale resort polish; mix of pros and weekend warriors—elegant without snobbery",
    windProtection: "Medium",
    decemberSuitability: "Ideal: Mild temps keep water hazards playable; post-overseed lushness peaks",
    phone: "(760) 346-4653",
    address: "44-500 Indian Wells Lane, Indian Wells, CA 92210",
    bookingUrl: "https://www.indianwellsgolfresort.com/",
    lat: 33.724628,
    lng: -116.329400,
    clubhouse: {
      name: "Kestrel - A Richard Blais Kitchen",
      style: "Celebrity chef restaurant atop 53,000 sq ft clubhouse",
      signature: "Sustainably sourced seafood, dry-aged cuts, craft cocktails",
      hours: "Lunch & Dinner",
      tip: "NEW in 2024! Richard Blais (Top Chef) signature restaurant with panoramic course views"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800", caption: "Players Course island green" },
      { url: "https://images.unsplash.com/photo-1591491719565-9483ee064890?w=800", caption: "Clubhouse exterior" }
    ],
    insiderTip: "Players Course under renovation through 2025—new #17 and #18 holes coming. Request caddie 'John's Line' on signature holes for insider fade path.",
    awards: ["Golfweek Top 25 Municipal", "Golf Magazine Best You Can Play #16"],
    amenities: ["53,000 sq ft Clubhouse", "Trackman Bays", "Golf Academy", "Kestrel Restaurant"],
    status: "Under renovation through late 2025 - Celebrity Course available"
  },
  {
    id: 4,
    name: "Indian Wells - Celebrity Course",
    type: "Resort",
    price: "$",
    priceRange: "$140-170",
    difficulty: "Moderate",
    slope: "128",
    par: 72,
    yardage: "7,000",
    architect: "Clive Clark (2006)",
    signature: {
      hole: "#17",
      par: 3,
      description: "Tiered green over cascading waterfalls—visual drama meets precision"
    },
    bestTime: "11 AM-2 PM",
    bestTimeDetail: "Warming sun highlights floral accents, pre-wind peak",
    vibe: "Glamorous throwback to Skins Game era; attracts celebs quietly reminiscing",
    windProtection: "Medium",
    decemberSuitability: "Excellent: Shorter days favor afternoon glow; low humidity (25%) prevents ball spin issues",
    phone: "(760) 346-4653",
    address: "44-500 Indian Wells Lane, Indian Wells, CA 92210",
    bookingUrl: "https://www.indianwellsgolfresort.com/",
    lat: 33.724628,
    lng: -116.329400,
    clubhouse: {
      name: "Kestrel - A Richard Blais Kitchen & Vue Grille",
      style: "Celebrity chef restaurant + casual grille",
      signature: "Richard Blais California cuisine upstairs, Vue Grille casual downstairs",
      hours: "7 AM - 9 PM",
      tip: "Vue Grille has 'the best potato chips you'll ever eat' per locals"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=800", caption: "Celebrity Course waterfalls" },
      { url: "https://images.unsplash.com/photo-1600005082646-5be0ce5aa57c?w=800", caption: "Mountain views" }
    ],
    insiderTip: "Nicknamed 'Beauty' vs Players' 'Beast'. Host of 2025 PGA National Club Championship (Dec 6-15). Book both courses for $300 combo.",
    awards: ["GOLFPass Top 50 Most Popular US Courses", "Golfweek Top 25 Municipal"],
    amenities: ["53,000 sq ft Clubhouse", "Shots in the Night (night putting)", "Golf Academy"],
    valueTier: "Municipal Polish",
    dealStrategy: "Municipal pricing for resort experience; combo with Players when open",
    primeRate: "$170-200",
    twilightRate: "$100-130",
    bestBooking: "Municipal direct booking, GolfPass deals",
    valueReason: "Resort polish + Richard Blais dining at muni prices"
  },
  {
    id: 5,
    name: "Escena Golf Club",
    type: "Public",
    price: "$",
    priceRange: "$90-120",
    difficulty: "Moderate",
    slope: "128",
    par: 72,
    yardage: "7,191",
    architect: "Nicklaus Design",
    signature: {
      hole: "#16",
      par: 3,
      description: "Island green in lake—approachable yet wind-whipped test"
    },
    bestTime: "10 AM onward",
    bestTimeDetail: "Sheltered from passes, midday warmth without glare",
    vibe: "Modern minimalist oasis; artistic crowd sipping craft brews on mid-century patio",
    windProtection: "High",
    decemberSuitability: "Perfect: Wind breaks via palm groves; heated paths if mornings chill to 45°F",
    phone: "(760) 778-2737",
    address: "1100 Clubhouse View Dr, Palm Springs, CA 92262",
    bookingUrl: "https://escenagolf.com/golf/",
    lat: 33.8317,
    lng: -116.5297,
    clubhouse: {
      name: "Escena Grill",
      style: "Mid-century modern with stunning mountain views",
      signature: "California fusion cuisine, craft cocktails, OpenTable Top 100 Al Fresco",
      hours: "7a-5p Sun-Tue, 7a-9p Wed-Sat",
      tip: "Off-menu 'desert negroni' post-round. Live music Wed-Thu evenings. Wine Wednesday 50% off bottles."
    },
    images: [
      { url: "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800", caption: "Escena island green #16" },
      { url: "https://images.unsplash.com/photo-1600005082646-5be0ce5aa57c?w=800", caption: "San Jacinto backdrop" }
    ],
    insiderTip: "Underrated for solos. Book 30 days ahead via app for best rates. $399/year Escena Club for locals rate. Skip if groups >4—better for contemplative walks.",
    awards: ["OpenTable Top 100 Al Fresco Dining", "Top Public Course California"],
    amenities: ["Mid-Century Clubhouse", "Putting Green", "Chipping Area", "Cleveland Rentals $60"],
    featured: true,
    valueTier: "Hidden Gem",
    dealStrategy: "App-only rates drop to $75-85; Wine Wednesday discount + golf combo",
    primeRate: "$120-150",
    twilightRate: "$75-100",
    bestBooking: "Escena app 30 days ahead, $399/yr membership for locals rate",
    valueReason: "Nicklaus design at muni pricing with OpenTable 100 restaurant"
  },
  {
    id: 6,
    name: "Classic Club",
    type: "Semi-Private",
    price: "$",
    priceRange: "$170-200",
    difficulty: "Hard",
    slope: "142",
    par: 72,
    yardage: "7,305",
    architect: "Arnold Palmer (2006)",
    signature: {
      hole: "#18",
      par: 5,
      description: "Water carry to amphitheater green—tour-level finish with 9 bunkers"
    },
    bestTime: "7-9 AM",
    bestTimeDetail: "Low wind for aggressive lines, sunrise over fairways",
    vibe: "Tournament pedigree; serious players networking amid Palmer's bold strokes",
    windProtection: "Low",
    decemberSuitability: "Great: Post-AMEX vibes linger; crisp air enhances long-iron control",
    phone: "(760) 601-3600",
    address: "75-200 Classic Club Blvd, Palm Desert, CA 92211",
    bookingUrl: "https://www.classicclubgolf.com/book_tt/",
    lat: 33.7528,
    lng: -116.3364,
    clubhouse: {
      name: "Classic Club Restaurant",
      style: "63,000 sq ft Tuscan Village inspired",
      signature: "Fine dining with Bob Hope Gallery memorabilia",
      hours: "7 AM - Sunset",
      tip: "Bob Hope Gallery displays his lifetime golf memorabilia collection"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800", caption: "Classic Club #18" },
      { url: "https://images.unsplash.com/photo-1591491719565-9483ee064890?w=800", caption: "Tuscan clubhouse" }
    ],
    insiderTip: "No palm trees—only pines! 30 acres of lakes on 14 holes. Freeway-visible clubhouse hides private putting lab—book via app. #12 'Arnie's Oasis' is par-3 semi-island.",
    awards: ["Bob Hope Classic Host 2006-2008", "GolfWeek America's Best #7", "Top 25 Layout USA"],
    amenities: ["63,000 sq ft Clubhouse", "Two-Tiered Range", "Bob Hope Gallery", "Locker Rooms"],
    valueTier: "Tournament Quality",
    dealStrategy: "Post-AMEX tournament conditioning at regular rates; app specials",
    primeRate: "$200-230",
    twilightRate: "$120-150",
    bestBooking: "Direct booking, classic club app specials",
    valueReason: "Palmer design + tournament conditioning for under PGA West prices"
  },
  {
    id: 7,
    name: "PGA West - Stadium Course",
    type: "Resort",
    price: "$$",
    priceRange: "$220-250",
    difficulty: "Hard",
    slope: "150",
    par: 72,
    yardage: "7,300",
    architect: "Pete Dye (1986)",
    signature: {
      hole: "#17 'Alcatraz'",
      par: 3,
      description: "Island green amid moonscape of rocks—infamous for drowning balls. Lee Trevino's $175K hole-in-one here."
    },
    bestTime: "Pre-noon",
    bestTimeDetail: "Avoid afternoon gusts amplifying Dye's cruelty",
    vibe: "Overhyped corporate gauntlet; Tour chasers vs. humbled hackers",
    windProtection: "Low",
    decemberSuitability: "Viable but skip: Brutal for mid-handicaps in variable winds; better for low scores only",
    phone: "(760) 564-7170",
    address: "56150 PGA Blvd, La Quinta, CA 92253",
    bookingUrl: "https://www.pgawest.com/golf/tee-times",
    lat: 33.6897,
    lng: -116.2894,
    clubhouse: {
      name: "Ernie's Bar & Grill",
      style: "Grand showplace clubhouse—most elaborate at PGA West",
      signature: "Breakfast, lunch, dinner with tournament atmosphere",
      hours: "6 AM - 8 PM",
      tip: "Savor your survival in the most grand clubhouse at PGA West"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800", caption: "Alcatraz #17 island green" },
      { url: "https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=800", caption: "#16 San Andreas Fault bunker" }
    ],
    insiderTip: "#16 'San Andreas Fault' has 19-FOOT DEEP bunker. Q-School Finals host. PGA Tour players complained so much it's no longer regular stop. Go for the story, not the score.",
    awards: ["Golf Magazine Top 100 World", "Golf Digest #4 Toughest USA", "American Express Host"],
    amenities: ["Showplace Clubhouse", "5 Sets of Tees", "Spectator Mounding"],
    warning: true,
    status: "Cart-path-only Dec 8-29 post-overseed"
  },
  {
    id: 8,
    name: "PGA West - Mountain Course",
    type: "Resort",
    price: "$",
    priceRange: "$180-210",
    difficulty: "Hard",
    slope: "138",
    par: 72,
    yardage: "6,732",
    architect: "Pete Dye (1987)",
    signature: {
      hole: "#16",
      par: 3,
      description: "Downhill over boulders to elevated green—Dye's desert theater"
    },
    bestTime: "Early afternoon",
    bestTimeDetail: "Sunset shadows add drama without blinding approaches",
    vibe: "Dramatic foothills escape; adventurers framing Instagram rock drops",
    windProtection: "Medium",
    decemberSuitability: "Solid: Elevation cools play; December's short days fit twilight finishes",
    phone: "(760) 564-7170",
    address: "56150 PGA Blvd, La Quinta, CA 92253",
    bookingUrl: "https://www.pgawest.com/golf/tee-times",
    lat: 33.6897,
    lng: -116.2894,
    clubhouse: {
      name: "PGA West Clubhouse",
      style: "Shared facility with Stadium Course",
      signature: "Full service dining and bar",
      hours: "6 AM - 8 PM",
      tip: "Less crowded than Stadium—locals' choice for Dye experience"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1592919505780-303950717480?w=800", caption: "Mountain Course boulders" }
    ],
    insiderTip: "Better Dye experience than Stadium without the ego bruising. Nestled at Santa Rosa base with stunning visuals.",
    awards: ["Pete Dye Design"],
    amenities: ["Shared Clubhouse", "Practice Facilities"]
  },
  {
    id: 9,
    name: "PGA West - Greg Norman Course",
    type: "Resort",
    price: "$",
    priceRange: "$160-190",
    difficulty: "Moderate",
    slope: "135",
    par: 72,
    yardage: "7,200",
    architect: "Greg Norman",
    signature: {
      hole: "#9",
      par: 4,
      description: "Shark-tooth bunkers—Norman's sandbelt echo in palms"
    },
    bestTime: "8-11 AM",
    bestTimeDetail: "Morning light reveals hidden contours",
    vibe: "Aussie-outback fusion; laid-back groups with post-round yarns",
    windProtection: "Medium",
    decemberSuitability: "Good: Wide corridors forgive holiday slices; low precip keeps sand firm",
    phone: "(760) 564-7170",
    address: "56150 PGA Blvd, La Quinta, CA 92253",
    bookingUrl: "https://www.pgawest.com/golf/tee-times",
    lat: 33.6897,
    lng: -116.2894,
    clubhouse: {
      name: "PGA West Clubhouse",
      style: "Shared resort facility",
      signature: "Australian-inspired casual atmosphere",
      hours: "6 AM - 8 PM",
      tip: "Only Greg Norman design in Coachella Valley"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1600005082646-5be0ce5aa57c?w=800", caption: "Norman Course fairway" }
    ],
    insiderTip: "Only Norman design in valley. 102 white crushed marble bunkers. 68 acres of turf vs typical 100+. #9's 'tooth' bunkers glow at dusk—photo op.",
    awards: ["Greg Norman Signature Design"],
    amenities: ["102 Marble Bunkers", "Outback Theme"]
  },
  {
    id: 10,
    name: "PGA West - Nicklaus Tournament",
    type: "Resort",
    price: "$",
    priceRange: "$180-210",
    difficulty: "Moderate",
    slope: "135",
    par: 72,
    yardage: "7,204",
    architect: "Jack Nicklaus",
    signature: {
      hole: "#18",
      par: 5,
      description: "Water island green—dramatic closer with two island greens on course"
    },
    bestTime: "Afternoon",
    bestTimeDetail: "Sunset views if winds are light",
    vibe: "Polished and exclusive; forgiving off tee but demanding around greens",
    windProtection: "Medium",
    decemberSuitability: "Strong: Nicklaus challenge without Dye's punishment",
    phone: "(760) 564-7170",
    address: "56150 PGA Blvd, La Quinta, CA 92253",
    bookingUrl: "https://www.pgawest.com/golf/tee-times",
    lat: 33.6897,
    lng: -116.2894,
    clubhouse: {
      name: "PGA West Clubhouse",
      style: "Tournament-caliber facility",
      signature: "American Express tournament host venue",
      hours: "6 AM - 8 PM",
      tip: "Co-hosts American Express with Stadium Course"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800", caption: "Nicklaus Tournament #18" }
    ],
    insiderTip: "Rare feature: TWO island greens. Very forgiving off tee, extremely demanding around greens. American Express co-host with Stadium.",
    awards: ["American Express Host", "Jack Nicklaus Signature"],
    amenities: ["Tournament Conditioning", "Two Island Greens"]
  },
  {
    id: 11,
    name: "Tahquitz Creek - Legend Course",
    type: "Public",
    price: "$",
    priceRange: "$70-100",
    difficulty: "Easy",
    slope: "122",
    par: 72,
    yardage: "6,815",
    architect: "Ted Robinson",
    signature: {
      hole: "#7",
      par: 3,
      description: "Over creek to elevated green—simple scenic opener"
    },
    bestTime: "Anytime",
    bestTimeDetail: "Minimal wind exposure, even temps all day",
    vibe: "Budget-friendly local hangout; laid-back party atmosphere with post-round beers",
    windProtection: "High",
    decemberSuitability: "Budget hero: Affordable entry; rye overseed ensures smooth rolls in cool air",
    phone: "(760) 328-1005",
    address: "1885 Golf Club Dr, Palm Springs, CA 92264",
    bookingUrl: "https://www.tahquitzcreekgolf.com/",
    lat: 33.8089,
    lng: -116.5411,
    clubhouse: {
      name: "Tahquitz Creek Grill",
      style: "Casual local hangout",
      signature: "Cold beers and burgers post-round",
      hours: "6 AM - 6 PM",
      tip: "Free 'whisper tour' audio guide app narrates hole histories"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1596727362302-b8d891c42ab8?w=800", caption: "Legend Course creek" }
    ],
    insiderTip: "Muni magic! Download free 'whisper tour' audio guide app for hole histories. Fee hike paused—stays ~$58 weekdays. Perfect intro for casual players.",
    awards: ["Best Value Palm Springs"],
    amenities: ["Driving Range", "Practice Green", "Audio Tour App"],
    valueTier: "Best Value",
    dealStrategy: "GolfNow Hot Deals often $70-90; mid-week twilight post-1 PM: $60-90",
    primeRate: "$100-130",
    twilightRate: "$60-90",
    bestBooking: "GolfNow Hot Deals, direct call for 'local' rates",
    valueReason: "True muni gem - 90% of the wow at 60% cost of PGA West"
  },
  {
    id: 12,
    name: "Tahquitz Creek - Resort Course",
    type: "Public",
    price: "$",
    priceRange: "$80-110",
    difficulty: "Moderate",
    slope: "130",
    par: 72,
    yardage: "6,705",
    architect: "Ted Robinson",
    signature: {
      hole: "#12",
      par: 4,
      description: "Rolling elevation with mountain frame—photo gold"
    },
    bestTime: "Morning",
    bestTimeDetail: "Cooler for climbs, avoiding midday fatigue",
    vibe: "Scenic everyman's track; families easing into valley golf",
    windProtection: "High",
    decemberSuitability: "Reliable: Water features sparkle in low sun; no holiday surcharges",
    phone: "(760) 328-1005",
    address: "1885 Golf Club Dr, Palm Springs, CA 92264",
    bookingUrl: "https://www.tahquitzcreekgolf.com/",
    lat: 33.8089,
    lng: -116.5411,
    clubhouse: {
      name: "Tahquitz Creek Grill",
      style: "Shared with Legend Course",
      signature: "Local favorite for quick bites",
      hours: "6 AM - 6 PM",
      tip: "Play both courses for full Tahquitz experience"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1600005082646-5be0ce5aa57c?w=800", caption: "Resort Course mountain views" }
    ],
    insiderTip: "More elevation changes than Legend sibling. Water features sparkle in December's low sun. No holiday surcharges!",
    amenities: ["Shared Facilities", "Family Friendly"],
    valueTier: "Best Value",
    dealStrategy: "GolfNow Hot Deals often $70-90; mid-week twilight post-1 PM: $60-90",
    primeRate: "$100-130",
    twilightRate: "$60-90",
    bestBooking: "GolfNow Hot Deals, direct call for 'local' rates",
    valueReason: "True muni gem - 90% of the wow at 60% cost of PGA West"
  },
  {
    id: 13,
    name: "SilverRock Golf Resort",
    type: "Resort",
    price: "$",
    priceRange: "$150-180",
    difficulty: "Hard",
    slope: "136",
    par: 72,
    yardage: "7,578",
    architect: "Arnold Palmer",
    signature: {
      hole: "#18",
      par: 5,
      description: "Oasis lake chain—Palmer's watery climax with stunning Santa Rosa backdrop"
    },
    bestTime: "Early morning",
    bestTimeDetail: "Calm for 7,200-yard bombers",
    vibe: "Epic length test; groups ripping drivers amid Santa Rosas",
    windProtection: "Low",
    decemberSuitability: "Bomber's delight: Long but forgiving in mild winds; sunset oasis magic",
    phone: "(760) 777-8884",
    address: "79179 Ahmanson Ln, La Quinta, CA 92253",
    bookingUrl: "https://www.silverrock.org/",
    lat: 33.6789,
    lng: -116.2856,
    clubhouse: {
      name: "SilverRock Grill",
      style: "Resort dining with valley views",
      signature: "Post-round steaks and cocktails",
      hours: "6:30 AM - 7 PM",
      tip: "Eagles nest nearby—birdwatching between shots"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800", caption: "SilverRock oasis finish" }
    ],
    insiderTip: "Longest valley test at 7,578 yards. Demands 300+ drives—skip if not bombing. Oasis chain has eagles nesting nearby. Sunset oasis magic in December.",
    awards: ["Arnold Palmer Design", "Humana Challenge Host"],
    amenities: ["7,500+ Yards", "Oasis Views", "Wildlife"],
    valueTier: "Bomber's Deal",
    dealStrategy: "Length premium but value for bombers; early morning best rates",
    primeRate: "$180-210",
    twilightRate: "$110-140",
    bestBooking: "Direct tee times, GolfNow flash sales",
    valueReason: "7,500+ yards of Palmer design - best value for long hitters"
  },
  {
    id: 14,
    name: "Marriott Shadow Ridge",
    type: "Resort",
    price: "$",
    priceRange: "$140-170",
    difficulty: "Moderate",
    slope: "134",
    par: 71,
    yardage: "6,900",
    architect: "Nick Faldo",
    signature: {
      hole: "#18",
      par: 5,
      description: "Risk-reward over lake—Faldo's fitting closer"
    },
    bestTime: "Mid-morning",
    bestTimeDetail: "Afternoon warmth for water shots",
    vibe: "Chain luxury with heart; resort crowds unwinding poolside",
    windProtection: "Medium",
    decemberSuitability: "Comfortable: Heated carts for chills; family-friendly in mild weather",
    phone: "(760) 674-2700",
    address: "9002 Shadow Ridge Rd, Palm Desert, CA 92211",
    bookingUrl: "https://www.shadowridgegolf.com/",
    lat: 33.7456,
    lng: -116.3789,
    clubhouse: {
      name: "Shadow Ridge Restaurant",
      style: "Marriott resort dining",
      signature: "California casual with mountain views",
      hours: "6 AM - 6 PM",
      tip: "Stay & Play packages available through Marriott"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1596727362302-b8d891c42ab8?w=800", caption: "Shadow Ridge #18" }
    ],
    insiderTip: "Faldo's subtlety—more strategic than flashy water. Better alternative to flashy resorts. Heated carts in December mornings.",
    awards: ["Nick Faldo Design"],
    amenities: ["Heated Carts", "Resort Packages", "Family Friendly"]
  },
  {
    id: 15,
    name: "Eagle Falls Golf Course",
    type: "Public/Casino",
    price: "$",
    priceRange: "$90-120",
    difficulty: "Hard",
    slope: "140",
    par: 72,
    yardage: "6,700",
    architect: "Clive Clark",
    signature: {
      hole: "#9",
      par: 3,
      description: "Waterfall drop—Clark's vertical thrill with stunning cascade"
    },
    bestTime: "Late morning",
    bestTimeDetail: "Sun warms tiers, winds low",
    vibe: "Casino-adjacent adrenaline; high-rollers chasing comps",
    windProtection: "Medium",
    decemberSuitability: "Thrilling: Dramatic drops pop in clear light; indoor pro shop for wind breaks",
    phone: "(760) 238-5633",
    address: "26224 Date Palm Dr, Indio, CA 92203",
    bookingUrl: "https://www.eaglefallsgolf.com/",
    lat: 33.7234,
    lng: -116.2156,
    clubhouse: {
      name: "Eagle Falls Grille",
      style: "Casino-adjacent dining",
      signature: "Quick bites and casino comps",
      hours: "6 AM - 6 PM",
      tip: "Casino play can earn golf comps—ask about rewards"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1592919505780-303950717480?w=800", caption: "Eagle Falls waterfall hole" }
    ],
    insiderTip: "Casino edge—comps via play at Fantasy Springs. Waterfall #9 mists in morning cool—refreshing sensory hit. Indoor pro shop for wind breaks.",
    awards: ["Best Casino Course California"],
    amenities: ["Casino Comps", "Waterfall Feature", "Indoor Pro Shop"],
    valueTier: "Best $/Challenge",
    dealStrategy: "Casino comps via Fantasy Springs play; afternoon rates drop 40%",
    primeRate: "$120-150",
    twilightRate: "$70-95",
    bestBooking: "Fantasy Springs casino player card for comps, direct booking",
    valueReason: "140 slope championship test at budget pricing with casino perks"
  },
  {
    id: 16,
    name: "Palm Desert Country Club",
    type: "Public",
    price: "$",
    priceRange: "$70-100",
    difficulty: "Moderate",
    slope: "126",
    par: 72,
    yardage: "6,500",
    architect: "Traditional Desert",
    signature: {
      hole: "#10",
      par: 4,
      description: "Palm-lined dogleg—classic desert flow"
    },
    bestTime: "Mid-morning",
    bestTimeDetail: "Balanced for elevation reads",
    vibe: "Underrated gem; locals' quiet escape from I-10 buzz",
    windProtection: "High",
    decemberSuitability: "Value star: Pristine post-seed; cool temps highlight tree-framed views",
    phone: "(760) 345-2525",
    address: "77200 California Dr, Palm Desert, CA 92211",
    bookingUrl: "https://palmdesertcc.com/",
    lat: 33.7567,
    lng: -116.3890,
    clubhouse: {
      name: "PDCC Restaurant",
      style: "Classic country club dining",
      signature: "Local favorite pub with 'valley view' booth",
      hours: "7 AM - 5 PM",
      tip: "Post-round pub's 'valley view' booth overlooks #18—networking spot"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1596727362302-b8d891c42ab8?w=800", caption: "Palm Desert CC palms" }
    ],
    insiderTip: "2025 'Best Public' nominee. Post-round pub's 'valley view' booth overlooks #18—networking spot for locals. Great value.",
    awards: ["2025 Best Public Nominee"],
    amenities: ["Value Pricing", "Local Hangout", "Networking Spot"]
  },
  {
    id: 17,
    name: "Mission Lakes - Boulder Course",
    type: "Public",
    price: "$",
    priceRange: "$60-90",
    difficulty: "Moderate",
    slope: "124",
    par: 71,
    yardage: "6,300",
    architect: "Ted Robinson",
    signature: {
      hole: "#3",
      par: 4,
      description: "Mountainside tee-off—valley-spanning panorama"
    },
    bestTime: "7-10 AM",
    bestTimeDetail: "Crisp air for high tees, sunrise glow",
    vibe: "Elevated hideaway; couples and juniors on shorter Pebble sibling",
    windProtection: "Medium",
    decemberSuitability: "Scenic standout: Highest vantage cools play; low crowds mid-week",
    phone: "(760) 329-8061",
    address: "8484 Clubhouse Blvd, Desert Hot Springs, CA 92240",
    bookingUrl: "https://missionlakesgolf.com/",
    lat: 33.9234,
    lng: -116.5012,
    clubhouse: {
      name: "Mission Lakes Grill",
      style: "Elevated mountain views",
      signature: "Breakfast burritos with panoramic views",
      hours: "6 AM - 5 PM",
      tip: "#3 tee's panorama at dawn—locals' sunrise ritual, no carts needed"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1592919505780-303950717480?w=800", caption: "Mission Lakes panorama" }
    ],
    insiderTip: "Highest vantage point (1,000 ft up). #3 tee's panorama at dawn is locals' sunrise ritual—no carts needed for the view. Low crowds mid-week.",
    awards: ["Best Views Palm Springs"],
    amenities: ["1,000 ft Elevation", "Panoramic Views", "Sunrise Ritual Spot"]
  },
  {
    id: 18,
    name: "The Citrus Club",
    type: "Public",
    price: "$",
    priceRange: "$80-110",
    difficulty: "Moderate",
    slope: "128",
    par: 71,
    yardage: "6,400",
    architect: "Desert Classic",
    signature: {
      hole: "#6",
      par: 3,
      description: "Citrus-grove carry—fragrant, fruit-dotted green"
    },
    bestTime: "Afternoon",
    bestTimeDetail: "Warmer for grove walks",
    vibe: "Citrus-scented retreat; foodies pairing rounds with farm-fresh bites",
    windProtection: "High",
    decemberSuitability: "Fresh twist: Orchards buffer winds; December citrus harvest adds sensory pop",
    phone: "(760) 775-2420",
    address: "80-901 Citrus Club Dr, La Quinta, CA 92253",
    bookingUrl: "https://citrusclubgolf.com/",
    lat: 33.6923,
    lng: -116.2678,
    clubhouse: {
      name: "Citrus Grill",
      style: "Farm-fresh dining amid groves",
      signature: "Fresh-squeezed OJ and citrus-inspired dishes",
      hours: "6:30 AM - 5 PM",
      tip: "#6's grove yields fresh-squeezed post-round OJ—ties into valley's ag roots"
    },
    images: [
      { url: "https://images.unsplash.com/photo-1600005082646-5be0ce5aa57c?w=800", caption: "Citrus Club groves" }
    ],
    insiderTip: "Niche charmer! #6's grove yields fresh-squeezed post-round OJ—ties into valley's ag roots. Orchards buffer December winds. Citrus harvest adds sensory pop.",
    awards: ["Most Unique Course Experience"],
    amenities: ["Citrus Groves", "Farm-Fresh OJ", "Wind-Protected"]
  }
];

// ==================== COMPREHENSIVE RESTAURANT DATA ====================
const RESTAURANTS = {
  breakfast: [
    {
      id: 1,
      name: "Farm",
      neighborhood: "Downtown",
      address: "6 La Plaza, Palm Springs, CA 92262",
      price: "$",
      why: "Only crepes using Medjool dates from the grove 2 miles away—the date-ricotta version outsells everything else 3:1",
      bestTable: "Garden corner under the bougainvillea—morning light is Instagram gold",
      parking: "Free 2-hr on Museum Way; arrive before 9 AM or circle",
      secret: "Off-menu 'Farm Mess': scrambled eggs folded into a crepe with bacon, gruyère, and chives—regulars only know",
      kidScore: 7,
      decemberTip: "December's cooler mornings make the garden patio perfect; space heaters appear when temps drop below 60°F",
      tags: ["French", "Patio", "Romantic", "Brunch", "Garden"],
      phone: "(760) 322-2724",
      website: "https://www.farmpalmsprings.com/",
      hours: "8 AM - 2 PM",
      reservationRequired: false,
      reservationPlatform: null,
      reservationUrl: null,
      reservationNote: "Walk-ins only. Arrive before 9 AM weekends to avoid wait.",
      fullDescription: "Tucked into the historic La Plaza courtyard, Farm has been the desert's premier French-inspired breakfast destination since 2008. The garden patio transports you to Provence, with climbing bougainvillea and bistro seating where Palm Springs' art gallery crowd lingers over cafe au lait. Their crepes—made with buckwheat flour and filled with ingredients sourced from Coachella Valley farms—have achieved cult status, particularly the signature date-ricotta version using Medjool dates from groves just two miles away.",
      images: [
        { url: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800", caption: "Signature date-ricotta crepe" },
        { url: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800", caption: "Garden patio seating" },
        { url: "https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=800", caption: "French toast with local dates" }
      ],
      signatureDish: {
        name: "Date-Ricotta Crepe",
        description: "Buckwheat crepe filled with fresh ricotta, Medjool dates from local groves, toasted walnuts, and wildflower honey drizzle",
        price: "$17"
      },
      atmosphere: "Romantic Provençal courtyard with morning desert light filtering through palms; quiet conversations over cafe au lait; art gallery crowd and weekend couples escaping the tourist strip",
      crowdLevel: {
        weekday: "Moderate—easy seating by 9 AM",
        weekend: "Very busy—expect 20-30 min wait after 9:30 AM, no reservations"
      },
      insiderTip: "The off-menu 'Farm Mess' (scrambled eggs folded into a crepe with bacon, gruyère, and chives) is a regulars-only secret—just ask. Arrive before 9 AM on weekends to claim the garden corner table. Their housemade lavender lemonade is the perfect pairing for any sweet crepe.",
      featured: false,
      lat: 33.8234,
      lng: -116.5456
    },
    {
      id: 2,
      name: "Cheeky's",
      neighborhood: "Uptown Design District",
      address: "622 N Palm Canyon Dr, Palm Springs, CA 92262",
      price: "$",
      why: "The bacon flight—5 styles including maple-espresso—is why food bloggers make pilgrimages here",
      bestTable: "High-top by the open kitchen window for chef interaction",
      parking: "Metered street; free lot behind Ace Hotel overflow",
      secret: "Ask for the 'Cheeky's Benedict' with pork belly instead of Canadian bacon—staff favorite, not on menu",
      kidScore: 5,
      decemberTip: "Weekend waits hit 90 min in peak season; put name in, grab coffee at Ernest next door, they'll text you",
      tags: ["Brunch", "Creative", "Bacon", "Foodie", "Worth the Wait"],
      phone: "(760) 327-7595",
      website: "https://www.cheekysps.com/",
      hours: "8 AM - 2 PM (Thu-Mon, closed Tue-Wed)",
      reservationRequired: false,
      reservationPlatform: null,
      reservationUrl: null,
      reservationNote: "No reservations accepted. Put your name in and grab coffee at Ernest next door—they'll text you.",
      fullDescription: "Cheeky's transformed Palm Springs brunch culture when it opened in 2008, and the weekend lines haven't stopped since. Chef Tara Lazar's ever-changing menu showcases creative California cuisine with global influences—but the legendary bacon flight remains constant. The casual, art-filled space in the Uptown Design District attracts serious foodies willing to wait for inventive dishes you won't find anywhere else in the desert.",
      images: [
        { url: "https://images.unsplash.com/photo-1528607929212-2636ec44253e?w=800", caption: "The famous bacon flight" },
        { url: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800", caption: "Creative brunch plates" },
        { url: "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=800", caption: "Open kitchen energy" }
      ],
      signatureDish: {
        name: "Bacon Flight",
        description: "Five preparations of house-cured bacon: maple-espresso, jalapeño-brown sugar, applewood classic, black pepper, and rotating seasonal",
        price: "$16"
      },
      atmosphere: "Buzzing foodie mecca with rotating local art; open kitchen energy; mix of LA weekenders, design-district shoppers, and bacon-obsessed pilgrims comparing flight notes",
      crowdLevel: {
        weekday: "Moderate—30-45 min wait typical",
        weekend: "Intense—90+ min waits common; arrive at 7:45 AM or after 12:30 PM"
      },
      insiderTip: "Ask for the 'Cheeky's Benedict' with pork belly instead of Canadian bacon—it's the staff favorite but never printed on menu. Put your name in, grab coffee at Ernest Coffee next door, and they'll text when ready. The menu changes weekly, so follow their Instagram for specials.",
      featured: true,
      lat: 33.8312,
      lng: -116.5498
    },
    {
      id: 3,
      name: "Wilma & Frieda's",
      neighborhood: "Palm Desert",
      address: "73575 El Paseo, Palm Desert, CA 92260",
      price: "$",
      why: "The short-rib benedict with duck fat hollandaise is worth the 20-minute drive from Palm Springs—nothing downtown compares",
      bestTable: "Patio table #7 for unobstructed El Paseo people-watching",
      parking: "Free structure on Larkspur; validate inside",
      secret: "Duck fat hollandaise can go on anything—ask for it on the hash browns (life-changing)",
      kidScore: 8,
      decemberTip: "El Paseo holiday shoppers create midweek crowds; early December before the 15th is sweet spot",
      tags: ["Brunch", "Comfort Food", "Family-Friendly", "El Paseo", "Benedict"],
      phone: "(760) 773-2807",
      website: "https://www.wilmafrieda.com/",
      hours: "7 AM - 2 PM",
      reservationRequired: false,
      reservationPlatform: "Yelp",
      reservationUrl: "https://www.yelp.com/reservations/wilma-and-friedas-palm-desert",
      reservationNote: "Walk-ins work but Yelp waitlist available for peak times.",
      fullDescription: "Named after the owners' grandmothers, Wilma & Frieda's anchors the Palm Desert dining scene on the upscale El Paseo shopping corridor. The restaurant has earned a devoted following for its elevated comfort food, particularly the short-rib benedict swimming in duck fat hollandaise that's become a Coachella Valley legend. The spacious patio offers prime people-watching as shoppers stroll between galleries and boutiques.",
      images: [
        { url: "https://images.unsplash.com/photo-1608039829572-9b0189a0e76f?w=800", caption: "Short-rib eggs benedict" },
        { url: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=800", caption: "Fluffy buttermilk pancakes" },
        { url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800", caption: "El Paseo patio scene" }
      ],
      signatureDish: {
        name: "Short-Rib Benedict",
        description: "Slow-braised short rib over crispy potato cake, two poached eggs, and duck fat hollandaise with pickled onions and microgreens",
        price: "$22"
      },
      atmosphere: "Polished but welcoming brunch destination; El Paseo shoppers mixed with valley regulars; spacious patio with mountain views; the sound of clinking mimosa glasses",
      crowdLevel: {
        weekday: "Light to moderate—easy seating before 10 AM",
        weekend: "Heavy—45+ min waits after 9 AM; put name in early and browse El Paseo"
      },
      insiderTip: "The duck fat hollandaise can go on anything—ask for it on your hash browns and thank me later. Table #7 on the patio has the best El Paseo sightlines. Worth the 20-minute drive from Palm Springs—nothing downtown touches this benedict.",
      featured: true,
      lat: 33.7223,
      lng: -116.3737
    },
    {
      id: 4,
      name: "Elmer's Restaurant",
      neighborhood: "North Palm Springs",
      address: "1030 E Palm Canyon Dr, Palm Springs, CA 92264",
      price: "$",
      why: "The 62-year-old German pancake recipe is why snowbirds return every winter—unchanged since 1960",
      bestTable: "Booth #3 by the window for mountain views and morning sun",
      parking: "Large free lot—never an issue",
      secret: "Ask for German pancake with lingonberry sauce instead of syrup—authentic Nordic style, not advertised",
      kidScore: 9,
      decemberTip: "Snowbird season means early crowds; the 6:30 AM senior rush clears by 8 AM, then it's calm",
      tags: ["Diner", "Classic", "German", "Pancakes", "Family-Friendly", "Value"],
      phone: "(760) 327-8419",
      website: "https://www.eatatelmers.com/",
      hours: "6 AM - 9 PM",
      reservationRequired: false,
      reservationPlatform: null,
      reservationUrl: null,
      reservationNote: "No reservations. Classic diner—just walk in. Never a wait after 8 AM.",
      fullDescription: "A Palm Springs institution since 1960, Elmer's is where the desert's snowbird population has been starting their mornings for over six decades. The German-American menu reflects founder Elmer Brunner's heritage, with the puffy oven-baked German pancake recipe remaining unchanged since opening day. Career waitresses call everyone 'hon,' coffee cups never run empty, and the vinyl booths have hosted three generations of families. It's unpretentious comfort in a town that sometimes forgets its roots.",
      images: [
        { url: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800", caption: "Famous German pancake" },
        { url: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800", caption: "Classic breakfast spread" },
        { url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800", caption: "Retro diner interior" }
      ],
      signatureDish: {
        name: "German Pancake",
        description: "Puffy oven-baked pancake (Dutch baby style) with powdered sugar, fresh lemon, and whipped butter—recipe unchanged since 1960",
        price: "$14"
      },
      atmosphere: "Time-capsule diner with vinyl booths and counter seating; early-bird retirees reading newspapers; career waitresses who've worked here for decades; the comforting clatter of a busy American kitchen",
      crowdLevel: {
        weekday: "Light after 8 AM—snowbird rush is 6:30-7:30 AM",
        weekend: "Moderate—steady but rarely a wait"
      },
      insiderTip: "Ask for the German pancake with lingonberry sauce instead of syrup—it's the authentic Nordic preparation but not advertised. Booth #3 catches morning sun with mountain views. The senior crowd clears by 8 AM, leaving a calm window until the late-risers arrive at 10.",
      featured: false,
      lat: 33.8156,
      lng: -116.5378
    }
  ],
  lunch: [
    {
      id: 5,
      name: "Clandestino",
      neighborhood: "Downtown",
      address: "175 N Palm Canyon Dr, Palm Springs, CA 92262",
      price: "$",
      why: "The only restaurant nixtamalizing their own corn for tortillas—you can taste the 12-hour process in every bite",
      bestTable: "Back corner booth—darkest, most intimate spot in the restaurant",
      parking: "Garage on Andreas Road, first hour free",
      secret: "The mole negro isn't on the regular menu—ask if they have it; it takes 3 days to make",
      kidScore: 6,
      decemberTip: "Quieter at lunch; dinner requires reservations in season. December mole specials are worth planning around.",
      tags: ["Mexican", "Hidden Gem", "Craft Cocktails", "Date Night", "Authentic"],
      phone: "(760) 832-5238",
      website: "https://www.clandestinops.com/",
      hours: "11 AM - 10 PM",
      reservationRequired: false,
      reservationPlatform: "Resy",
      reservationUrl: "https://resy.com/cities/palm-springs/clandestino",
      reservationNote: "Walk-ins work for lunch. Dinner in December: book 3-5 days ahead on Resy.",
      fullDescription: "Clandestino lives up to its secretive name—blink and you'll miss the understated entrance on Palm Canyon Drive. Inside, the moody cantina atmosphere with exposed brick and candlelight belies the serious culinary operation: this is the only restaurant in the valley nixtamalizing their own corn, a 12-hour process that produces tortillas with depth and nuttiness you won't find elsewhere. The mezcal program rivals specialty bars in Mexico City, and the mole negro—when available—represents three days of labor in every bite.",
      images: [
        { url: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800", caption: "Housemade corn tortillas" },
        { url: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=800", caption: "Carne asada plate" },
        { url: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800", caption: "Mezcal collection" },
        { url: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800", caption: "Intimate cantina atmosphere" }
      ],
      signatureDish: {
        name: "Carnitas Tacos",
        description: "Three tacos with 8-hour braised Kurobuta pork, pineapple-habanero salsa, pickled onion, and cilantro on house-nixtamalized blue corn tortillas",
        price: "$18"
      },
      atmosphere: "Speakeasy-meets-cantina with exposed brick and votives; serious mezcal collectors at the bar; date-night couples in dark booths; the quiet intensity of people focused on exceptional food",
      crowdLevel: {
        weekday: "Light—walk-in friendly even at dinner",
        weekend: "Moderate to busy—reservations smart for dinner; lunch always easy"
      },
      insiderTip: "The mole negro isn't on the regular menu—ask your server if they have it (takes 3 days to make, only available Thursday-Sunday). The back corner booth is the most private table in Palm Springs. Let the bartender choose your mezcal—describe what you like and trust their expertise.",
      featured: true,
      lat: 33.8245,
      lng: -116.5465
    },
    {
      id: 6,
      name: "Rooster and the Pig",
      neighborhood: "Palm Springs",
      address: "356 S Indian Canyon Dr, Palm Springs, CA 92262",
      price: "$",
      why: "Vietnamese-Cajun fusion that shouldn't work but absolutely does—the crawfish pho is a revelation",
      bestTable: "Communal table center seat for the full chaotic energy",
      parking: "Free lot behind building, enter from Arenas",
      secret: "Pho with bone marrow isn't listed—ask for 'the good stuff' added to any pho",
      kidScore: 5,
      decemberTip: "December specials often include limited crab dishes; follow their Instagram for announcements",
      tags: ["Vietnamese", "Cajun", "Fusion", "Creative", "Communal"],
      phone: "(760) 832-6691",
      website: "https://www.roosterandthepig.com/",
      hours: "11 AM - 9 PM",
      reservationRequired: false,
      reservationPlatform: null,
      reservationUrl: null,
      reservationNote: "No reservations. Put name in and wait—communal tables mean turnover is quick.",
      fullDescription: "When a Vietnamese chef from Houston brings Cajun influences to the California desert, you get Rooster and the Pig—a culinary mashup that locals have embraced as one of the most exciting kitchens in the valley. The crawfish pho epitomizes the concept: rich Vietnamese broth meets Louisiana shellfish in a bowl that somehow makes perfect sense. The casual, communal-table setup encourages conversation between strangers united by adventurous eating.",
      images: [
        { url: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800", caption: "Crawfish pho fusion" },
        { url: "https://images.unsplash.com/photo-1569058242567-93de6f36f8e6?w=800", caption: "Vietnamese spring rolls" },
        { url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800", caption: "Communal dining atmosphere" }
      ],
      signatureDish: {
        name: "Crawfish Pho",
        description: "Traditional pho broth with Louisiana crawfish, rice noodles, Thai basil, bean sprouts, and Cajun seasoning",
        price: "$19"
      },
      atmosphere: "Energetic and casual with communal tables; strangers becoming friends over shared dishes; the happy chaos of a chef doing something no one else is trying",
      crowdLevel: {
        weekday: "Moderate—usually seats available",
        weekend: "Busy—30-45 min waits for dinner, lunch easier"
      },
      insiderTip: "Ask for 'the good stuff' (bone marrow) added to any pho—it's not listed but they'll do it. The communal table center seats give you the best energy and easiest access to share plates. December often brings special crab dishes; follow their Instagram.",
      featured: false,
      lat: 33.8198,
      lng: -116.5445
    },
    {
      id: 7,
      name: "Sandfish Sushi & Whiskey",
      neighborhood: "Uptown",
      address: "801 N Palm Canyon Dr, Palm Springs, CA 92262",
      price: "$$",
      why: "Tokyo-quality omakase in the desert—the chef's Tsukiji Market connections show in every piece",
      bestTable: "Sushi bar, left side, in front of the chef for omakase experience",
      parking: "Street metered; free after 6 PM on Saturdays",
      secret: "Japanese A5 Wagyu nigiri—never on menu, ask if available (they keep limited supply)",
      kidScore: 3,
      decemberTip: "Winter uni season peaks in December; ask about Santa Barbara sea urchin specials",
      tags: ["Sushi", "Japanese", "Omakase", "Whiskey", "Fine Dining"],
      phone: "(760) 778-3824",
      website: "https://www.sandfishsushi.com/",
      hours: "12 PM - 10 PM",
      reservationRequired: false,
      reservationPlatform: "OpenTable",
      reservationUrl: "https://www.opentable.com/r/sandfish-sushi-and-whiskey-palm-springs",
      reservationNote: "Sushi bar seats for omakase: book 3-4 days ahead. Regular tables easier to walk in.",
      fullDescription: "Sandfish proves that world-class sushi can exist 100 miles from the ocean. Chef's connections to Tokyo's Tsukiji Market ensure fish quality that rivals Ginza, while the thoughtful whiskey program offers perfect pairings. The minimalist space puts focus entirely on the craft—watching the chef's knife work at the sushi bar is theater unto itself. The omakase here has converted sushi skeptics who thought they'd never find good fish in the desert.",
      images: [
        { url: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800", caption: "Omakase presentation" },
        { url: "https://images.unsplash.com/photo-1553621042-f6e147245754?w=800", caption: "Sushi bar counter" },
        { url: "https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=800", caption: "Whiskey collection" }
      ],
      signatureDish: {
        name: "Chef's Omakase",
        description: "12-course chef's selection featuring daily fish flown from Tsukiji Market, seasonal garnishes, and perfect rice",
        price: "$95"
      },
      atmosphere: "Minimalist Japanese aesthetic; reverent sushi bar silence broken by appreciative murmurs; serious whiskey collectors; the quiet confidence of a kitchen with nothing to prove",
      crowdLevel: {
        weekday: "Moderate—sushi bar often available",
        weekend: "Busy—reserve sushi bar seats 3-4 days ahead for Saturday dinner"
      },
      insiderTip: "Ask if A5 Wagyu nigiri is available—they keep limited supply and it's never on menu. Winter uni season peaks in December; Santa Barbara sea urchin specials are worth asking about. Sit at the sushi bar, left side, directly in front of the chef for the full omakase experience.",
      featured: false,
      lat: 33.8302,
      lng: -116.5492
    },
    {
      id: 8,
      name: "The Heyday",
      neighborhood: "Downtown",
      address: "420 E Palm Canyon Dr (Arrive Hotel), Palm Springs, CA 92264",
      price: "$",
      why: "The dry-aged burger with bone-marrow butter is the reason hotel restaurants can be great—this one proves it",
      bestTable: "Poolside table at sunset—you don't need to be a hotel guest",
      parking: "Hotel valet $10, or free street on Belardo",
      secret: "Bone-marrow butter as an add-on to any steak—they don't advertise it",
      kidScore: 7,
      decemberTip: "Pool scene quiets down in December; easier to snag prime poolside tables for sunset drinks",
      tags: ["Hotel", "Burger", "Pool Scene", "Casual", "Sunset"],
      phone: "(760) 507-1650",
      website: "https://www.theheydaypalmsprings.com/",
      hours: "7 AM - 10 PM",
      reservationRequired: false,
      reservationPlatform: "OpenTable",
      reservationUrl: "https://www.opentable.com/r/the-heyday-palm-springs",
      reservationNote: "Walk-ins almost always work. Book ahead only for poolside sunset tables.",
      fullDescription: "The Arrive Hotel's restaurant proves that hotel dining can be a destination, not a compromise. The Heyday's dry-aged burger—topped with bone-marrow butter—has developed a cult following that extends far beyond hotel guests. The poolside setting delivers quintessential Palm Springs vibes: mid-century aesthetics, mountain views, and a scene that feels both relaxed and aspirational. Non-guests are welcome, and locals know it.",
      images: [
        { url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800", caption: "Dry-aged burger with marrow butter" },
        { url: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800", caption: "Poolside dining scene" },
        { url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800", caption: "Mid-century interior" }
      ],
      signatureDish: {
        name: "Dry-Aged Burger",
        description: "45-day dry-aged beef patty with bone-marrow butter, aged cheddar, caramelized onions, and special sauce on brioche",
        price: "$21"
      },
      atmosphere: "Poolside Palm Springs perfection; mid-century modern design; mix of hotel guests and locals who know better; golden hour light on the San Jacintos",
      crowdLevel: {
        weekday: "Light—easy poolside seating",
        weekend: "Moderate—pool scene picks up but restaurant rarely has waits"
      },
      insiderTip: "Bone-marrow butter can be added to any steak—they don't advertise it but it's available. Poolside tables at sunset don't require hotel stay; just walk in. December's cooler temps thin the pool crowd, making prime tables easier to claim.",
      featured: false,
      lat: 33.8189,
      lng: -116.5432
    }
  ],
  dinner: [
    {
      id: 9,
      name: "Workshop Kitchen + Bar",
      neighborhood: "Uptown",
      address: "800 N Palm Canyon Dr, Palm Springs, CA 92262",
      price: "$$",
      why: "James Beard-nominated chef in a 1960s concrete cathedral—the drama of the space matches the ambition of the food",
      bestTable: "Chef's counter, seats 5-6 for kitchen theater and conversation with cooks",
      parking: "Valet $8, or metered street—worth the valet for date nights",
      secret: "The burger (only at lunch and bar) uses the same dry-aged beef program as the $50 ribeye",
      kidScore: 4,
      decemberTip: "Book 3 weeks ahead for December weekends; weeknight bar walk-ins still possible for the burger",
      tags: ["Fine Dining", "Farm-to-Table", "James Beard", "Date Night", "Architecture"],
      phone: "(760) 459-3451",
      website: "https://www.workshoppalmsprings.com/",
      hours: "5 PM - 10 PM (dinner), 11:30 AM - 2:30 PM (lunch Fri-Sun)",
      reservationRequired: true,
      reservationPlatform: "Resy",
      reservationUrl: "https://resy.com/cities/palm-springs/workshop-kitchen-bar",
      reservationNote: "December weekends: book 2-3 weeks ahead. Chef's counter (5-6 seats) books fastest. Weeknight bar walk-ins possible.",
      fullDescription: "Workshop Kitchen + Bar transformed Palm Springs dining when it opened in this 1960s concrete marvel—a former El Paseo theater whose brutalist bones now house one of the most ambitious kitchens in Southern California. James Beard-nominated Chef Michael Beckman's farm-to-table menu changes with the seasons, drawing from relationships with over 40 local farms. The soaring ceilings and dramatic lighting create a sense of occasion that matches the food's ambition. This is where the desert's creative class celebrates milestones.",
      images: [
        { url: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800", caption: "Dramatic concrete interior" },
        { url: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800", caption: "Wood-fired seasonal dishes" },
        { url: "https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=800", caption: "Artisanal presentations" },
        { url: "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=800", caption: "Chef's counter experience" }
      ],
      signatureDish: {
        name: "Wood-Fired Bone Marrow",
        description: "Roasted marrow bones with chimichurri, pickled shallots, and grilled sourdough from the wood-burning oven",
        price: "$26"
      },
      atmosphere: "Soaring 1960s brutalist architecture softened by warm lighting; open kitchen theater; buzz of celebration and industry insiders; the kind of room that makes you sit up straighter",
      crowdLevel: {
        weekday: "Moderate—reservations recommended but bar walk-ins work",
        weekend: "Very busy—book 2-3 weeks ahead for prime times"
      },
      insiderTip: "The burger at lunch/bar uses the same dry-aged beef program as the $50 ribeye—best value in fine dining. Chef's counter seats 5-6 and gets amuse-bouche extras. December weekends book 3 weeks out, but weeknight bar walk-ins remain possible. Connected to Truss & Twine for after-dinner cocktails.",
      featured: true,
      lat: 33.8298,
      lng: -116.5489
    },
    {
      id: 10,
      name: "Bar Cecil",
      neighborhood: "Downtown",
      address: "327 E Amado Rd, Palm Springs, CA 92262",
      price: "$$",
      why: "2025 Michelin Bib Gourmand—34 seats, no pretense, just exceptional craft from an ex-Spago chef",
      bestTable: "Bar seats facing the open kitchen—only 4 spots, book 2 weeks ahead",
      parking: "Free lot on Amado; never crowded",
      secret: "The pasta course isn't on the prix fixe but can be added—ask for 'the pasta supplement'",
      kidScore: 2,
      decemberTip: "Bib Gourmand buzz means December is booked solid; reserve the moment your dates are confirmed",
      tags: ["Michelin", "Mediterranean", "Intimate", "Fine Dining", "Wine Bar"],
      phone: "(760) 322-1186",
      website: "https://www.barcecilps.com/",
      hours: "5 PM - 10 PM (closed Mondays)",
      reservationRequired: true,
      reservationPlatform: "Resy",
      reservationUrl: "https://resy.com/cities/palm-springs/bar-cecil",
      reservationNote: "Michelin Bib Gourmand = book immediately when dates confirmed. 4 bar seats facing kitchen: 2 weeks ahead. December nearly impossible last-minute.",
      fullDescription: "Bar Cecil arrived quietly in 2021 and quickly became the valley's worst-kept secret. Former Spago chef Drew Davis's 34-seat Mediterranean restaurant earned a 2025 Michelin Bib Gourmand—recognition that reflects the exceptional value of his ingredient-driven cooking. The intimate space feels like a neighborhood joint despite the accolades: no dress code, no pretension, just outstanding food and wine from someone who has nothing left to prove. The seasonal menu changes frequently, but the quality never wavers.",
      images: [
        { url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800", caption: "Intimate 34-seat dining room" },
        { url: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800", caption: "Mediterranean small plates" },
        { url: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800", caption: "Natural wine selection" }
      ],
      signatureDish: {
        name: "Lamb Shoulder",
        description: "Slow-roasted lamb shoulder with harissa, preserved lemon, and seasonal vegetables—serves two, meant for sharing",
        price: "$58"
      },
      atmosphere: "Neighborhood wine bar elevated to Michelin level; intimate 34 seats where you might brush elbows with strangers; no attitude despite the accolades; the hum of food-focused conversation",
      crowdLevel: {
        weekday: "Busy—reservations essential",
        weekend: "Very busy—book 2+ weeks ahead; cancellations sometimes available day-of"
      },
      insiderTip: "The pasta course isn't on the prix fixe but ask for 'the pasta supplement'—it's always exceptional. The 4 bar seats facing the open kitchen are the best in the house; book 2 weeks ahead for those specifically. December is booked solid since the Bib Gourmand; reserve immediately when dates are confirmed.",
      featured: true,
      lat: 33.8212,
      lng: -116.5438
    },
    {
      id: 11,
      name: "The Tropicale",
      neighborhood: "Uptown",
      address: "330 E Amado Rd, Palm Springs, CA 92262",
      price: "$$",
      why: "The best patio in Palm Springs—1960s glamour, tiki torches, and food that doesn't coast on the atmosphere",
      bestTable: "Firepit table on the back patio—reserve specifically or you won't get it",
      parking: "Free lot shared with neighboring businesses",
      secret: "The kitchen will make a fantastic off-menu lobster bisque if you ask—not always available but worth trying",
      kidScore: 6,
      decemberTip: "Patio heaters and firepits make December dining magical; book patio specifically when reserving",
      tags: ["Patio", "Retro", "Romantic", "Tiki", "Date Night"],
      phone: "(760) 866-1952",
      website: "https://www.thetropicale.com/",
      hours: "5 PM - 10 PM",
      reservationRequired: false,
      reservationPlatform: "OpenTable",
      reservationUrl: "https://www.opentable.com/r/the-tropicale-palm-springs",
      reservationNote: "Reservations smart for dinner; request firepit patio table specifically when booking.",
      fullDescription: "The Tropicale feels like stepping into the Palm Springs that Sinatra knew—tiki torches, swaying palms, and a mid-century glamour that doesn't feel like costume. Unlike most atmosphere-first restaurants, the kitchen delivers: the menu spans American and Continental classics executed with care, and the cocktail program takes its tiki heritage seriously. The multi-level patio, with its firepits and mountain views, might be the most romantic outdoor dining in the desert.",
      images: [
        { url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800", caption: "Tiki-torch lit patio" },
        { url: "https://images.unsplash.com/photo-1544148103-0773bf10d330?w=800", caption: "Retro interior design" },
        { url: "https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800", caption: "Firepit dining area" }
      ],
      signatureDish: {
        name: "Macadamia-Crusted Halibut",
        description: "Pan-seared halibut with macadamia crust, tropical beurre blanc, and coconut rice",
        price: "$42"
      },
      atmosphere: "1960s Palm Springs fantasy brought to life; tiki torches and swaying palms; firepit glow and mountain silhouettes; the kind of romance that makes you want to dress up",
      crowdLevel: {
        weekday: "Moderate—patio tables available with reservation",
        weekend: "Busy—book 1 week ahead; firepit tables go first"
      },
      insiderTip: "The firepit table on the back patio must be requested specifically when booking—it's the most romantic spot in Palm Springs. Ask about the off-menu lobster bisque; not always available but exceptional when they have it. December patio dining is magical with heaters and firepits.",
      featured: false,
      lat: 33.8215,
      lng: -116.5435
    },
    {
      id: 12,
      name: "Le Vallauris",
      neighborhood: "Downtown",
      address: "385 W Tahquitz Canyon Way, Palm Springs, CA 92262",
      price: "$$",
      why: "Sinatra's Palm Springs haunt, still serving classic French to the crowd that remembers—timeless for a reason",
      bestTable: "Tree-shaded garden table closest to the fountain",
      parking: "Valet included with dinner; use it",
      secret: "The Dover sole (not always on menu) is tableside deboned—pure old-school theater worth requesting",
      kidScore: 3,
      decemberTip: "Holiday season sees multi-generational family celebrations; book early for groups of 6+",
      tags: ["French", "Classic", "Historic", "Garden", "Elegant"],
      phone: "(760) 325-5059",
      website: "https://www.levallauris.com/",
      hours: "11:30 AM - 2:30 PM (lunch), 5:30 PM - 10 PM (dinner)",
      reservationRequired: true,
      reservationPlatform: "OpenTable",
      reservationUrl: "https://www.opentable.com/r/le-vallauris-palm-springs",
      reservationNote: "Classic French = reservations expected. Book 1-2 weeks ahead for dinner; request garden table by fountain.",
      fullDescription: "Le Vallauris is Palm Springs' grand dame of fine dining—a classic French restaurant that has hosted everyone from Sinatra to three generations of valley families celebrating milestones. The tree-shaded garden courtyard, with its trickling fountain and impeccable service, offers a dining experience unchanged by trends. While some restaurants chase modernity, Le Vallauris perfects timelessness: tableside preparations, classic French technique, and a wine program to match.",
      images: [
        { url: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800", caption: "Garden courtyard dining" },
        { url: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=800", caption: "Classic French presentation" },
        { url: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800", caption: "Elegant interior" }
      ],
      signatureDish: {
        name: "Dover Sole Meunière",
        description: "Whole Dover sole, deboned tableside, with brown butter, lemon, and capers—classic technique executed perfectly",
        price: "$65"
      },
      atmosphere: "Garden courtyard with fountain; white tablecloths and silver service; multi-generational celebrations; the quiet elegance of a restaurant that knows exactly what it is",
      crowdLevel: {
        weekday: "Moderate—reservations recommended",
        weekend: "Busy—book 1-2 weeks ahead for dinner"
      },
      insiderTip: "Request the Dover sole even if not on menu—the tableside deboning is pure theater and worth the ask. The tree-shaded garden table nearest the fountain is the most romantic. December's holiday season brings multi-generational family bookings; reserve early for groups.",
      featured: false,
      lat: 33.8252,
      lng: -116.5512
    },
    {
      id: 13,
      name: "4 Saints",
      neighborhood: "Downtown",
      address: "100 W Tahquitz Canyon Way (Kimpton Rowan, 7th Floor), Palm Springs, CA 92262",
      price: "$$",
      why: "Seventh-floor rooftop views of the entire valley—sunsets here redefine the phrase 'destination dining'",
      bestTable: "Northwest corner table for unobstructed sunset-to-mountain panorama",
      parking: "Hotel valet $12, or garage across street",
      secret: "The kitchen will do a custom tasting menu if arranged 48 hours ahead—tell them your preferences",
      kidScore: 5,
      decemberTip: "December's clear skies and early sunsets (4:45 PM) mean golden hour tables should book for 4 PM",
      tags: ["Rooftop", "Views", "Hotel", "Sunset", "Modern American"],
      phone: "(760) 904-5015",
      website: "https://www.4saintspalmsprings.com/",
      hours: "5 PM - 10 PM (dinner), 10 AM - 2 PM (brunch Sat-Sun)",
      reservationRequired: true,
      reservationPlatform: "OpenTable",
      reservationUrl: "https://www.opentable.com/r/4-saints-palm-springs",
      reservationNote: "Sunset tables (northwest corner): book 1-2 weeks ahead. December sunsets ~4:45 PM—book 4 PM for golden hour.",
      fullDescription: "Perched on the seventh floor of the Kimpton Rowan, 4 Saints offers what might be the most dramatic dining room in the desert: floor-to-ceiling windows framing the San Jacinto Mountains, with 360-degree views stretching to the Salton Sea. The modern American menu is thoughtfully executed, but make no mistake—you're here for that sunset. When the alpenglow hits the mountains and the valley lights begin to twinkle, everything else is accompaniment.",
      images: [
        { url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800", caption: "Rooftop dining room" },
        { url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800", caption: "Valley sunset views" },
        { url: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800", caption: "Modern American plates" }
      ],
      signatureDish: {
        name: "Wagyu Hanger Steak",
        description: "8 oz. American Wagyu hanger with chimichurri, roasted bone marrow, and truffle fries",
        price: "$52"
      },
      atmosphere: "Seventh-floor drama with valley-wide panoramas; sunset worshippers and celebration dinners; the hushed moment when the mountains go pink; rooftop sophistication without pretense",
      crowdLevel: {
        weekday: "Moderate—window tables available with advance booking",
        weekend: "Busy—prime sunset tables book 1-2 weeks ahead"
      },
      insiderTip: "Request the northwest corner table for unobstructed sunset-to-mountain views. Call 48 hours ahead for a custom tasting menu tailored to your preferences. December sunsets hit around 4:45 PM—book 4 PM tables to catch golden hour.",
      featured: false,
      lat: 33.8247,
      lng: -116.5486
    },
    {
      id: 14,
      name: "Sope's Tacos",
      neighborhood: "Cathedral City",
      address: "35098 Date Palm Dr, Cathedral City, CA 92234",
      price: "$",
      why: "The birria tacos are why Palm Springs locals drive to Cathedral City—no Instagram, no tourists, just perfect execution",
      bestTable: "There's only counter and basic tables—sit near the kitchen for entertainment",
      parking: "Strip mall lot, always available",
      secret: "Ask for consommé on the side even if they don't offer—essential for birria dipping",
      kidScore: 8,
      decemberTip: "Cash only; ATM on-site charges $3 fee—bring cash from Palm Springs",
      tags: ["Mexican", "Birria", "Cash Only", "Authentic", "Local Secret"],
      phone: "(760) 770-5850",
      website: null,
      hours: "8 AM - 8 PM (closed Tuesdays)",
      reservationRequired: false,
      reservationPlatform: null,
      reservationUrl: null,
      reservationNote: "No reservations. Cash only—ATM on-site ($3 fee) or bring cash from Palm Springs.",
      fullDescription: "Sope's Tacos sits in a Cathedral City strip mall that tourists never find—which is exactly how locals like it. The birria tacos here have achieved legendary status among valley residents: slow-braised beef, crispy cheese-laced tortillas, and a consommé for dipping that's worth the 15-minute drive from Palm Springs. There's no Instagram presence, no trendy design, just exceptional tacos executed with the consistency that only comes from years of practice. Cash only keeps the lines manageable.",
      images: [
        { url: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=800", caption: "Legendary birria tacos" },
        { url: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800", caption: "Taco preparation" },
        { url: "https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?w=800", caption: "No-frills atmosphere" }
      ],
      signatureDish: {
        name: "Birria Tacos",
        description: "Three tacos with slow-braised beef birria, melted cheese in crispy tortilla, onion, cilantro, with consommé for dipping",
        price: "$12"
      },
      atmosphere: "Strip mall taqueria with fluorescent lights and basic seating; locals who've been coming for years; the happy mess of a place focused entirely on the food; no frills, no pretense",
      crowdLevel: {
        weekday: "Light to moderate—rarely a wait",
        weekend: "Moderate—might wait 10-15 min at lunch peak"
      },
      insiderTip: "Always ask for consommé on the side for dipping—essential for birria but not always automatically offered. Cash only; ATM on-site has $3 fee so bring cash from Palm Springs. The 15-minute drive from downtown is worth every minute.",
      featured: false,
      lat: 33.7856,
      lng: -116.4589
    }
  ],
  latenight: [
    {
      id: 15,
      name: "Truss & Twine",
      neighborhood: "Uptown",
      address: "800 N Palm Canyon Dr, Palm Springs, CA 92262",
      price: "$",
      why: "The cocktail program rivals LA's best—desert botanicals, house syrups, and bartenders who treat mixing as craft",
      bestTable: "Fire pit seating for desert-stars-and-flames perfection",
      parking: "Share with Workshop; valet or street",
      secret: "'Industry pour'—after 11 PM, ask bartenders for something not on the menu, let them create",
      kidScore: 2,
      decemberTip: "Fire pits are essential December date-night spots; arrive by 9 PM on weekends to claim one",
      tags: ["Cocktails", "Fire Pit", "Romantic", "Craft Bar", "Late Night"],
      phone: "(760) 459-3451",
      website: "https://www.trussandtwine.com/",
      hours: "5 PM - 2 AM",
      reservationRequired: false,
      reservationPlatform: null,
      reservationUrl: null,
      reservationNote: "No reservations. Fire pit seating is first-come; arrive by 9 PM on weekends to claim.",
      fullDescription: "Adjacent to Workshop Kitchen + Bar, Truss & Twine has evolved into the valley's most serious cocktail destination. The outdoor space—fire pits under string lights, the San Jacintos silhouetted against the stars—creates a setting that makes everything taste better. But the cocktails would excel anywhere: house-made syrups, local citrus, and desert botanicals foraged from the surrounding wilderness. The bartenders here are craftspeople who treat mixing as art, and they're happy to go off-menu for those who ask.",
      images: [
        { url: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800", caption: "Craft cocktail artistry" },
        { url: "https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800", caption: "Fire pit lounge" },
        { url: "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=800", caption: "Desert botanical cocktails" }
      ],
      signatureDish: {
        name: "Desert Sage Margarita",
        description: "Blanco tequila, fresh lime, agave, muddled desert sage, with smoked salt rim",
        price: "$16"
      },
      atmosphere: "Fire pit romance under desert stars; string lights and mountain silhouettes; bartenders who remember your last drink; where post-dinner becomes the main event",
      crowdLevel: {
        weekday: "Moderate—fire pit seating usually available",
        weekend: "Busy after 10 PM—arrive by 9 PM for fire pit spots"
      },
      insiderTip: "After 11 PM, ask for an 'industry pour'—let the bartenders create something off-menu based on your flavor preferences. Fire pit seating is first-come on weekends; 9 PM arrival secures your spot. December nights are magical but cold—the fires make it perfect.",
      featured: false,
      lat: 33.8298,
      lng: -116.5489
    },
    {
      id: 16,
      name: "Blackbook",
      neighborhood: "Arenas District",
      address: "315 E Arenas Rd, Palm Springs, CA 92262",
      price: "$",
      why: "The gay bar with the best burgers in Palm Springs—everyone's welcome and everyone eats",
      bestTable: "Back patio if weather permits—quieter for actual conversation",
      parking: "Street on Arenas; free lot half-block east",
      secret: "The 'Blackbook Burger' isn't on the printed menu—ask for it with bacon and avocado",
      kidScore: 1,
      decemberTip: "December weekends get busy with winter visitors; weeknights remain chill for burger missions",
      tags: ["Gay Bar", "LGBTQ+", "Burgers", "Late Night", "Dive"],
      phone: "(760) 318-4154",
      website: "https://www.blackbookbar.com/",
      hours: "12 PM - 2 AM",
      reservationRequired: false,
      reservationPlatform: null,
      reservationUrl: null,
      reservationNote: "No reservations. Walk in anytime—it's a bar with great burgers.",
      fullDescription: "Blackbook anchors the Arenas District gay scene, but the real revelation is the kitchen: these are legitimately excellent burgers in a bar that would be forgiven for phoning it in. The unpretentious space welcomes everyone—the crowd is predominantly LGBTQ+ but straight allies are common, especially those who've heard about the Blackbook Burger. The back patio provides a quieter alternative to the main room's weekend energy.",
      images: [
        { url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800", caption: "The famous Blackbook Burger" },
        { url: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800", caption: "Welcoming bar atmosphere" },
        { url: "https://images.unsplash.com/photo-1575037614876-c38a4c44f5bd?w=800", caption: "Late night scene" }
      ],
      signatureDish: {
        name: "Blackbook Burger",
        description: "Half-pound beef patty with bacon, avocado, cheddar, lettuce, tomato, and house sauce on brioche—ask for it by name",
        price: "$16"
      },
      atmosphere: "Welcoming gay bar with unpretentious energy; weekend dancing and weeknight conversations; everyone's invited and the burgers prove it; the sound of a community at ease",
      crowdLevel: {
        weekday: "Light—perfect for burger-focused visits",
        weekend: "Busy after 10 PM when dancing starts"
      },
      insiderTip: "The 'Blackbook Burger' with bacon and avocado isn't on the printed menu—you have to ask for it by name. Back patio is quieter for conversation. Weeknights are ideal for burger missions without the full scene.",
      featured: false,
      lat: 33.8267,
      lng: -116.5401
    },
    {
      id: 17,
      name: "Bootlegger Tiki",
      neighborhood: "Downtown",
      address: "1101 N Palm Canyon Dr, Palm Springs, CA 92262",
      price: "$",
      why: "Serious tiki drinks in a hidden patio bar—no kitsch, just craft cocktails in the Polynesian tradition",
      bestTable: "Hidden back patio through the bamboo curtain—a bar within a bar",
      parking: "Street metered; free after 6 PM",
      secret: "The 'Smuggler's Reserve' rum flight isn't listed—ask the bartender for a tasting of their rare bottles",
      kidScore: 1,
      decemberTip: "Tiki drinks and December desert nights are perfect together; patio heaters keep it comfortable",
      tags: ["Tiki", "Cocktails", "Hidden", "Patio", "Late Night"],
      phone: "(760) 318-4154",
      website: "https://www.bootleggertiki.com/",
      hours: "5 PM - 2 AM",
      reservationRequired: false,
      reservationPlatform: null,
      reservationUrl: null,
      reservationNote: "No reservations. Hidden back patio through bamboo curtain—head there first.",
      fullDescription: "Bootlegger Tiki proves that serious cocktail craft and Polynesian escapism can coexist. The front bar nods to classic tiki aesthetics, but the real discovery is the hidden back patio through the bamboo curtain—a torch-lit secret garden that feels miles from downtown Palm Springs. The cocktail program respects tiki tradition while elevating it: house-made orgeat, proper rum selections, and none of the sugary shortcuts that plague lesser tiki bars.",
      images: [
        { url: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800", caption: "Tiki cocktail craft" },
        { url: "https://images.unsplash.com/photo-1527761939622-933f16fdcb39?w=800", caption: "Hidden patio atmosphere" },
        { url: "https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800", caption: "Torch-lit tropical escape" }
      ],
      signatureDish: {
        name: "Painkiller",
        description: "Pusser's rum, coconut cream, orange juice, pineapple, fresh nutmeg—the classic executed perfectly",
        price: "$14"
      },
      atmosphere: "Hidden tiki paradise through bamboo curtains; torch-lit patio with serious cocktail craft; the happy surprise of quality in a genre that often forgoes it",
      crowdLevel: {
        weekday: "Light—easy to claim patio seating",
        weekend: "Moderate—hidden patio fills up but never feels crowded"
      },
      insiderTip: "Ask for the 'Smuggler's Reserve' rum flight—they have rare bottles not on menu. The hidden back patio through the bamboo curtain is the real bar; front is just the gateway. Patio heaters make December tiki sessions perfect.",
      featured: false,
      lat: 33.8345,
      lng: -116.5502
    }
  ]
};

// Weather will be fetched live from Open-Meteo API
const PALM_SPRINGS_COORDS = { lat: 33.8303, lng: -116.5453 };

// Weather code to description and icon mapping
const getWeatherInfo = (code) => {
  const weatherCodes = {
    0: { condition: 'Clear sky', icon: 'Sun' },
    1: { condition: 'Mainly clear', icon: 'Sun' },
    2: { condition: 'Partly cloudy', icon: 'Cloud' },
    3: { condition: 'Overcast', icon: 'Cloud' },
    45: { condition: 'Foggy', icon: 'Cloud' },
    48: { condition: 'Depositing rime fog', icon: 'Cloud' },
    51: { condition: 'Light drizzle', icon: 'Droplets' },
    53: { condition: 'Moderate drizzle', icon: 'Droplets' },
    55: { condition: 'Dense drizzle', icon: 'Droplets' },
    61: { condition: 'Slight rain', icon: 'Droplets' },
    63: { condition: 'Moderate rain', icon: 'Droplets' },
    65: { condition: 'Heavy rain', icon: 'Droplets' },
    71: { condition: 'Slight snow', icon: 'Cloud' },
    73: { condition: 'Moderate snow', icon: 'Cloud' },
    75: { condition: 'Heavy snow', icon: 'Cloud' },
    77: { condition: 'Snow grains', icon: 'Cloud' },
    80: { condition: 'Slight rain showers', icon: 'Droplets' },
    81: { condition: 'Moderate rain showers', icon: 'Droplets' },
    82: { condition: 'Violent rain showers', icon: 'Droplets' },
    85: { condition: 'Slight snow showers', icon: 'Cloud' },
    86: { condition: 'Heavy snow showers', icon: 'Cloud' },
    95: { condition: 'Thunderstorm', icon: 'Zap' },
    96: { condition: 'Thunderstorm with hail', icon: 'Zap' },
    99: { condition: 'Thunderstorm with heavy hail', icon: 'Zap' },
  };
  return weatherCodes[code] || { condition: 'Unknown', icon: 'Cloud' };
};

// ==================== PICKLEBALL DATA ====================

const PICKLEBALL_VENUES = [
  {
    id: 1,
    name: "Temporary Demuth Replacement",
    subtitle: "College of the Desert Courts",
    neighborhood: "Palm Desert",
    address: "43-500 Monterey Ave, Palm Desert, CA 92260",
    type: "Free Public",
    indoor: false,
    courtCount: 12,
    price: "$",
    priceDetail: "Free - Public courts",
    why: "The go-to replacement while Demuth Park undergoes its massive expansion. Same community vibe, familiar faces, just a temporary home. Quality courts with good lighting for evening play.",
    bestTime: "6-9 AM before desert heat, or 4-7 PM with lights",
    decemberTip: "Perfect December weather means packed courts—arrive by 6:30 AM for guaranteed play. Afternoon crowds thin out around 2 PM.",
    vibe: "Friendly snowbird central with welcoming regulars. All skill levels mix freely, and someone's always willing to teach newcomers the ropes.",
    familyFit: 8,
    parking: "Large free lot at College of the Desert. Enter from Monterey Ave, courts visible from parking.",
    phone: "(760) 346-8611",
    bookingUrl: "https://www.collegeofthedesert.edu/",
    lat: 33.7397,
    lng: -116.3686,
    featured: true,
    images: [
      { url: "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800", caption: "Outdoor pickleball courts" },
      { url: "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?w=800", caption: "Morning play session" },
      { url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800", caption: "Desert mountain backdrop" }
    ],
    amenities: ["Lighting", "Restrooms", "Water Fountains", "Shaded Benches", "Free Parking"],
    skillLevel: "All Levels",
    insiderTip: "Join the 'Demuth Displaced' Facebook group for organized play schedules and skill-matched games. Bring your own water—fountains can be far from courts. The regulars here are incredibly welcoming to newcomers.",
    status: "TEMPORARY LOCATION - Until Demuth Park reopens Summer 2026"
  },
  {
    id: 2,
    name: "Demuth Park Indoor",
    neighborhood: "Palm Springs",
    address: "3601 E Mesquite Ave, Palm Springs, CA 92264",
    type: "Indoor",
    indoor: true,
    courtCount: 2,
    price: "$",
    priceDetail: "$5/person drop-in, $40/month pass",
    why: "The only climate-controlled pickleball in Palm Springs. When summer hits 115°F or winter winds blow, this is your sanctuary. Small but mighty.",
    bestTime: "Midday when outdoor courts are too hot/windy",
    decemberTip: "December's mild weather means outdoor courts are preferable—save indoor for windy days (10+ mph). Check wind forecasts morning of.",
    vibe: "Intimate community of dedicated players who've found each other through weather adversity. Serious but friendly competition.",
    familyFit: 6,
    parking: "Free lot at Demuth Park. Indoor facility is behind the main recreation building.",
    phone: "(760) 323-8272",
    bookingUrl: "https://www.palmspringsca.gov/",
    lat: 33.8156,
    lng: -116.5089,
    featured: false,
    images: [
      { url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800", caption: "Indoor court facility" },
      { url: "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800", caption: "Climate-controlled play" }
    ],
    amenities: ["Air Conditioning", "Restrooms", "Water", "Equipment Rentals"],
    skillLevel: "Intermediate+",
    insiderTip: "Call ahead to check court availability—with only 2 courts, they fill fast during wind events. Monthly pass pays for itself in 8 visits. The regulars run informal round-robins on Tuesday and Thursday afternoons."
  },
  {
    id: 3,
    name: "Paradise Pickleball",
    neighborhood: "Cathedral City",
    address: "68-105 Club House Dr, Cathedral City, CA 92234",
    type: "Paid Club",
    indoor: false,
    courtCount: 21,
    price: "$$",
    priceDetail: "$15 drop-in, $99/month unlimited",
    why: "The Coachella Valley's pickleball mecca. Twenty-one dedicated courts mean you're never waiting long, and the skill range from beginner to tournament-level means perfect matchups for everyone.",
    bestTime: "Open play 7-11 AM daily, organized leagues evenings",
    decemberTip: "December is peak season—courts are pristine, weather is perfect. Book clinics early as holiday visitors flood in. Open play still abundant.",
    vibe: "Energetic, social, and slightly competitive. Think country club atmosphere without the stuffiness. Post-game socializing is half the experience.",
    familyFit: 7,
    parking: "Large dedicated lot. Free for players. Golf carts allowed if you're staying at nearby resorts.",
    phone: "(760) 770-2700",
    bookingUrl: "https://www.paradisepickleball.com/",
    lat: 33.7897,
    lng: -116.4567,
    featured: true,
    images: [
      { url: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800", caption: "21-court facility" },
      { url: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800", caption: "Mountain views" },
      { url: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800", caption: "Pro shop and lounge" }
    ],
    amenities: ["Pro Shop", "Equipment Rentals", "Lessons", "Lighting", "Shaded Areas", "Snack Bar", "Lockers"],
    skillLevel: "All Levels",
    insiderTip: "Tuesday 'Dink & Drink' socials (5-8 PM) are legendary—$25 includes play, pizza, and drinks. The 3.5-4.0 open play sessions (7-9 AM) are best for intermediate players. Ask about the 'New to Paradise' intro package."
  },
  {
    id: 4,
    name: "Pickled Bar",
    neighborhood: "Palm Springs",
    address: "1800 E Palm Canyon Dr, Palm Springs, CA 92264",
    type: "Indoor",
    indoor: true,
    courtCount: 4,
    price: "$$",
    priceDetail: "$20/hour court rental, $12/person drop-in",
    why: "Where pickleball meets nightlife. Four pristine indoor courts with a full bar, craft cocktails, and a scene that turns competitive sports into social event. The only place you'll rally and then order a spicy margarita.",
    bestTime: "Happy hour 4-7 PM combines play and deals, late night Fri/Sat for party vibe",
    decemberTip: "Reserve courts for holiday weekends—visitors from LA pack this place. Weeknight drop-ins usually available same-day. December brings special holiday tournaments.",
    vibe: "Trendy, young(ish), social. More about the experience than serious competition. Great for dates, friend groups, and showing off your serve.",
    familyFit: 5,
    parking: "Small lot fills fast—street parking on Palm Canyon or paid lots nearby. Uber/Lyft popular for evening sessions.",
    phone: "(760) 835-2555",
    bookingUrl: "https://www.pickledbar.com/",
    lat: 33.8123,
    lng: -116.5334,
    featured: true,
    images: [
      { url: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800", caption: "Indoor courts with bar" },
      { url: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800", caption: "Craft cocktail bar" },
      { url: "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800", caption: "Modern facility" }
    ],
    amenities: ["Full Bar", "Food Menu", "Air Conditioning", "Equipment Included", "Lighting", "DJ Nights", "Private Events"],
    skillLevel: "All Levels",
    insiderTip: "Thursday 'Glow Pickle' nights with black lights and neon balls are Instagram gold. Book the 6-8 PM slot for the best happy hour overlap. The 'Pickled Mule' cocktail is dangerously good—pace yourself if you're playing after."
  },
  {
    id: 5,
    name: "La Quinta Resort & Club",
    neighborhood: "La Quinta",
    address: "49-499 Eisenhower Dr, La Quinta, CA 92253",
    type: "Resort",
    indoor: false,
    courtCount: 8,
    price: "$$",
    priceDetail: "$35/hour guests, $50/hour non-guests, Clinics $75+",
    why: "Historic resort where Old Hollywood meets modern pickleball. Eight immaculate courts set against the Santa Rosa Mountains, with resort amenities that make a game day into a full experience.",
    bestTime: "Early morning for cooler temps and mountain shadows, sunset sessions are magical",
    decemberTip: "Book 1-2 weeks ahead for December—holiday visitors and snowbirds compete for court time. Clinics fill even faster. Consider staying overnight for guaranteed access.",
    vibe: "Upscale but approachable. Mix of resort guests, members, and day visitors. Post-match lunch at Adobe Grill is tradition.",
    familyFit: 9,
    parking: "Valet or self-park at resort. Day visitors should mention pickleball at gate for access.",
    phone: "(760) 564-4111",
    bookingUrl: "https://www.laquintaresort.com/",
    lat: 33.7067,
    lng: -116.3103,
    featured: true,
    images: [
      { url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800", caption: "Resort courts" },
      { url: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800", caption: "Mountain backdrop" },
      { url: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800", caption: "Luxury amenities" }
    ],
    amenities: ["Pro Instruction", "Equipment Rentals", "Spa", "Pools", "Fine Dining", "Shaded Viewing", "Locker Rooms"],
    skillLevel: "All Levels",
    insiderTip: "Non-guests can book courts but call ahead—they prioritize hotel guests. The 'Pickleball & Spa' package is worth it for couples. Ask about the monthly member social if you're staying extended. Courts 5-8 have the best mountain views.",
    resortExtras: {
      dining: "Adobe Grill, Morgan's in the Desert, Twenty6",
      pools: "41 pools throughout property",
      spa: "Full-service Spa La Quinta",
      other: "Golf courses, tennis, fitness center"
    }
  },
  {
    id: 6,
    name: "JW Marriott Desert Springs",
    neighborhood: "Palm Desert",
    address: "74-855 Country Club Dr, Palm Desert, CA 92260",
    type: "Resort",
    indoor: false,
    courtCount: 8,
    price: "$$",
    priceDetail: "$30/hour guests, $45/hour non-guests, Clinics $65+",
    why: "Sprawling desert oasis with top-tier courts, gondola rides, and flamingos. Yes, flamingos. The full resort experience makes pickleball feel like a vacation within your vacation.",
    bestTime: "Morning sessions 7-10 AM, then cool down at the pool",
    decemberTip: "The resort hosts holiday pickleball mixers—check their events calendar. December weather is ideal; combine with their holiday brunch for a full day.",
    vibe: "Family-friendly luxury with a mix of serious players and resort guests trying something new. Very welcoming to beginners.",
    familyFit: 10,
    parking: "Valet ($35) or self-park in massive garage. Easy access from parking to courts.",
    phone: "(760) 341-2211",
    bookingUrl: "https://www.marriott.com/hotels/travel/ctdca-jw-marriott-desert-springs-resort-and-spa/",
    lat: 33.7645,
    lng: -116.3789,
    featured: false,
    images: [
      { url: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800", caption: "Resort grounds" },
      { url: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800", caption: "Desert Springs oasis" },
      { url: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800", caption: "Pool and recreation" }
    ],
    amenities: ["Pro Instruction", "Equipment Rentals", "Spa", "Pools", "Golf", "Restaurants", "Gondola", "Kids Programs"],
    skillLevel: "All Levels",
    insiderTip: "Book the 'Pickle & Paddle' package that includes court time and kayaking in the resort's waterways. The sports desk staff can match you with players at your level. Friday sunset sessions on courts 1-4 have views of the famous pink flamingos.",
    resortExtras: {
      dining: "Rockwood Grill, Mikado, Tuscany",
      pools: "Multiple pools including adults-only",
      spa: "38,000 sq ft spa",
      other: "Gondola, golf courses, water activities"
    }
  },
  {
    id: 7,
    name: "Fritz Burns Park",
    neighborhood: "La Quinta",
    address: "78-100 Miles Ave, La Quinta, CA 92253",
    type: "Free Public",
    indoor: false,
    courtCount: 10,
    price: "$",
    priceDetail: "Free - Public park",
    why: "La Quinta's community heart for pickleball. Quality public courts with a loyal local following, playground for kids, and the relaxed vibe of neighbors playing neighbors.",
    bestTime: "Early AM for organized groups, late afternoon for casual drop-in",
    decemberTip: "Snowbird season brings crowds but also new friends. The 7 AM 'Early Birds' group welcomes all levels. Park fills for sunset play.",
    vibe: "Neighborhood park energy—dogs being walked nearby, kids on playgrounds, regulars who've played together for years. Unpretentious and welcoming.",
    familyFit: 9,
    parking: "Free lot at park entrance. Can fill on weekend mornings—street parking available on Miles Ave.",
    phone: "(760) 777-7000",
    bookingUrl: "https://www.laquintaca.gov/",
    lat: 33.7189,
    lng: -116.2945,
    featured: false,
    images: [
      { url: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800", caption: "Community park courts" },
      { url: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800", caption: "Morning play" }
    ],
    amenities: ["Lighting", "Restrooms", "Playground", "Picnic Areas", "Free Parking"],
    skillLevel: "All Levels",
    insiderTip: "The Tuesday/Thursday 8 AM group is perfect for intermediate players—just show up and they'll work you in. Courts 7-10 have the best lighting for evening play. Bring cash for the taco truck that parks nearby on weekends."
  },
  {
    id: 8,
    name: "Freedom Park",
    neighborhood: "Palm Desert",
    address: "77-400 Country Club Dr, Palm Desert, CA 92211",
    type: "Free Public",
    indoor: false,
    courtCount: 8,
    price: "$",
    priceDetail: "Free - Public park",
    why: "Palm Desert's best-kept secret for free pickleball. Eight quality courts, rarely as crowded as the more famous spots, with a community garden and walking paths that make it a proper outing.",
    bestTime: "Mornings 6-10 AM, evening sessions 5-8 PM with lights",
    decemberTip: "December sees moderate crowds—nothing like Demuth used to be. The covered ramada near courts 5-8 provides welcome shade for watching and resting.",
    vibe: "Quiet, local, unhurried. The regulars are mostly retirees who play for exercise and social connection. Very beginner-friendly atmosphere.",
    familyFit: 8,
    parking: "Large free lot with easy court access. Rarely fills even on weekends.",
    phone: "(760) 346-0611",
    bookingUrl: "https://www.cityofpalmdesert.org/",
    lat: 33.7312,
    lng: -116.3567,
    featured: false,
    images: [
      { url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800", caption: "Desert park setting" },
      { url: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800", caption: "Well-maintained courts" }
    ],
    amenities: ["Lighting", "Restrooms", "Shaded Areas", "Walking Paths", "Community Garden", "Free Parking"],
    skillLevel: "Beginner Friendly",
    insiderTip: "This is THE spot for beginners—the regulars are patient teachers and the pace is forgiving. Wednesday mornings have an informal 'learn to play' gathering. The community garden next door sells fresh produce if you want post-game snacks."
  },
  {
    id: 9,
    name: "Civic Center Park",
    neighborhood: "Palm Desert",
    address: "43-900 San Pablo Ave, Palm Desert, CA 92260",
    type: "Free Public",
    indoor: false,
    courtCount: 12,
    price: "$",
    priceDetail: "Free - Public park",
    why: "The Demuth alternative that serious players have adopted. Twelve courts, good organization, and the benefit of being right next to Palm Desert's civic center with easy access to everything.",
    bestTime: "Early morning 6-9 AM for organized play, afternoons for casual games",
    decemberTip: "Becoming the new hub during Demuth construction. December sees it packed but well-organized. Sign-up boards keep rotation fair.",
    vibe: "Organized chaos—paddle racks, rotation boards, and a community that's figured out how to manage popularity. Competitive but fair.",
    familyFit: 7,
    parking: "Civic center parking garage (free) plus street parking. Easy walk from El Paseo shopping district.",
    phone: "(760) 346-0611",
    bookingUrl: "https://www.cityofpalmdesert.org/",
    lat: 33.7223,
    lng: -116.3737,
    featured: false,
    images: [
      { url: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800", caption: "12-court facility" },
      { url: "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?w=800", caption: "Organized play" }
    ],
    amenities: ["Lighting", "Restrooms", "Paddle Racks", "Shaded Benches", "Water Fountains", "Free Parking"],
    skillLevel: "Intermediate+",
    insiderTip: "Put your paddle on the rack, then go sign up on the whiteboard by skill level. The rotation system works—respect it. Courts 1-4 are for 4.0+ players, 5-8 for 3.0-4.0, 9-12 for beginners. El Paseo is a 5-minute walk for post-game brunch."
  },
  {
    id: 10,
    name: "Mission Hills Country Club",
    neighborhood: "Rancho Mirage",
    address: "34-600 Mission Hills Dr, Rancho Mirage, CA 92270",
    type: "Resort",
    indoor: false,
    courtCount: 20,
    price: "$$",
    priceDetail: "$40/hour non-members, Member guests free, Clinics $80+",
    why: "The valley's most prestigious pickleball address. Twenty courts, world-class instruction, and the same exclusive grounds that host LPGA tournaments. If you want the ultimate desert pickleball experience, this is it.",
    bestTime: "Early morning for serious play, afternoon clinics for instruction",
    decemberTip: "December is tournament season—check calendar for pro events that might limit court access. But watching high-level play is worth a visit even if you can't play.",
    vibe: "Country club elegance with athletic intensity. Members take their pickleball seriously, but guest days and clinics welcome all. Dress code exists.",
    familyFit: 6,
    parking: "Valet available. Self-parking in designated areas. Check in at pro shop before accessing courts.",
    phone: "(760) 770-9496",
    bookingUrl: "https://www.missionhillscc.com/",
    lat: 33.7789,
    lng: -116.4234,
    featured: false,
    images: [
      { url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800", caption: "Championship facility" },
      { url: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800", caption: "20-court complex" },
      { url: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800", caption: "Country club setting" }
    ],
    amenities: ["Pro Shop", "Professional Instruction", "Locker Rooms", "Fine Dining", "Golf", "Tennis", "Spa", "Member Events"],
    skillLevel: "Intermediate+",
    insiderTip: "Call ahead for guest access—they limit non-member play. The Thursday evening clinics are the best value for instruction. Ask about 'demo days' where equipment manufacturers let you try latest paddles. The pro shop has the best paddle selection in the valley."
  },
  {
    id: 11,
    name: "Kimpton Rowan Courts",
    neighborhood: "Palm Springs",
    address: "100 W Tahquitz Canyon Way, Palm Springs, CA 92262",
    type: "Paid Club",
    indoor: false,
    courtCount: 6,
    price: "$$",
    priceDetail: "$25/hour guests, $35/hour non-guests",
    why: "Downtown Palm Springs' boutique pickleball experience. Rooftop-adjacent courts with mountain views, walking distance to restaurants and bars, and the hip Kimpton vibe throughout.",
    bestTime: "Late afternoon into evening for best light and post-game options",
    decemberTip: "December holiday parties sometimes take over courts—call ahead. But the festive downtown atmosphere makes it worth navigating. Perfect for combining with evening dinner plans.",
    vibe: "Urban chic meets recreational sport. Younger crowd than most desert pickleball, hotel guests mixing with locals. Social focus over competitive intensity.",
    familyFit: 7,
    parking: "Hotel valet ($20) or downtown parking structures. Street parking competitive but possible.",
    phone: "(760) 904-5015",
    bookingUrl: "https://www.rowanpalmsprings.com/",
    lat: 33.8256,
    lng: -116.5467,
    featured: false,
    images: [
      { url: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800", caption: "Boutique hotel courts" },
      { url: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800", caption: "Mountain views" }
    ],
    amenities: ["Equipment Rentals", "Rooftop Bar", "Pool Access", "Restaurant", "Downtown Location"],
    skillLevel: "All Levels",
    insiderTip: "Book the 4-6 PM slot, play, then head to the rooftop bar for sunset cocktails—the perfect Palm Springs evening. Ask about the 'Stay & Play' package if you're looking for a downtown hotel. The front desk can arrange skill-matched games with other guests."
  },
  {
    id: 12,
    name: "James O. Jessie Unity Center",
    neighborhood: "Palm Springs",
    address: "480 W Tramview Rd, Palm Springs, CA 92262",
    type: "Indoor",
    indoor: true,
    courtCount: 2,
    price: "$",
    priceDetail: "$6/person drop-in, $50/month pass",
    why: "Community center pickleball at its finest. Two indoor courts serving the local community with affordable access, senior programs, and the kind of welcoming atmosphere that big facilities can't replicate.",
    bestTime: "Check schedule for open play times—varies by day",
    decemberTip: "December brings special senior holiday events. Regular open play times remain consistent. Afternoons tend to be quieter than mornings.",
    vibe: "Community center warmth—regulars know each other by name, newcomers get welcomed, and the focus is on exercise and friendship over competition.",
    familyFit: 8,
    parking: "Free lot at community center. Easy access, rarely crowded.",
    phone: "(760) 323-8271",
    bookingUrl: "https://www.palmspringsca.gov/",
    lat: 33.8334,
    lng: -116.5523,
    featured: false,
    images: [
      { url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800", caption: "Community center gym" },
      { url: "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800", caption: "Indoor courts" }
    ],
    amenities: ["Air Conditioning", "Restrooms", "Water Fountains", "Senior Programs", "Equipment Available"],
    skillLevel: "Beginner Friendly",
    insiderTip: "This is the best-kept secret for beginners over 60—the senior programs are welcoming and well-organized. Monthly pass is incredible value. The staff can connect you with regular players at your skill level. Thursdays have the most active drop-in scene."
  }
];

// ==================== HIKING TRAILS DATA ====================

const HIKING_TRAILS = [
  {
    id: 1,
    name: "Tahquitz Canyon Loop",
    location: "Palm Springs",
    distance: "1.9 miles",
    elevationGain: "350 ft",
    difficulty: "Moderate",
    duration: "1.5-2 hours",
    type: "Loop",
    trailhead: "500 W Mesquite Ave, Palm Springs, CA 92264",
    why: "The crown jewel of Palm Springs hiking—a 60-ft waterfall tucked in a sacred Agua Caliente canyon with ancient rock art, ranger-led interpretive tours, and the kind of dramatic scenery that makes you forget you're 10 minutes from downtown.",
    decemberSuitability: "Perfect December choice. Winter rains bring the waterfall to life (often dry by summer), temps are ideal for the moderate climb, and the canyon's natural shade keeps morning hikes comfortable.",
    bestTime: "8-10 AM before tour groups arrive, or book the first ranger-led tour at 8 AM",
    scenicHighlight: "The 60-foot Tahquitz Falls cascading into a palm-fringed pool, plus petroglyphs and morteros (grinding holes) along the trail",
    waterNeeded: "1 liter",
    dogFriendly: false,
    crowdLevel: "Moderate",
    shadeCoverage: "Partial",
    fee: "$$",
    priceDetail: "$15 adult, $8 children 6-12, under 6 free",
    parking: "Free lot at visitor center. Fills by 10 AM on weekends—arrive early or take the Buzz trolley.",
    restrooms: true,
    phone: "(760) 416-7044",
    lat: 33.8089,
    lng: -116.5534,
    images: [
      { url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800", caption: "Tahquitz Falls" },
      { url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800", caption: "Canyon trail views" },
      { url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800", caption: "Palm oasis" }
    ],
    insiderTip: "The ranger-led tours ($15) are worth every penny—you'll learn about Cahuilla history, medicinal plants, and spot things you'd miss on your own. Book online to guarantee a spot. The trail closes at 5 PM sharp (earlier in winter).",
    hazards: ["Slippery rocks near waterfall", "Flash flood risk during storms", "No swimming allowed"],
    featured: true,
    amenities: ["Visitor Center", "Restrooms", "Gift Shop", "Ranger Tours", "Shaded Rest Areas"],
    hasWaterfall: true
  },
  {
    id: 2,
    name: "Andreas Canyon Trail",
    location: "Indian Canyons",
    distance: "1 mile",
    elevationGain: "50 ft",
    difficulty: "Easy",
    duration: "45 min - 1 hour",
    type: "Loop",
    trailhead: "38520 S Palm Canyon Dr, Palm Springs, CA 92264",
    why: "The most accessible palm oasis experience in the desert—a gentle loop through towering California fan palms, past ancient rock art and grinding stones, with the soothing sound of Andreas Creek year-round.",
    decemberSuitability: "Excellent year-round thanks to canyon shade and the creek's cooling effect. December's low sun creates dramatic light through the palms around 2-3 PM.",
    bestTime: "Midday (10 AM - 2 PM) when other trails are too hot, or late afternoon for photography",
    scenicHighlight: "150+ native California fan palms clustered along Andreas Creek, with 2,000-year-old mortar rocks where Cahuilla women ground mesquite beans",
    waterNeeded: "0.5 liters",
    dogFriendly: true,
    crowdLevel: "Moderate",
    shadeCoverage: "Full",
    fee: "$$",
    priceDetail: "$9 adult, $5 children 6-12, $7 seniors/military",
    parking: "Free with trail entry. Main lot at Indian Canyons entrance.",
    restrooms: true,
    phone: "(760) 323-6018",
    lat: 33.7412,
    lng: -116.5401,
    images: [
      { url: "https://images.unsplash.com/photo-1542224566-6e85f2e6772f?w=800", caption: "Palm oasis" },
      { url: "https://images.unsplash.com/photo-1505765050516-f72dcac9c60e?w=800", caption: "Shaded canyon trail" }
    ],
    insiderTip: "Combine with Murray Canyon for a half-day adventure—same entrance fee covers both. The picnic area near the trailhead has tables and shade, perfect for a post-hike lunch. Look for the rock shelters where Cahuilla people found refuge.",
    hazards: ["Uneven rocky terrain", "Occasional rattlesnakes (rare in winter)"],
    featured: true,
    amenities: ["Restrooms", "Picnic Area", "Trading Post", "Shaded Benches"],
    hasWaterfall: false
  },
  {
    id: 3,
    name: "Murray Canyon Trail",
    location: "Indian Canyons",
    distance: "4 miles",
    elevationGain: "300 ft",
    difficulty: "Moderate",
    type: "Out & Back",
    duration: "2-3 hours",
    trailhead: "38520 S Palm Canyon Dr, Palm Springs, CA 92264",
    why: "The Seven Sisters waterfall awaits at trail's end—a hidden cascade that most visitors never see. The journey through lush palm groves and creek crossings feels like discovering a secret desert paradise.",
    decemberSuitability: "Prime time for this trail. Winter rains feed the Seven Sisters waterfall (often dry by May), and cooler temps make the longer distance comfortable.",
    bestTime: "Early morning (8-10 AM) to reach waterfall before midday heat",
    scenicHighlight: "Seven Sisters Falls—a series of cascades in a red rock amphitheater, plus wild grapes, willows, and possibly bighorn sheep sightings",
    waterNeeded: "2 liters",
    dogFriendly: true,
    crowdLevel: "Low",
    shadeCoverage: "Partial",
    fee: "$$",
    priceDetail: "$9 adult, $5 children 6-12, $7 seniors/military",
    parking: "Free with trail entry. Park at Andreas Canyon lot, walk 0.5 miles to Murray trailhead.",
    restrooms: true,
    phone: "(760) 323-6018",
    lat: 33.7356,
    lng: -116.5423,
    images: [
      { url: "https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=800", caption: "Seven Sisters Falls" },
      { url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800", caption: "Creek crossing" },
      { url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800", caption: "Canyon views" }
    ],
    insiderTip: "The 'Seven Sisters' are easiest to see after rain—call Indian Canyons to check water levels before going. Wear shoes you don't mind getting wet; there are 3-4 creek crossings. Pack a lunch to enjoy at the falls.",
    hazards: ["Creek crossings", "Slippery rocks", "Flash flood risk", "Trail can be overgrown"],
    featured: false,
    amenities: ["Restrooms at Trailhead", "Picnic Area"],
    hasWaterfall: true
  },
  {
    id: 4,
    name: "Bump and Grind Trail",
    location: "Palm Desert",
    distance: "2.4 miles",
    elevationGain: "800 ft",
    difficulty: "Moderate",
    type: "Loop",
    trailhead: "Painters Path & Fred Waring Dr, Palm Desert, CA 92260",
    why: "The Coachella Valley's most popular sunrise hike for good reason—360° panoramic views from the ridgeline, a workout that earns your breakfast, and that magic moment when the sun crests the mountains and floods the valley with golden light.",
    decemberSuitability: "Peak season for this trail. Summer heat makes it brutal, but December's 45°F sunrise temps are perfect. Crisp air means exceptional valley visibility.",
    bestTime: "Sunrise (6:45 AM December)—bring a headlamp for the initial climb, catch golden hour at the summit",
    scenicHighlight: "Unobstructed 360° views of the entire Coachella Valley, San Jacinto peak, and on clear days, the Salton Sea",
    waterNeeded: "1.5 liters",
    dogFriendly: true,
    crowdLevel: "High",
    shadeCoverage: "Minimal",
    fee: "$",
    priceDetail: "Free - Public trail",
    parking: "Free street parking on Painters Path. Fills quickly by 7:30 AM on weekends.",
    restrooms: false,
    phone: "(760) 346-0611",
    lat: 33.7356,
    lng: -116.4012,
    images: [
      { url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800", caption: "Summit sunrise" },
      { url: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=800", caption: "Ridge trail" },
      { url: "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=800", caption: "Valley panorama" }
    ],
    insiderTip: "Go counterclockwise for a gentler ascent (the 'grind' comes at the end either way). The unofficial 'Hopalong Cassidy' trailhead has better parking and a slightly longer but less crowded route to the same summit.",
    hazards: ["Full sun exposure", "Loose gravel on descent", "Crowded weekends", "No water or shade"],
    featured: true,
    amenities: ["Trail Markers"],
    hasWaterfall: false
  },
  {
    id: 5,
    name: "Palm Canyon Trail",
    location: "Indian Canyons",
    distance: "15 miles",
    elevationGain: "1,200 ft",
    difficulty: "Hard",
    type: "Out & Back",
    duration: "6-8 hours (full trail) or 1.5-2 hours (to first oasis)",
    trailhead: "38520 S Palm Canyon Dr, Palm Springs, CA 92264",
    why: "Home to the world's largest California fan palm oasis—over 3,000 palms in a dramatic desert canyon. Do the full 15 miles for a true adventure, or stop at the first palm grove (1.5 miles) for a taste of the magic.",
    decemberSuitability: "The only time to tackle the full distance. Summer heat makes anything beyond the first oasis dangerous. December's cool temps and shorter days are ideal for this epic journey.",
    bestTime: "Dawn start (6:30 AM) if doing full trail; anytime before 2 PM for short version",
    scenicHighlight: "Thousands of native fan palms in one of the world's largest groves, plus trading post ruins and indigenous plant life",
    waterNeeded: "3+ liters for full trail, 1.5 liters for first oasis only",
    dogFriendly: true,
    crowdLevel: "Moderate",
    shadeCoverage: "Partial",
    fee: "$$",
    priceDetail: "$9 adult, $5 children 6-12, $7 seniors/military",
    parking: "Free with trail entry. Main Palm Canyon lot near trading post.",
    restrooms: true,
    phone: "(760) 323-6018",
    lat: 33.7234,
    lng: -116.5389,
    images: [
      { url: "https://images.unsplash.com/photo-1542224566-6e85f2e6772f?w=800", caption: "World's largest palm oasis" },
      { url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800", caption: "Canyon depths" }
    ],
    insiderTip: "The first oasis (1.5 miles) is the most photographed and satisfies most visitors. If going further, tell someone your plans—cell service dies after mile 3. The historic Trading Post near the trailhead sells cold drinks and snacks.",
    hazards: ["Extreme length", "Limited cell service", "Flash flood risk in narrow sections", "Rattlesnakes"],
    featured: false,
    amenities: ["Trading Post", "Restrooms", "Picnic Area", "Visitor Information"],
    hasWaterfall: false
  },
  {
    id: 6,
    name: "Araby Trail",
    location: "Palm Springs",
    distance: "4.6 miles",
    elevationGain: "1,100 ft",
    difficulty: "Hard",
    type: "Out & Back",
    duration: "3-4 hours",
    trailhead: "Araby Dr & Rim Rd, Palm Springs, CA 92264",
    why: "The locals' secret for escaping crowds—a challenging climb through the Araby Cove neighborhood to stunning overlooks of Palm Springs, the Coachella Valley, and on clear days, all the way to Mexico.",
    decemberSuitability: "December is essential for this fully-exposed trail. Summer attempts are dangerous (no shade, 110°F+ surface temps). December's cool mornings make the steep climb manageable.",
    bestTime: "Early morning (7-9 AM) or late afternoon (3-5 PM) for best light and temps",
    scenicHighlight: "Bob Hope's iconic spaceship house from above, panoramic city views, and the quietest summit in Palm Springs",
    waterNeeded: "2.5 liters",
    dogFriendly: true,
    crowdLevel: "Low",
    shadeCoverage: "Minimal",
    fee: "$",
    priceDetail: "Free - Public trail",
    parking: "Limited street parking on Rim Road. Be respectful of residents—don't block driveways.",
    restrooms: false,
    phone: "(760) 323-8272",
    lat: 33.8167,
    lng: -116.5234,
    images: [
      { url: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=800", caption: "Desert summit views" },
      { url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800", caption: "Rocky terrain" }
    ],
    insiderTip: "The trail passes near celebrity homes—look for Bob Hope's famous flying saucer house. The path isn't well-marked after the first mile; download offline maps. Bring trekking poles for the steep rocky sections.",
    hazards: ["No shade entire trail", "Steep rocky sections", "Poorly marked upper sections", "Extreme heat in summer"],
    featured: false,
    amenities: [],
    hasWaterfall: false
  },
  {
    id: 7,
    name: "Garstin Trail",
    location: "Palm Springs",
    distance: "1 mile",
    elevationGain: "150 ft",
    difficulty: "Easy",
    type: "Out & Back",
    duration: "30-45 minutes",
    trailhead: "Bogert Trail Parking, Palm Springs, CA 92264",
    why: "The perfect sunset hike—a quick climb to a hillside cross with unobstructed views of Palm Springs lighting up as the sun drops behind the mountains. Dramatic without demanding.",
    decemberSuitability: "Sunset at 4:45 PM makes this ideal for ending a December day. Cool evening temps, golden light on the mountains, and the twinkling city below.",
    bestTime: "45 minutes before sunset (arrive 4 PM in December)",
    scenicHighlight: "The memorial cross illuminated at dusk with Palm Springs glittering below and San Jacinto's silhouette against the fading sky",
    waterNeeded: "0.5 liters",
    dogFriendly: true,
    crowdLevel: "Moderate",
    shadeCoverage: "Minimal",
    fee: "$",
    priceDetail: "Free - Public trail",
    parking: "Free lot at Bogert Trail parking area. Easy to find, rarely full.",
    restrooms: false,
    phone: "(760) 323-8272",
    lat: 33.8234,
    lng: -116.5389,
    images: [
      { url: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800", caption: "Sunset from the cross" },
      { url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800", caption: "City lights view" }
    ],
    insiderTip: "Bring a headlamp for the walk down—sunset means descending in twilight. The nearby Bogert Trail extends the adventure if you have more time. Pack a small blanket to sit on at the summit.",
    hazards: ["Return in low light", "Loose rocks"],
    featured: false,
    amenities: ["Parking Lot"],
    hasWaterfall: false
  },
  {
    id: 8,
    name: "North Lykken Trail",
    location: "Palm Springs",
    distance: "5 miles",
    elevationGain: "900 ft",
    difficulty: "Moderate",
    type: "Point to Point",
    duration: "2.5-3.5 hours",
    trailhead: "N end: Desert Riders parking; S end: Ramon Rd trailhead",
    why: "The classic Palm Springs ridgeline traverse—five miles of uninterrupted mountain views, with multiple bailout points if you want a shorter adventure and the best bird's-eye perspective of downtown.",
    decemberSuitability: "Good choice for December. Morning fog can create dramatic valley views. Be aware that ridgelines catch winter winds—check forecast and bring a layer.",
    bestTime: "Morning (8-11 AM) before afternoon winds pick up",
    scenicHighlight: "Continuous views from the San Jacinto foothills, overlooking Palm Springs' famous midcentury neighborhoods and the entire Coachella Valley",
    waterNeeded: "2 liters",
    dogFriendly: true,
    crowdLevel: "Moderate",
    shadeCoverage: "Partial",
    fee: "$",
    priceDetail: "Free - Public trail",
    parking: "Free at either trailhead. Shuttle recommended for point-to-point; otherwise, do as out-and-back from either end.",
    restrooms: false,
    phone: "(760) 323-8272",
    lat: 33.8456,
    lng: -116.5567,
    images: [
      { url: "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=800", caption: "Ridge trail panorama" },
      { url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800", caption: "Mountain views" }
    ],
    insiderTip: "Do it as a point-to-point with a car shuttle or rideshare for the full experience. The Museum Trail connector near the south end drops you right at the Palm Springs Art Museum—perfect for a post-hike coffee.",
    hazards: ["Exposed ridgeline", "Windy conditions common", "No shade for long stretches"],
    featured: false,
    amenities: ["Trail Markers", "Multiple Access Points"],
    hasWaterfall: false
  },
  {
    id: 9,
    name: "Fern Canyon Trail",
    location: "Indian Canyons",
    distance: "2.5 miles",
    elevationGain: "400 ft",
    difficulty: "Moderate",
    type: "Out & Back",
    duration: "1.5-2 hours",
    trailhead: "38520 S Palm Canyon Dr, Palm Springs, CA 92264",
    why: "The hidden gem of Indian Canyons—a lush fern grotto tucked into a narrow slot canyon that feels impossibly green for the desert. Far fewer visitors than Andreas or Palm Canyon.",
    decemberSuitability: "Year-round destination thanks to the sheltered canyon microclimate. December's softer light penetrates the canyon beautifully in early afternoon.",
    bestTime: "Late morning to early afternoon (11 AM - 2 PM) when light reaches the fern grotto",
    scenicHighlight: "The fern grotto—a dripping alcove of maidenhair ferns that seems transported from a Pacific Northwest rainforest",
    waterNeeded: "1.5 liters",
    dogFriendly: true,
    crowdLevel: "Low",
    shadeCoverage: "Partial",
    fee: "$$",
    priceDetail: "$9 adult, $5 children 6-12, $7 seniors/military",
    parking: "Free with trail entry. Use Victor Trail lot, walk to Fern Canyon trailhead.",
    restrooms: true,
    phone: "(760) 323-6018",
    lat: 33.7289,
    lng: -116.5356,
    images: [
      { url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800", caption: "Lush canyon" },
      { url: "https://images.unsplash.com/photo-1505765050516-f72dcac9c60e?w=800", caption: "Fern grotto" }
    ],
    insiderTip: "This trail sees 1/10th the traffic of Andreas Canyon despite being equally beautiful. The ferns are at their greenest in winter and spring. Combine with Victor Trail for a longer adventure through multiple habitats.",
    hazards: ["Narrow trail sections", "Some rock scrambling", "Creek crossings"],
    featured: false,
    amenities: ["Restrooms at Entrance", "Picnic Area"],
    hasWaterfall: false
  },
  {
    id: 10,
    name: "Eisenhower Mountain Trail",
    location: "Palm Desert",
    distance: "6 miles",
    elevationGain: "1,500 ft",
    difficulty: "Hard",
    type: "Loop",
    duration: "4-5 hours",
    trailhead: "Living Desert Zoo entrance, Palm Desert, CA 92260",
    why: "The valley's most challenging accessible hike—a leg-burning climb to panoramic summit views that separate casual walkers from serious hikers. Named for Ike, who loved these mountains.",
    decemberSuitability: "December is prime time. Summer attempts are inadvisable (extreme heat, no shade). December's 65-70°F highs make the steep climb achievable.",
    bestTime: "Early morning start (7 AM) to summit before noon",
    scenicHighlight: "360° views from the 1,952-ft summit, including the Salton Sea, San Jacinto peak, and the entire Coachella Valley sprawl",
    waterNeeded: "3 liters minimum",
    dogFriendly: true,
    crowdLevel: "Low",
    shadeCoverage: "Minimal",
    fee: "$",
    priceDetail: "Free - Separate from Living Desert entry",
    parking: "Free at Living Desert overflow lot (trail access separate from zoo).",
    restrooms: true,
    phone: "(760) 346-5694",
    lat: 33.7123,
    lng: -116.3678,
    images: [
      { url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800", caption: "Summit panorama" },
      { url: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=800", caption: "Desert terrain" }
    ],
    insiderTip: "The loop can be done in either direction, but counterclockwise saves the steepest descent for tired legs. Combine with Living Desert visit (separate admission) for a full day. Cell service works at the summit for photos.",
    hazards: ["Extreme elevation gain", "Full sun exposure", "Loose rocks", "No shade or water"],
    featured: false,
    amenities: ["Parking", "Restrooms at Trailhead"],
    hasWaterfall: false
  },
  {
    id: 11,
    name: "Cahuilla Hills Park Trail",
    location: "Palm Desert",
    distance: "2 miles",
    elevationGain: "200 ft",
    difficulty: "Easy",
    type: "Loop",
    duration: "45 min - 1 hour",
    trailhead: "45-825 Edgehill Dr, Palm Desert, CA 92260",
    why: "The perfect family-friendly introduction to desert hiking—gentle grades, clear trails, a playground at the trailhead, and just challenging enough to feel like an adventure for little legs.",
    decemberSuitability: "Excellent December choice for families. Cool temps, wide trails, and the adjacent playground makes it easy to turn into a half-day outing.",
    bestTime: "Morning or late afternoon—avoid midday sun even in winter",
    scenicHighlight: "Valley views without the brutal climb, plus interpretive signs about desert ecology that kids love",
    waterNeeded: "1 liter",
    dogFriendly: true,
    crowdLevel: "Moderate",
    shadeCoverage: "Minimal",
    fee: "$",
    priceDetail: "Free - Public park",
    parking: "Free lot at Cahuilla Hills Park. Adjacent to playground and restrooms.",
    restrooms: true,
    phone: "(760) 346-0611",
    lat: 33.7278,
    lng: -116.3912,
    images: [
      { url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800", caption: "Family trail" },
      { url: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800", caption: "Park views" }
    ],
    insiderTip: "The trail connects to the larger Cross Trails system if adults want more mileage while kids play at the park. Bring a picnic to enjoy at the shaded tables. The sunset views from the higher points are surprisingly good.",
    hazards: ["Some loose gravel", "Limited shade"],
    featured: false,
    amenities: ["Playground", "Restrooms", "Picnic Tables", "Drinking Water", "Free Parking"],
    hasWaterfall: false
  },
  {
    id: 12,
    name: "Palm Springs Art Museum Trail",
    location: "Downtown Palm Springs",
    distance: "1.5 miles",
    elevationGain: "50 ft",
    difficulty: "Easy",
    type: "Loop",
    duration: "1-2 hours (including galleries)",
    trailhead: "101 N Museum Dr, Palm Springs, CA 92262",
    why: "Not a wilderness hike but the perfect urban art walk—connecting downtown's best galleries, public art installations, and architecture gems. For when you want culture with your steps.",
    decemberSuitability: "Ideal December activity. Gallery hopping stays cool, outdoor sculptures best viewed in winter light, and the walk pairs perfectly with VillageFest on Thursdays.",
    bestTime: "Thursday afternoon leading into VillageFest, or weekend mornings before crowds",
    scenicHighlight: "Rotating outdoor sculpture garden, midcentury architecture, and the ever-changing gallery scene on Palm Canyon Drive",
    waterNeeded: "0.5 liters",
    dogFriendly: true,
    crowdLevel: "Moderate",
    shadeCoverage: "Full",
    fee: "$",
    priceDetail: "Free walk; museum $15 (free Thursdays 4-8 PM)",
    parking: "City garage on Museum Way (2 hours free). Street parking on side streets.",
    restrooms: true,
    phone: "(760) 322-4800",
    lat: 33.8245,
    lng: -116.5489,
    images: [
      { url: "https://images.unsplash.com/photo-1544531586-fde5298cdd40?w=800", caption: "Sculpture garden" },
      { url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800", caption: "Downtown art walk" }
    ],
    insiderTip: "Free museum admission Thursdays 4-8 PM pairs perfectly with VillageFest (6-10 PM). The Backstreet Art District off Arenas Road has edgier galleries. Grab a gallery guide map from the museum info desk.",
    hazards: ["Sidewalk walking only", "Gallery hours vary"],
    featured: false,
    amenities: ["Museums", "Galleries", "Restaurants", "Restrooms", "Shops"],
    hasWaterfall: false
  }
];

// ==================== ACTIVITIES DATA ====================

const ACTIVITIES = [
  {
    id: 1,
    name: "Palm Springs Aerial Tramway",
    category: "Adventure",
    address: "1 Tram Way, Palm Springs, CA 92262",
    type: "Adventure",
    price: "$$",
    priceDetail: "$30 adult, $21 child (3-10), $28 senior, $26 military",
    duration: "2-4 hours",
    why: "The world's largest rotating tramcar takes you from desert floor to alpine wilderness in 10 minutes—a 8,516-foot climb with 30°F temperature drop and complete ecosystem change. Like visiting two worlds in one day.",
    decemberTip: "Snow at the summit is likely! Bring warm jacket, hat, and gloves even if it's 70°F below. The mountaintop restaurant serves hot chocolate with a view. Check webcam before going.",
    bestTime: "First tram (10 AM weekdays, 8 AM weekends) to beat crowds, or sunset ride for dramatic light",
    bookingRequired: true,
    familyFriendly: 9,
    phone: "(760) 325-1391",
    website: "https://www.pstramway.com/",
    lat: 33.8489,
    lng: -116.5778,
    images: [
      { url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800", caption: "Tram ascending" },
      { url: "https://images.unsplash.com/photo-1418985991508-e47386d96a71?w=800", caption: "Mountain station" },
      { url: "https://images.unsplash.com/photo-1478827536114-da961b7f86d2?w=800", caption: "Winter snow" }
    ],
    insiderTip: "Buy 'Ride 'n' Dine' tickets ($45) which include tram and dinner at Peaks Restaurant—stunning sunset dining. The 50+ miles of hiking trails at the top are often overlooked. December snow means real snowball fights for desert kids.",
    featured: true,
    hours: "Mon-Fri: 10 AM - 8 PM, Sat-Sun: 8 AM - 8 PM (last tram up 6:30 PM)"
  },
  {
    id: 2,
    name: "The Living Desert Zoo & Gardens",
    category: "Entertainment",
    address: "47900 Portola Ave, Palm Desert, CA 92260",
    type: "Entertainment",
    price: "$$",
    priceDetail: "$25 adult, $15 child (3-12), $22.50 senior, under 3 free",
    duration: "3-5 hours",
    why: "Part zoo, part botanical garden, all desert magic. See mountain lions, wolves, and giraffes in naturalistic habitats, explore 1,200 acres of preserved wilderness, and learn why the desert is alive in ways most visitors never imagined.",
    decemberTip: "Animals are most active in cooler December temps—you'll see behaviors impossible in summer heat. WildLights evening event (select December nights) transforms the park into a holiday wonderland.",
    bestTime: "Morning (9-11 AM) for active animals, or evening during WildLights special events",
    bookingRequired: false,
    familyFriendly: 10,
    phone: "(760) 346-5694",
    website: "https://www.livingdesert.org/",
    lat: 33.7134,
    lng: -116.3678,
    images: [
      { url: "https://images.unsplash.com/photo-1534567153574-2b12153a87f0?w=800", caption: "Giraffe encounter" },
      { url: "https://images.unsplash.com/photo-1474511320723-9a56873571b7?w=800", caption: "Desert gardens" },
      { url: "https://images.unsplash.com/photo-1503066211613-c17ebc9daef0?w=800", caption: "Wildlife habitat" }
    ],
    insiderTip: "The giraffe feeding experience ($8) sells out early—head there first. The butterfly exhibit is magical, and the nature loop trail connects to Eisenhower Mountain for hiking bonus. Wheelchairs and strollers available free.",
    featured: true,
    hours: "Daily 8 AM - 5 PM (last entry 4 PM), extended hours for WildLights"
  },
  {
    id: 3,
    name: "Two Bunch Palms Resort & Spa",
    category: "Wellness",
    address: "67425 Two Bunch Palms Trail, Desert Hot Springs, CA 92240",
    type: "Wellness",
    price: "$$$",
    priceDetail: "Day pass with treatment from $200+, overnight packages from $350+",
    duration: "4-8 hours (full day)",
    why: "Al Capone's secret desert hideaway is now one of California's most celebrated mineral hot springs resorts. Natural lithium-rich waters in grotto pools, world-class spa treatments, and a digital-detox atmosphere that melts stress.",
    decemberTip: "Book 2 weeks ahead for December—holiday visitors fill the resort. The outdoor soaking pools are magical on cool December evenings. Consider staying overnight for the full experience.",
    bestTime: "Weekday visits are quieter; evening soaks under stars are unforgettable",
    bookingRequired: true,
    familyFriendly: 3,
    phone: "(760) 329-8791",
    website: "https://www.twobunchpalms.com/",
    lat: 33.9678,
    lng: -116.4912,
    images: [
      { url: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800", caption: "Grotto pool" },
      { url: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800", caption: "Spa treatment" },
      { url: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800", caption: "Resort grounds" }
    ],
    insiderTip: "The natural hot springs grotto (separate from the hotel pools) is the most special experience—book a treatment that includes grotto access. Phones are prohibited in pool areas. The restaurant's wellness menu is excellent.",
    featured: false,
    hours: "Resort: 24/7 for guests, Day spa: 9 AM - 6 PM, reservations required"
  },
  {
    id: 4,
    name: "Palm Springs Art Museum",
    category: "Culture",
    address: "101 N Museum Dr, Palm Springs, CA 92262",
    type: "Culture",
    price: "$",
    priceDetail: "$15 adult, $8 student/military, $13.50 senior, under 6 free, FREE Thursdays 4-8 PM",
    duration: "1.5-3 hours",
    why: "World-class modern and contemporary art in a stunning desert setting. The permanent collection rivals major metros, rotating exhibitions keep it fresh, and the Native American collection provides crucial regional context.",
    decemberTip: "Free Thursday evenings (4-8 PM) pair perfectly with VillageFest. December brings special holiday programming and the annual miniatures exhibition—tiny masterpieces that enchant all ages.",
    bestTime: "Thursday 4-8 PM (free admission) or weekday mornings for quiet viewing",
    bookingRequired: false,
    familyFriendly: 7,
    phone: "(760) 322-4800",
    website: "https://www.psmuseum.org/",
    lat: 33.8245,
    lng: -116.5489,
    images: [
      { url: "https://images.unsplash.com/photo-1544531586-fde5298cdd40?w=800", caption: "Modern galleries" },
      { url: "https://images.unsplash.com/photo-1541367777708-7905fe3296c0?w=800", caption: "Sculpture garden" }
    ],
    insiderTip: "The Architecture and Design Center (A+D) annex on Palm Canyon Drive is included with admission and showcases the region's midcentury modern heritage. The sculpture garden café is perfect for lunch. Docent tours run daily at 11 AM.",
    featured: true,
    hours: "Tue-Sun 10 AM - 5 PM, Thu 10 AM - 8 PM, closed Monday"
  },
  {
    id: 5,
    name: "VillageFest Street Fair",
    category: "Entertainment",
    address: "Palm Canyon Drive, Downtown Palm Springs",
    type: "Entertainment",
    price: "$",
    priceDetail: "Free entry - food and vendor purchases extra",
    duration: "2-3 hours",
    why: "Palm Springs' legendary Thursday night tradition—six blocks of Palm Canyon Drive closed to cars and transformed into a bustling street fair with 200+ vendors, live music, street food, and the best people-watching in the desert.",
    decemberTip: "December VillageFests have holiday decorations and a festive atmosphere with fewer crowds than peak spring season. Weather is perfect for strolling. Arrive by 6:30 PM for parking; it gets chaotic later.",
    bestTime: "Arrive 6:30-7 PM for parking, enjoy through 9 PM, skip 5:30-6 PM setup chaos",
    bookingRequired: false,
    familyFriendly: 9,
    phone: "(760) 320-3781",
    website: "https://villagefest.org/",
    lat: 33.8245,
    lng: -116.5467,
    images: [
      { url: "https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=800", caption: "Street fair scene" },
      { url: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=800", caption: "Live entertainment" }
    ],
    insiderTip: "Combine with free Thursday museum admission (4-8 PM at PS Art Museum) for a cultured evening. The date shakes from Hadley's booth are legendary. Parking in the structure on Museum Way is free and close to the action.",
    featured: true,
    hours: "Every Thursday 6 PM - 10 PM (year-round, weather permitting)"
  },
  {
    id: 6,
    name: "Moorten Botanical Garden",
    category: "Culture",
    address: "1701 S Palm Canyon Dr, Palm Springs, CA 92264",
    type: "Culture",
    price: "$",
    priceDetail: "$6 adult, $4 children under 15, cash preferred",
    duration: "1-1.5 hours",
    why: "A quirky desert time capsule started in 1938 by 'Cactus Slim' Moorten—3,000+ desert plants from around the world crammed into one acre, with a Cactarium greenhouse, resident tortoise, and the kind of authentic Palm Springs charm that money can't buy.",
    decemberTip: "December blooms are starting and the garden is gorgeous in soft winter light. The resident desert tortoise is more active in cooler months. Perfect morning activity before the garden heats up.",
    bestTime: "Morning (9-11 AM) for best light and cooler temps, or late afternoon",
    bookingRequired: false,
    familyFriendly: 8,
    phone: "(760) 327-6555",
    website: "https://moortenbotanicalgarden.com/",
    lat: 33.8089,
    lng: -116.5445,
    images: [
      { url: "https://images.unsplash.com/photo-1509587584298-0f3b3a3a1797?w=800", caption: "Cactus collection" },
      { url: "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=800", caption: "Desert garden" }
    ],
    insiderTip: "Cash only preferred (they'll accept cards but prefer not to). The Cactarium greenhouse is the highlight—ask about the plant's origins. The family-run vibe means you might get stories from the Moorten descendants themselves.",
    featured: false,
    hours: "Fri-Sun 10 AM - 4 PM, Mon & Thu 10 AM - 4 PM, closed Tue-Wed"
  },
  {
    id: 7,
    name: "Sunnylands Center & Gardens",
    category: "Culture",
    address: "37977 Bob Hope Dr, Rancho Mirage, CA 92270",
    type: "Culture",
    price: "$",
    priceDetail: "Gardens FREE, Historic House tour $48 adult (reservations required)",
    duration: "1-3 hours (gardens only) or 4+ hours (with house tour)",
    why: "The 'Camp David of the West'—the Annenberg estate where presidents vacationed and world leaders met. The stunning 9-acre gardens are free to explore, while reserved tours reveal the mid-century masterpiece where Reagan entertained and Obama strategized.",
    decemberTip: "December garden walks are ideal—no summer heat, blooming desert flowers starting, and holiday programming. House tour reservations should be made 2+ weeks ahead for December dates.",
    bestTime: "Garden opens at 8:30 AM; house tours run 9 AM - 3:30 PM Thu-Sun",
    bookingRequired: true,
    familyFriendly: 6,
    phone: "(760) 202-2222",
    website: "https://sunnylands.org/",
    lat: 33.8134,
    lng: -116.4234,
    images: [
      { url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800", caption: "Sunnylands gardens" },
      { url: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800", caption: "Estate grounds" }
    ],
    insiderTip: "The free garden walks are secretly the best deal in the desert—70 species of plants, stunning architecture, and golf carts for those with mobility issues. The café serves excellent light fare. No photos inside the house.",
    featured: true,
    hours: "Gardens: Thu-Sun 8:30 AM - 4 PM, Sep-Jun; House tours by reservation"
  },
  {
    id: 8,
    name: "Ace Hotel Swim Club",
    category: "Wellness",
    address: "701 E Palm Canyon Dr, Palm Springs, CA 92264",
    type: "Wellness",
    price: "$$",
    priceDetail: "$50+ day pass (call for availability), pool parties vary",
    duration: "3-6 hours",
    why: "The legendary pool scene that put Palm Springs back on the hipster map. Day passes (when available) grant access to the iconic pool, DJ sets, food from King's Highway diner, and the best people-watching in the California desert.",
    decemberTip: "Day passes are easier to get in December than peak season (Mar-May). The heated pool is perfect for cooler winter days. Weekend DJ sessions create a party atmosphere; weekdays are mellower.",
    bestTime: "Weekends for scene and DJs, weekdays for quiet lounging",
    bookingRequired: true,
    familyFriendly: 4,
    phone: "(760) 325-9900",
    website: "https://www.acehotel.com/palmsprings/",
    lat: 33.8189,
    lng: -116.5412,
    images: [
      { url: "https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=800", caption: "Pool scene" },
      { url: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800", caption: "Desert vibe" }
    ],
    insiderTip: "Day passes often sell out—call early morning of, or try walking in after 3 PM when hotel guests leave. The Amigo Room bar is open to public without pool access. Saturday pool parties are legendary.",
    featured: false,
    hours: "Pool: 7 AM - 10 PM, day passes subject to availability"
  },
  {
    id: 9,
    name: "Palm Springs Air Museum",
    category: "Culture",
    address: "745 N Gene Autry Trail, Palm Springs, CA 92262",
    type: "Culture",
    price: "$",
    priceDetail: "$20 adult, $11 youth (6-17), $18 senior/military, under 6 free",
    duration: "2-3 hours",
    why: "One of the world's finest collections of flyable WWII aircraft, housed in climate-controlled hangars where you can touch history. Veteran docents share firsthand stories, and many planes still take to the skies for special events.",
    decemberTip: "December's clear skies mean better chances of seeing planes fly. The museum hosts special Pearl Harbor remembrance events around December 7th. Indoor hangars are climate-controlled.",
    bestTime: "Morning for best light in hangars, check website for flight schedules",
    bookingRequired: false,
    familyFriendly: 8,
    phone: "(760) 778-6262",
    website: "https://www.palmspringsairmuseum.org/",
    lat: 33.8234,
    lng: -116.5067,
    images: [
      { url: "https://images.unsplash.com/photo-1474302770737-173ee21bab63?w=800", caption: "Vintage aircraft" },
      { url: "https://images.unsplash.com/photo-1540962351504-03099e0a754b?w=800", caption: "WWII planes" }
    ],
    insiderTip: "Ask about flight experiences ($400+) for a once-in-a-lifetime ride in a vintage warbird. The veteran docents are treasures—their personal stories bring the collection alive. Saturday flights (weather permitting) let you watch these beauties fly.",
    featured: false,
    hours: "Daily 10 AM - 5 PM"
  },
  {
    id: 10,
    name: "Uptown Design District Gallery Walk",
    category: "Culture",
    address: "N Palm Canyon Dr, Palm Springs, CA 92262",
    type: "Shopping",
    price: "$",
    priceDetail: "Free to browse, purchases vary",
    duration: "2-3 hours",
    why: "The epicenter of Palm Springs' design renaissance—mid-century furniture showrooms, contemporary galleries, and vintage boutiques packed into a walkable stretch of North Palm Canyon. Where serious collectors and casual browsers mingle.",
    decemberTip: "Thursdays 6-9 PM feature First Thursday Art Walk (check dates)—galleries stay open late with wine and new exhibition openings. December brings special holiday-themed shows. Perfect for gift shopping.",
    bestTime: "Thursday evening art walks, or weekend afternoons for leisurely browsing",
    bookingRequired: false,
    familyFriendly: 5,
    phone: "(760) 320-3781",
    website: "https://palmspringsuptowndesigndistrict.com/",
    lat: 33.8345,
    lng: -116.5489,
    images: [
      { url: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800", caption: "Mid-century furniture" },
      { url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800", caption: "Gallery scene" }
    ],
    insiderTip: "Serious mid-century collectors should hit Palm Canyon Antique Mall, Flow Modern, and Iconic Atomic in one walk. Ask gallery owners about estate sale tips—they know when the good pieces are coming to market.",
    featured: false,
    hours: "Most galleries: 10 AM - 5 PM Thu-Mon, closed Tue-Wed"
  },
  {
    id: 11,
    name: "Desert Hills Premium Outlets",
    category: "Shopping",
    address: "48400 Seminole Dr, Cabazon, CA 92230",
    type: "Shopping",
    price: "$",
    priceDetail: "Free entry, 25-65% off retail at 180+ stores",
    duration: "3-5 hours",
    why: "California's premier outlet shopping destination with 180+ stores—from Gucci to Gap, Prada to Nike. The 20-minute drive from Palm Springs is worth it for serious shoppers chasing designer deals.",
    decemberTip: "Holiday sales stack with already-discounted prices for incredible deals. Weekday mornings avoid crowds. Thanksgiving-Christmas is busiest—go early or weekdays. Sign up for VIP shopper club for extra coupons.",
    bestTime: "Weekday mornings (10 AM - 12 PM) for smallest crowds, avoid weekend afternoons",
    bookingRequired: false,
    familyFriendly: 6,
    phone: "(951) 849-6641",
    website: "https://www.premiumoutlets.com/outlet/desert-hills",
    lat: 33.9245,
    lng: -116.8134,
    images: [
      { url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800", caption: "Outlet shopping" },
      { url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800", caption: "Designer deals" }
    ],
    insiderTip: "Download the Simon Malls app for digital coupons and deals. The food court is mediocre—eat before or after at Palm Springs instead. Hadley's Fruit Orchards next door has famous date shakes for the drive back.",
    featured: false,
    hours: "Mon-Sat 10 AM - 9 PM, Sun 10 AM - 8 PM"
  },
  {
    id: 12,
    name: "Spa at Kimpton Rowan",
    category: "Wellness",
    address: "100 W Tahquitz Canyon Way, Palm Springs, CA 92262",
    type: "Wellness",
    price: "$$",
    priceDetail: "$150+ treatments, packages from $225",
    duration: "2-4 hours",
    why: "Downtown Palm Springs' premiere rooftop spa experience—modern desert-inspired treatments, a stunning rooftop pool with mountain views, and the kind of hip-but-relaxing atmosphere that defines contemporary Palm Springs.",
    decemberTip: "December's clear skies make rooftop treatments especially scenic. Book 1-2 weeks ahead for holiday season. Combine spa time with rooftop bar sunset drinks.",
    bestTime: "Late afternoon treatments allow for sunset at the rooftop bar after",
    bookingRequired: true,
    familyFriendly: 3,
    phone: "(760) 904-5015",
    website: "https://www.rowanpalmsprings.com/relax/spa/",
    lat: 33.8256,
    lng: -116.5467,
    images: [
      { url: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800", caption: "Spa treatment" },
      { url: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800", caption: "Rooftop relaxation" }
    ],
    insiderTip: "The 'Desert Duo' couples treatment ($400) in the rooftop cabana is Instagram gold. Even without spa booking, the rooftop bar and pool are accessible for drinks. Valet parking is easiest for downtown location.",
    featured: false,
    hours: "Daily 9 AM - 7 PM, reservations recommended"
  },
  {
    id: 13,
    name: "Joshua Tree Day Trip",
    category: "Adventure",
    address: "Joshua Tree National Park, CA",
    type: "Adventure",
    price: "$$",
    priceDetail: "$30 per vehicle (7-day pass), annual pass $55",
    duration: "6-8 hours (full day)",
    why: "The surreal desert landscape that inspired U2 is just an hour away—otherworldly rock formations, iconic Joshua Trees, world-class climbing, and silence so profound you can hear the wind across 800,000 acres of protected wilderness.",
    decemberTip: "December is prime Joshua Tree season—comfortable hiking temps (50-65°F), minimal crowds compared to spring, and stunning winter light for photography. Snow occasionally dusts higher elevations.",
    bestTime: "Start early (arrive by 8 AM) to avoid entrance delays and get best light",
    bookingRequired: false,
    familyFriendly: 8,
    phone: "(760) 367-5500",
    website: "https://www.nps.gov/jotr/",
    lat: 33.8734,
    lng: -115.9010,
    images: [
      { url: "https://images.unsplash.com/photo-1527769929977-c341ee9f2e66?w=800", caption: "Joshua Trees" },
      { url: "https://images.unsplash.com/photo-1495567720989-cebdbdd97913?w=800", caption: "Rock formations" }
    ],
    insiderTip: "Enter via the West Entrance (closest to Palm Springs) and exit via the South Entrance for a full park experience. Bring all food and water—no services inside the park. Skull Rock and Hidden Valley are must-sees.",
    featured: true,
    hours: "24/7, visitor centers 8 AM - 5 PM"
  }
];

// ==================== DAY TRIPS DATA ====================

const DAY_TRIPS = [
  {
    id: 1,
    name: "Joshua Tree National Park",
    distance: "45 miles",
    driveTime: "1 hour",
    type: "National Park",
    difficulty: "Easy-Moderate",
    bestFor: ["Photography", "Hiking", "Rock Climbing", "Stargazing"],
    price: "$",
    priceDetail: "$30 per vehicle (7-day pass), $55 annual pass",
    why: "Two deserts collide in one of America's most surreal landscapes. Twisted Joshua Trees, massive boulder formations, and otherworldly rock gardens create a photographer's paradise just an hour from Palm Springs.",
    decemberPerks: "Perfect weather (50-65°F), minimal crowds compared to spring wildflower season, stunning winter light for photography, occasional snow dustings on higher elevations, and brilliant stargazing on clear nights.",
    mustSee: [
      { name: "Hidden Valley", description: "1-mile loop through massive boulder formations" },
      { name: "Skull Rock", description: "Iconic skull-shaped boulder, easy trail" },
      { name: "Keys View", description: "Panoramic vista from 5,185 feet" },
      { name: "Cholla Cactus Garden", description: "Surreal 'teddy bear' cactus field, best at sunset" }
    ],
    bestTime: "Arrive by 8 AM to beat entrance crowds; sunset at Cholla Garden is magical",
    whatToBring: ["2+ liters water per person", "Packed lunch (no food in park)", "Layers for temperature swings", "Camera", "Sunscreen & hat"],
    phone: "(760) 367-5500",
    website: "https://www.nps.gov/jotr/",
    lat: 33.8734,
    lng: -115.9010,
    images: [
      { url: "https://images.unsplash.com/photo-1527769929977-c341ee9f2e66?w=800", caption: "Joshua Trees at sunset" },
      { url: "https://images.unsplash.com/photo-1495567720989-cebdbdd97913?w=800", caption: "Iconic rock formations" },
      { url: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=800", caption: "Hidden Valley trail" }
    ],
    insiderTip: "Enter via West Entrance (closest to PS), exit via South for full experience. Download offline maps—no cell service inside. The Integratron sound bath in nearby Landers is worth combining if you book ahead.",
    featured: true,
    familyFriendly: 8,
    hours: "Park: 24/7 | Visitor Centers: 8 AM - 5 PM",
    gasStations: "Fill up in Yucca Valley—no gas in park",
    entranceRoute: "West Entrance via Highway 62 through Yucca Valley"
  },
  {
    id: 2,
    name: "Salton Sea & Salvation Mountain",
    distance: "55 miles",
    driveTime: "1 hour 15 min",
    type: "Quirky Desert",
    difficulty: "Easy",
    bestFor: ["Photography", "Art", "Unusual Attractions", "Bird Watching"],
    price: "Free",
    priceDetail: "Free to visit, donations appreciated at Salvation Mountain",
    why: "California's strangest destination combines a shrinking inland sea, apocalyptic abandoned resorts, and one man's psychedelic folk art masterpiece—Leonard Knight's Salvation Mountain. It's weird, beautiful, and utterly unforgettable.",
    decemberPerks: "Cooler temps make exploration comfortable (summer is brutal), migrating birds arrive at the sea, and the winter light creates incredible contrast for photography of the ruins and art installations.",
    mustSee: [
      { name: "Salvation Mountain", description: "Painted adobe mountain covered in religious folk art" },
      { name: "Bombay Beach", description: "Post-apocalyptic art installations in abandoned town" },
      { name: "Salton Sea SRA", description: "Bird watching at the state recreation area" },
      { name: "East Jesus", description: "Outdoor sculpture garden in Slab City" }
    ],
    bestTime: "Morning for Salvation Mountain (best light), afternoon for Bombay Beach",
    whatToBring: ["Water", "Camera", "Closed-toe shoes", "Hand sanitizer", "Cash for donations"],
    phone: "N/A",
    website: "https://www.salvationmountain.us/",
    lat: 33.2542,
    lng: -115.9128,
    images: [
      { url: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=800", caption: "Salvation Mountain" },
      { url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800", caption: "Bombay Beach art" },
      { url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800", caption: "Salton Sea sunset" }
    ],
    insiderTip: "The smell near the Salton Sea can be strong (algae/fish)—Salvation Mountain and Bombay Beach are far enough away to avoid it. Slab City is fascinating but very rough—stay alert and respect residents' privacy.",
    featured: true,
    familyFriendly: 6,
    hours: "Salvation Mountain: Dawn to dusk | Bombay Beach: 24/7",
    gasStations: "Fill up in Palm Springs—limited options en route",
    entranceRoute: "Highway 86 South through Coachella Valley"
  },
  {
    id: 3,
    name: "Idyllwild Mountain Town",
    distance: "35 miles",
    driveTime: "1 hour",
    type: "Mountain Village",
    difficulty: "Easy",
    bestFor: ["Shopping", "Dining", "Hiking", "Art Galleries"],
    price: "Free",
    priceDetail: "Free to visit, activities vary",
    why: "A charming alpine village perched at 5,400 feet in the San Jacinto Mountains. Pine-scented air, cozy cafes, quirky shops, and serious hiking trails offer a complete escape from the desert below—all within an hour.",
    decemberPerks: "Full holiday charm with decorated shops, possible snow, cozy fireplaces in restaurants, and the annual Tree Lighting Ceremony. The town transforms into a mountain winter wonderland.",
    mustSee: [
      { name: "Town Center", description: "Walkable downtown with galleries, shops, restaurants" },
      { name: "Idyllwild Nature Center", description: "Easy trails, wildlife exhibits, great for kids" },
      { name: "Ernie Maxwell Scenic Trail", description: "2.5-mile loop through beautiful pine forest" },
      { name: "Middle Ridge Winery", description: "Tasting room with mountain views" }
    ],
    bestTime: "Mid-morning arrival, lunch in town, afternoon hike or shopping",
    whatToBring: ["Warm layers (20-30° cooler than PS)", "Comfortable walking shoes", "Camera", "Cash for small shops"],
    phone: "(951) 659-3259",
    website: "https://www.idyllwildchamber.com/",
    lat: 33.7408,
    lng: -116.7181,
    images: [
      { url: "https://images.unsplash.com/photo-1418985991508-e47386d96a71?w=800", caption: "Pine-covered mountains" },
      { url: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=800", caption: "Cozy mountain town" },
      { url: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=800", caption: "Forest hiking trails" }
    ],
    insiderTip: "The Lumber Mill Bar & Grill has the best burgers; Cafe Aroma is perfect for breakfast. During winter storms, chains may be required on Highway 243—check conditions before heading up.",
    featured: true,
    familyFriendly: 9,
    hours: "Town shops: Generally 10 AM - 5 PM, varies by business",
    gasStations: "Gas available in town, but fill up in Banning for better prices",
    entranceRoute: "Highway 243 from Banning (scenic mountain road)"
  },
  {
    id: 4,
    name: "Anza-Borrego Desert State Park",
    distance: "60 miles",
    driveTime: "1 hour 20 min",
    type: "State Park",
    difficulty: "Easy-Hard",
    bestFor: ["Wildflowers", "Hiking", "Metal Sculptures", "Dark Skies"],
    price: "$",
    priceDetail: "$10 day use fee, camping $25-35/night",
    why: "California's largest state park offers everything from easy canyon walks to challenging peak climbs. The famous Galleta Meadows metal sculptures dot the landscape, and spring wildflower blooms attract visitors worldwide.",
    decemberPerks: "Ideal hiking weather, virtually no crowds, excellent stargazing conditions as an International Dark Sky Park, and early wildflowers may start appearing in wet years.",
    mustSee: [
      { name: "Galleta Meadows", description: "130+ metal sculptures scattered across the desert" },
      { name: "Borrego Palm Canyon", description: "3-mile hike to native palm oasis" },
      { name: "Slot Canyon (The Slot)", description: "Narrow canyon adventure" },
      { name: "Font's Point", description: "'Grand Canyon of the desert' overlook (4WD recommended)" }
    ],
    bestTime: "Early morning for hiking, sunset at Font's Point, night for stargazing",
    whatToBring: ["2+ liters water", "Hiking boots", "Layers", "Flashlight for slot canyons", "Camera"],
    phone: "(760) 767-4205",
    website: "https://www.parks.ca.gov/?page_id=638",
    lat: 33.2558,
    lng: -116.3795,
    images: [
      { url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800", caption: "Desert landscape" },
      { url: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800", caption: "Metal sculptures" },
      { url: "https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=800", caption: "Borrego Palm Canyon" }
    ],
    insiderTip: "The metal sculptures at Galleta Meadows are FREE and accessible 24/7—no park fee required. Combine with breakfast at Carlee's or Red Ocotillo in Borrego Springs. Font's Point is stunning but requires high-clearance vehicle.",
    featured: false,
    familyFriendly: 8,
    hours: "Park: Dawn to dusk | Visitor Center: 9 AM - 5 PM (Oct-May)",
    gasStations: "Limited gas in Borrego Springs—fill up before leaving Coachella Valley",
    entranceRoute: "Highway 22 (Borrego Salton Seaway) from Indio"
  },
  {
    id: 5,
    name: "San Diego Beach Day",
    distance: "120 miles",
    driveTime: "2 hours",
    type: "Beach & City",
    difficulty: "Easy",
    bestFor: ["Beach", "Zoo", "Museums", "Dining"],
    price: "Free-$$$",
    priceDetail: "Beach free, Zoo $67 adult/$57 child, museums $15-25",
    why: "Trade desert sun for coastal vibes with a day trip to San Diego. World-class beaches, the famous zoo, historic Gaslamp Quarter, and incredible tacos await just two hours west of Palm Springs.",
    decemberPerks: "Mild beach weather (60-68°F), significantly fewer tourists than summer, holiday decorations throughout the city, and December Nights festival at Balboa Park (first weekend).",
    mustSee: [
      { name: "La Jolla Cove", description: "Stunning beach with sea lions and snorkeling" },
      { name: "San Diego Zoo", description: "World-famous zoo in Balboa Park" },
      { name: "Gaslamp Quarter", description: "Historic downtown with dining and nightlife" },
      { name: "Coronado Beach", description: "Wide sandy beach with iconic Hotel del Coronado" }
    ],
    bestTime: "Leave Palm Springs by 8 AM to maximize beach/activity time",
    whatToBring: ["Beach gear", "Layers (coastal fog)", "Sunscreen", "Comfortable walking shoes"],
    phone: "(619) 236-1212",
    website: "https://www.sandiego.org/",
    lat: 32.7157,
    lng: -117.1611,
    images: [
      { url: "https://images.unsplash.com/photo-1538097304804-2a1b932466a9?w=800", caption: "La Jolla Cove" },
      { url: "https://images.unsplash.com/photo-1534430480872-3498386e7856?w=800", caption: "San Diego skyline" },
      { url: "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800", caption: "Coronado Beach" }
    ],
    insiderTip: "Stop in Temecula wine country on the way back for a tasting. In La Jolla, park at Coast Walk Trail for free and walk down to the cove. The fish tacos at Oscar's Mexican Seafood are legendary.",
    featured: false,
    familyFriendly: 10,
    hours: "Varies by attraction",
    gasStations: "Plenty along I-15 and in San Diego",
    entranceRoute: "I-10 West to I-15 South"
  },
  {
    id: 6,
    name: "Big Bear Lake",
    distance: "95 miles",
    driveTime: "2 hours",
    type: "Mountain Resort",
    difficulty: "Easy",
    bestFor: ["Skiing", "Snow Play", "Village Shopping", "Lake Views"],
    price: "$-$$$",
    priceDetail: "Village free, ski lift tickets $79-139, snow play $30-50",
    why: "Southern California's premier mountain resort destination offers skiing, snowboarding, and snow play in winter, plus a charming alpine village with restaurants and shops. A completely different world from the desert.",
    decemberPerks: "Peak ski season begins, guaranteed snow at resorts (snowmaking), holiday festivities in the village, and a true winter wonderland experience just two hours from Palm Springs.",
    mustSee: [
      { name: "Big Bear Mountain Resort", description: "Skiing and snowboarding for all levels" },
      { name: "Snow Summit", description: "Family-friendly ski area with tubing" },
      { name: "Big Bear Village", description: "Shops, restaurants, and holiday charm" },
      { name: "Alpine Slide at Magic Mountain", description: "Year-round toboggan ride" }
    ],
    bestTime: "Weekdays to avoid LA weekend crowds; arrive by 9 AM for best parking",
    whatToBring: ["Warm winter clothing", "Waterproof boots", "Gloves and hat", "Sunglasses (snow glare)", "Chains (often required)"],
    phone: "(909) 866-4608",
    website: "https://www.bigbearlake.com/",
    lat: 34.2439,
    lng: -116.9114,
    images: [
      { url: "https://images.unsplash.com/photo-1418985991508-e47386d96a71?w=800", caption: "Snowy mountain resort" },
      { url: "https://images.unsplash.com/photo-1551524559-8af4e6624178?w=800", caption: "Skiing slopes" },
      { url: "https://images.unsplash.com/photo-1482784160698-01a7b5f65ee1?w=800", caption: "Big Bear Lake" }
    ],
    insiderTip: "Check road conditions before going—chains are often required on Highway 18/38. Rent ski gear in the village to save money vs. resort rentals. Teddy Bear Restaurant has amazing breakfast.",
    featured: true,
    familyFriendly: 9,
    hours: "Ski resorts: 8:30 AM - 4 PM | Village: 10 AM - 9 PM",
    gasStations: "Fill up in Running Springs—Big Bear gas is expensive",
    entranceRoute: "Highway 62 to Highway 247 to Highway 18, or I-10 to Highway 38"
  },
  {
    id: 7,
    name: "Temecula Wine Country",
    distance: "65 miles",
    driveTime: "1 hour 15 min",
    type: "Wine Region",
    difficulty: "Easy",
    bestFor: ["Wine Tasting", "Fine Dining", "Hot Air Balloons", "Spa Day"],
    price: "$$",
    priceDetail: "Tastings $20-40 per winery, hot air balloon $200+",
    why: "Southern California's wine country offers 40+ wineries with stunning valley views, excellent restaurants, and a relaxed atmosphere. Perfect for a sophisticated escape from the desert heat.",
    decemberPerks: "Holiday wine events, uncrowded tasting rooms, gorgeous winter light over the vineyards, and many wineries offer special holiday-themed tastings and dinners.",
    mustSee: [
      { name: "Old Town Temecula", description: "Historic downtown with shops and restaurants" },
      { name: "Wilson Creek Winery", description: "Famous for almond champagne" },
      { name: "Ponte Winery", description: "Beautiful grounds, excellent restaurant" },
      { name: "Hot Air Balloon Ride", description: "Sunrise flights over wine country" }
    ],
    bestTime: "Late morning arrival, 2-3 winery visits, dinner at winery restaurant",
    whatToBring: ["Comfortable shoes", "Light jacket", "Designated driver or rideshare plan", "Camera"],
    phone: "(888) 363-2852",
    website: "https://www.visittemeculavalley.com/",
    lat: 33.4936,
    lng: -117.1484,
    images: [
      { url: "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=800", caption: "Vineyard rows" },
      { url: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800", caption: "Wine tasting" },
      { url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800", caption: "Hot air balloons" }
    ],
    insiderTip: "Make reservations for tastings—many wineries now require them. The wine pass ($99) includes tastings at 5+ wineries and is good value. South Coast Winery has the best on-site restaurant and spa.",
    featured: false,
    familyFriendly: 5,
    hours: "Most wineries: 10 AM - 5 PM, some open later on weekends",
    gasStations: "Plenty along I-15 and in Temecula",
    entranceRoute: "I-10 West to I-15 South, exit Rancho California Road"
  },
  {
    id: 8,
    name: "Pioneertown & Pappy & Harriet's",
    distance: "35 miles",
    driveTime: "45 min",
    type: "Historic/Music",
    difficulty: "Easy",
    bestFor: ["Live Music", "BBQ", "Western History", "Photography"],
    price: "$",
    priceDetail: "Town free, dinner $20-40 per person, concert tickets vary",
    why: "A 1940s Western movie set turned living town, featuring the legendary Pappy & Harriet's honky-tonk—where Paul McCartney and Robert Plant have played surprise shows. Mesquite-grilled BBQ and incredible live music in the high desert.",
    decemberPerks: "Cozy indoor shows at Pappy's, fire pits on the patio, holiday vibes in the Old West setting, and smaller crowds than spring/summer concert season.",
    mustSee: [
      { name: "Pappy & Harriet's", description: "Legendary desert honky-tonk and BBQ joint" },
      { name: "Mane Street", description: "Original 1940s Western movie facades" },
      { name: "Pioneertown Motel", description: "Retro-cool desert lodging" },
      { name: "Rimrock Ranch Cabins", description: "Nearby glamping option" }
    ],
    bestTime: "Arrive for late lunch, explore town, stay for dinner and live music",
    whatToBring: ["Cash (some places don't take cards)", "Jacket for desert nights", "Camera", "Dancing shoes"],
    phone: "(760) 365-5956",
    website: "https://www.pappyandharriets.com/",
    lat: 34.1574,
    lng: -116.4958,
    images: [
      { url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800", caption: "Western storefronts" },
      { url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800", caption: "Live music venue" },
      { url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800", caption: "High desert sunset" }
    ],
    insiderTip: "Make reservations at Pappy's—they fill up fast, especially when good bands play. Check their calendar for shows. The Santa Maria-style BBQ tri-tip is the must-order. Combine with Joshua Tree for an epic day.",
    featured: true,
    familyFriendly: 7,
    hours: "Pappy's: Thu-Mon, 11 AM - 2 AM | Town: 24/7",
    gasStations: "Fill up in Yucca Valley before heading up",
    entranceRoute: "Highway 62 to Pioneertown Road"
  },
  {
    id: 9,
    name: "Palm Springs Windmill Tours",
    distance: "10 miles",
    driveTime: "15 min",
    type: "Educational",
    difficulty: "Easy",
    bestFor: ["Educational", "Photography", "Eco-Tourism", "Unique Experience"],
    price: "$",
    priceDetail: "$45 adult, $23 child (5-12), 2-hour tour",
    why: "Get up close to the 4,000+ wind turbines that make Palm Springs' entrance so iconic. Learn how wind energy powers 70% of the Coachella Valley while standing at the base of these massive machines.",
    decemberPerks: "Cooler outdoor touring conditions, clear winter skies for photos, and wind season means the turbines are actively spinning—more impressive than summer when winds are calmer.",
    mustSee: [
      { name: "Wind Farm Tour", description: "2-hour guided tour of the turbine fields" },
      { name: "Photo Ops", description: "Standing next to 300-foot turbines" },
      { name: "Visitor Center", description: "Educational exhibits and gift shop" }
    ],
    bestTime: "Morning tours (9 AM) have best light and wind",
    whatToBring: ["Sunglasses", "Sunscreen", "Camera", "Closed-toe shoes", "Light jacket (it's windy!)"],
    phone: "(760) 320-1365",
    website: "https://www.palmspringswindmilltours.com/",
    lat: 33.9261,
    lng: -116.5458,
    images: [
      { url: "https://images.unsplash.com/photo-1532601224476-15c79f2f7a51?w=800", caption: "Windmill rows" },
      { url: "https://images.unsplash.com/photo-1548337138-e87d889cc369?w=800", caption: "Turbine close-up" },
      { url: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=800", caption: "Desert wind farm" }
    ],
    insiderTip: "Book the first tour of the day for best photos. The turbines are on private land—you can't explore on your own. Great activity to do on arrival/departure day since it's so close to the airport.",
    featured: false,
    familyFriendly: 8,
    hours: "Tours at 9 AM, 11 AM, 2 PM daily (reservations required)",
    gasStations: "N/A—very short trip",
    entranceRoute: "Indian Canyon Dr to I-10 frontage road"
  },
  {
    id: 10,
    name: "The Integratron",
    distance: "25 miles",
    driveTime: "35 min",
    type: "Wellness/Unusual",
    difficulty: "Easy",
    bestFor: ["Sound Bath", "Meditation", "UFO History", "Unique Experience"],
    price: "$$",
    priceDetail: "$40-65 per person for sound bath session",
    why: "A dome built in the 1950s by a UFO contactee for 'rejuvenation and time travel' now hosts the world's most unique sound bath experience. The acoustically perfect wooden structure creates otherworldly sonic healing sessions.",
    decemberPerks: "Popular year-round, but December has more availability than peak spring season. The high desert setting is beautiful in winter light, and the warm dome interior is cozy on cool desert mornings.",
    mustSee: [
      { name: "Sound Bath Session", description: "60-minute sonic healing in the dome" },
      { name: "The Dome Exterior", description: "Iconic flying saucer-shaped structure" },
      { name: "Giant Rock", description: "Nearby 7-story boulder with UFO history" }
    ],
    bestTime: "Book 2-4 weeks ahead; morning sessions are most popular",
    whatToBring: ["Comfortable clothing", "Blanket/pillow (provided but bring your own if preferred)", "Open mind", "Camera (exterior only)"],
    phone: "(760) 364-3126",
    website: "https://www.integratron.com/",
    lat: 34.2908,
    lng: -116.3922,
    images: [
      { url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800", caption: "Desert dome" },
      { url: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800", caption: "Sound bath relaxation" },
      { url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800", caption: "High desert setting" }
    ],
    insiderTip: "Book well in advance—sessions fill up fast. No shoes, phones, or talking inside the dome. The experience is deeply relaxing—many people fall asleep. Combine with Joshua Tree for a full desert immersion day.",
    featured: false,
    familyFriendly: 4,
    hours: "Sessions: Wed-Sun, times vary (check website)",
    gasStations: "Fill up in Yucca Valley",
    entranceRoute: "Highway 62 to Landers, follow signs"
  }
];

// ==================== LANGUAGE CONTEXT ====================
const LanguageContext = createContext(null);

const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

const LanguageProvider = ({ children }) => {
  // Initialize language from localStorage
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem('palm-springs-language') || 'en';
    } catch {
      return 'en';
    }
  });

  // Persist language to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('palm-springs-language', language);
    } catch {
      // Ignore localStorage errors
    }
  }, [language]);

  // Translation function with parameter support
  const t = useCallback((key, params = {}) => {
    return getTranslation(translations, key, language, params);
  }, [language]);

  // Toggle between languages
  const toggleLanguage = useCallback(() => {
    setLanguage(prev => prev === 'en' ? 'vi' : 'en');
  }, []);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

// ==================== COMPONENTS ====================

const NavBar = ({ activeTab, setActiveTab, onUserClick }) => {
  // Try to get filter context (may not exist during initial render)
  let filterContext = null;
  try {
    filterContext = useContext(FilterContext);
  } catch {
    filterContext = null;
  }

  // Get language context
  const { language, toggleLanguage, t } = useLanguage();

  // Try to get user context for the user indicator
  let userContext = null;
  try {
    userContext = useContext(UserContext);
  } catch {
    userContext = null;
  }

  const tabs = [
    { id: 'home', icon: Home, labelKey: 'nav.home' },
    { id: 'golf', icon: Trophy, labelKey: 'nav.golf' },
    { id: 'pickleball', icon: Target, labelKey: 'nav.pickleball' },
    { id: 'food', icon: Utensils, labelKey: 'nav.food' },
    { id: 'explore', icon: Compass, labelKey: 'nav.explore' },
    { id: 'profile', icon: Users, labelKey: 'nav.family' },
  ];

  // Get badge count for tabs
  const getBadge = (tabId) => {
    if (!filterContext) return null;
    if (tabId === 'golf' && filterContext.hasActiveGolfFilter) {
      return filterContext.golfFilteredCount;
    }
    return null;
  };

  const activeUser = userContext?.activeUser;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-stone-950 via-stone-950 to-stone-950/95 backdrop-blur-xl border-t border-amber-900/30 z-50">
      {/* User Indicator - positioned above nav */}
      <div className="absolute -top-10 left-4 right-4 flex justify-between items-center">
        {/* User Indicator */}
        {activeUser && (
          <button
            onClick={onUserClick}
            className="flex items-center gap-2 px-3 py-1.5 bg-stone-900/90 border border-stone-700/50 rounded-full hover:border-amber-600/50 transition-all shadow-lg backdrop-blur-sm"
          >
            <div
              className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold"
              style={{ backgroundColor: activeUser.color }}
            >
              {activeUser.initials}
            </div>
            <span className="text-[11px] font-medium text-stone-300">{activeUser.name}</span>
            <ChevronDown size={12} className="text-stone-500" />
          </button>
        )}
      </div>

      <div className="flex justify-around items-center py-2 px-1 max-w-lg mx-auto pb-6">
        {tabs.map(({ id, icon: Icon, labelKey }) => {
          const badge = getBadge(id);
          // Shorten labels on mobile
          let label;
          if (id === 'pickleball') {
            label = language === 'vi' ? 'PB' : 'Pickle';
          } else {
            label = t(labelKey);
          }
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`relative flex flex-col items-center py-2 px-3 rounded-2xl transition-all duration-300 ${
                activeTab === id
                  ? 'bg-gradient-to-br from-amber-500/20 to-orange-600/20 text-amber-400 scale-105'
                  : 'text-stone-500 hover:text-amber-300'
              }`}
            >
              <div className="relative">
                <Icon size={20} strokeWidth={activeTab === id ? 2.5 : 1.5} />
                {badge !== null && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] bg-amber-500 text-stone-950 text-[10px] font-bold rounded-full flex items-center justify-center px-1 shadow-lg animate-pulse">
                    {badge}
                  </span>
                )}
              </div>
              <span className="text-[9px] mt-1 font-medium tracking-wide">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

// ==================== FILTER CONTEXT ====================
const FilterContext = createContext(null);

const useFilters = () => {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilters must be used within a FilterProvider');
  }
  return context;
};

const FilterProvider = ({ children }) => {
  // Initialize from localStorage
  const [golfFilter, setGolfFilter] = useState(() => {
    try {
      return localStorage.getItem('palm-springs-golf-filter') || 'all';
    } catch {
      return 'all';
    }
  });

  // Persist to localStorage when filter changes
  useEffect(() => {
    try {
      if (golfFilter === 'all') {
        localStorage.removeItem('palm-springs-golf-filter');
      } else {
        localStorage.setItem('palm-springs-golf-filter', golfFilter);
      }
    } catch {
      // localStorage not available
    }
  }, [golfFilter]);

  // Calculate filtered count for badge
  const golfFilteredCount = GOLF_COURSES.filter(c => {
    if (golfFilter === 'all') return true;
    if (golfFilter === 'easy') return c.difficulty === 'Easy';
    if (golfFilter === 'moderate') return c.difficulty === 'Moderate';
    if (golfFilter === 'hard') return c.difficulty === 'Hard';
    if (golfFilter === 'budget') return c.price === '$';
    if (golfFilter === 'windproof') return c.windProtection === 'High';
    if (golfFilter === 'featured') return c.featured;
    return true;
  }).length;

  const clearGolfFilter = () => setGolfFilter('all');

  return (
    <FilterContext.Provider value={{
      golfFilter,
      setGolfFilter,
      golfFilteredCount,
      clearGolfFilter,
      hasActiveGolfFilter: golfFilter !== 'all',
    }}>
      {children}
    </FilterContext.Provider>
  );
};

// ==================== TOAST NOTIFICATION SYSTEM ====================
const ToastContext = createContext(null);

const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

const Toast = ({ toast, onDismiss }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Trigger enter animation
    const enterTimer = setTimeout(() => setIsVisible(true), 10);
    return () => clearTimeout(enterTimer);
  }, []);

  useEffect(() => {
    if (toast.duration > 0) {
      const timer = setTimeout(() => {
        handleDismiss();
      }, toast.duration);
      return () => clearTimeout(timer);
    }
  }, [toast.duration]);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => onDismiss(toast.id), 300);
  };

  const typeStyles = {
    success: 'bg-emerald-500/95 text-white',
    info: 'bg-blue-500/95 text-white',
    warning: 'bg-amber-500/95 text-white',
    error: 'bg-rose-500/95 text-white',
  };

  const typeIcons = {
    success: <Check size={18} />,
    info: <AlertTriangle size={18} />,
    warning: <AlertTriangle size={18} />,
    error: <X size={18} />,
  };

  return (
    <div
      className={`
        transform transition-all duration-300 ease-out
        ${isVisible && !isExiting ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}
        ${typeStyles[toast.type] || typeStyles.info}
        rounded-2xl px-4 py-3 shadow-xl backdrop-blur-sm
        flex items-center gap-3 min-w-[280px] max-w-sm
      `}
    >
      <span className="flex-shrink-0">{typeIcons[toast.type]}</span>
      <span className="flex-1 text-sm font-medium">{toast.message}</span>
      <button
        onClick={handleDismiss}
        className="flex-shrink-0 p-1 hover:bg-white/20 rounded-lg transition-colors"
      >
        <X size={16} />
      </button>
    </div>
  );
};

const ToastContainer = ({ toasts, dismissToast }) => {
  return (
    <div className="fixed bottom-24 left-0 right-0 z-50 flex flex-col items-center gap-2 px-4 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast toast={toast} onDismiss={dismissToast} />
        </div>
      ))}
    </div>
  );
};

const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type, duration }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastContainer toasts={toasts} dismissToast={dismissToast} />
    </ToastContext.Provider>
  );
};

// ==================== USER CONTEXT ====================

const USER_COLORS = [
  { id: 'emerald', hex: '#10b981', bg: 'bg-emerald-500', text: 'text-emerald-400' },
  { id: 'blue', hex: '#3b82f6', bg: 'bg-blue-500', text: 'text-blue-400' },
  { id: 'yellow', hex: '#eab308', bg: 'bg-yellow-500', text: 'text-yellow-400' },
  { id: 'purple', hex: '#a855f7', bg: 'bg-purple-500', text: 'text-purple-400' },
  { id: 'rose', hex: '#f43f5e', bg: 'bg-rose-500', text: 'text-rose-400' },
  { id: 'teal', hex: '#14b8a6', bg: 'bg-teal-500', text: 'text-teal-400' },
];

const STORAGE_KEY = 'palm-springs-planner-v1';

const UserContext = createContext(null);

const useUsers = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUsers must be used within a UserProvider');
  }
  return context;
};

const UserProvider = ({ children }) => {
  const [state, setState] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Validate stored data
        if (parsed.users && Array.isArray(parsed.users)) {
          return parsed;
        }
      }
    } catch {}
    // Default state - empty, will trigger onboarding
    return {
      users: [],
      activeUserId: null,
      tripDates: {
        start: '2025-12-27',
        end: '2025-12-30'
      },
      lastUpdated: null
    };
  });

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...state,
        lastUpdated: new Date().toISOString()
      }));
    } catch {}
  }, [state]);

  // Generate unique ID
  const generateId = () => `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  // Get initials from name
  const getInitials = (name) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  // Add user
  const addUser = useCallback((name, colorHex) => {
    const colorObj = USER_COLORS.find(c => c.hex === colorHex) || USER_COLORS[0];
    const newUser = {
      id: generateId(),
      name: name.trim(),
      color: colorHex,
      colorBg: colorObj.bg,
      colorText: colorObj.text,
      initials: getInitials(name)
    };
    setState(prev => {
      const newUsers = [...prev.users, newUser];
      return {
        ...prev,
        users: newUsers,
        activeUserId: prev.activeUserId || newUser.id
      };
    });
    return newUser;
  }, []);

  // Remove user
  const removeUser = useCallback((userId) => {
    setState(prev => {
      // Can't remove last user
      if (prev.users.length <= 1) return prev;

      const newUsers = prev.users.filter(u => u.id !== userId);
      // If removing active user, switch to first remaining user
      let newActiveId = prev.activeUserId;
      if (prev.activeUserId === userId) {
        newActiveId = newUsers[0]?.id || null;
      }
      return {
        ...prev,
        users: newUsers,
        activeUserId: newActiveId
      };
    });
  }, []);

  // Update user
  const updateUser = useCallback((userId, updates) => {
    setState(prev => ({
      ...prev,
      users: prev.users.map(u => {
        if (u.id !== userId) return u;
        const updatedUser = { ...u };
        if (updates.name) {
          updatedUser.name = updates.name.trim();
          updatedUser.initials = getInitials(updates.name);
        }
        if (updates.color) {
          const colorObj = USER_COLORS.find(c => c.hex === updates.color) || USER_COLORS[0];
          updatedUser.color = updates.color;
          updatedUser.colorBg = colorObj.bg;
          updatedUser.colorText = colorObj.text;
        }
        return updatedUser;
      })
    }));
  }, []);

  // Set active user
  const setActiveUser = useCallback((userId) => {
    setState(prev => ({
      ...prev,
      activeUserId: userId
    }));
  }, []);

  // Update trip dates
  const updateTripDates = useCallback((start, end) => {
    setState(prev => ({
      ...prev,
      tripDates: { start, end }
    }));
  }, []);

  // Clear all data
  const clearAllData = useCallback(() => {
    setState({
      users: [],
      activeUserId: null,
      tripDates: { start: '2025-12-27', end: '2025-12-30' },
      lastUpdated: null
    });
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('palm-springs-favorites');
  }, []);

  // Get active user object
  const activeUser = state.users.find(u => u.id === state.activeUserId) || null;

  // Check if name is duplicate
  const isNameDuplicate = useCallback((name, excludeId = null) => {
    const normalizedName = name.trim().toLowerCase();
    return state.users.some(u =>
      u.name.toLowerCase() === normalizedName && u.id !== excludeId
    );
  }, [state.users]);

  // Calculate trip duration
  const getTripDuration = useCallback(() => {
    const start = new Date(state.tripDates.start);
    const end = new Date(state.tripDates.end);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  }, [state.tripDates]);

  // Format trip dates for display
  const formatTripDates = useCallback(() => {
    const start = new Date(state.tripDates.start);
    const end = new Date(state.tripDates.end);
    const options = { month: 'short', day: 'numeric' };
    return `${start.toLocaleDateString('en-US', options)} - ${end.toLocaleDateString('en-US', options)}, ${end.getFullYear()}`;
  }, [state.tripDates]);

  return (
    <UserContext.Provider value={{
      users: state.users,
      activeUserId: state.activeUserId,
      activeUser,
      tripDates: state.tripDates,
      lastUpdated: state.lastUpdated,
      addUser,
      removeUser,
      updateUser,
      setActiveUser,
      updateTripDates,
      clearAllData,
      isNameDuplicate,
      getTripDuration,
      formatTripDates,
      needsOnboarding: state.users.length === 0,
      userColors: USER_COLORS
    }}>
      {children}
    </UserContext.Provider>
  );
};

// ==================== FAVORITES CONTEXT ====================
// Uses UserContext for user management

const FavoritesContext = createContext(null);

const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};

const FavoritesProvider = ({ children }) => {
  const { users, activeUserId, activeUser, setActiveUser } = useUsers();

  // Initialize favorites from localStorage
  const [allFavorites, setAllFavorites] = useState(() => {
    try {
      const stored = localStorage.getItem('palm-springs-favorites');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {}
    return {};
  });

  // Persist favorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('palm-springs-favorites', JSON.stringify(allFavorites));
    } catch {}
  }, [allFavorites]);

  // Ensure favorites exist for all users
  const ensureUserFavorites = useCallback((userId) => {
    if (!allFavorites[userId]) {
      setAllFavorites(prev => ({
        ...prev,
        [userId]: {
          golf: [],
          restaurants: [],
          pickleball: [],
          hiking: [],
          activities: [],
          daytrips: []
        }
      }));
    }
  }, [allFavorites]);

  // Toggle favorite for a user
  const toggleFavorite = useCallback((userId, type, itemId) => {
    setAllFavorites(prev => {
      const userFavorites = prev[userId] || { golf: [], restaurants: [], pickleball: [], hiking: [], activities: [], daytrips: [] };
      const typeFavorites = userFavorites[type] || [];

      const newTypeFavorites = typeFavorites.includes(itemId)
        ? typeFavorites.filter(id => id !== itemId)
        : [...typeFavorites, itemId];

      return {
        ...prev,
        [userId]: {
          ...userFavorites,
          [type]: newTypeFavorites
        }
      };
    });
  }, []);

  // Check if item is favorited by a specific user
  const isFavorited = useCallback((userId, type, itemId) => {
    const userFavorites = allFavorites[userId];
    if (!userFavorites) return false;
    const typeFavorites = userFavorites[type];
    if (!typeFavorites) return false;
    return typeFavorites.includes(itemId);
  }, [allFavorites]);

  // Get all favorites for a user by type
  const getFavorites = useCallback((userId, type) => {
    const userFavorites = allFavorites[userId];
    if (!userFavorites) return [];
    return userFavorites[type] || [];
  }, [allFavorites]);

  // Get count of how many users favorited an item
  const getFavoriteCount = useCallback((type, itemId) => {
    let count = 0;
    Object.values(allFavorites).forEach(userFavorites => {
      if (userFavorites[type]?.includes(itemId)) {
        count++;
      }
    });
    return count;
  }, [allFavorites]);

  // Get list of users who favorited an item
  const getUsersWhoFavorited = useCallback((type, itemId) => {
    return users.filter(user => {
      const userFavorites = allFavorites[user.id];
      return userFavorites?.[type]?.includes(itemId);
    });
  }, [allFavorites, users]);

  // Get total favorites count for active user
  const getActiveFavoritesCount = useCallback(() => {
    if (!activeUserId) return 0;
    const userFavorites = allFavorites[activeUserId] || {};
    return Object.values(userFavorites).reduce((sum, arr) => sum + (arr?.length || 0), 0);
  }, [allFavorites, activeUserId]);

  // Get favorites count by type for active user
  const getActiveFavoritesByType = useCallback(() => {
    if (!activeUserId) return { golf: 0, restaurants: 0, pickleball: 0, hiking: 0, activities: 0, daytrips: 0 };
    const userFavorites = allFavorites[activeUserId] || {};
    return {
      golf: userFavorites.golf?.length || 0,
      restaurants: userFavorites.restaurants?.length || 0,
      pickleball: userFavorites.pickleball?.length || 0,
      hiking: userFavorites.hiking?.length || 0,
      activities: userFavorites.activities?.length || 0,
      daytrips: userFavorites.daytrips?.length || 0,
    };
  }, [allFavorites, activeUserId]);

  // Get total favorites across all users
  const getTotalFavoritesCount = useCallback(() => {
    let total = 0;
    Object.values(allFavorites).forEach(userFavorites => {
      Object.values(userFavorites).forEach(arr => {
        total += arr?.length || 0;
      });
    });
    return total;
  }, [allFavorites]);

  return (
    <FavoritesContext.Provider value={{
      activeUserId,
      setActiveUserId: setActiveUser,
      activeUser,
      familyMembers: users,
      toggleFavorite,
      isFavorited,
      getFavorites,
      getFavoriteCount,
      getUsersWhoFavorited,
      getActiveFavoritesCount,
      getActiveFavoritesByType,
      getTotalFavoritesCount,
      allFavorites,
      ensureUserFavorites
    }}>
      {children}
    </FavoritesContext.Provider>
  );
};

// SearchBar Component with debounced search
const SearchBar = ({
  placeholder = "Search...",
  value,
  onChange,
  onClear,
  resultCount,
  totalCount,
  className = ""
}) => {
  const [localValue, setLocalValue] = useState(value || '');
  const timeoutRef = useRef(null);

  // Sync local value with external value
  useEffect(() => {
    setLocalValue(value || '');
  }, [value]);

  // Debounced search handler
  const handleChange = (e) => {
    const newValue = e.target.value;
    setLocalValue(newValue);

    // Clear previous timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Debounce by 300ms
    timeoutRef.current = setTimeout(() => {
      onChange(newValue);
    }, 300);
  };

  // Clear search
  const handleClear = () => {
    setLocalValue('');
    onChange('');
    if (onClear) onClear();
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500" />
        <input
          type="text"
          value={localValue}
          onChange={handleChange}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2.5 bg-stone-900/80 border border-stone-700/60 rounded-xl text-amber-50 placeholder-stone-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-600/50 transition-all"
        />
        {localValue && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-amber-400 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>
      {/* Result count indicator */}
      {localValue && resultCount !== undefined && (
        <div className="absolute right-0 -bottom-5 text-[10px] text-stone-500">
          {resultCount === 0 ? (
            <span className="text-rose-400">No results</span>
          ) : (
            <span>{resultCount} of {totalCount} results</span>
          )}
        </div>
      )}
    </div>
  );
};

// Highlight matched text in search results
const HighlightMatch = ({ text, searchTerm }) => {
  if (!searchTerm || !text) return <>{text}</>;

  const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-amber-500/30 text-amber-200 rounded px-0.5">{part}</mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
};

const Header = ({ title, subtitle }) => (
  <header className="sticky top-0 z-40 bg-gradient-to-b from-stone-950 via-stone-950/98 to-stone-950/90 backdrop-blur-xl">
    <div className="px-5 py-4">
      <h1 className="text-xl font-bold text-amber-50 tracking-tight">{title}</h1>
      {subtitle && <p className="text-xs text-amber-400/70 font-medium tracking-wide uppercase mt-0.5">{subtitle}</p>}
    </div>
  </header>
);

const WeatherCard = ({ compact }) => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const { t } = useLanguage();

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        setLoading(true);
        // Open-Meteo API - free, no API key needed
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${PALM_SPRINGS_COORDS.lat}&longitude=${PALM_SPRINGS_COORDS.lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America/Los_Angeles&forecast_days=7`
        );

        if (!response.ok) throw new Error('Weather fetch failed');

        const data = await response.json();
        setWeather(data);
        setLastUpdated(new Date());
        setError(null);
      } catch (err) {
        setError('Unable to load weather');
        console.error('Weather fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
    // Refresh every 15 minutes
    const interval = setInterval(fetchWeather, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Get weather icon component
  const WeatherIcon = ({ code, size = 16, className = "" }) => {
    const info = getWeatherInfo(code);
    const iconProps = { size, className };
    switch (info.icon) {
      case 'Sun': return <Sun {...iconProps} />;
      case 'Cloud': return <Cloud {...iconProps} />;
      case 'Droplets': return <Droplets {...iconProps} />;
      case 'Zap': return <Zap {...iconProps} />;
      default: return <Sun {...iconProps} />;
    }
  };

  // Format time from ISO string
  const formatTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  // Get day name from date string
  const getDayName = (dateString, index) => {
    if (index === 0) return 'Today';
    if (index === 1) return 'Tmrw';
    const date = new Date(dateString + 'T12:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  if (compact) {
    if (loading || !weather) {
      return (
        <div className="flex items-center gap-2 text-amber-100">
          <Sun size={18} className="text-amber-400 animate-pulse" />
          <span className="font-semibold">--°</span>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2 text-amber-100">
        <WeatherIcon code={weather.current.weather_code} size={18} className="text-amber-400" />
        <span className="font-semibold">{Math.round(weather.current.temperature_2m)}°</span>
        <span className="text-stone-500">/</span>
        <span className="text-stone-400">{Math.round(weather.daily.temperature_2m_min[0])}°</span>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-amber-900/30 via-orange-900/20 to-stone-900/50 rounded-3xl p-5 border border-amber-800/30">
        <div className="animate-pulse">
          <div className="h-4 w-24 bg-stone-700/50 rounded mb-2"></div>
          <div className="h-12 w-20 bg-stone-700/50 rounded mb-2"></div>
          <div className="h-4 w-32 bg-stone-700/50 rounded"></div>
          <div className="flex gap-2 mt-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 w-14 bg-stone-700/50 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="bg-gradient-to-br from-amber-900/30 via-orange-900/20 to-stone-900/50 rounded-3xl p-5 border border-amber-800/30">
        <div className="flex items-center gap-2 text-rose-400">
          <AlertTriangle size={18} />
          <span className="text-sm">{error || t('weather.unavailable')}</span>
        </div>
      </div>
    );
  }

  const current = weather.current;
  const daily = weather.daily;
  const weatherInfo = getWeatherInfo(current.weather_code);

  return (
    <div className="bg-gradient-to-br from-amber-900/30 via-orange-900/20 to-stone-900/50 rounded-3xl p-5 border border-amber-800/30">
      {/* Current Weather */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-amber-400/80 text-xs font-semibold uppercase tracking-widest">Palm Springs</p>
            {lastUpdated && (
              <span className="text-stone-600 text-[10px]">
                Updated {lastUpdated.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-5xl font-light text-amber-50">{Math.round(current.temperature_2m)}</span>
            <span className="text-2xl text-amber-400/60">°F</span>
          </div>
          <p className="text-amber-50 text-sm mt-1">{weatherInfo.condition}</p>
          <p className="text-stone-400 text-xs mt-0.5">
            Feels like {Math.round(current.apparent_temperature)}° · Wind {Math.round(current.wind_speed_10m)} mph
          </p>
        </div>
        <div className="text-right">
          <WeatherIcon code={current.weather_code} size={48} className="text-amber-400/80" />
        </div>
      </div>

      {/* Weather Details */}
      <div className="grid grid-cols-4 gap-2 mt-4 py-3 border-y border-stone-800/50">
        <div className="text-center">
          <Droplets size={14} className="text-blue-400 mx-auto mb-1" />
          <p className="text-amber-50 text-sm font-medium">{current.relative_humidity_2m}%</p>
          <p className="text-stone-500 text-[10px]">Humidity</p>
        </div>
        <div className="text-center">
          <Wind size={14} className="text-teal-400 mx-auto mb-1" />
          <p className="text-amber-50 text-sm font-medium">{Math.round(current.wind_gusts_10m)}</p>
          <p className="text-stone-500 text-[10px]">Gusts mph</p>
        </div>
        <div className="text-center">
          <Sun size={14} className="text-orange-400 mx-auto mb-1" />
          <p className="text-amber-50 text-sm font-medium">{Math.round(current.uv_index)}</p>
          <p className="text-stone-500 text-[10px]">{t('weather.uvIndex')}</p>
        </div>
        <div className="text-center">
          <Sunset size={14} className="text-rose-400 mx-auto mb-1" />
          <p className="text-amber-50 text-sm font-medium">{formatTime(daily.sunset[0])}</p>
          <p className="text-stone-500 text-[10px]">Sunset</p>
        </div>
      </div>

      {/* 7-Day Forecast */}
      <div className="flex gap-2 mt-4 overflow-x-auto pb-1 scrollbar-hide">
        {daily.time.map((date, i) => {
          const dayWeather = getWeatherInfo(daily.weather_code[i]);
          const isToday = i === 0;
          return (
            <div
              key={i}
              className={`flex-shrink-0 flex flex-col items-center px-3 py-2 rounded-2xl min-w-[52px] ${
                isToday ? 'bg-amber-500/20 border border-amber-500/30' : 'bg-stone-800/50'
              }`}
            >
              <span className="text-[10px] text-stone-400 font-medium">{getDayName(date, i)}</span>
              <WeatherIcon code={daily.weather_code[i]} size={16} className="text-amber-400 my-1" />
              <span className="text-sm font-semibold text-amber-50">{Math.round(daily.temperature_2m_max[i])}°</span>
              <span className="text-[10px] text-stone-500">{Math.round(daily.temperature_2m_min[i])}°</span>
              {daily.precipitation_probability_max[i] > 20 && (
                <span className="text-[9px] text-blue-400 mt-0.5">{daily.precipitation_probability_max[i]}%</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Golf Weather Tip */}
      <div className="mt-4 p-3 bg-teal-900/20 rounded-xl border border-teal-700/30">
        <p className="text-teal-400 text-xs font-semibold mb-1">{t('weather.golfWeather')}</p>
        <p className="text-stone-400 text-xs">
          {current.wind_speed_10m < 10
            ? "Perfect conditions for golf today! Light winds won't affect your game."
            : current.wind_speed_10m < 15
            ? "Mild winds today. Club up on exposed holes and aim for wind-protected courses."
            : "Breezy conditions. Consider Escena or Tahquitz Creek for wind protection."}
          {current.uv_index >= 6 && " UV is high—don't forget sunscreen!"}
        </p>
      </div>
    </div>
  );
};

// Accommodation Card Component
const AccommodationCard = () => {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();
  const { t } = useLanguage();

  const copyWifiPassword = async () => {
    try {
      await navigator.clipboard.writeText(ACCOMMODATION.wifi.password);
      setCopied(true);
      showToast('WiFi password copied', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback for browsers that don't support clipboard API
      showToast(`WiFi Password: ${ACCOMMODATION.wifi.password}`, 'info', 5000);
    }
  };

  return (
    <div className="bg-gradient-to-br from-blue-900/30 to-indigo-900/20 rounded-3xl p-5 border border-blue-700/30">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-blue-500/20 rounded-xl">
          <Home size={20} className="text-blue-400" />
        </div>
        <h2 className="text-blue-50 font-bold text-lg">{t('home.sections.whereStaying')}</h2>
      </div>

      {/* Address */}
      <div className="flex items-start gap-2 mb-4">
        <MapPin size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-amber-50 font-semibold">{ACCOMMODATION.name}</p>
          <p className="text-stone-400 text-sm">{ACCOMMODATION.address}</p>
        </div>
      </div>

      {/* Check-in/out */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Clock size={14} className="text-emerald-400" />
          <div>
            <p className="text-stone-500 text-xs">Check-in</p>
            <p className="text-amber-50 text-sm font-medium">{ACCOMMODATION.checkIn}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={14} className="text-rose-400" />
          <div>
            <p className="text-stone-500 text-xs">Check-out</p>
            <p className="text-amber-50 text-sm font-medium">{ACCOMMODATION.checkOut}</p>
          </div>
        </div>
      </div>

      {/* WiFi Box */}
      <div className="bg-blue-800/30 rounded-xl p-3 border border-blue-600/40 mb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Wifi size={16} className="text-blue-400" />
            <span className="text-blue-300 font-semibold text-sm">{t('home.accommodation.wifiCredentials')}</span>
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-stone-400 text-sm">Network:</span>
            <span className="text-amber-50 text-sm font-medium">{ACCOMMODATION.wifi.network}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-stone-400 text-sm">Password:</span>
            <div className="flex items-center gap-2">
              <span className="text-amber-50 text-sm font-medium font-mono">{ACCOMMODATION.wifi.password}</span>
              <button
                onClick={copyWifiPassword}
                className={`px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 transition-all min-h-[28px] ${
                  copied
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-blue-500/20 text-blue-300 border border-blue-500/30 hover:bg-blue-500/30 active:scale-95'
                }`}
              >
                {copied ? (
                  <>
                    <Check size={12} />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Host Contact */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Phone size={14} className="text-blue-400" />
          <span className="text-stone-400 text-sm">{t('home.accommodation.host')}: <span className="text-amber-50 font-medium">{ACCOMMODATION.contact.name}</span></span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <a
            href={`tel:+${ACCOMMODATION.contact.phone.replace(/\D/g, '')}`}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-stone-800/60 hover:bg-stone-800 rounded-xl text-amber-50 text-sm font-medium transition-colors min-h-[44px]"
          >
            <Phone size={14} className="text-emerald-400" />
            Call: {ACCOMMODATION.contact.phone}
          </a>
          <a
            href={`mailto:${ACCOMMODATION.contact.email}`}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-stone-800/60 hover:bg-stone-800 rounded-xl text-amber-50 text-sm font-medium transition-colors min-h-[44px]"
          >
            <MessageCircle size={14} className="text-blue-400" />
            Email
          </a>
        </div>
      </div>

      {/* Parking */}
      <div className="flex items-center gap-2 mb-4">
        <Car size={14} className="text-blue-400" />
        <span className="text-stone-400 text-sm">Parking:</span>
        <span className="text-amber-50 text-sm font-medium">{ACCOMMODATION.parking}</span>
      </div>

      {/* Access Codes */}
      <div className="bg-amber-900/20 rounded-xl p-3 border border-amber-700/30 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 bg-amber-500/20 rounded-lg">
            <Settings size={14} className="text-amber-400" />
          </div>
          <span className="text-amber-300 font-semibold text-sm">{t('home.accommodation.accessCodes')}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-stone-900/50 rounded-lg p-2">
            <p className="text-stone-500 text-[10px] uppercase">{t('home.accommodation.gateEntry')}</p>
            <p className="text-amber-50 font-mono font-bold">{ACCOMMODATION.codes.gateEntry}</p>
          </div>
          <div className="bg-stone-900/50 rounded-lg p-2">
            <p className="text-stone-500 text-[10px] uppercase">{t('home.accommodation.frontDoor')}</p>
            <p className="text-amber-50 font-mono font-bold">{ACCOMMODATION.codes.frontDoor}</p>
          </div>
          <div className="bg-stone-900/50 rounded-lg p-2">
            <p className="text-stone-500 text-[10px] uppercase">{t('home.accommodation.insideGarage')}</p>
            <p className="text-amber-50 font-mono font-bold">{ACCOMMODATION.codes.insideGarage}</p>
          </div>
          <div className="bg-stone-900/50 rounded-lg p-2">
            <p className="text-stone-500 text-[10px] uppercase">{t('home.accommodation.outsideGarage')}</p>
            <p className="text-amber-50 font-mono font-bold">{ACCOMMODATION.codes.outsideGarage}</p>
          </div>
        </div>
      </div>

      {/* Airbnb Button */}
      <a
        href={ACCOMMODATION.airbnbUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 rounded-xl text-white font-semibold text-sm transition-all active:scale-[0.98] min-h-[44px]"
      >
        Open in Airbnb
        <ExternalLink size={14} />
      </a>
    </div>
  );
};

// Enhanced Golf Card with images
const GolfCard = ({ course, onSelect, compact }) => {
  const difficultyColors = {
    Easy: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    Moderate: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    Hard: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  };

  if (compact) {
    return (
      <button
        onClick={() => onSelect(course)}
        className="flex items-center gap-3 p-3 bg-gradient-to-br from-stone-900/80 to-stone-950/80 rounded-2xl border border-stone-800/50 hover:border-teal-700/50 hover:from-stone-900 hover:to-stone-900/90 active:scale-[0.98] transition-all duration-200 w-full text-left group"
      >
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-700 flex items-center justify-center flex-shrink-0">
          <Trophy size={20} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-amber-50 font-semibold text-sm truncate">{course.name}</h4>
          <p className="text-stone-500 text-xs">{course.type} · {course.priceRange}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-1 rounded-full border ${difficultyColors[course.difficulty]}`}>
            {course.difficulty}
          </span>
          <ChevronRight size={18} className="text-stone-600 group-hover:text-teal-400 transition-colors" />
        </div>
      </button>
    );
  }

  return (
    <button
      onClick={() => onSelect(course)}
      className={`relative bg-gradient-to-br from-stone-900/80 to-stone-950/80 rounded-3xl overflow-hidden border active:scale-[0.98] transition-all duration-200 w-full text-left group hover:from-stone-900 hover:to-stone-900/90 ${
        course.warning ? 'border-rose-700/40 hover:border-rose-600/50' : course.featured ? 'border-teal-600/50 hover:border-teal-500/60' : 'border-stone-800/50 hover:border-teal-700/50'
      }`}
    >
      {/* Image Header */}
      <div className="h-32 bg-gradient-to-br from-teal-900/50 to-emerald-900/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800')] bg-cover bg-center opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/50 to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {course.featured && (
            <span className="px-2 py-0.5 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full text-[9px] font-bold text-white uppercase tracking-wider">
              Local Pick
            </span>
          )}
          {course.warning && (
            <span className="px-2 py-0.5 bg-gradient-to-r from-rose-500 to-red-500 rounded-full text-[9px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
              <AlertTriangle size={10} /> Skip
            </span>
          )}
        </div>

        {/* Price Badge */}
        <div className="absolute top-3 right-3">
          <span className="px-2 py-1 bg-stone-950/80 backdrop-blur rounded-lg text-amber-400 font-bold text-sm">
            {course.priceRange}
          </span>
        </div>

        {/* Course Name */}
        <div className="absolute bottom-3 left-4 right-4">
          <h3 className="text-amber-50 font-bold text-lg leading-tight">{course.name}</h3>
          <p className="text-stone-400 text-xs mt-0.5">{course.type} · {course.architect}</p>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Quick Stats */}
        <div className="flex gap-2 flex-wrap">
          <span className={`text-xs px-2 py-1 rounded-full border ${difficultyColors[course.difficulty]}`}>
            {course.difficulty} · Slope {course.slope}
          </span>
          <span className="text-xs px-2 py-1 rounded-full bg-stone-800/50 text-stone-400 border border-stone-700/50">
            {course.yardage} yds · Par {course.par}
          </span>
        </div>

        {/* Signature Hole */}
        <div className="flex items-start gap-2">
          <Star size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <span className="text-amber-400 text-xs font-semibold">{course.signature.hole} (Par {course.signature.par})</span>
            <p className="text-stone-300 text-xs">{course.signature.description}</p>
          </div>
        </div>

        {/* Best Time */}
        <div className="flex items-center gap-2">
          <Clock size={14} className="text-teal-400 flex-shrink-0" />
          <span className="text-stone-400 text-xs">{course.bestTime} — {course.bestTimeDetail}</span>
        </div>

        {/* Clubhouse Preview */}
        <div className="flex items-center gap-2 bg-stone-800/30 rounded-xl px-3 py-2">
          <Utensils size={14} className="text-orange-400 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <span className="text-orange-300 text-xs font-medium">{course.clubhouse.name}</span>
            <p className="text-stone-500 text-[10px] truncate">{course.clubhouse.signature}</p>
          </div>
        </div>

        {/* Insider Tip */}
        <p className="text-xs text-stone-400 italic bg-stone-800/50 rounded-xl px-3 py-2">
          {course.insiderTip.substring(0, 100)}...
        </p>

        {/* Status Alert */}
        {course.status && (
          <p className="text-xs text-amber-400 font-medium flex items-center gap-1">
            <AlertTriangle size={12} /> {course.status}
          </p>
        )}

        {/* View Details Footer */}
        <div className="flex items-center justify-end pt-1">
          <span className="text-teal-400 font-medium text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
            View Details <ChevronRight size={14} />
          </span>
        </div>
      </div>
    </button>
  );
};

// Full Golf Detail Modal
const GolfDetailModal = ({ course, onClose }) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [heartAnimating, setHeartAnimating] = useState(false);
  const { activeUserId, toggleFavorite, isFavorited, getUsersWhoFavorited } = useFavorites();
  const { showToast } = useToast();
  const { t } = useLanguage();

  if (!course) return null;

  const isCurrentlyFavorited = isFavorited(activeUserId, 'golf', course.id);
  const usersWhoFavorited = getUsersWhoFavorited('golf', course.id);

  const handleToggleFavorite = () => {
    setHeartAnimating(true);
    toggleFavorite(activeUserId, 'golf', course.id);
    showToast(
      isCurrentlyFavorited ? 'Removed from favorites' : '✓ Added to favorites',
      isCurrentlyFavorited ? 'info' : 'success'
    );
    setTimeout(() => setHeartAnimating(false), 300);
  };

  const difficultyColors = {
    Easy: 'from-emerald-500 to-green-600',
    Moderate: 'from-amber-500 to-orange-600',
    Hard: 'from-rose-500 to-red-600',
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/98 backdrop-blur-xl overflow-auto">
      <div className="min-h-full pb-24">
        {/* Header Image */}
        <div className="relative h-56 bg-gradient-to-br from-teal-900/50 to-emerald-900/30">
          <div
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-500"
            style={{ backgroundImage: `url(${course.images[activeImageIndex]?.url})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-stone-950/80 backdrop-blur rounded-full text-stone-400 hover:text-white z-10"
          >
            <X size={20} />
          </button>

          {/* Image Dots */}
          {course.images.length > 1 && (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-2">
              {course.images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImageIndex(i)}
                  className={`w-2 h-2 rounded-full transition-colors ${i === activeImageIndex ? 'bg-amber-400' : 'bg-stone-600'}`}
                />
              ))}
            </div>
          )}

          {/* Course Name */}
          <div className="absolute bottom-4 left-5 right-5">
            <div className="flex items-center gap-2 mb-1">
              {course.featured && (
                <span className="px-2 py-0.5 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full text-[9px] font-bold text-white uppercase">
                  Local Pick
                </span>
              )}
              {course.warning && (
                <span className="px-2 py-0.5 bg-gradient-to-r from-rose-500 to-red-500 rounded-full text-[9px] font-bold text-white uppercase">
                  Consider Skipping
                </span>
              )}
            </div>
            <h2 className="text-2xl font-bold text-amber-50">{course.name}</h2>
            <p className="text-stone-400 text-sm flex items-center gap-1 mt-1">
              <MapPin size={12} />
              {course.address}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="px-5 py-6 space-y-5">
          {/* Quick Actions */}
          <div className="flex gap-3">
            <a
              href={course.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-2xl text-white font-semibold"
            >
              <ExternalLink size={18} />
              Book Tee Time
            </a>
            <a
              href={`tel:${course.phone}`}
              className="p-3 bg-stone-800 rounded-2xl text-stone-400 hover:text-white"
            >
              <Phone size={20} />
            </a>
            <button
              onClick={handleToggleFavorite}
              className={`p-3 bg-stone-800 rounded-2xl transition-all duration-200 ${
                heartAnimating ? 'scale-125' : 'scale-100'
              } ${isCurrentlyFavorited ? 'text-rose-500' : 'text-stone-400 hover:text-rose-400'}`}
            >
              <Heart size={20} fill={isCurrentlyFavorited ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Family Favorites Indicator */}
          {usersWhoFavorited.length > 0 && (
            <div className="flex items-center gap-2 bg-stone-900/60 rounded-xl px-3 py-2">
              <div className="flex -space-x-1">
                {usersWhoFavorited.slice(0, 5).map((user) => (
                  <div
                    key={user.id}
                    className="w-5 h-5 rounded-full border-2 border-stone-900 flex items-center justify-center"
                    style={{ backgroundColor: user.color }}
                    title={user.name}
                  >
                    <span className="text-[8px] font-bold text-white">{user.initials || user.name[0]}</span>
                  </div>
                ))}
              </div>
              <span className="text-stone-400 text-xs">
                {usersWhoFavorited.length === 1
                  ? `${usersWhoFavorited[0].name} loves this`
                  : `${usersWhoFavorited.length} family members love this`}
              </span>
            </div>
          )}

          {/* Status Alert */}
          {course.status && (
            <div className="bg-amber-900/30 border border-amber-700/50 rounded-2xl p-4 flex items-start gap-3">
              <AlertTriangle size={20} className="text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-amber-400 font-semibold text-sm">{t('golf.card.courseStatus')}</h4>
                <p className="text-amber-200/80 text-sm">{course.status}</p>
              </div>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Difficulty</p>
              <p className={`text-lg font-bold bg-gradient-to-r ${difficultyColors[course.difficulty]} bg-clip-text text-transparent`}>
                {course.difficulty}
              </p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Slope</p>
              <p className="text-lg font-bold text-amber-50">{course.slope}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Yardage</p>
              <p className="text-lg font-bold text-amber-50">{course.yardage}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-stone-900/60 rounded-2xl p-3">
              <p className="text-stone-500 text-[10px] uppercase">{t('golf.card.priceRange')}</p>
              <p className="text-amber-400 font-bold">{course.priceRange}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3">
              <p className="text-stone-500 text-[10px] uppercase">{t('golf.card.windProtection')}</p>
              <p className="text-amber-50 font-bold">{course.windProtection}</p>
            </div>
          </div>

          {/* Signature Hole */}
          <div className="bg-gradient-to-br from-teal-900/30 to-emerald-900/20 rounded-2xl p-4 border border-teal-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Star size={16} className="text-amber-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">{t('golf.card.signatureHole')}</h4>
            </div>
            <p className="text-teal-300 font-bold">{course.signature.hole} — Par {course.signature.par}</p>
            <p className="text-stone-300 text-sm mt-1">{course.signature.description}</p>
          </div>

          {/* Best Time to Play */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock size={16} className="text-teal-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">{t('golf.card.bestTimeToPlay')}</h4>
            </div>
            <p className="text-amber-50 font-semibold">{course.bestTime}</p>
            <p className="text-stone-400 text-sm">{course.bestTimeDetail}</p>
          </div>

          {/* December Suitability */}
          <div className="bg-gradient-to-br from-amber-900/30 to-orange-900/20 rounded-2xl p-4 border border-amber-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Sun size={16} className="text-amber-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">{t('golf.card.decemberSuitability')}</h4>
            </div>
            <p className="text-amber-100 text-sm">{course.decemberSuitability}</p>
          </div>

          {/* Vibe Check */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Users size={16} className="text-purple-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">{t('golf.card.vibeCheck')}</h4>
            </div>
            <p className="text-stone-300 text-sm">{course.vibe}</p>
          </div>

          {/* Clubhouse & Restaurant */}
          <div className="bg-gradient-to-br from-orange-900/30 to-amber-900/20 rounded-2xl p-4 border border-orange-700/30">
            <div className="flex items-center gap-2 mb-3">
              <Utensils size={16} className="text-orange-400" />
              <h4 className="text-orange-400 text-xs font-semibold uppercase tracking-wider">Clubhouse & Dining</h4>
            </div>
            <h5 className="text-amber-50 font-bold text-lg">{course.clubhouse.name}</h5>
            <p className="text-orange-300 text-sm mt-1">{course.clubhouse.style}</p>
            <p className="text-stone-300 text-sm mt-2">{course.clubhouse.signature}</p>
            <div className="flex items-center gap-2 mt-3 text-stone-400 text-xs">
              <Clock size={12} />
              <span>{course.clubhouse.hours}</span>
            </div>
            <p className="text-amber-300 text-xs mt-2 italic">{course.clubhouse.tip}</p>
          </div>

          {/* Insider Tip */}
          <div className="bg-gradient-to-br from-purple-900/30 to-violet-900/20 rounded-2xl p-4 border border-purple-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={16} className="text-purple-400" />
              <h4 className="text-purple-400 text-xs font-semibold uppercase tracking-wider">Insider Edge</h4>
            </div>
            <p className="text-purple-100 text-sm">{course.insiderTip}</p>
          </div>

          {/* Awards */}
          {course.awards && course.awards.length > 0 && (
            <div className="bg-stone-900/60 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Award size={16} className="text-amber-400" />
                <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Awards & Recognition</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {course.awards.map((award, i) => (
                  <span key={i} className="text-xs px-3 py-1 bg-amber-500/10 text-amber-300 rounded-full border border-amber-500/30">
                    {award}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Amenities */}
          {course.amenities && (
            <div className="bg-stone-900/60 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Target size={16} className="text-teal-400" />
                <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Amenities</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {course.amenities.map((amenity, i) => (
                  <span key={i} className="text-xs px-3 py-1 bg-stone-800 text-stone-300 rounded-full">
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Architect */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <p className="text-stone-500 text-xs uppercase">Designed by</p>
            <p className="text-amber-50 font-semibold">{course.architect}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== RESTAURANT DETAIL MODAL ====================

const RestaurantDetailModal = ({ restaurant, onClose }) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [heartAnimating, setHeartAnimating] = useState(false);
  const { activeUserId, toggleFavorite, isFavorited, getUsersWhoFavorited } = useFavorites();
  const { showToast } = useToast();

  if (!restaurant) return null;

  const isCurrentlyFavorited = isFavorited(activeUserId, 'restaurants', restaurant.id);
  const usersWhoFavorited = getUsersWhoFavorited('restaurants', restaurant.id);

  const handleToggleFavorite = () => {
    setHeartAnimating(true);
    toggleFavorite(activeUserId, 'restaurants', restaurant.id);
    showToast(
      isCurrentlyFavorited ? 'Removed from favorites' : '✓ Added to favorites',
      isCurrentlyFavorited ? 'info' : 'success'
    );
    setTimeout(() => setHeartAnimating(false), 300);
  };

  const kidScoreColors = {
    high: 'from-emerald-500 to-green-600',
    medium: 'from-amber-500 to-orange-600',
    low: 'from-rose-500 to-red-600',
  };

  const getKidScoreLevel = (score) => {
    if (score >= 7) return 'high';
    if (score >= 5) return 'medium';
    return 'low';
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/98 backdrop-blur-xl overflow-auto">
      <div className="min-h-full pb-24">
        {/* Header Image */}
        <div className="relative h-56 bg-gradient-to-br from-orange-900/50 to-amber-900/30">
          <div
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-500"
            style={{ backgroundImage: `url(${restaurant.images[activeImageIndex]?.url})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-stone-950/80 backdrop-blur rounded-full text-stone-400 hover:text-white z-10"
          >
            <X size={20} />
          </button>

          {/* Image Dots */}
          {restaurant.images.length > 1 && (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-2">
              {restaurant.images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImageIndex(i)}
                  className={`w-2 h-2 rounded-full transition-colors ${i === activeImageIndex ? 'bg-orange-400' : 'bg-stone-600'}`}
                />
              ))}
            </div>
          )}

          {/* Restaurant Name */}
          <div className="absolute bottom-4 left-5 right-5">
            <div className="flex items-center gap-2 mb-1">
              {restaurant.featured && (
                <span className="px-2 py-0.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full text-[9px] font-bold text-white uppercase">
                  Local Favorite
                </span>
              )}
              <span className="px-2 py-0.5 bg-stone-800/80 rounded-full text-[9px] font-semibold text-stone-300 uppercase">
                {restaurant.neighborhood}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-amber-50">{restaurant.name}</h2>
            <p className="text-stone-400 text-sm flex items-center gap-1 mt-1">
              <MapPin size={12} />
              {restaurant.address}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="px-5 py-6 space-y-5">
          {/* Quick Actions */}
          <div className="flex gap-3">
            <a
              href={restaurant.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl text-white font-semibold"
            >
              <ExternalLink size={18} />
              View Menu
            </a>
            <a
              href={`tel:${restaurant.phone}`}
              className="p-3 bg-stone-800 rounded-2xl text-stone-400 hover:text-white"
            >
              <Phone size={20} />
            </a>
            <button
              onClick={handleToggleFavorite}
              className={`p-3 bg-stone-800 rounded-2xl transition-all duration-200 ${
                heartAnimating ? 'scale-125' : 'scale-100'
              } ${isCurrentlyFavorited ? 'text-rose-500' : 'text-stone-400 hover:text-rose-400'}`}
            >
              <Heart size={20} fill={isCurrentlyFavorited ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Family Favorites Indicator */}
          {usersWhoFavorited.length > 0 && (
            <div className="flex items-center gap-2 bg-stone-900/60 rounded-xl px-3 py-2">
              <div className="flex -space-x-1">
                {usersWhoFavorited.slice(0, 5).map((user) => (
                  <div
                    key={user.id}
                    className="w-5 h-5 rounded-full border-2 border-stone-900 flex items-center justify-center"
                    style={{ backgroundColor: user.color }}
                    title={user.name}
                  >
                    <span className="text-[8px] font-bold text-white">{user.initials || user.name[0]}</span>
                  </div>
                ))}
              </div>
              <span className="text-stone-400 text-xs">
                {usersWhoFavorited.length === 1
                  ? `${usersWhoFavorited[0].name} loves this`
                  : `${usersWhoFavorited.length} family members love this`}
              </span>
            </div>
          )}

          {/* Reservation Section */}
          {(restaurant.reservationRequired || restaurant.reservationPlatform) && (
            <div className={`rounded-2xl p-4 border ${
              restaurant.reservationRequired
                ? 'bg-gradient-to-br from-rose-900/40 to-red-900/30 border-rose-500/50'
                : 'bg-gradient-to-br from-emerald-900/30 to-teal-900/20 border-emerald-700/40'
            }`}>
              <div className="flex items-center gap-2 mb-3">
                <Calendar size={18} className={restaurant.reservationRequired ? 'text-rose-400' : 'text-emerald-400'} />
                <h4 className={`text-xs font-semibold uppercase tracking-wider ${
                  restaurant.reservationRequired ? 'text-rose-400' : 'text-emerald-400'
                }`}>
                  {restaurant.reservationRequired ? '🔥 Reservations Required' : 'Reservations Available'}
                </h4>
              </div>

              {/* Booking Note */}
              <p className={`text-sm mb-4 ${
                restaurant.reservationRequired ? 'text-rose-100' : 'text-emerald-100'
              }`}>
                {restaurant.reservationNote}
              </p>

              {/* Reservation Button */}
              {restaurant.reservationUrl ? (
                <a
                  href={restaurant.reservationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all ${
                    restaurant.reservationRequired
                      ? 'bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-400 hover:to-red-400 text-white'
                      : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white'
                  }`}
                >
                  <Calendar size={18} />
                  Book on {restaurant.reservationPlatform}
                  <ExternalLink size={14} />
                </a>
              ) : (
                <a
                  href={`tel:${restaurant.phone}`}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-stone-700 hover:bg-stone-600 rounded-xl text-stone-100 font-semibold transition-all"
                >
                  <Phone size={18} />
                  Call to Reserve
                </a>
              )}

              {/* Platform Badge */}
              {restaurant.reservationPlatform && (
                <p className="text-center text-stone-400 text-xs mt-3">
                  via {restaurant.reservationPlatform} • Instant confirmation
                </p>
              )}
            </div>
          )}

          {/* Walk-ins Welcome Notice */}
          {!restaurant.reservationRequired && !restaurant.reservationPlatform && restaurant.reservationNote && (
            <div className="bg-gradient-to-br from-sky-900/30 to-blue-900/20 rounded-2xl p-4 border border-sky-700/30">
              <div className="flex items-center gap-2 mb-2">
                <Check size={16} className="text-sky-400" />
                <h4 className="text-sky-400 text-xs font-semibold uppercase tracking-wider">Walk-ins Welcome</h4>
              </div>
              <p className="text-sky-100 text-sm">{restaurant.reservationNote}</p>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Price</p>
              <p className="text-xl font-bold text-amber-400">{restaurant.price}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Kid Score</p>
              <p className={`text-lg font-bold bg-gradient-to-r ${kidScoreColors[getKidScoreLevel(restaurant.kidScore)]} bg-clip-text text-transparent`}>
                {restaurant.kidScore}/10
              </p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Hours</p>
              <p className="text-xs font-bold text-amber-50 leading-tight">{restaurant.hours}</p>
            </div>
          </div>

          {/* Crowd Levels */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-stone-900/60 rounded-2xl p-3">
              <p className="text-stone-500 text-[10px] uppercase">Weekday</p>
              <p className="text-amber-50 text-sm">{restaurant.crowdLevel?.weekday}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3">
              <p className="text-stone-500 text-[10px] uppercase">Weekend</p>
              <p className="text-amber-50 text-sm">{restaurant.crowdLevel?.weekend}</p>
            </div>
          </div>

          {/* Why Go */}
          <div className="bg-gradient-to-br from-orange-900/30 to-amber-900/20 rounded-2xl p-4 border border-orange-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Star size={16} className="text-amber-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Why Go Here</h4>
            </div>
            <p className="text-orange-100 text-sm">{restaurant.why}</p>
          </div>

          {/* Signature Dish */}
          {restaurant.signatureDish && (
            <div className="bg-gradient-to-br from-rose-900/30 to-orange-900/20 rounded-2xl p-4 border border-rose-700/30">
              <div className="flex items-center gap-2 mb-2">
                <Utensils size={16} className="text-rose-400" />
                <h4 className="text-rose-400 text-xs font-semibold uppercase tracking-wider">Signature Dish</h4>
              </div>
              <p className="text-amber-50 font-bold text-lg">{restaurant.signatureDish.name}</p>
              <p className="text-rose-300 text-sm mt-1">{restaurant.signatureDish.description}</p>
              <p className="text-amber-400 font-semibold mt-2">{restaurant.signatureDish.price}</p>
            </div>
          )}

          {/* Secret Menu Item */}
          <div className="bg-gradient-to-br from-purple-900/30 to-violet-900/20 rounded-2xl p-4 border border-purple-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={16} className="text-purple-400" />
              <h4 className="text-purple-400 text-xs font-semibold uppercase tracking-wider">Secret Menu</h4>
            </div>
            <p className="text-purple-100 text-sm">{restaurant.secret}</p>
          </div>

          {/* Best Table */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Target size={16} className="text-teal-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Best Table</h4>
            </div>
            <p className="text-stone-300 text-sm">{restaurant.bestTable}</p>
          </div>

          {/* Atmosphere */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Users size={16} className="text-amber-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Atmosphere</h4>
            </div>
            <p className="text-stone-300 text-sm">{restaurant.atmosphere}</p>
          </div>

          {/* December Tip */}
          <div className="bg-gradient-to-br from-amber-900/30 to-orange-900/20 rounded-2xl p-4 border border-amber-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Calendar size={16} className="text-amber-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">December Tip</h4>
            </div>
            <p className="text-amber-100 text-sm">{restaurant.decemberTip}</p>
          </div>

          {/* Parking */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Car size={16} className="text-stone-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Parking</h4>
            </div>
            <p className="text-stone-300 text-sm">{restaurant.parking}</p>
          </div>

          {/* Insider Tip */}
          <div className="bg-gradient-to-br from-teal-900/30 to-emerald-900/20 rounded-2xl p-4 border border-teal-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Zap size={16} className="text-teal-400" />
              <h4 className="text-teal-400 text-xs font-semibold uppercase tracking-wider">Insider Edge</h4>
            </div>
            <p className="text-teal-100 text-sm">{restaurant.insiderTip}</p>
          </div>

          {/* Tags */}
          {restaurant.tags && restaurant.tags.length > 0 && (
            <div className="bg-stone-900/60 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Filter size={16} className="text-stone-400" />
                <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Tags</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {restaurant.tags.map((tag, i) => (
                  <span key={i} className="text-xs px-3 py-1 bg-stone-800 text-stone-300 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Full Description */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen size={16} className="text-stone-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">About</h4>
            </div>
            <p className="text-stone-300 text-sm leading-relaxed">{restaurant.fullDescription}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== PICKLEBALL DETAIL MODAL ====================

const PickleballDetailModal = ({ venue, onClose }) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [heartAnimating, setHeartAnimating] = useState(false);
  const { activeUserId, toggleFavorite, isFavorited, getUsersWhoFavorited } = useFavorites();
  const { showToast } = useToast();
  const { t } = useLanguage();

  if (!venue) return null;

  const isCurrentlyFavorited = isFavorited(activeUserId, 'pickleball', venue.id);
  const usersWhoFavorited = getUsersWhoFavorited('pickleball', venue.id);

  const handleToggleFavorite = () => {
    setHeartAnimating(true);
    toggleFavorite(activeUserId, 'pickleball', venue.id);
    showToast(
      isCurrentlyFavorited ? 'Removed from favorites' : '✓ Added to favorites',
      isCurrentlyFavorited ? 'info' : 'success'
    );
    setTimeout(() => setHeartAnimating(false), 300);
  };

  const familyColors = {
    high: 'from-emerald-500 to-green-600',
    medium: 'from-amber-500 to-orange-600',
    low: 'from-rose-500 to-red-600',
  };

  const getFamilyLevel = (score) => {
    if (score >= 8) return 'high';
    if (score >= 5) return 'medium';
    return 'low';
  };

  const skillColors = {
    'All Levels': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    'Beginner Friendly': 'bg-teal-500/20 text-teal-400 border-teal-500/30',
    'Intermediate+': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    'Advanced': 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/98 backdrop-blur-xl overflow-auto">
      <div className="min-h-full pb-24">
        {/* Header Image */}
        <div className="relative h-56 bg-gradient-to-br from-lime-900/50 to-green-900/30">
          <div
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-500"
            style={{ backgroundImage: `url(${venue.images[activeImageIndex]?.url})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-stone-950/80 backdrop-blur rounded-full text-stone-400 hover:text-white z-10"
          >
            <X size={20} />
          </button>

          {/* Image Dots */}
          {venue.images.length > 1 && (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-2">
              {venue.images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImageIndex(i)}
                  className={`w-2 h-2 rounded-full transition-colors ${i === activeImageIndex ? 'bg-lime-400' : 'bg-stone-600'}`}
                />
              ))}
            </div>
          )}

          {/* Venue Name */}
          <div className="absolute bottom-4 left-5 right-5">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              {venue.featured && (
                <span className="px-2 py-0.5 bg-gradient-to-r from-lime-500 to-green-500 rounded-full text-[9px] font-bold text-white uppercase">
                  Top Pick
                </span>
              )}
              {venue.indoor && (
                <span className="px-2 py-0.5 bg-gradient-to-r from-sky-500 to-blue-500 rounded-full text-[9px] font-bold text-white uppercase flex items-center gap-1">
                  <Cloud size={10} /> Indoor
                </span>
              )}
              {venue.price === "$" && venue.type === "Free Public" && (
                <span className="px-2 py-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full text-[9px] font-bold text-white uppercase">
                  Free
                </span>
              )}
              <span className="px-2 py-0.5 bg-stone-800/80 rounded-full text-[9px] font-semibold text-stone-300 uppercase">
                {venue.neighborhood}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-amber-50">{venue.name}</h2>
            {venue.subtitle && <p className="text-lime-400 text-sm">{venue.subtitle}</p>}
            <p className="text-stone-400 text-sm flex items-center gap-1 mt-1">
              <MapPin size={12} />
              {venue.address}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="px-5 py-6 space-y-5">
          {/* Quick Actions */}
          <div className="flex gap-3">
            <a
              href={venue.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-lime-500 to-green-500 rounded-2xl text-white font-semibold"
            >
              <ExternalLink size={18} />
              {venue.type === "Free Public" ? "More Info" : "Book Court"}
            </a>
            <a
              href={`tel:${venue.phone}`}
              className="p-3 bg-stone-800 rounded-2xl text-stone-400 hover:text-white"
            >
              <Phone size={20} />
            </a>
            <button
              onClick={handleToggleFavorite}
              className={`p-3 bg-stone-800 rounded-2xl transition-all duration-200 ${
                heartAnimating ? 'scale-125' : 'scale-100'
              } ${isCurrentlyFavorited ? 'text-rose-500' : 'text-stone-400 hover:text-rose-400'}`}
            >
              <Heart size={20} fill={isCurrentlyFavorited ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Family Favorites Indicator */}
          {usersWhoFavorited.length > 0 && (
            <div className="flex items-center gap-2 bg-stone-900/60 rounded-xl px-3 py-2">
              <div className="flex -space-x-1">
                {usersWhoFavorited.slice(0, 5).map((user) => (
                  <div
                    key={user.id}
                    className="w-5 h-5 rounded-full border-2 border-stone-900 flex items-center justify-center"
                    style={{ backgroundColor: user.color }}
                    title={user.name}
                  >
                    <span className="text-[8px] font-bold text-white">{user.initials || user.name[0]}</span>
                  </div>
                ))}
              </div>
              <span className="text-stone-400 text-xs">
                {usersWhoFavorited.length === 1
                  ? `${usersWhoFavorited[0].name} loves this`
                  : `${usersWhoFavorited.length} family members love this`}
              </span>
            </div>
          )}

          {/* Status Alert */}
          {venue.status && (
            <div className="bg-amber-900/30 border border-amber-700/50 rounded-2xl p-4 flex items-start gap-3">
              <AlertTriangle size={20} className="text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-amber-400 font-semibold text-sm">Notice</h4>
                <p className="text-amber-200/80 text-sm">{venue.status}</p>
              </div>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Courts</p>
              <p className="text-2xl font-bold text-lime-400">{venue.courtCount}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Type</p>
              <p className="text-sm font-bold text-amber-50">{venue.indoor ? 'Indoor' : 'Outdoor'}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Family</p>
              <p className={`text-lg font-bold bg-gradient-to-r ${familyColors[getFamilyLevel(venue.familyFit)]} bg-clip-text text-transparent`}>
                {venue.familyFit}/10
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-stone-900/60 rounded-2xl p-3">
              <p className="text-stone-500 text-[10px] uppercase">Price</p>
              <p className="text-amber-400 font-bold">{venue.priceDetail}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3">
              <p className="text-stone-500 text-[10px] uppercase">Skill Level</p>
              <span className={`text-xs px-2 py-1 rounded-full border ${skillColors[venue.skillLevel]}`}>
                {venue.skillLevel}
              </span>
            </div>
          </div>

          {/* Why It's Worth It */}
          <div className="bg-gradient-to-br from-lime-900/30 to-green-900/20 rounded-2xl p-4 border border-lime-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Star size={16} className="text-lime-400" />
              <h4 className="text-lime-400 text-xs font-semibold uppercase tracking-wider">Why It's Worth It</h4>
            </div>
            <p className="text-lime-100 text-sm">{venue.why}</p>
          </div>

          {/* Best Time to Play */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock size={16} className="text-lime-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">{t('pickleball.card.bestTime')}</h4>
            </div>
            <p className="text-amber-50 font-semibold">{venue.bestTime}</p>
          </div>

          {/* December Tips */}
          <div className="bg-gradient-to-br from-amber-900/30 to-orange-900/20 rounded-2xl p-4 border border-amber-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Calendar size={16} className="text-amber-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">{t('pickleball.card.decemberTip')}</h4>
            </div>
            <p className="text-amber-100 text-sm">{venue.decemberTip}</p>
          </div>

          {/* Vibe Check */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Users size={16} className="text-purple-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">{t('pickleball.card.vibe')}</h4>
            </div>
            <p className="text-stone-300 text-sm">{venue.vibe}</p>
          </div>

          {/* Parking */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Car size={16} className="text-stone-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">{t('pickleball.card.parking')}</h4>
            </div>
            <p className="text-stone-300 text-sm">{venue.parking}</p>
          </div>

          {/* Resort Extras */}
          {venue.resortExtras && (
            <div className="bg-gradient-to-br from-violet-900/30 to-purple-900/20 rounded-2xl p-4 border border-violet-700/30">
              <div className="flex items-center gap-2 mb-3">
                <Gem size={16} className="text-violet-400" />
                <h4 className="text-violet-400 text-xs font-semibold uppercase tracking-wider">Resort Amenities</h4>
              </div>
              <div className="space-y-2 text-sm">
                <p className="text-stone-300"><span className="text-violet-300 font-medium">Dining:</span> {venue.resortExtras.dining}</p>
                <p className="text-stone-300"><span className="text-violet-300 font-medium">Pools:</span> {venue.resortExtras.pools}</p>
                <p className="text-stone-300"><span className="text-violet-300 font-medium">Spa:</span> {venue.resortExtras.spa}</p>
                <p className="text-stone-300"><span className="text-violet-300 font-medium">More:</span> {venue.resortExtras.other}</p>
              </div>
            </div>
          )}

          {/* Insider Tip */}
          <div className="bg-gradient-to-br from-teal-900/30 to-emerald-900/20 rounded-2xl p-4 border border-teal-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={16} className="text-teal-400" />
              <h4 className="text-teal-400 text-xs font-semibold uppercase tracking-wider">Insider Edge</h4>
            </div>
            <p className="text-teal-100 text-sm">{venue.insiderTip}</p>
          </div>

          {/* Amenities */}
          {venue.amenities && venue.amenities.length > 0 && (
            <div className="bg-stone-900/60 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Target size={16} className="text-lime-400" />
                <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Amenities</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {venue.amenities.map((amenity, i) => (
                  <span key={i} className="text-xs px-3 py-1 bg-stone-800 text-stone-300 rounded-full">
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const HikingDetailModal = ({ trail, onClose }) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [heartAnimating, setHeartAnimating] = useState(false);
  const { activeUserId, toggleFavorite, isFavorited, getUsersWhoFavorited } = useFavorites();
  const { showToast } = useToast();
  const { t } = useLanguage();

  if (!trail) return null;

  const isCurrentlyFavorited = isFavorited(activeUserId, 'hiking', trail.id);
  const usersWhoFavorited = getUsersWhoFavorited('hiking', trail.id);

  const handleToggleFavorite = () => {
    setHeartAnimating(true);
    toggleFavorite(activeUserId, 'hiking', trail.id);
    showToast(
      isCurrentlyFavorited ? 'Removed from favorites' : '✓ Added to favorites',
      isCurrentlyFavorited ? 'info' : 'success'
    );
    setTimeout(() => setHeartAnimating(false), 300);
  };

  const difficultyColors = {
    'Easy': 'from-emerald-500 to-green-600',
    'Moderate': 'from-amber-500 to-orange-600',
    'Hard': 'from-rose-500 to-red-600',
  };

  const difficultyBadgeColors = {
    'Easy': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    'Moderate': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    'Hard': 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  };

  const shadeCoverageColors = {
    'Full': 'text-emerald-400',
    'Partial': 'text-amber-400',
    'Minimal': 'text-rose-400',
  };

  const whatToBring = [
    { item: `Water (${trail.waterNeeded})`, icon: '💧', essential: true },
    { item: 'Sunscreen SPF 50+', icon: '☀️', essential: true },
    { item: 'Hat with brim', icon: '🧢', essential: true },
    { item: 'Sturdy hiking shoes', icon: '👟', essential: true },
    { item: 'Trail snacks', icon: '🍌', essential: false },
    { item: 'First aid kit', icon: '🩹', essential: false },
    { item: 'Camera', icon: '📷', essential: false },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/98 backdrop-blur-xl overflow-auto">
      <div className="min-h-full pb-24">
        {/* Header Image */}
        <div className="relative h-56 bg-gradient-to-br from-orange-900/50 to-amber-900/30">
          <div
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-500"
            style={{ backgroundImage: `url(${trail.images[activeImageIndex]?.url})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-stone-950/80 backdrop-blur rounded-full text-stone-400 hover:text-white z-10"
          >
            <X size={20} />
          </button>

          {/* Image Dots */}
          {trail.images.length > 1 && (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-2">
              {trail.images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImageIndex(i)}
                  className={`w-2 h-2 rounded-full transition-colors ${i === activeImageIndex ? 'bg-orange-400' : 'bg-stone-600'}`}
                />
              ))}
            </div>
          )}

          {/* Trail Name */}
          <div className="absolute bottom-4 left-5 right-5">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              {trail.featured && (
                <span className="px-2 py-0.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full text-[9px] font-bold text-white uppercase">
                  Top Trail
                </span>
              )}
              {trail.hasWaterfall && (
                <span className="px-2 py-0.5 bg-gradient-to-r from-sky-500 to-cyan-500 rounded-full text-[9px] font-bold text-white uppercase flex items-center gap-1">
                  <Droplets size={10} /> Waterfall
                </span>
              )}
              {trail.dogFriendly && (
                <span className="px-2 py-0.5 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full text-[9px] font-bold text-white uppercase">
                  Dog Friendly
                </span>
              )}
              <span className="px-2 py-0.5 bg-stone-800/80 rounded-full text-[9px] font-semibold text-stone-300 uppercase">
                {trail.location}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-amber-50">{trail.name}</h2>
            <p className="text-stone-400 text-sm flex items-center gap-1 mt-1">
              <MapPin size={12} />
              {trail.trailhead}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="px-5 py-6 space-y-5">
          {/* Quick Actions */}
          <div className="flex gap-3">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${trail.lat},${trail.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl text-white font-semibold"
            >
              <Navigation size={18} />
              Get Directions
            </a>
            <a
              href={`tel:${trail.phone}`}
              className="p-3 bg-stone-800 rounded-2xl text-stone-400 hover:text-white"
            >
              <Phone size={20} />
            </a>
            <button
              onClick={handleToggleFavorite}
              className={`p-3 bg-stone-800 rounded-2xl transition-all duration-200 ${
                heartAnimating ? 'scale-125' : 'scale-100'
              } ${isCurrentlyFavorited ? 'text-rose-500' : 'text-stone-400 hover:text-rose-400'}`}
            >
              <Heart size={20} fill={isCurrentlyFavorited ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Family Favorites Indicator */}
          {usersWhoFavorited.length > 0 && (
            <div className="flex items-center gap-2 bg-stone-900/60 rounded-xl px-3 py-2">
              <div className="flex -space-x-1">
                {usersWhoFavorited.slice(0, 5).map((user) => (
                  <div
                    key={user.id}
                    className="w-5 h-5 rounded-full border-2 border-stone-900 flex items-center justify-center"
                    style={{ backgroundColor: user.color }}
                    title={user.name}
                  >
                    <span className="text-[8px] font-bold text-white">{user.initials || user.name[0]}</span>
                  </div>
                ))}
              </div>
              <span className="text-stone-400 text-xs">
                {usersWhoFavorited.length === 1
                  ? `${usersWhoFavorited[0].name} loves this`
                  : `${usersWhoFavorited.length} family members love this`}
              </span>
            </div>
          )}

          {/* Trail Stats Grid */}
          <div className="grid grid-cols-4 gap-2">
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Distance</p>
              <p className="text-lg font-bold text-orange-400">{trail.distance}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Elevation</p>
              <p className="text-lg font-bold text-amber-50">{trail.elevationGain}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Time</p>
              <p className="text-sm font-bold text-amber-50">{trail.duration}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Type</p>
              <p className="text-sm font-bold text-amber-50">{trail.type}</p>
            </div>
          </div>

          {/* Difficulty & Fee */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-stone-900/60 rounded-2xl p-3">
              <p className="text-stone-500 text-[10px] uppercase mb-1">Difficulty</p>
              <span className={`text-sm px-3 py-1 rounded-full border ${difficultyBadgeColors[trail.difficulty]}`}>
                {trail.difficulty}
              </span>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3">
              <p className="text-stone-500 text-[10px] uppercase mb-1">Entry Fee</p>
              <p className="text-amber-400 font-bold">{trail.priceDetail}</p>
            </div>
          </div>

          {/* Conditions Row */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Shade</p>
              <p className={`text-sm font-bold ${shadeCoverageColors[trail.shadeCoverage]}`}>{trail.shadeCoverage}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Crowds</p>
              <p className="text-sm font-bold text-amber-50">{trail.crowdLevel}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Restrooms</p>
              <p className="text-sm font-bold text-amber-50">{trail.restrooms ? 'Yes' : 'No'}</p>
            </div>
          </div>

          {/* Why It's Worth It */}
          <div className="bg-gradient-to-br from-orange-900/30 to-amber-900/20 rounded-2xl p-4 border border-orange-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Star size={16} className="text-orange-400" />
              <h4 className="text-orange-400 text-xs font-semibold uppercase tracking-wider">Why It's Worth It</h4>
            </div>
            <p className="text-orange-100 text-sm">{trail.why}</p>
          </div>

          {/* December Conditions */}
          <div className="bg-gradient-to-br from-amber-900/30 to-yellow-900/20 rounded-2xl p-4 border border-amber-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Calendar size={16} className="text-amber-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">December Conditions</h4>
            </div>
            <p className="text-amber-100 text-sm">{trail.decemberSuitability}</p>
          </div>

          {/* Best Time to Hike */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock size={16} className="text-orange-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Best Time to Hike</h4>
            </div>
            <p className="text-amber-50 font-semibold">{trail.bestTime}</p>
          </div>

          {/* Scenic Highlight */}
          <div className="bg-gradient-to-br from-teal-900/30 to-cyan-900/20 rounded-2xl p-4 border border-teal-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Camera size={16} className="text-teal-400" />
              <h4 className="text-teal-400 text-xs font-semibold uppercase tracking-wider">Scenic Highlight</h4>
            </div>
            <p className="text-teal-100 text-sm">{trail.scenicHighlight}</p>
          </div>

          {/* Hazards Warning */}
          {trail.hazards && trail.hazards.length > 0 && (
            <div className="bg-gradient-to-br from-rose-900/30 to-red-900/20 rounded-2xl p-4 border border-rose-700/30">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={16} className="text-rose-400" />
                <h4 className="text-rose-400 text-xs font-semibold uppercase tracking-wider">Trail Hazards</h4>
              </div>
              <ul className="space-y-1">
                {trail.hazards.map((hazard, i) => (
                  <li key={i} className="text-rose-200 text-sm flex items-start gap-2">
                    <span className="text-rose-400">•</span>
                    {hazard}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* What to Bring */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Backpack size={16} className="text-orange-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">What to Bring</h4>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {whatToBring.map((item, i) => (
                <div key={i} className={`flex items-center gap-2 text-sm ${item.essential ? 'text-amber-50' : 'text-stone-400'}`}>
                  <span>{item.icon}</span>
                  <span>{item.item}</span>
                  {item.essential && <span className="text-orange-400 text-xs">*</span>}
                </div>
              ))}
            </div>
            <p className="text-stone-500 text-xs mt-2">* Essential items</p>
          </div>

          {/* Dog Policy */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Dog size={16} className={trail.dogFriendly ? 'text-emerald-400' : 'text-rose-400'} />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Dog Policy</h4>
            </div>
            <p className={`font-semibold ${trail.dogFriendly ? 'text-emerald-400' : 'text-rose-400'}`}>
              {trail.dogFriendly ? '✓ Dogs allowed on leash' : '✗ No dogs permitted'}
            </p>
          </div>

          {/* Parking */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Car size={16} className="text-stone-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Parking</h4>
            </div>
            <p className="text-stone-300 text-sm">{trail.parking}</p>
          </div>

          {/* Insider Tip */}
          <div className="bg-gradient-to-br from-violet-900/30 to-purple-900/20 rounded-2xl p-4 border border-violet-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={16} className="text-violet-400" />
              <h4 className="text-violet-400 text-xs font-semibold uppercase tracking-wider">Insider Tip</h4>
            </div>
            <p className="text-violet-100 text-sm">{trail.insiderTip}</p>
          </div>

          {/* Amenities */}
          {trail.amenities && trail.amenities.length > 0 && (
            <div className="bg-stone-900/60 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Mountain size={16} className="text-orange-400" />
                <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Trail Amenities</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {trail.amenities.map((amenity, i) => (
                  <span key={i} className="text-xs px-3 py-1 bg-stone-800 text-stone-300 rounded-full">
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ActivityDetailModal = ({ activity, onClose }) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [heartAnimating, setHeartAnimating] = useState(false);
  const { activeUserId, toggleFavorite, isFavorited, getUsersWhoFavorited } = useFavorites();
  const { showToast } = useToast();
  const { t } = useLanguage();

  if (!activity) return null;

  const isCurrentlyFavorited = isFavorited(activeUserId, 'activities', activity.id);
  const usersWhoFavorited = getUsersWhoFavorited('activities', activity.id);

  const handleToggleFavorite = () => {
    setHeartAnimating(true);
    toggleFavorite(activeUserId, 'activities', activity.id);
    showToast(
      isCurrentlyFavorited ? 'Removed from favorites' : '✓ Added to favorites',
      isCurrentlyFavorited ? 'info' : 'success'
    );
    setTimeout(() => setHeartAnimating(false), 300);
  };

  const categoryColors = {
    'Adventure': { bg: 'from-amber-500 to-orange-500', badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30', icon: Mountain },
    'Entertainment': { bg: 'from-purple-500 to-pink-500', badge: 'bg-purple-500/20 text-purple-400 border-purple-500/30', icon: Ticket },
    'Wellness': { bg: 'from-teal-500 to-cyan-500', badge: 'bg-teal-500/20 text-teal-400 border-teal-500/30', icon: Leaf },
    'Culture': { bg: 'from-violet-500 to-indigo-500', badge: 'bg-violet-500/20 text-violet-400 border-violet-500/30', icon: Palette },
    'Shopping': { bg: 'from-pink-500 to-rose-500', badge: 'bg-pink-500/20 text-pink-400 border-pink-500/30', icon: ShoppingCart },
  };

  const familyColors = {
    high: 'from-emerald-500 to-green-600',
    medium: 'from-amber-500 to-orange-600',
    low: 'from-rose-500 to-red-600',
  };

  const getFamilyLevel = (score) => {
    if (score >= 8) return 'high';
    if (score >= 5) return 'medium';
    return 'low';
  };

  const catConfig = categoryColors[activity.category] || categoryColors['Adventure'];
  const CategoryIcon = catConfig.icon;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/98 backdrop-blur-xl overflow-auto">
      <div className="min-h-full pb-24">
        {/* Header Image */}
        <div className={`relative h-56 bg-gradient-to-br ${catConfig.bg.replace('from-', 'from-').replace('to-', 'to-')}/30`}>
          <div
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-500"
            style={{ backgroundImage: `url(${activity.images[activeImageIndex]?.url})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-stone-950/80 backdrop-blur rounded-full text-stone-400 hover:text-white z-10"
          >
            <X size={20} />
          </button>

          {/* Image Dots */}
          {activity.images.length > 1 && (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-2">
              {activity.images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImageIndex(i)}
                  className={`w-2 h-2 rounded-full transition-colors ${i === activeImageIndex ? 'bg-purple-400' : 'bg-stone-600'}`}
                />
              ))}
            </div>
          )}

          {/* Activity Name */}
          <div className="absolute bottom-4 left-5 right-5">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              {activity.featured && (
                <span className={`px-2 py-0.5 bg-gradient-to-r ${catConfig.bg} rounded-full text-[9px] font-bold text-white uppercase`}>
                  Must Do
                </span>
              )}
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${catConfig.badge} uppercase flex items-center gap-1`}>
                <CategoryIcon size={10} />
                {activity.category}
              </span>
              {activity.bookingRequired && (
                <span className="px-2 py-0.5 bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-full text-[9px] font-bold uppercase">
                  Booking Required
                </span>
              )}
            </div>
            <h2 className="text-2xl font-bold text-amber-50">{activity.name}</h2>
            <p className="text-stone-400 text-sm flex items-center gap-1 mt-1">
              <MapPin size={12} />
              {activity.address}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="px-5 py-6 space-y-5">
          {/* Quick Actions */}
          <div className="flex gap-3">
            {activity.website ? (
              <a
                href={activity.website}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r ${catConfig.bg} rounded-2xl text-white font-semibold`}
              >
                <ExternalLink size={18} />
                {activity.bookingRequired ? 'Book Now' : 'Visit Website'}
              </a>
            ) : (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${activity.lat},${activity.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r ${catConfig.bg} rounded-2xl text-white font-semibold`}
              >
                <Navigation size={18} />
                Get Directions
              </a>
            )}
            <a
              href={`tel:${activity.phone}`}
              className="p-3 bg-stone-800 rounded-2xl text-stone-400 hover:text-white"
            >
              <Phone size={20} />
            </a>
            <button
              onClick={handleToggleFavorite}
              className={`p-3 bg-stone-800 rounded-2xl transition-all duration-200 ${
                heartAnimating ? 'scale-125' : 'scale-100'
              } ${isCurrentlyFavorited ? 'text-rose-500' : 'text-stone-400 hover:text-rose-400'}`}
            >
              <Heart size={20} fill={isCurrentlyFavorited ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Family Favorites Indicator */}
          {usersWhoFavorited.length > 0 && (
            <div className="flex items-center gap-2 bg-stone-900/60 rounded-xl px-3 py-2">
              <div className="flex -space-x-1">
                {usersWhoFavorited.slice(0, 5).map((user) => (
                  <div
                    key={user.id}
                    className="w-5 h-5 rounded-full border-2 border-stone-900 flex items-center justify-center"
                    style={{ backgroundColor: user.color }}
                    title={user.name}
                  >
                    <span className="text-[8px] font-bold text-white">{user.initials || user.name[0]}</span>
                  </div>
                ))}
              </div>
              <span className="text-stone-400 text-xs">
                {usersWhoFavorited.length === 1
                  ? `${usersWhoFavorited[0].name} loves this`
                  : `${usersWhoFavorited.length} family members love this`}
              </span>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Duration</p>
              <p className="text-lg font-bold text-purple-400">{activity.duration}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Price</p>
              <p className="text-lg font-bold text-amber-400">{activity.price}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Family</p>
              <p className={`text-lg font-bold bg-gradient-to-r ${familyColors[getFamilyLevel(activity.familyFriendly)]} bg-clip-text text-transparent`}>
                {activity.familyFriendly}/10
              </p>
            </div>
          </div>

          {/* Price Detail */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <p className="text-stone-500 text-[10px] uppercase mb-1">Pricing Details</p>
            <p className="text-amber-400 font-semibold">{activity.priceDetail}</p>
          </div>

          {/* Booking Alert */}
          {activity.bookingRequired && (
            <div className="bg-rose-900/30 border border-rose-700/50 rounded-2xl p-4 flex items-start gap-3">
              <AlertTriangle size={20} className="text-rose-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-rose-400 font-semibold text-sm">Advance Booking Required</h4>
                <p className="text-rose-200/80 text-sm">Reserve online or by phone to guarantee your spot, especially during December holidays.</p>
              </div>
            </div>
          )}

          {/* Why It's Worth It */}
          <div className={`bg-gradient-to-br ${catConfig.bg.replace('from-', 'from-').replace('to-', 'to-')}/20 rounded-2xl p-4 border border-purple-700/30`}>
            <div className="flex items-center gap-2 mb-2">
              <Star size={16} className="text-purple-400" />
              <h4 className="text-purple-400 text-xs font-semibold uppercase tracking-wider">Why It's Worth It</h4>
            </div>
            <p className="text-purple-100 text-sm">{activity.why}</p>
          </div>

          {/* December Tips */}
          <div className="bg-gradient-to-br from-amber-900/30 to-orange-900/20 rounded-2xl p-4 border border-amber-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Calendar size={16} className="text-amber-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">December Tips</h4>
            </div>
            <p className="text-amber-100 text-sm">{activity.decemberTip}</p>
          </div>

          {/* Best Time to Visit */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock size={16} className="text-purple-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Best Time to Visit</h4>
            </div>
            <p className="text-amber-50 font-semibold">{activity.bestTime}</p>
          </div>

          {/* Hours of Operation */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Building2 size={16} className="text-stone-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Hours</h4>
            </div>
            <p className="text-stone-300 text-sm">{activity.hours}</p>
          </div>

          {/* Insider Tip */}
          <div className="bg-gradient-to-br from-violet-900/30 to-purple-900/20 rounded-2xl p-4 border border-violet-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={16} className="text-violet-400" />
              <h4 className="text-violet-400 text-xs font-semibold uppercase tracking-wider">Insider Tip</h4>
            </div>
            <p className="text-violet-100 text-sm">{activity.insiderTip}</p>
          </div>

          {/* Get Directions */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Navigation size={16} className="text-teal-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Getting There</h4>
            </div>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${activity.lat},${activity.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-400 hover:text-teal-300 font-medium text-sm flex items-center gap-2"
            >
              <MapPin size={14} />
              Open in Google Maps
              <ChevronRight size={14} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

const DayTripDetailModal = ({ trip, onClose }) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [heartAnimating, setHeartAnimating] = useState(false);
  const { activeUserId, toggleFavorite, isFavorited, getUsersWhoFavorited } = useFavorites();
  const { showToast } = useToast();
  const { t } = useLanguage();

  if (!trip) return null;

  const isCurrentlyFavorited = isFavorited(activeUserId, 'daytrips', trip.id);
  const usersWhoFavorited = getUsersWhoFavorited('daytrips', trip.id);

  const handleToggleFavorite = () => {
    setHeartAnimating(true);
    toggleFavorite(activeUserId, 'daytrips', trip.id);
    showToast(
      isCurrentlyFavorited ? 'Removed from favorites' : '✓ Added to favorites',
      isCurrentlyFavorited ? 'info' : 'success'
    );
    setTimeout(() => setHeartAnimating(false), 300);
  };

  const typeColors = {
    'National Park': { bg: 'from-emerald-500 to-green-600', badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    'State Park': { bg: 'from-teal-500 to-cyan-600', badge: 'bg-teal-500/20 text-teal-400 border-teal-500/30' },
    'Quirky Desert': { bg: 'from-amber-500 to-orange-600', badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
    'Mountain Village': { bg: 'from-sky-500 to-blue-600', badge: 'bg-sky-500/20 text-sky-400 border-sky-500/30' },
    'Mountain Resort': { bg: 'from-blue-500 to-indigo-600', badge: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
    'Beach & City': { bg: 'from-cyan-500 to-teal-600', badge: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
    'Wine Region': { bg: 'from-purple-500 to-pink-600', badge: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
    'Historic/Music': { bg: 'from-rose-500 to-pink-600', badge: 'bg-rose-500/20 text-rose-400 border-rose-500/30' },
    'Educational': { bg: 'from-violet-500 to-purple-600', badge: 'bg-violet-500/20 text-violet-400 border-violet-500/30' },
    'Wellness/Unusual': { bg: 'from-fuchsia-500 to-purple-600', badge: 'bg-fuchsia-500/20 text-fuchsia-400 border-fuchsia-500/30' },
  };

  const familyColors = {
    high: 'from-emerald-500 to-green-600',
    medium: 'from-amber-500 to-orange-600',
    low: 'from-rose-500 to-red-600',
  };

  const getFamilyLevel = (score) => {
    if (score >= 8) return 'high';
    if (score >= 5) return 'medium';
    return 'low';
  };

  const typeConfig = typeColors[trip.type] || typeColors['National Park'];

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/98 backdrop-blur-xl overflow-auto">
      <div className="min-h-full pb-24">
        {/* Header Image */}
        <div className={`relative h-56 bg-gradient-to-br ${typeConfig.bg}/30`}>
          <div
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-500"
            style={{ backgroundImage: `url(${trip.images[activeImageIndex]?.url})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-stone-950/80 backdrop-blur rounded-full text-stone-400 hover:text-white z-10"
          >
            <X size={20} />
          </button>

          {/* Image Dots */}
          {trip.images.length > 1 && (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-2">
              {trip.images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImageIndex(i)}
                  className={`w-2 h-2 rounded-full transition-colors ${i === activeImageIndex ? 'bg-cyan-400' : 'bg-stone-600'}`}
                />
              ))}
            </div>
          )}

          {/* Trip Name */}
          <div className="absolute bottom-4 left-5 right-5">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              {trip.featured && (
                <span className={`px-2 py-0.5 bg-gradient-to-r ${typeConfig.bg} rounded-full text-[9px] font-bold text-white uppercase`}>
                  Top Pick
                </span>
              )}
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${typeConfig.badge} uppercase`}>
                {trip.type}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-amber-50">{trip.name}</h2>
            <p className="text-stone-400 text-sm flex items-center gap-2 mt-1">
              <Car size={12} />
              {trip.distance} · {trip.driveTime} drive
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="px-5 py-6 space-y-5">
          {/* Quick Actions */}
          <div className="flex gap-3">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${trip.lat},${trip.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r ${typeConfig.bg} rounded-2xl text-white font-semibold`}
            >
              <Navigation size={18} />
              Get Directions
            </a>
            {trip.phone && trip.phone !== "N/A" && (
              <a
                href={`tel:${trip.phone}`}
                className="p-3 bg-stone-800 rounded-2xl text-stone-400 hover:text-white"
              >
                <Phone size={20} />
              </a>
            )}
            {trip.website && (
              <a
                href={trip.website}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-stone-800 rounded-2xl text-stone-400 hover:text-white"
              >
                <ExternalLink size={20} />
              </a>
            )}
            <button
              onClick={handleToggleFavorite}
              className={`p-3 bg-stone-800 rounded-2xl transition-all duration-200 ${
                heartAnimating ? 'scale-125' : 'scale-100'
              } ${isCurrentlyFavorited ? 'text-rose-500' : 'text-stone-400 hover:text-rose-400'}`}
            >
              <Heart size={20} fill={isCurrentlyFavorited ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Family Favorites Indicator */}
          {usersWhoFavorited.length > 0 && (
            <div className="flex items-center gap-2 bg-stone-900/60 rounded-xl px-3 py-2">
              <div className="flex -space-x-1">
                {usersWhoFavorited.slice(0, 5).map((user) => (
                  <div
                    key={user.id}
                    className="w-5 h-5 rounded-full border-2 border-stone-900 flex items-center justify-center"
                    style={{ backgroundColor: user.color }}
                    title={user.name}
                  >
                    <span className="text-[8px] font-bold text-white">{user.initials || user.name[0]}</span>
                  </div>
                ))}
              </div>
              <span className="text-stone-400 text-xs">
                {usersWhoFavorited.length === 1
                  ? `${usersWhoFavorited[0].name} loves this`
                  : `${usersWhoFavorited.length} family members love this`}
              </span>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Distance</p>
              <p className="text-lg font-bold text-cyan-400">{trip.distance}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Drive Time</p>
              <p className="text-lg font-bold text-amber-50">{trip.driveTime}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3 text-center">
              <p className="text-stone-500 text-[10px] uppercase">Family</p>
              <p className={`text-lg font-bold bg-gradient-to-r ${familyColors[getFamilyLevel(trip.familyFriendly)]} bg-clip-text text-transparent`}>
                {trip.familyFriendly}/10
              </p>
            </div>
          </div>

          {/* Price & Difficulty */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-stone-900/60 rounded-2xl p-3">
              <p className="text-stone-500 text-[10px] uppercase mb-1">Price</p>
              <p className="text-amber-400 font-bold">{trip.priceDetail}</p>
            </div>
            <div className="bg-stone-900/60 rounded-2xl p-3">
              <p className="text-stone-500 text-[10px] uppercase mb-1">Difficulty</p>
              <p className="text-amber-50 font-semibold">{trip.difficulty}</p>
            </div>
          </div>

          {/* Best For */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <p className="text-stone-500 text-[10px] uppercase mb-2">Best For</p>
            <div className="flex flex-wrap gap-2">
              {trip.bestFor.map((tag, i) => (
                <span key={i} className={`text-xs px-3 py-1 rounded-full border ${typeConfig.badge}`}>
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Why It's Worth It */}
          <div className={`bg-gradient-to-br ${typeConfig.bg}/20 rounded-2xl p-4 border border-cyan-700/30`}>
            <div className="flex items-center gap-2 mb-2">
              <Star size={16} className="text-cyan-400" />
              <h4 className="text-cyan-400 text-xs font-semibold uppercase tracking-wider">Why It's Worth It</h4>
            </div>
            <p className="text-cyan-100 text-sm">{trip.why}</p>
          </div>

          {/* December Perks */}
          <div className="bg-gradient-to-br from-amber-900/30 to-orange-900/20 rounded-2xl p-4 border border-amber-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Calendar size={16} className="text-amber-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">December Perks</h4>
            </div>
            <p className="text-amber-100 text-sm">{trip.decemberPerks}</p>
          </div>

          {/* Must See */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Camera size={16} className="text-teal-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Must See</h4>
            </div>
            <div className="space-y-3">
              {trip.mustSee.map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-teal-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-teal-400 text-xs font-bold">{i + 1}</span>
                  </div>
                  <div>
                    <p className="text-amber-50 font-medium">{item.name}</p>
                    <p className="text-stone-400 text-sm">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Best Time */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock size={16} className="text-purple-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Best Time</h4>
            </div>
            <p className="text-amber-50 font-semibold">{trip.bestTime}</p>
          </div>

          {/* What to Bring */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Backpack size={16} className="text-orange-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">What to Bring</h4>
            </div>
            <ul className="space-y-1">
              {trip.whatToBring.map((item, i) => (
                <li key={i} className="text-stone-300 text-sm flex items-start gap-2">
                  <Check size={14} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Driving Info */}
          <div className="bg-gradient-to-br from-sky-900/30 to-blue-900/20 rounded-2xl p-4 border border-sky-700/30">
            <div className="flex items-center gap-2 mb-3">
              <Car size={16} className="text-sky-400" />
              <h4 className="text-sky-400 text-xs font-semibold uppercase tracking-wider">Driving Info</h4>
            </div>
            <div className="space-y-2 text-sm">
              <p className="text-stone-300"><span className="text-sky-300 font-medium">Route:</span> {trip.entranceRoute}</p>
              <p className="text-stone-300"><span className="text-sky-300 font-medium">Gas:</span> {trip.gasStations}</p>
            </div>
          </div>

          {/* Hours */}
          <div className="bg-stone-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Building2 size={16} className="text-stone-400" />
              <h4 className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Hours</h4>
            </div>
            <p className="text-stone-300 text-sm">{trip.hours}</p>
          </div>

          {/* Insider Tip */}
          <div className="bg-gradient-to-br from-violet-900/30 to-purple-900/20 rounded-2xl p-4 border border-violet-700/30">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={16} className="text-violet-400" />
              <h4 className="text-violet-400 text-xs font-semibold uppercase tracking-wider">Insider Tip</h4>
            </div>
            <p className="text-violet-100 text-sm">{trip.insiderTip}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== PAGES ====================

// Packing List Data
const PACKING_LIST = {
  golf: [
    { item: "Golf clubs (or plan to rent)", essential: true },
    { item: "Golf shoes", essential: true },
    { item: "Golf gloves (2-3)", essential: true },
    { item: "Golf balls (sleeve per round)", essential: true },
    { item: "Tees & ball markers", essential: false },
    { item: "Rangefinder/GPS", essential: false },
    { item: "Golf towel", essential: false },
  ],
  clothing: [
    { item: "Lightweight layers (temps vary 50-75°F)", essential: true },
    { item: "Light jacket or sweater for evenings", essential: true },
    { item: "Shorts and golf polos", essential: true },
    { item: "Comfortable walking shoes", essential: true },
    { item: "Swimsuit", essential: true },
    { item: "Hat/visor for sun", essential: true },
    { item: "Long pants for cooler evenings", essential: false },
    { item: "Sandals/flip flops", essential: false },
  ],
  sun: [
    { item: "Sunscreen SPF 30+", essential: true },
    { item: "Sunglasses (polarized ideal)", essential: true },
    { item: "Lip balm with SPF", essential: false },
    { item: "Aloe vera gel (just in case)", essential: false },
  ],
  health: [
    { item: "Prescriptions & medications", essential: true },
    { item: "First aid basics", essential: false },
    { item: "Hand sanitizer", essential: false },
    { item: "Reusable water bottle", essential: true },
  ],
  tech: [
    { item: "Phone chargers", essential: true },
    { item: "Camera", essential: false },
    { item: "Portable battery pack", essential: false },
    { item: "Headphones", essential: false },
  ],
  documents: [
    { item: "ID/Driver's license", essential: true },
    { item: "Insurance cards", essential: true },
    { item: "Reservation confirmations", essential: true },
    { item: "Tee time confirmations", essential: true },
  ],
};

const HomePage = ({ setActiveTab, setDetailItem }) => {
  const { t, language } = useLanguage();
  const featuredCourse = GOLF_COURSES.find(c => c.id === 5); // Escena
  const [homeTab, setHomeTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchRef = useRef(null);
  const [packingChecked, setPackingChecked] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('palm-springs-packing') || '{}');
    } catch {
      return {};
    }
  });
  const { activeUserId, setActiveUserId, activeUser, familyMembers, getActiveFavoritesByType, getActiveFavoritesCount } = useFavorites();
  const favoritesByType = getActiveFavoritesByType();
  const totalFavorites = getActiveFavoritesCount();

  // Global search function for all content
  const getSearchResults = useCallback(() => {
    if (!searchQuery.trim()) return [];
    const results = [];

    // Search golf courses
    GOLF_COURSES.forEach(course => {
      const searchableText = [course.name, course.type, course.difficulty, course.vibe, course.address].filter(Boolean).join(' ');
      if (fuzzyMatch(searchableText, searchQuery)) {
        results.push({ type: 'golf', item: course, icon: '🏌️', tab: 'golf' });
      }
    });

    // Search restaurants
    Object.values(RESTAURANTS).flat().forEach(restaurant => {
      const searchableText = [restaurant.name, restaurant.neighborhood, restaurant.why, ...(restaurant.tags || [])].filter(Boolean).join(' ');
      if (fuzzyMatch(searchableText, searchQuery)) {
        results.push({ type: 'restaurant', item: restaurant, icon: '🍽️', tab: 'food' });
      }
    });

    // Search pickleball venues
    PICKLEBALL_VENUES.forEach(venue => {
      const searchableText = [venue.name, venue.subtitle, venue.neighborhood, venue.vibe].filter(Boolean).join(' ');
      if (fuzzyMatch(searchableText, searchQuery)) {
        results.push({ type: 'pickleball', item: venue, icon: '🎾', tab: 'pickleball' });
      }
    });

    // Search hiking trails
    HIKING_TRAILS.forEach(trail => {
      const searchableText = [trail.name, trail.location, trail.difficulty, trail.why].filter(Boolean).join(' ');
      if (fuzzyMatch(searchableText, searchQuery)) {
        results.push({ type: 'hiking', item: trail, icon: '🥾', tab: 'explore' });
      }
    });

    // Search activities
    ACTIVITIES.forEach(activity => {
      const searchableText = [activity.name, activity.category, activity.why].filter(Boolean).join(' ');
      if (fuzzyMatch(searchableText, searchQuery)) {
        results.push({ type: 'activity', item: activity, icon: '🎯', tab: 'explore' });
      }
    });

    // Search day trips
    DAY_TRIPS.forEach(trip => {
      const searchableText = [trip.name, trip.type, trip.why, ...(trip.bestFor || [])].filter(Boolean).join(' ');
      if (fuzzyMatch(searchableText, searchQuery)) {
        results.push({ type: 'daytrip', item: trip, icon: '🚗', tab: 'explore' });
      }
    });

    return results.slice(0, 10); // Limit to 10 results
  }, [searchQuery]);

  const searchResults = getSearchResults();

  // Handle search result click
  const handleResultClick = (result) => {
    setActiveTab(result.tab);
    setShowSearchResults(false);
    setSearchQuery('');
  };

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Save packing list to localStorage
  const togglePackingItem = (category, item) => {
    const key = `${category}-${item}`;
    const newChecked = { ...packingChecked, [key]: !packingChecked[key] };
    setPackingChecked(newChecked);
    try {
      localStorage.setItem('palm-springs-packing', JSON.stringify(newChecked));
    } catch {}
  };

  // Calculate packing progress
  const getTotalItems = () => Object.values(PACKING_LIST).flat().length;
  const getCheckedItems = () => Object.values(packingChecked).filter(Boolean).length;
  const getProgress = () => Math.round((getCheckedItems() / getTotalItems()) * 100);

  return (
    <div className="min-h-screen bg-stone-950 pb-24">
      {/* Hero */}
      <div className="relative h-56 bg-gradient-to-b from-amber-900/40 via-orange-900/20 to-stone-950 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-transparent to-transparent" />
        <div className="relative z-10 h-full flex flex-col justify-end px-6 pb-6 pt-12">
          <div className="flex items-center gap-2 mb-1">
            <Sun size={16} className="text-amber-400" />
            <WeatherCard compact />
          </div>
          <h1 className="text-3xl font-bold text-amber-50 tracking-tight">{t('home.title')}</h1>
          <p className="text-amber-400/80 text-sm font-medium">{t('home.december2025')} · {t('home.subtitle')}</p>
        </div>
      </div>

      <div className="px-5 -mt-4 relative z-20 space-y-5">
        {/* Tab Navigation */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {[
            { id: 'overview', labelKey: 'home.tabs.overview', icon: Home },
            { id: 'weather', labelKey: 'home.tabs.weatherGuide', icon: Sun },
            { id: 'packing', labelKey: 'home.tabs.packingList', icon: Backpack },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setHomeTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  homeTab === tab.id
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'bg-stone-800/50 text-stone-400 border border-stone-700/50'
                }`}
              >
                <Icon size={16} />
                {t(tab.labelKey)}
                {tab.id === 'packing' && getProgress() > 0 && (
                  <span className="ml-1 text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full">
                    {getProgress()}%
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Global Search Bar */}
        <div ref={searchRef} className="relative">
          <div className="relative">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchResults(e.target.value.length > 0);
              }}
              onFocus={() => searchQuery && setShowSearchResults(true)}
              placeholder={t('common.searchPlaceholder')}
              className="w-full pl-10 pr-10 py-3 bg-stone-900/80 border border-stone-700/60 rounded-xl text-amber-50 placeholder-stone-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-600/50 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => { setSearchQuery(''); setShowSearchResults(false); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-amber-400 transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Search Results Dropdown */}
          {showSearchResults && searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-stone-900 border border-stone-700/60 rounded-xl shadow-xl z-50 max-h-80 overflow-y-auto">
              {searchResults.map((result, idx) => (
                <button
                  key={`${result.type}-${result.item.id || idx}`}
                  onClick={() => handleResultClick(result)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-stone-800/70 transition-colors text-left border-b border-stone-800/50 last:border-0"
                >
                  <span className="text-xl">{result.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-amber-50 text-sm font-medium truncate">{result.item.name}</p>
                    <p className="text-stone-500 text-xs capitalize">{result.type}</p>
                  </div>
                  <ChevronRight size={16} className="text-stone-500" />
                </button>
              ))}
            </div>
          )}

          {/* No Results */}
          {showSearchResults && searchQuery && searchResults.length === 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-stone-900 border border-stone-700/60 rounded-xl shadow-xl z-50 p-4 text-center">
              <p className="text-stone-400 text-sm">No results found for "{searchQuery}"</p>
            </div>
          )}
        </div>

        {/* Overview Tab */}
        {homeTab === 'overview' && (
          <>
            {/* User Selector & Favorites Summary */}
            {activeUser && (
            <div className="bg-gradient-to-br from-stone-900 to-stone-900/80 rounded-2xl p-4 border border-stone-800/50">
              {/* User Selector */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: activeUser.color }}
                  >
                    <span className="text-sm font-bold text-white">{activeUser.initials}</span>
                  </div>
                  <div>
                    <p className="text-amber-50 font-semibold text-sm">{activeUser.name}</p>
                    <p className="text-stone-500 text-xs">{t('home.sections.tapToSwitch')}</p>
                  </div>
                </div>
              </div>

              {/* Family Members */}
              <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
                {familyMembers.map(member => (
                  <button
                    key={member.id}
                    onClick={() => setActiveUserId(member.id)}
                    className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                      activeUserId === member.id
                        ? 'bg-stone-800 scale-105'
                        : 'hover:bg-stone-800/50'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        activeUserId === member.id ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-stone-900' : ''
                      }`}
                      style={{ backgroundColor: member.color }}
                    >
                      <span className="text-sm font-bold text-white">{member.initials || member.name[0]}</span>
                    </div>
                    <span className="text-[10px] text-stone-400">{member.name}</span>
                  </button>
                ))}
              </div>

              {/* Favorites Summary */}
              <div className="bg-gradient-to-br from-rose-900/30 to-pink-900/20 rounded-xl p-4 border border-rose-700/30">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Heart size={16} className="text-rose-400" fill="currentColor" />
                    <h4 className="text-rose-300 font-semibold text-sm">{t('home.favorites.title')}</h4>
                  </div>
                  <span className="text-rose-400 text-sm font-bold">{totalFavorites} {t('home.favorites.saved')}</span>
                </div>

                {totalFavorites > 0 ? (
                  <div className="grid grid-cols-3 gap-2">
                    {favoritesByType.golf > 0 && (
                      <button
                        onClick={() => setActiveTab('golf')}
                        className="bg-stone-950/50 rounded-lg p-2 text-center hover:bg-stone-950/70 transition-colors"
                      >
                        <span className="text-xl">🏌️</span>
                        <p className="text-rose-300 text-xs font-medium">{favoritesByType.golf} {t('home.favorites.golf')}</p>
                      </button>
                    )}
                    {favoritesByType.restaurants > 0 && (
                      <button
                        onClick={() => setActiveTab('food')}
                        className="bg-stone-950/50 rounded-lg p-2 text-center hover:bg-stone-950/70 transition-colors"
                      >
                        <span className="text-xl">🍽️</span>
                        <p className="text-rose-300 text-xs font-medium">{favoritesByType.restaurants} {t('home.favorites.restaurants')}</p>
                      </button>
                    )}
                    {favoritesByType.pickleball > 0 && (
                      <button
                        onClick={() => setActiveTab('pickleball')}
                        className="bg-stone-950/50 rounded-lg p-2 text-center hover:bg-stone-950/70 transition-colors"
                      >
                        <span className="text-xl">🎾</span>
                        <p className="text-rose-300 text-xs font-medium">{favoritesByType.pickleball} {t('home.favorites.pickleball')}</p>
                      </button>
                    )}
                    {favoritesByType.hiking > 0 && (
                      <button
                        onClick={() => setActiveTab('explore')}
                        className="bg-stone-950/50 rounded-lg p-2 text-center hover:bg-stone-950/70 transition-colors"
                      >
                        <span className="text-xl">🥾</span>
                        <p className="text-rose-300 text-xs font-medium">{favoritesByType.hiking} {t('home.favorites.hikes')}</p>
                      </button>
                    )}
                    {favoritesByType.activities > 0 && (
                      <button
                        onClick={() => setActiveTab('explore')}
                        className="bg-stone-950/50 rounded-lg p-2 text-center hover:bg-stone-950/70 transition-colors"
                      >
                        <span className="text-xl">🎭</span>
                        <p className="text-rose-300 text-xs font-medium">{favoritesByType.activities} {t('home.favorites.activities')}</p>
                      </button>
                    )}
                    {favoritesByType.daytrips > 0 && (
                      <button
                        onClick={() => setActiveTab('explore')}
                        className="bg-stone-950/50 rounded-lg p-2 text-center hover:bg-stone-950/70 transition-colors"
                      >
                        <span className="text-xl">🚗</span>
                        <p className="text-rose-300 text-xs font-medium">{favoritesByType.daytrips} {t('home.favorites.trips')}</p>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-2">
                    <p className="text-stone-400 text-sm">{t('favorites.noFavorites.title')}</p>
                    <p className="text-stone-500 text-xs mt-1">{t('favorites.noFavorites.subtitle')}</p>
                  </div>
                )}
              </div>
            </div>
            )}

            <WeatherCard />

            {/* Accommodation Info */}
            <AccommodationCard />

            {/* Golf Quick Access */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-amber-50 font-bold text-lg">{t('home.sections.todaysPick')}</h2>
                <button onClick={() => setActiveTab('golf')} className="text-teal-400 text-sm font-medium">
                  {t('home.sections.allCourses')} →
                </button>
              </div>
              <GolfCard
                course={featuredCourse}
                onSelect={(c) => setDetailItem({ item: c, type: 'golf' })}
              />
            </div>

            {/* December Golf Tips */}
            <div className="bg-gradient-to-r from-teal-900/30 to-emerald-900/20 rounded-2xl p-4 border border-teal-700/30">
              <h3 className="text-teal-400 text-xs font-semibold uppercase tracking-wider mb-2">{t('golf.proTips.title')}</h3>
              <ul className="space-y-1 text-stone-300 text-sm">
                <li>• {t('golf.proTips.tip1')}</li>
                <li>• {t('golf.proTips.tip2')}</li>
                <li>• {t('golf.proTips.tip3')}</li>
                <li>• {t('golf.proTips.tip4')}</li>
              </ul>
            </div>
          </>
        )}

        {/* Weather Guide Tab */}
        {homeTab === 'weather' && (
          <>
            <WeatherCard />

            {/* December Weather Overview */}
            <div className="bg-gradient-to-br from-sky-900/30 to-blue-900/20 rounded-3xl p-5 border border-sky-700/30">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-sky-500/20 rounded-xl">
                  <Calendar size={20} className="text-sky-400" />
                </div>
                <h2 className="text-sky-50 font-bold text-lg">{t('home.weatherGuide.title')}</h2>
              </div>

              <div className="space-y-4">
                {/* Temperature Range */}
                <div className="bg-stone-900/50 rounded-xl p-4">
                  <h3 className="text-amber-400 font-semibold text-sm mb-3">{t('home.weatherGuide.typical')}</h3>
                  <div className="flex items-center justify-between">
                    <div className="text-center">
                      <p className="text-3xl font-light text-amber-50">70°</p>
                      <p className="text-stone-500 text-xs">{t('home.weatherGuide.highs')}</p>
                    </div>
                    <div className="flex-1 mx-4 h-2 bg-gradient-to-r from-blue-500 via-amber-500 to-orange-500 rounded-full"></div>
                    <div className="text-center">
                      <p className="text-3xl font-light text-blue-300">48°</p>
                      <p className="text-stone-500 text-xs">{t('home.weatherGuide.lows')}</p>
                    </div>
                  </div>
                  <p className="text-stone-400 text-xs mt-3 text-center">
                    {t('home.weatherGuide.overview')}
                  </p>
                </div>

                {/* Daily Pattern */}
                <div className="bg-stone-900/50 rounded-xl p-4">
                  <h3 className="text-amber-400 font-semibold text-sm mb-3">Daily Weather Pattern</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-16 text-xs text-stone-500">6-9 AM</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Moon size={14} className="text-blue-400" />
                          <span className="text-stone-300 text-sm">Cool & calm (48-55°F)</span>
                        </div>
                        <p className="text-stone-500 text-xs ml-6">Layer up for early tee times</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-16 text-xs text-stone-500">10 AM-2 PM</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Sun size={14} className="text-amber-400" />
                          <span className="text-stone-300 text-sm">Warm & sunny (65-72°F)</span>
                        </div>
                        <p className="text-stone-500 text-xs ml-6">Peak comfortable hours</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-16 text-xs text-stone-500">2-5 PM</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Wind size={14} className="text-teal-400" />
                          <span className="text-stone-300 text-sm">Breezy afternoon (68-70°F)</span>
                        </div>
                        <p className="text-stone-500 text-xs ml-6">Winds pick up 5-15 mph from NW</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-16 text-xs text-stone-500">5-9 PM</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Sunset size={14} className="text-rose-400" />
                          <span className="text-stone-300 text-sm">Cool evening (55-60°F)</span>
                        </div>
                        <p className="text-stone-500 text-xs ml-6">Sunset ~4:45 PM, bring a jacket</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* What to Expect */}
                <div className="bg-stone-900/50 rounded-xl p-4">
                  <h3 className="text-amber-400 font-semibold text-sm mb-3">What to Expect</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="text-center p-3 bg-amber-500/10 rounded-xl">
                      <Sun size={20} className="text-amber-400 mx-auto mb-1" />
                      <p className="text-amber-50 font-bold">26</p>
                      <p className="text-stone-500 text-[10px]">Sunny Days/Month</p>
                    </div>
                    <div className="text-center p-3 bg-blue-500/10 rounded-xl">
                      <Droplets size={20} className="text-blue-400 mx-auto mb-1" />
                      <p className="text-amber-50 font-bold">0.5"</p>
                      <p className="text-stone-500 text-[10px]">Avg Rainfall</p>
                    </div>
                    <div className="text-center p-3 bg-orange-500/10 rounded-xl">
                      <Sun size={20} className="text-orange-400 mx-auto mb-1" />
                      <p className="text-amber-50 font-bold">4-6</p>
                      <p className="text-stone-500 text-[10px]">UV Index (Mod)</p>
                    </div>
                    <div className="text-center p-3 bg-teal-500/10 rounded-xl">
                      <Wind size={20} className="text-teal-400 mx-auto mb-1" />
                      <p className="text-amber-50 font-bold">8 mph</p>
                      <p className="text-stone-500 text-[10px]">Avg Wind</p>
                    </div>
                  </div>
                </div>

                {/* Clothing Tips */}
                <div className="bg-stone-900/50 rounded-xl p-4">
                  <h3 className="text-amber-400 font-semibold text-sm mb-3">What to Wear</h3>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <span className="text-amber-400">☀️</span>
                      <div>
                        <p className="text-stone-300 text-sm font-medium">Daytime</p>
                        <p className="text-stone-500 text-xs">Shorts, polo/t-shirt, hat, sunglasses</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-amber-400">🌙</span>
                      <div>
                        <p className="text-stone-300 text-sm font-medium">Evening</p>
                        <p className="text-stone-500 text-xs">Long pants, light jacket or sweater</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-amber-400">⛳</span>
                      <div>
                        <p className="text-stone-300 text-sm font-medium">Golf</p>
                        <p className="text-stone-500 text-xs">Layers for early AM, short sleeves by 10 AM</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Packing List Tab */}
        {homeTab === 'packing' && (
          <>
            {/* Progress Header */}
            <div className="bg-gradient-to-br from-emerald-900/30 to-teal-900/20 rounded-3xl p-5 border border-emerald-700/30">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-500/20 rounded-xl">
                    <Backpack size={20} className="text-emerald-400" />
                  </div>
                  <div>
                    <h2 className="text-emerald-50 font-bold text-lg">{t('home.packingList.title')}</h2>
                    <p className="text-emerald-400/70 text-sm">{getCheckedItems()} / {getTotalItems()} {t('home.packingList.progress')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-emerald-400">{getProgress()}%</p>
                </div>
              </div>
              <div className="w-full h-2 bg-stone-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
                  style={{ width: `${getProgress()}%` }}
                />
              </div>
              {getProgress() === 100 && (
                <p className="text-emerald-400 text-sm mt-3 text-center font-medium">
                  ✓ {t('home.packingList.complete')}
                </p>
              )}
            </div>

            {/* Packing Categories */}
            <div className="space-y-4">
              {[
                { key: 'golf', labelKey: 'home.packingList.categories.golf', icon: Trophy, color: 'teal' },
                { key: 'clothing', labelKey: 'home.packingList.categories.clothing', icon: ShoppingBag, color: 'purple' },
                { key: 'sun', labelKey: 'home.packingList.categories.sun', icon: Sun, color: 'amber' },
                { key: 'health', labelKey: 'home.packingList.categories.health', icon: Heart, color: 'rose' },
                { key: 'tech', labelKey: 'home.packingList.categories.tech', icon: Zap, color: 'blue' },
                { key: 'documents', labelKey: 'home.packingList.categories.documents', icon: BookOpen, color: 'orange' },
              ].map(category => {
                const Icon = category.icon;
                const items = PACKING_LIST[category.key];
                const checkedCount = items.filter(i => packingChecked[`${category.key}-${i.item}`]).length;
                const isComplete = checkedCount === items.length;

                const colorClasses = {
                  teal: { bg: 'bg-teal-500/10', border: 'border-teal-700/30', icon: 'text-teal-400', badge: 'bg-teal-500/20 text-teal-400' },
                  purple: { bg: 'bg-purple-500/10', border: 'border-purple-700/30', icon: 'text-purple-400', badge: 'bg-purple-500/20 text-purple-400' },
                  amber: { bg: 'bg-amber-500/10', border: 'border-amber-700/30', icon: 'text-amber-400', badge: 'bg-amber-500/20 text-amber-400' },
                  rose: { bg: 'bg-rose-500/10', border: 'border-rose-700/30', icon: 'text-rose-400', badge: 'bg-rose-500/20 text-rose-400' },
                  blue: { bg: 'bg-blue-500/10', border: 'border-blue-700/30', icon: 'text-blue-400', badge: 'bg-blue-500/20 text-blue-400' },
                  orange: { bg: 'bg-orange-500/10', border: 'border-orange-700/30', icon: 'text-orange-400', badge: 'bg-orange-500/20 text-orange-400' },
                };
                const colors = colorClasses[category.color];

                return (
                  <div key={category.key} className={`${colors.bg} rounded-2xl p-4 border ${colors.border}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Icon size={18} className={colors.icon} />
                        <h3 className="text-amber-50 font-semibold">{t(category.labelKey)}</h3>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${colors.badge}`}>
                        {isComplete ? `✓ ${t('home.packingList.complete')}` : `${checkedCount}/${items.length}`}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {items.map((item, i) => {
                        const key = `${category.key}-${item.item}`;
                        const isChecked = packingChecked[key];
                        return (
                          <button
                            key={i}
                            onClick={() => togglePackingItem(category.key, item.item)}
                            className={`w-full flex items-center gap-3 p-2 rounded-xl transition-all ${
                              isChecked
                                ? 'bg-emerald-500/10 border border-emerald-500/30'
                                : 'bg-stone-800/30 border border-stone-700/30 hover:bg-stone-800/50'
                            }`}
                          >
                            <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                              isChecked
                                ? 'bg-emerald-500 border-emerald-500'
                                : 'border-stone-600'
                            }`}>
                              {isChecked && <Check size={14} className="text-white" />}
                            </div>
                            <span className={`flex-1 text-left text-sm ${
                              isChecked ? 'text-stone-500 line-through' : 'text-stone-300'
                            }`}>
                              {item.item}
                            </span>
                            {item.essential && !isChecked && (
                              <span className="text-[9px] px-1.5 py-0.5 bg-rose-500/20 text-rose-400 rounded-full">
                                {t('home.packingList.essential')}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reset Button */}
            <button
              onClick={() => {
                setPackingChecked({});
                localStorage.removeItem('palm-springs-packing');
              }}
              className="w-full py-3 bg-stone-800/50 hover:bg-stone-800/70 border border-stone-700/50 rounded-xl text-stone-400 text-sm font-medium transition-colors"
            >
              Reset Packing List
            </button>
          </>
        )}
      </div>
    </div>
  );
};

const GolfPage = ({ setDetailItem }) => {
  const { golfFilter: filter, setGolfFilter: setFilter, golfFilteredCount, clearGolfFilter, hasActiveGolfFilter } = useFilters();
  const [sortBy, setSortBy] = useState('featured');
  const [dealsExpanded, setDealsExpanded] = useState(true);
  const [strategyTab, setStrategyTab] = useState('save');
  const [calcRounds, setCalcRounds] = useState(3);
  const [calcBudget, setCalcBudget] = useState(300);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const { showToast } = useToast();
  const { t } = useLanguage();
  const { activeUserId, getFavorites, activeUser } = useFavorites();

  // Get user's golf favorites
  const userGolfFavorites = getFavorites(activeUserId, 'golf');

  // Search filter function with fuzzy matching
  const matchesSearch = (course, query) => {
    if (!query) return true;
    // Combine all searchable fields into one string for fuzzy matching
    const searchableText = [
      course.name,
      course.type,
      course.difficulty,
      course.architect,
      course.vibe,
      course.address,
      course.insiderTip,
      ...(course.amenities || [])
    ].filter(Boolean).join(' ');
    return fuzzyMatch(searchableText, query);
  };

  // Clear search handler
  const handleClearSearch = () => {
    showToast(t('toast.searchCleared'), 'info');
  };

  // Filter handler with toast notification
  const handleFilter = (filterId) => {
    setFilter(filterId);
    if (filterId !== 'all') {
      const filterCount = GOLF_COURSES.filter(c => {
        if (filterId === 'easy') return c.difficulty === 'Easy';
        if (filterId === 'moderate') return c.difficulty === 'Moderate';
        if (filterId === 'hard') return c.difficulty === 'Hard';
        if (filterId === 'budget') return c.price === '$';
        if (filterId === 'windproof') return c.windProtection === 'High';
        if (filterId === 'featured') return c.featured;
        return true;
      }).length;
      showToast(t('toast.filterApplied', { count: filterCount, total: GOLF_COURSES.length }), 'info');
    }
  };

  // Clear filters handler
  const handleClearFilters = () => {
    clearGolfFilter();
    showToast(t('toast.filtersCleared'), 'info');
  };

  // Get alternative filter suggestions for empty state
  const getAlternativeFilters = () => {
    const alternatives = [];
    const counts = {
      moderate: GOLF_COURSES.filter(c => c.difficulty === 'Moderate').length,
      budget: GOLF_COURSES.filter(c => c.price === '$').length,
      easy: GOLF_COURSES.filter(c => c.difficulty === 'Easy').length,
      featured: GOLF_COURSES.filter(c => c.featured).length,
    };

    if (filter !== 'moderate' && counts.moderate > 0) {
      alternatives.push({ id: 'moderate', label: 'Moderate difficulty', count: counts.moderate });
    }
    if (filter !== 'budget' && counts.budget > 0) {
      alternatives.push({ id: 'budget', label: 'Budget friendly', count: counts.budget });
    }
    if (filter !== 'easy' && counts.easy > 0) {
      alternatives.push({ id: 'easy', label: 'Easy courses', count: counts.easy });
    }

    return alternatives.slice(0, 2);
  };

  // Value courses data for Deal Finder
  const valueCourses = [
    { id: 17, valueTier: "Scenery Value King", twilightRate: "$45-60", savings: 35, tierColor: "from-sky-500 to-blue-600", tierBg: "bg-sky-500/20 text-sky-400 border-sky-500/30" },
    { id: 11, valueTier: "Best Value", twilightRate: "$40-55", savings: 40, tierColor: "from-emerald-500 to-green-600", tierBg: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
    { id: 16, valueTier: "Hidden Gem", twilightRate: "$45-60", savings: 35, tierColor: "from-purple-500 to-violet-600", tierBg: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
    { id: 12, valueTier: "Best Value", twilightRate: "$50-70", savings: 30, tierColor: "from-emerald-500 to-green-600", tierBg: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
    { id: 18, valueTier: "Hidden Gem", twilightRate: "$50-70", savings: 30, tierColor: "from-purple-500 to-violet-600", tierBg: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
    { id: 5, valueTier: "Tournament Quality", twilightRate: "$60-80", savings: 35, tierColor: "from-amber-500 to-yellow-600", tierBg: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
    { id: 15, valueTier: "Best $/Challenge", twilightRate: "$55-75", savings: 35, tierColor: "from-orange-500 to-red-600", tierBg: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
  ];

  const getValueCourseData = (courseId) => valueCourses.find(v => v.id === courseId);

  // Value Calculator Logic
  const calcRecommendations = () => {
    const perRound = calcBudget / calcRounds;
    if (perRound >= 150) {
      return { courses: ["Desert Willow Firecliff", "Escena", "SilverRock"], avgCost: 160, savings: 80 };
    } else if (perRound >= 100) {
      return { courses: ["Escena (2x)", "Tahquitz Legend", "Eagle Falls"], avgCost: 95, savings: 180 };
    } else if (perRound >= 75) {
      return { courses: ["Tahquitz Legend (2x)", "Mission Lakes", "Citrus Club"], avgCost: 70, savings: 220 };
    }
    return { courses: ["Tahquitz Legend", "Mission Lakes", "Palm Desert CC"], avgCost: 65, savings: 260 };
  };

  let filteredCourses = GOLF_COURSES.filter(c => {
    // First apply search filter
    if (!matchesSearch(c, searchQuery)) return false;
    // Apply favorites filter
    if (showFavoritesOnly && !userGolfFavorites.includes(c.id)) return false;
    // Then apply category filter
    if (filter === 'all') return true;
    if (filter === 'easy') return c.difficulty === 'Easy';
    if (filter === 'moderate') return c.difficulty === 'Moderate';
    if (filter === 'hard') return c.difficulty === 'Hard';
    if (filter === 'budget') return c.price === '$';
    if (filter === 'windproof') return c.windProtection === 'High';
    if (filter === 'featured') return c.featured;
    return true;
  });

  if (sortBy === 'price') {
    filteredCourses = [...filteredCourses].sort((a, b) => a.price.length - b.price.length);
  } else if (sortBy === 'difficulty') {
    const diffOrder = { Easy: 1, Moderate: 2, Hard: 3 };
    filteredCourses = [...filteredCourses].sort((a, b) => diffOrder[a.difficulty] - diffOrder[b.difficulty]);
  }

  const calc = calcRecommendations();

  return (
    <div className="min-h-screen bg-stone-950 pb-24">
      <Header title={t('golf.title')} subtitle={`${GOLF_COURSES.length} ${t('golf.subtitle')}`} />

      <div className="px-5 space-y-5">
        {/* Search Bar */}
        <SearchBar
          placeholder={t('golf.searchPlaceholder')}
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={handleClearSearch}
          resultCount={filteredCourses.length}
          totalCount={GOLF_COURSES.length}
          className="mb-2"
        />

        {/* DECEMBER DEALS STRATEGY SECTION */}
        <div className="bg-gradient-to-br from-emerald-900/40 to-green-900/30 rounded-2xl border border-emerald-600/40 overflow-hidden">
          {/* Header - Always visible */}
          <button
            onClick={() => setDealsExpanded(!dealsExpanded)}
            className="w-full p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/20 rounded-xl">
                <DollarSign size={24} className="text-emerald-400" />
              </div>
              <div className="text-left">
                <h2 className="text-emerald-400 font-bold text-lg">{t('golf.deals.title')}</h2>
                <p className="text-emerald-300/70 text-sm">{t('golf.deals.subtitle')}</p>
              </div>
            </div>
            <ChevronDown size={20} className={`text-emerald-400 transition-transform ${dealsExpanded ? 'rotate-180' : ''}`} />
          </button>

          {dealsExpanded && (
            <div className="px-4 pb-5 space-y-5">
              {/* Quick Value Picks */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-amber-50 font-semibold flex items-center gap-2">
                    <Star size={16} className="text-emerald-400" />
                    {t('golf.deals.quickValuePicks')}
                  </h3>
                  <span className="text-emerald-400 text-xs font-medium">{valueCourses.length} {t('golf.subtitle')}</span>
                </div>
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                  {valueCourses.map(vc => {
                    const course = GOLF_COURSES.find(c => c.id === vc.id);
                    if (!course) return null;
                    return (
                      <button
                        key={vc.id}
                        onClick={() => setDetailItem({ item: course, type: 'golf' })}
                        className="flex-shrink-0 w-44 bg-stone-900/80 rounded-xl p-3 border border-stone-700/50 hover:border-emerald-500/50 transition-all group"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`text-[9px] px-2 py-0.5 rounded-full border font-bold ${vc.tierBg}`}>
                            {vc.valueTier}
                          </span>
                        </div>
                        <h4 className="text-amber-50 font-semibold text-sm truncate group-hover:text-emerald-400 transition-colors">
                          {course.name.split(' - ')[0]}
                        </h4>
                        {course.name.includes(' - ') && (
                          <p className="text-stone-500 text-xs truncate">{course.name.split(' - ')[1]}</p>
                        )}
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-emerald-400 font-bold text-sm">{vc.twilightRate}</span>
                          <span className="text-emerald-500 text-xs font-medium bg-emerald-500/10 px-1.5 py-0.5 rounded">
                            Save ${vc.savings}+
                          </span>
                        </div>
                        <p className="text-stone-500 text-[10px] mt-1">Twilight rate</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Booking Strategies Tabs */}
              <div className="bg-stone-900/60 rounded-xl overflow-hidden">
                <div className="flex border-b border-stone-800">
                  {[
                    { id: 'save', label: 'How to Save 30-60%', icon: TrendingDown },
                    { id: 'times', label: 'Best Times to Book', icon: Calendar },
                    { id: 'reality', label: 'December Reality', icon: AlertTriangle },
                  ].map(tab => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setStrategyTab(tab.id)}
                        className={`flex-1 py-3 px-2 text-xs font-medium transition-colors flex items-center justify-center gap-1 ${
                          strategyTab === tab.id
                            ? 'text-emerald-400 bg-emerald-500/10 border-b-2 border-emerald-400'
                            : 'text-stone-400 hover:text-stone-300'
                        }`}
                      >
                        <Icon size={12} />
                        <span className="hidden sm:inline">{tab.label}</span>
                        <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="p-4">
                  {strategyTab === 'save' && (
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Zap size={12} className="text-emerald-400" />
                        </div>
                        <div>
                          <p className="text-amber-50 font-medium text-sm">GolfNow Hot Deals</p>
                          <p className="text-stone-400 text-xs">Refresh daily, book 1-3 days out OR 7-10 days ahead</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Sunset size={12} className="text-amber-400" />
                        </div>
                        <div>
                          <p className="text-amber-50 font-medium text-sm">Twilight Rates (post 1-2 PM)</p>
                          <p className="text-stone-400 text-xs">Drop 40-50%, finish by dusk (4:45 PM Dec)</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-teal-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Calendar size={12} className="text-teal-400" />
                        </div>
                        <div>
                          <p className="text-amber-50 font-medium text-sm">Mid-week (Mon-Thu)</p>
                          <p className="text-stone-400 text-xs">20-30% cheaper, avoid Dec 24-31 surge</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Target size={12} className="text-purple-400" />
                        </div>
                        <div>
                          <p className="text-amber-50 font-medium text-sm">UnderPar / Golf Moose</p>
                          <p className="text-stone-400 text-xs">Prepaid bundles, 50%+ off pairs</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-rose-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Gem size={12} className="text-rose-400" />
                        </div>
                        <div>
                          <p className="text-amber-50 font-medium text-sm">Resort Concierge</p>
                          <p className="text-stone-400 text-xs">Ask for "local rates" (10% discount)</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {strategyTab === 'times' && (
                    <div className="space-y-3">
                      <div className="bg-stone-800/50 rounded-lg p-3">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-amber-50 font-medium text-sm">Morning Prime</span>
                          <span className="text-amber-400 font-bold">$100-180</span>
                        </div>
                        <p className="text-stone-400 text-xs">Book 2-4 weeks ahead for best selection</p>
                      </div>
                      <div className="bg-stone-800/50 rounded-lg p-3">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-amber-50 font-medium text-sm">Afternoon/Twilight</span>
                          <span className="text-emerald-400 font-bold">$60-140</span>
                        </div>
                        <p className="text-stone-400 text-xs">Book 1-3 days out for Hot Deals</p>
                      </div>
                      <div className="bg-stone-800/50 rounded-lg p-3">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-amber-50 font-medium text-sm">Mid-week</span>
                          <span className="text-teal-400 font-bold">Always cheaper</span>
                        </div>
                        <p className="text-stone-400 text-xs">Mon-Thu saves 20-30% vs weekends</p>
                      </div>
                      <div className="bg-emerald-900/30 rounded-lg p-3 border border-emerald-700/30">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-emerald-400 font-medium text-sm">December Sweet Spot</span>
                          <span className="text-emerald-300 font-bold">Dec 13-22</span>
                        </div>
                        <p className="text-emerald-200/70 text-xs">Pre-holiday surge, best availability</p>
                      </div>
                    </div>
                  )}

                  {strategyTab === 'reality' && (
                    <div className="space-y-3">
                      <div className="flex items-start gap-2">
                        <Check size={14} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                        <p className="text-stone-300 text-sm">Realistic value range: <span className="text-emerald-400 font-semibold">$80-150</span> with planning</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <AlertTriangle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
                        <p className="text-stone-300 text-sm">Sub-$100 primes are <span className="text-amber-400 font-semibold">rare</span> mid-December</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <TrendingDown size={14} className="text-rose-400 flex-shrink-0 mt-0.5" rotate={180} />
                        <p className="text-stone-300 text-sm">Holiday weeks (Dec 24-31) spike <span className="text-rose-400 font-semibold">20-30%</span></p>
                      </div>
                      <div className="flex items-start gap-2">
                        <Check size={14} className="text-teal-400 flex-shrink-0 mt-0.5" />
                        <p className="text-stone-300 text-sm">Ryegrass overseed complete = <span className="text-teal-400 font-semibold">lush conditions</span></p>
                      </div>
                      <div className="flex items-start gap-2">
                        <Sun size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
                        <p className="text-stone-300 text-sm">Weather ideal: <span className="text-amber-400 font-semibold">45-55°F</span> mornings, <span className="text-amber-400 font-semibold">68-75°F</span> afternoons</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Value Calculator */}
              <div className="bg-stone-900/60 rounded-xl p-4">
                <h3 className="text-amber-50 font-semibold mb-3 flex items-center gap-2">
                  <DollarSign size={16} className="text-emerald-400" />
                  Quick Value Calculator
                </h3>
                <div className="flex gap-3 mb-4">
                  <div className="flex-1">
                    <label className="text-stone-400 text-xs mb-1 block">Rounds</label>
                    <select
                      value={calcRounds}
                      onChange={(e) => setCalcRounds(Number(e.target.value))}
                      className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-amber-50 text-sm"
                    >
                      <option value={2}>2 rounds</option>
                      <option value={3}>3 rounds</option>
                      <option value={4}>4 rounds</option>
                      <option value={5}>5 rounds</option>
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="text-stone-400 text-xs mb-1 block">Total Budget</label>
                    <select
                      value={calcBudget}
                      onChange={(e) => setCalcBudget(Number(e.target.value))}
                      className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-amber-50 text-sm"
                    >
                      <option value={200}>$200</option>
                      <option value={300}>$300</option>
                      <option value={400}>$400</option>
                      <option value={500}>$500</option>
                      <option value={600}>$600</option>
                    </select>
                  </div>
                </div>
                <div className="bg-emerald-900/30 rounded-lg p-3 border border-emerald-700/30">
                  <p className="text-emerald-400 font-semibold text-sm mb-1">
                    Play {calcRounds} rounds for ${calcBudget}:
                  </p>
                  <p className="text-emerald-100 text-sm">{calc.courses.join(', ')}</p>
                  <p className="text-emerald-300/70 text-xs mt-2">
                    Avg ${calc.avgCost}/round · Save ${calc.savings} vs premium courses
                  </p>
                </div>
              </div>

              {/* External Booking Links */}
              <div>
                <h3 className="text-amber-50 font-semibold mb-3 flex items-center gap-2">
                  <ExternalLink size={16} className="text-emerald-400" />
                  Book Deals
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href="https://www.golfnow.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-stone-800/80 hover:bg-stone-800 rounded-lg px-3 py-2.5 transition-colors"
                  >
                    <span className="text-lg">⛳</span>
                    <div>
                      <p className="text-amber-50 text-sm font-medium">GolfNow</p>
                      <p className="text-stone-500 text-[10px]">Hot Deals daily</p>
                    </div>
                  </a>
                  <a
                    href="https://www.underpar.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-stone-800/80 hover:bg-stone-800 rounded-lg px-3 py-2.5 transition-colors"
                  >
                    <span className="text-lg">🎫</span>
                    <div>
                      <p className="text-amber-50 text-sm font-medium">UnderPar</p>
                      <p className="text-stone-500 text-[10px]">Bundle deals</p>
                    </div>
                  </a>
                  <a
                    href="https://www.golfmoose.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-stone-800/80 hover:bg-stone-800 rounded-lg px-3 py-2.5 transition-colors"
                  >
                    <span className="text-lg">🦌</span>
                    <div>
                      <p className="text-amber-50 text-sm font-medium">Golf Moose</p>
                      <p className="text-stone-500 text-[10px]">Prepaid 50%+ off</p>
                    </div>
                  </a>
                  <a
                    href="https://www.teeoff.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-stone-800/80 hover:bg-stone-800 rounded-lg px-3 py-2.5 transition-colors"
                  >
                    <span className="text-lg">🏌️</span>
                    <div>
                      <p className="text-amber-50 text-sm font-medium">TeeOff</p>
                      <p className="text-stone-500 text-[10px]">Backup option</p>
                    </div>
                  </a>
                </div>
              </div>

              {/* Browse Value Courses CTA */}
              <button
                onClick={() => handleFilter('budget')}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-green-500 rounded-xl text-white font-semibold flex items-center justify-center gap-2 hover:from-emerald-600 hover:to-green-600 transition-all"
              >
                Browse All Value Courses
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="space-y-3">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {/* Favorites Filter */}
            <button
              onClick={() => {
                setShowFavoritesOnly(!showFavoritesOnly);
                if (!showFavoritesOnly) {
                  showToast(t('toast.showingFavorites', { count: userGolfFavorites.length }), 'info');
                }
              }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                showFavoritesOnly
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 scale-105 shadow-lg shadow-rose-500/20'
                  : 'bg-stone-800/50 text-stone-400 border border-stone-700/50 hover:bg-stone-800/70 hover:text-stone-300'
              }`}
            >
              <Heart size={14} fill={showFavoritesOnly ? 'currentColor' : 'none'} />
              {t('golf.filters.myFavorites')} {userGolfFavorites.length > 0 && `(${userGolfFavorites.length})`}
            </button>

            {[
              { id: 'all', labelKey: 'golf.filters.all' },
              { id: 'featured', labelKey: 'golf.filters.featured' },
              { id: 'easy', labelKey: 'golf.filters.easy' },
              { id: 'moderate', labelKey: 'golf.filters.moderate' },
              { id: 'hard', labelKey: 'golf.filters.hard' },
              { id: 'budget', labelKey: 'golf.filters.budget' },
              { id: 'windproof', labelKey: 'golf.filters.windProtected' },
            ].map(f => (
              <button
                key={f.id}
                onClick={() => handleFilter(f.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  filter === f.id
                    ? 'bg-teal-500/20 text-teal-400 border border-teal-500/40 scale-105 shadow-lg shadow-teal-500/20'
                    : 'bg-stone-800/50 text-stone-400 border border-stone-700/50 hover:bg-stone-800/70 hover:text-stone-300'
                }`}
              >
                {filter === f.id && f.id !== 'all' && (
                  <Check size={14} className="text-teal-400" />
                )}
                {t(f.labelKey)}
              </button>
            ))}
          </div>

          {/* Active Filter Summary */}
          {hasActiveGolfFilter && (
            <div className="flex items-center justify-between py-2 px-1">
              <span className="text-amber-400 text-sm font-medium">
                {t('golf.showing', { count: golfFilteredCount, total: GOLF_COURSES.length })}
              </span>
              <button
                onClick={handleClearFilters}
                className="flex items-center gap-1 text-rose-400 hover:text-rose-300 text-sm font-medium transition-colors"
              >
                {t('golf.clearFilters')}
                <X size={14} />
              </button>
            </div>
          )}
        </div>

        {/* Pro Tips */}
        <div className="bg-gradient-to-r from-teal-900/30 to-emerald-900/20 rounded-2xl p-4 border border-teal-700/30">
          <h3 className="text-teal-400 text-xs font-semibold uppercase tracking-wider mb-2">{t('golf.proTips.title')}</h3>
          <ul className="space-y-1 text-stone-300 text-sm">
            <li>• {t('golf.proTips.tip1')}</li>
            <li>• {t('golf.proTips.tip2')}</li>
            <li>• {t('golf.proTips.tip3')}</li>
            <li>• {t('golf.proTips.tip4')}</li>
          </ul>
        </div>

        {/* Course Count / Empty State */}
        {filteredCourses.length === 0 ? (
          showFavoritesOnly ? (
            <div className="bg-gradient-to-br from-rose-900/30 to-pink-900/20 rounded-2xl p-6 border border-rose-700/30 text-center">
              <div className="w-12 h-12 bg-rose-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Heart size={24} className="text-rose-400" />
              </div>
              <h3 className="text-amber-50 font-bold text-lg mb-2">{t('favorites.noFavorites.title')}</h3>
              <p className="text-stone-400 text-sm mb-4">
                {t('favorites.noFavorites.subtitle')}
              </p>
              <button
                onClick={() => setShowFavoritesOnly(false)}
                className="w-full py-2.5 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 rounded-xl text-rose-400 font-medium text-sm transition-colors"
              >
                {t('golf.filters.all')}
              </button>
            </div>
          ) : (
            <div className="bg-gradient-to-br from-rose-900/30 to-orange-900/20 rounded-2xl p-6 border border-rose-700/30 text-center">
              <div className="w-12 h-12 bg-rose-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Search size={24} className="text-rose-400" />
              </div>
              <h3 className="text-amber-50 font-bold text-lg mb-2">{t('golf.emptyState.title')}</h3>
              <p className="text-stone-400 text-sm mb-4">{t('golf.emptyState.subtitle')}</p>
              <div className="flex flex-col gap-2">
                <button
                  onClick={handleClearFilters}
                  className="w-full py-2.5 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 rounded-xl text-rose-400 font-medium text-sm transition-colors"
                >
                  {t('golf.clearFilters')}
                </button>
                {getAlternativeFilters().map(alt => (
                  <button
                    key={alt.id}
                    onClick={() => handleFilter(alt.id)}
                    className="w-full py-2.5 bg-stone-800/50 hover:bg-stone-800/70 border border-stone-700/50 rounded-xl text-stone-300 font-medium text-sm transition-colors flex items-center justify-center gap-2"
                  >
                    {alt.label}
                    <span className="text-stone-500">({alt.count})</span>
                  </button>
                ))}
              </div>
            </div>
          )
        ) : (
          <p className="text-stone-500 text-sm">{filteredCourses.length} courses</p>
        )}

        {/* Course List */}
        {filteredCourses.length > 0 && (
          <div className="space-y-4">
            {filteredCourses.map(course => (
              <GolfCard
                key={course.id}
                course={course}
                onSelect={(c) => setDetailItem({ item: c, type: 'golf' })}
              />
            ))}
          </div>
        )}

        {/* 3-Round Sampler */}
        <div className="bg-gradient-to-br from-amber-900/30 to-orange-900/20 rounded-2xl p-5 border border-amber-700/30">
          <h3 className="text-amber-400 font-bold text-lg mb-2">Recommended 3-Round Sampler</h3>
          <p className="text-stone-400 text-sm mb-4">Mix vibes for bonding, not burnout:</p>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center justify-center">1</span>
              <div>
                <p className="text-amber-50 font-semibold">Escena Golf Club</p>
                <p className="text-stone-500 text-xs">Morning ease · Wind protected · $90-120</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold flex items-center justify-center">2</span>
              <div>
                <p className="text-amber-50 font-semibold">Desert Willow Firecliff</p>
                <p className="text-stone-500 text-xs">Midday challenge · Eco-masterpiece · $160-190</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 text-xs font-bold flex items-center justify-center">3</span>
              <div>
                <p className="text-amber-50 font-semibold">SilverRock Golf Resort</p>
                <p className="text-stone-500 text-xs">Afternoon bomb · Longest test · $150-180</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const PickleballPage = () => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [detailVenue, setDetailVenue] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const { showToast } = useToast();
  const { t } = useLanguage();
  const { activeUserId, getFavorites } = useFavorites();

  // Get user's pickleball favorites
  const userPickleballFavorites = getFavorites(activeUserId, 'pickleball');

  // Search filter function for pickleball venues with fuzzy matching
  const matchesSearch = (venue, query) => {
    if (!query) return true;
    const searchableText = [
      venue.name,
      venue.subtitle,
      venue.neighborhood,
      venue.why,
      venue.vibe,
      venue.skillLevel,
      venue.insiderTip,
      ...(venue.amenities || [])
    ].filter(Boolean).join(' ');
    return fuzzyMatch(searchableText, query);
  };

  // Clear search handler
  const handleClearSearch = () => {
    showToast(t('toast.searchCleared'), 'info');
  };

  const filters = [
    { id: 'all', labelKey: 'pickleball.filters.all' },
    { id: 'featured', labelKey: 'pickleball.filters.featured' },
    { id: 'free', labelKey: 'pickleball.filters.free' },
    { id: 'indoor', labelKey: 'pickleball.filters.indoor' },
    { id: 'resort', labelKey: 'pickleball.filters.resort' },
    { id: 'beginner', labelKey: 'pickleball.filters.beginner' },
    { id: 'advanced', labelKey: 'pickleball.filters.advanced' },
  ];

  const filteredVenues = PICKLEBALL_VENUES.filter(venue => {
    // First apply search filter
    if (!matchesSearch(venue, searchQuery)) return false;
    // Apply favorites filter
    if (showFavoritesOnly && !userPickleballFavorites.includes(venue.id)) return false;
    // Then apply category filter
    if (activeFilter === 'all') return true;
    if (activeFilter === 'featured') return venue.featured;
    if (activeFilter === 'free') return venue.type === 'Free Public';
    if (activeFilter === 'indoor') return venue.indoor;
    if (activeFilter === 'resort') return venue.type === 'Resort';
    if (activeFilter === 'beginner') return venue.skillLevel === 'All Levels' || venue.skillLevel === 'Beginner Friendly';
    if (activeFilter === 'advanced') return venue.skillLevel === 'Intermediate+' || venue.skillLevel === 'Advanced';
    return true;
  });

  const skillColors = {
    'All Levels': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    'Beginner Friendly': 'bg-teal-500/20 text-teal-400 border-teal-500/30',
    'Intermediate+': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    'Advanced': 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  };

  return (
    <div className="min-h-screen bg-stone-950 pb-24">
      <Header title={t('pickleball.title')} subtitle={t('pickleball.subtitle')} />

      <div className="px-5 space-y-5">
        {/* Search Bar */}
        <SearchBar
          placeholder={t('pickleball.searchPlaceholder')}
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={handleClearSearch}
          resultCount={filteredVenues.length}
          totalCount={PICKLEBALL_VENUES.length}
          className="mb-2"
        />

        {/* Pro Tips Alert */}
        <div className="bg-gradient-to-br from-lime-900/30 to-green-900/20 rounded-2xl p-4 border border-lime-700/30">
          <div className="flex items-center gap-2 mb-3">
            <Zap size={16} className="text-lime-400" />
            <h4 className="text-lime-400 text-xs font-semibold uppercase tracking-wider">December Pro Tips</h4>
          </div>
          <div className="space-y-2 text-xs text-lime-100">
            <p className="flex items-start gap-2">
              <AlertTriangle size={12} className="text-amber-400 flex-shrink-0 mt-0.5" />
              <span><strong className="text-amber-400">Demuth Park Expansion:</strong> Main hub closed until summer 2026 — use temporary location at College of the Desert</span>
            </p>
            <p>• December is ideal: 68-75°F highs, low wind, perfect visibility</p>
            <p>• Peak crowds 8-11 AM (snowbirds) — arrive early or go afternoons</p>
            <p>• Use Pickleheads app for open play schedules</p>
            <p>• Book resort clinics 1-2 weeks ahead for holiday season</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {/* Favorites Filter */}
          <button
            onClick={() => {
              setShowFavoritesOnly(!showFavoritesOnly);
              if (!showFavoritesOnly) {
                showToast(t('toast.showingFavorites', { count: userPickleballFavorites.length }), 'info');
              }
            }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
              showFavoritesOnly
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 scale-105 shadow-lg shadow-rose-500/20'
                : 'bg-stone-800/50 text-stone-400 border border-stone-700/50 hover:bg-stone-800/70 hover:text-stone-300'
            }`}
          >
            <Heart size={14} fill={showFavoritesOnly ? 'currentColor' : 'none'} />
            {t('pickleball.filters.myFavorites')} {userPickleballFavorites.length > 0 && `(${userPickleballFavorites.length})`}
          </button>

          {filters.map(filter => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                activeFilter === filter.id
                  ? 'bg-lime-500/20 text-lime-400 border border-lime-500/30'
                  : 'bg-stone-800/50 text-stone-400 border border-stone-700/50'
              }`}
            >
              {t(filter.labelKey)}
            </button>
          ))}
        </div>

        {/* Venue Count */}
        <p className="text-stone-500 text-xs">{filteredVenues.length} {t('pickleball.venuesFound')}</p>

        {/* Venue Cards */}
        <div className="space-y-4">
          {filteredVenues.map(venue => (
            <button
              key={venue.id}
              onClick={() => setDetailVenue(venue)}
              className={`w-full text-left bg-gradient-to-br from-stone-900/80 to-stone-950/80 rounded-3xl overflow-hidden border active:scale-[0.98] transition-all duration-200 group hover:from-stone-900 hover:to-stone-900/90 ${
                venue.featured ? 'border-lime-600/50 hover:border-lime-500/60' : 'border-stone-800/50 hover:border-lime-700/50'
              }`}
            >
              {/* Image Header */}
              <div className="h-32 bg-gradient-to-br from-lime-900/50 to-green-900/30 relative overflow-hidden">
                <div
                  className="absolute inset-0 bg-cover bg-center opacity-50"
                  style={{ backgroundImage: `url(${venue.images?.[0]?.url})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/50 to-transparent" />

                {/* Badges */}
                <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                  {venue.featured && (
                    <span className="px-2 py-0.5 bg-gradient-to-r from-lime-500 to-green-500 rounded-full text-[9px] font-bold text-white uppercase tracking-wider">
                      Top Pick
                    </span>
                  )}
                  {venue.indoor && (
                    <span className="px-2 py-0.5 bg-gradient-to-r from-sky-500 to-blue-500 rounded-full text-[9px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                      <Cloud size={10} /> Weather-Proof
                    </span>
                  )}
                  {venue.price === "$" && venue.type === "Free Public" && (
                    <span className="px-2 py-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full text-[9px] font-bold text-white uppercase tracking-wider">
                      💰 FREE
                    </span>
                  )}
                  {venue.status && (
                    <span className="px-2 py-0.5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full text-[9px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                      <AlertTriangle size={10} /> Temp
                    </span>
                  )}
                </div>

                {/* Court Count Badge */}
                <div className="absolute top-3 right-3">
                  <span className="px-2 py-1 bg-stone-950/80 backdrop-blur rounded-lg text-lime-400 font-bold text-sm">
                    {venue.courtCount} courts
                  </span>
                </div>

                {/* Venue Name */}
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="text-amber-50 font-bold text-lg leading-tight">{venue.name}</h3>
                  <p className="text-stone-400 text-xs mt-0.5">{venue.type} · {venue.neighborhood}</p>
                </div>
              </div>

              {/* Content */}
              <div className="p-4 space-y-3">
                {/* Quick Stats */}
                <div className="flex gap-2 flex-wrap">
                  <span className={`text-xs px-2 py-1 rounded-full border ${skillColors[venue.skillLevel]}`}>
                    {venue.skillLevel}
                  </span>
                  <span className="text-xs px-2 py-1 rounded-full bg-stone-800/50 text-stone-400 border border-stone-700/50">
                    {venue.indoor ? 'Indoor' : 'Outdoor'} · {venue.priceDetail.split(',')[0]}
                  </span>
                </div>

                {/* Why */}
                <p className="text-stone-300 text-sm line-clamp-2">{venue.why}</p>

                {/* Best Time Preview */}
                <div className="flex items-center gap-2 bg-stone-800/30 rounded-xl px-3 py-2">
                  <Clock size={14} className="text-lime-400 flex-shrink-0" />
                  <span className="text-stone-400 text-xs">{venue.bestTime}</span>
                </div>

                {/* View Details Footer */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded-full border ${
                      venue.familyFit >= 8 ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                      venue.familyFit >= 5 ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                      'bg-rose-500/20 text-rose-400 border-rose-500/30'
                    }`}>
                      Family: {venue.familyFit}/10
                    </span>
                  </div>
                  <span className="text-lime-400 font-medium text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                    View Details <ChevronRight size={14} />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Family Tournament Card */}
        <div className="bg-gradient-to-br from-violet-900/40 to-purple-900/30 rounded-3xl p-5 border border-violet-700/40">
          <div className="flex items-center gap-2 mb-3">
            <Trophy size={20} className="text-violet-400" />
            <h3 className="text-violet-300 font-bold text-lg">Host a Family Tournament</h3>
          </div>
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-violet-400 font-semibold text-xs uppercase tracking-wider mb-1">Suggested Venue</p>
              <p className="text-amber-50">Kimpton Rowan Courts — Downtown Palm Springs</p>
            </div>
            <div>
              <p className="text-violet-400 font-semibold text-xs uppercase tracking-wider mb-1">Format Idea</p>
              <p className="text-stone-300">Round-robin mixed doubles — everyone plays everyone</p>
            </div>
            <div>
              <p className="text-violet-400 font-semibold text-xs uppercase tracking-wider mb-1">Why It's Fun</p>
              <p className="text-stone-300">Multi-gen bonding — grandparents love low-impact rallies, teens love quick points. 6 courts means minimal waiting.</p>
            </div>
            <div className="bg-violet-800/30 rounded-xl px-3 py-2 border border-violet-600/30">
              <p className="text-violet-200 text-xs flex items-center gap-2">
                <Sparkles size={12} className="text-violet-400" />
                <span><strong>Pro Tip:</strong> Pair skill levels — experienced player + beginner per team keeps games competitive and fun</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Pickleball Detail Modal */}
      <PickleballDetailModal
        venue={detailVenue}
        onClose={() => setDetailVenue(null)}
      />
    </div>
  );
};

const FoodPage = () => {
  const [activeTab, setActiveTab] = useState('breakfast');
  const [detailRestaurant, setDetailRestaurant] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const { showToast } = useToast();
  const { t } = useLanguage();
  const { activeUserId, getFavorites } = useFavorites();

  // Get user's restaurant favorites
  const userRestaurantFavorites = getFavorites(activeUserId, 'restaurants');

  // Search filter function for restaurants with fuzzy matching
  const matchesSearch = (restaurant, query) => {
    if (!query) return true;
    const searchableText = [
      restaurant.name,
      restaurant.neighborhood,
      restaurant.why,
      restaurant.fullDescription,
      restaurant.insiderTip,
      restaurant.signatureDish?.name,
      ...(restaurant.tags || [])
    ].filter(Boolean).join(' ');
    return fuzzyMatch(searchableText, query);
  };

  // Get filtered restaurants for current tab
  const currentRestaurants = RESTAURANTS[activeTab] || [];
  const filteredRestaurants = currentRestaurants.filter(r => {
    if (!matchesSearch(r, searchQuery)) return false;
    if (showFavoritesOnly && !userRestaurantFavorites.includes(r.id)) return false;
    return true;
  });

  // Get total count across all tabs for search
  const totalAllTabs = Object.values(RESTAURANTS).flat().length;
  const filteredAllTabs = Object.values(RESTAURANTS).flat().filter(r => matchesSearch(r, searchQuery)).length;

  // Clear search handler
  const handleClearSearch = () => {
    showToast(t('toast.searchCleared'), 'info');
  };

  return (
    <div className="min-h-screen bg-stone-950 pb-24">
      <Header title={t('food.title')} subtitle={t('food.subtitle')} />

      <div className="px-5 space-y-5">
        {/* Search Bar */}
        <SearchBar
          placeholder={t('food.searchPlaceholder')}
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={handleClearSearch}
          resultCount={searchQuery ? filteredAllTabs : undefined}
          totalCount={totalAllTabs}
          className="mb-2"
        />

        {/* Meal Tabs + Favorites Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {/* Favorites Filter */}
          <button
            onClick={() => {
              setShowFavoritesOnly(!showFavoritesOnly);
              if (!showFavoritesOnly) {
                showToast(t('toast.showingFavorites', { count: userRestaurantFavorites.length }), 'info');
              }
            }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
              showFavoritesOnly
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 scale-105 shadow-lg shadow-rose-500/20'
                : 'bg-stone-800/50 text-stone-400 border border-stone-700/50 hover:bg-stone-800/70 hover:text-stone-300'
            }`}
          >
            <Heart size={14} fill={showFavoritesOnly ? 'currentColor' : 'none'} />
            {t('food.filters.myFavorites')} {userRestaurantFavorites.length > 0 && `(${userRestaurantFavorites.length})`}
          </button>

          {[
            { id: 'breakfast', icon: Coffee, labelKey: 'food.tabs.breakfast' },
            { id: 'lunch', icon: Sun, labelKey: 'food.tabs.lunch' },
            { id: 'dinner', icon: Moon, labelKey: 'food.tabs.dinner' },
            { id: 'latenight', icon: Sparkles, labelKey: 'food.tabs.latenight' },
          ].map(({ id, icon: Icon, labelKey }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === id
                  ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                  : 'bg-stone-800/50 text-stone-400 border border-stone-700/50'
              }`}
            >
              <Icon size={16} />
              {t(labelKey)}
            </button>
          ))}
        </div>

        {/* December Booking Calendar Helper */}
        <div className="bg-gradient-to-br from-rose-900/40 to-amber-900/30 rounded-2xl p-4 border border-rose-600/40">
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={18} className="text-rose-400" />
            <h3 className="text-rose-300 font-bold text-sm">December Reservations</h3>
            <span className="text-[10px] px-2 py-0.5 bg-rose-500/30 text-rose-300 rounded-full font-medium">Peak Season</span>
          </div>
          <p className="text-stone-300 text-xs mb-3">High-demand restaurants fill up fast in December. Book these now:</p>

          <div className="space-y-2">
            {/* High Priority - Book 2-3 weeks ahead */}
            <div className="bg-stone-950/50 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 bg-rose-500 rounded-full animate-pulse"></span>
                <span className="text-rose-400 text-[10px] font-bold uppercase tracking-wider">Book 2-3 Weeks Ahead</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Object.values(RESTAURANTS).flat().filter(r => r.reservationRequired).map(r => (
                  <button
                    key={r.id}
                    onClick={() => setDetailRestaurant(r)}
                    className="text-[11px] px-2 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 rounded-lg border border-rose-500/30 transition-colors"
                  >
                    {r.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Medium Priority - Book 3-5 days ahead */}
            <div className="bg-stone-950/50 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
                <span className="text-amber-400 text-[10px] font-bold uppercase tracking-wider">Book 3-5 Days Ahead</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Object.values(RESTAURANTS).flat().filter(r => !r.reservationRequired && r.reservationPlatform).map(r => (
                  <button
                    key={r.id}
                    onClick={() => setDetailRestaurant(r)}
                    className="text-[11px] px-2 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 rounded-lg border border-amber-500/30 transition-colors"
                  >
                    {r.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Walk-ins OK */}
            <div className="bg-stone-950/50 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                <span className="text-emerald-400 text-[10px] font-bold uppercase tracking-wider">Walk-ins Welcome</span>
              </div>
              <p className="text-stone-400 text-[11px]">
                Farm, Cheeky's, Elmer's, Rooster & Pig, Sope's, bars & late night spots — just show up!
              </p>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-rose-700/30">
            <p className="text-stone-400 text-[10px] flex items-center gap-1">
              <Sparkles size={10} className="text-rose-400" />
              <span>Pro tip: Book high-demand restaurants before booking flights</span>
            </p>
          </div>
        </div>

        {/* Restaurant List */}
        <div className="space-y-4">
          {filteredRestaurants.length === 0 && searchQuery && (
            <div className="text-center py-8">
              <Search size={32} className="mx-auto text-stone-600 mb-3" />
              <p className="text-stone-400 text-sm">No restaurants match "{searchQuery}"</p>
              <p className="text-stone-600 text-xs mt-1">Try different keywords or check other meal tabs</p>
            </div>
          )}
          {filteredRestaurants.map(restaurant => (
            <button
              key={restaurant.id}
              onClick={() => setDetailRestaurant(restaurant)}
              className={`w-full text-left bg-gradient-to-br from-stone-900/80 to-stone-950/80 rounded-3xl overflow-hidden border active:scale-[0.98] transition-all duration-200 group hover:from-stone-900 hover:to-stone-900/90 ${
                restaurant.featured ? 'border-orange-600/50 hover:border-orange-500/60' : 'border-stone-800/50 hover:border-orange-700/50'
              }`}
            >
              {/* Image Header */}
              <div className="h-32 bg-gradient-to-br from-orange-900/50 to-amber-900/30 relative overflow-hidden">
                <div
                  className="absolute inset-0 bg-cover bg-center opacity-50"
                  style={{ backgroundImage: `url(${restaurant.images?.[0]?.url})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/50 to-transparent" />

                {/* Badges */}
                <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                  {restaurant.featured && (
                    <span className="px-2 py-0.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full text-[9px] font-bold text-white uppercase tracking-wider">
                      Local Favorite
                    </span>
                  )}
                  <span className="px-2 py-0.5 bg-stone-950/70 backdrop-blur rounded-full text-[9px] font-medium text-stone-300 uppercase tracking-wider">
                    {restaurant.neighborhood}
                  </span>
                  {restaurant.reservationRequired && (
                    <span className="px-2 py-0.5 bg-rose-500/80 backdrop-blur rounded-full text-[9px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                      <Calendar size={8} />
                      Reserve
                    </span>
                  )}
                  {!restaurant.reservationRequired && restaurant.reservationPlatform && (
                    <span className="px-2 py-0.5 bg-emerald-600/70 backdrop-blur rounded-full text-[9px] font-medium text-white uppercase tracking-wider flex items-center gap-1">
                      <Calendar size={8} />
                      {restaurant.reservationPlatform}
                    </span>
                  )}
                </div>

                {/* Price Badge */}
                <div className="absolute top-3 right-3">
                  <span className="px-2 py-1 bg-stone-950/80 backdrop-blur rounded-lg text-amber-400 font-bold text-sm">
                    {restaurant.price}
                  </span>
                </div>

                {/* Restaurant Name */}
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="text-amber-50 font-bold text-lg leading-tight">{restaurant.name}</h3>
                  <p className="text-stone-400 text-xs mt-0.5 flex items-center gap-1">
                    <Clock size={10} />
                    {restaurant.hours}
                  </p>
                </div>
              </div>

              {/* Content */}
              <div className="p-4 space-y-3">
                {/* Why Go */}
                <p className="text-stone-300 text-sm">{restaurant.why}</p>

                {/* Signature Dish Preview */}
                {restaurant.signatureDish && (
                  <div className="flex items-center gap-2 bg-stone-800/30 rounded-xl px-3 py-2">
                    <Utensils size={14} className="text-rose-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="text-rose-300 text-xs font-medium">{restaurant.signatureDish.name}</span>
                      <p className="text-stone-500 text-[10px] truncate">{restaurant.signatureDish.description}</p>
                    </div>
                    <span className="text-amber-400 text-xs font-semibold">{restaurant.signatureDish.price}</span>
                  </div>
                )}

                {/* Secret */}
                <div className="bg-gradient-to-r from-purple-900/30 to-violet-900/20 rounded-xl px-3 py-2 border border-purple-700/30">
                  <p className="text-purple-300 text-xs font-medium flex items-center gap-1">
                    <Sparkles size={10} className="text-purple-400" />
                    Secret: {restaurant.secret}
                  </p>
                </div>

                {/* View Details Footer */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded-full border ${
                      restaurant.kidScore >= 7 ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                      restaurant.kidScore >= 5 ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                      'bg-rose-500/20 text-rose-400 border-rose-500/30'
                    }`}>
                      Kids: {restaurant.kidScore}/10
                    </span>
                  </div>
                  <span className="text-orange-400 font-medium text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                    View Details <ChevronRight size={14} />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Restaurant Detail Modal */}
      <RestaurantDetailModal
        restaurant={detailRestaurant}
        onClose={() => setDetailRestaurant(null)}
      />
    </div>
  );
};

const ExplorePage = () => {
  const [activeSubTab, setActiveSubTab] = useState('hiking');
  const [hikingFilter, setHikingFilter] = useState('all');
  const [activityFilter, setActivityFilter] = useState('all');
  const [dayTripFilter, setDayTripFilter] = useState('all');
  const [detailTrail, setDetailTrail] = useState(null);
  const [detailActivity, setDetailActivity] = useState(null);
  const [detailDayTrip, setDetailDayTrip] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const { showToast } = useToast();
  const { t } = useLanguage();
  const { activeUserId, getFavorites } = useFavorites();

  // Get user's favorites for each type
  const userHikingFavorites = getFavorites(activeUserId, 'hiking');
  const userActivityFavorites = getFavorites(activeUserId, 'activities');
  const userDayTripFavorites = getFavorites(activeUserId, 'daytrips');

  // Get current favorite count based on active tab
  const getCurrentFavoriteCount = () => {
    if (activeSubTab === 'hiking') return userHikingFavorites.length;
    if (activeSubTab === 'activities') return userActivityFavorites.length;
    if (activeSubTab === 'daytrips') return userDayTripFavorites.length;
    return 0;
  };

  // Search filter function for hiking trails with fuzzy matching
  const matchesHikingSearch = (trail, query) => {
    if (!query) return true;
    const searchableText = [
      trail.name,
      trail.location,
      trail.difficulty,
      trail.why,
      trail.scenicHighlight,
      trail.insiderTip
    ].filter(Boolean).join(' ');
    return fuzzyMatch(searchableText, query);
  };

  // Search filter function for activities with fuzzy matching
  const matchesActivitySearch = (activity, query) => {
    if (!query) return true;
    const searchableText = [
      activity.name,
      activity.category,
      activity.why,
      activity.decemberTip,
      activity.insiderTip
    ].filter(Boolean).join(' ');
    return fuzzyMatch(searchableText, query);
  };

  // Search filter function for day trips with fuzzy matching
  const matchesDayTripSearch = (trip, query) => {
    if (!query) return true;
    const searchableText = [
      trip.name,
      trip.type,
      trip.why,
      trip.decemberPerks,
      trip.insiderTip,
      ...(trip.bestFor || [])
    ].filter(Boolean).join(' ');
    return fuzzyMatch(searchableText, query);
  };

  // Clear search handler
  const handleClearSearch = () => {
    showToast(t('toast.searchCleared'), 'info');
  };

  // Get placeholder based on active tab
  const getSearchPlaceholder = () => {
    switch (activeSubTab) {
      case 'hiking': return t('explore.searchPlaceholders.hiking');
      case 'activities': return t('explore.searchPlaceholders.activities');
      case 'daytrips': return t('explore.searchPlaceholders.daytrips');
      default: return t('common.search');
    }
  };

  const difficultyColors = {
    'Easy': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    'Moderate': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    'Hard': 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  };

  const categoryColors = {
    'Adventure': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    'Entertainment': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    'Wellness': 'bg-teal-500/20 text-teal-400 border-teal-500/30',
    'Culture': 'bg-violet-500/20 text-violet-400 border-violet-500/30',
    'Shopping': 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  };

  const tripTypeColors = {
    'National Park': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    'State Park': 'bg-teal-500/20 text-teal-400 border-teal-500/30',
    'Quirky Desert': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    'Mountain Village': 'bg-sky-500/20 text-sky-400 border-sky-500/30',
    'Mountain Resort': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    'Beach & City': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    'Wine Region': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    'Historic/Music': 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    'Educational': 'bg-violet-500/20 text-violet-400 border-violet-500/30',
    'Wellness/Unusual': 'bg-fuchsia-500/20 text-fuchsia-400 border-fuchsia-500/30',
  };

  // Filter hiking trails
  let filteredTrails = HIKING_TRAILS.filter(t => {
    // First apply search filter
    if (!matchesHikingSearch(t, searchQuery)) return false;
    // Apply favorites filter
    if (showFavoritesOnly && !userHikingFavorites.includes(t.id)) return false;
    // Then apply category filter
    if (hikingFilter === 'all') return true;
    if (hikingFilter === 'easy') return t.difficulty === 'Easy';
    if (hikingFilter === 'moderate') return t.difficulty === 'Moderate';
    if (hikingFilter === 'hard') return t.difficulty === 'Hard';
    if (hikingFilter === 'featured') return t.featured;
    if (hikingFilter === 'free') return t.fee === 'Free';
    if (hikingFilter === 'waterfall') return t.hasWaterfall;
    if (hikingFilter === 'dogs') return t.dogFriendly;
    return true;
  });

  // Filter activities
  let filteredActivities = ACTIVITIES.filter(a => {
    // First apply search filter
    if (!matchesActivitySearch(a, searchQuery)) return false;
    // Apply favorites filter
    if (showFavoritesOnly && !userActivityFavorites.includes(a.id)) return false;
    // Then apply category filter
    if (activityFilter === 'all') return true;
    if (activityFilter === 'wellness') return a.category === 'Wellness';
    if (activityFilter === 'culture') return a.category === 'Culture';
    if (activityFilter === 'adventure') return a.category === 'Adventure';
    if (activityFilter === 'entertainment') return a.category === 'Entertainment';
    if (activityFilter === 'shopping') return a.category === 'Shopping';
    if (activityFilter === 'featured') return a.featured;
    if (activityFilter === 'free') return a.price === 'Free' || a.priceDetail?.toLowerCase().includes('free');
    if (activityFilter === 'family') return a.familyFriendly >= 8;
    return true;
  });

  // Filter day trips
  let filteredDayTrips = DAY_TRIPS.filter(t => {
    // First apply search filter
    if (!matchesDayTripSearch(t, searchQuery)) return false;
    // Apply favorites filter
    if (showFavoritesOnly && !userDayTripFavorites.includes(t.id)) return false;
    // Then apply category filter
    if (dayTripFilter === 'all') return true;
    if (dayTripFilter === 'featured') return t.featured;
    if (dayTripFilter === 'quick') return parseInt(t.driveTime) <= 60;
    if (dayTripFilter === 'nature') return ['National Park', 'State Park'].includes(t.type);
    if (dayTripFilter === 'beach') return t.type === 'Beach & City';
    if (dayTripFilter === 'mountain') return ['Mountain Village', 'Mountain Resort'].includes(t.type);
    if (dayTripFilter === 'quirky') return ['Quirky Desert', 'Historic/Music', 'Wellness/Unusual'].includes(t.type);
    if (dayTripFilter === 'family') return t.familyFriendly >= 8;
    if (dayTripFilter === 'free') return t.price === 'Free';
    return true;
  });

  // Get current result count based on active tab
  const getCurrentResultCount = () => {
    switch (activeSubTab) {
      case 'hiking': return filteredTrails.length;
      case 'activities': return filteredActivities.length;
      case 'daytrips': return filteredDayTrips.length;
      default: return 0;
    }
  };

  const getCurrentTotalCount = () => {
    switch (activeSubTab) {
      case 'hiking': return HIKING_TRAILS.length;
      case 'activities': return ACTIVITIES.length;
      case 'daytrips': return DAY_TRIPS.length;
      default: return 0;
    }
  };

  return (
    <div className="min-h-screen bg-stone-950 pb-24">
      <Header title={t('explore.title')} subtitle={`${HIKING_TRAILS.length} ${t('explore.subtitle')}`} />

      <div className="px-5 space-y-5">
        {/* Search Bar */}
        <SearchBar
          placeholder={getSearchPlaceholder()}
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={handleClearSearch}
          resultCount={getCurrentResultCount()}
          totalCount={getCurrentTotalCount()}
          className="mb-2"
        />

        {/* Sub-tabs */}
        <div className="flex gap-2 bg-stone-900/50 rounded-2xl p-1">
          {[
            { id: 'hiking', labelKey: 'explore.tabs.hiking', icon: Mountain },
            { id: 'activities', labelKey: 'explore.tabs.activities', icon: Compass },
            { id: 'daytrips', labelKey: 'explore.tabs.daytrips', icon: Car },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  activeSubTab === tab.id
                    ? 'bg-orange-500/20 text-orange-400'
                    : 'text-stone-400 hover:text-stone-300'
                }`}
              >
                <Icon size={16} />
                {t(tab.labelKey)}
              </button>
            );
          })}
        </div>

        {/* HIKING TAB */}
        {activeSubTab === 'hiking' && (
          <>
            {/* Hiking Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {/* Favorites Filter */}
              <button
                onClick={() => {
                  setShowFavoritesOnly(!showFavoritesOnly);
                  if (!showFavoritesOnly) {
                    showToast(t('explore.toast.showingFavoritedTrails', { count: userHikingFavorites.length }), 'info');
                  }
                }}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  showFavoritesOnly
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 scale-105 shadow-lg shadow-rose-500/20'
                    : 'bg-stone-800/50 text-stone-400 border border-stone-700/50 hover:bg-stone-800/70 hover:text-stone-300'
                }`}
              >
                <Heart size={14} fill={showFavoritesOnly ? 'currentColor' : 'none'} />
                {t('explore.hiking.filters.myFavorites')} {userHikingFavorites.length > 0 && `(${userHikingFavorites.length})`}
              </button>

              {[
                { id: 'all', labelKey: 'explore.hiking.filters.all' },
                { id: 'featured', labelKey: 'explore.hiking.filters.featured' },
                { id: 'easy', labelKey: 'explore.hiking.filters.easy' },
                { id: 'moderate', labelKey: 'explore.hiking.filters.moderate' },
                { id: 'hard', labelKey: 'explore.hiking.filters.hard' },
                { id: 'free', labelKey: 'explore.hiking.filters.free' },
                { id: 'waterfall', labelKey: 'explore.hiking.filters.waterfall' },
                { id: 'dogs', labelKey: 'explore.hiking.filters.dogs' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setHikingFilter(f.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                    hikingFilter === f.id
                      ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                      : 'bg-stone-800/50 text-stone-400 border border-stone-700/50'
                  }`}
                >
                  {t(f.labelKey)}
                </button>
              ))}
            </div>

            {/* December Hiking Tips */}
            <div className="bg-gradient-to-r from-orange-900/30 to-amber-900/20 rounded-2xl p-4 border border-orange-700/30">
              <div className="flex items-center gap-2 mb-2">
                <Sun size={16} className="text-orange-400" />
                <h3 className="text-orange-400 text-xs font-semibold uppercase tracking-wider">{t('explore.hiking.tips.title')}</h3>
              </div>
              <ul className="space-y-1 text-stone-300 text-sm">
                <li>• {t('explore.hiking.tips.tip1')}</li>
                <li>• {t('explore.hiking.tips.tip2')}</li>
                <li>• {t('explore.hiking.tips.tip3')}</li>
                <li>• {t('explore.hiking.tips.tip4')}</li>
              </ul>
            </div>

            {/* Trail Cards */}
            <div className="space-y-4">
              {filteredTrails.map(trail => (
                <button
                  key={trail.id}
                  onClick={() => setDetailTrail(trail)}
                  className="w-full text-left bg-gradient-to-br from-stone-900 to-stone-900/80 rounded-2xl overflow-hidden border border-stone-800/50 hover:border-orange-700/50 transition-all active:scale-[0.98] group"
                >
                  {/* Image Header */}
                  <div className="relative h-32 overflow-hidden">
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                      style={{ backgroundImage: `url(${trail.images[0]?.url})` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/40 to-transparent" />

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                      {trail.featured && (
                        <span className="px-2 py-0.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full text-[9px] font-bold text-white uppercase">
                          {t('explore.hiking.badges.topTrail')}
                        </span>
                      )}
                      {trail.hasWaterfall && (
                        <span className="px-2 py-0.5 bg-gradient-to-r from-sky-500 to-cyan-500 rounded-full text-[9px] font-bold text-white uppercase flex items-center gap-1">
                          <Droplets size={10} /> {t('explore.hiking.badges.waterfall')}
                        </span>
                      )}
                    </div>

                    {/* Difficulty Badge */}
                    <div className="absolute top-3 right-3">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${difficultyColors[trail.difficulty]}`}>
                        {trail.difficulty}
                      </span>
                    </div>

                    {/* Trail Name */}
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="text-lg font-bold text-amber-50">{trail.name}</h3>
                      <p className="text-stone-400 text-xs">{trail.location}</p>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    {/* Stats Row */}
                    <div className="flex items-center gap-4 text-sm mb-3">
                      <span className="text-orange-400 font-semibold">{trail.distance}</span>
                      <span className="text-stone-500">•</span>
                      <span className="text-stone-400">{trail.elevationGain}</span>
                      <span className="text-stone-500">•</span>
                      <span className="text-stone-400">{trail.duration}</span>
                    </div>

                    {/* Tags */}
                    <div className="flex gap-2 flex-wrap mb-3">
                      {trail.dogFriendly && (
                        <span className="text-[10px] px-2 py-0.5 bg-violet-500/20 text-violet-400 border border-violet-500/30 rounded-full">
                          {t('explore.hiking.badges.dogFriendly')}
                        </span>
                      )}
                      <span className="text-[10px] px-2 py-0.5 bg-stone-800 text-stone-400 rounded-full">
                        {trail.shadeCoverage} {t('explore.hiking.card.shade')}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 bg-stone-800 text-stone-400 rounded-full">
                        {trail.priceDetail?.split(',')[0] || trail.fee}
                      </span>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-3 border-t border-stone-800/50">
                      <span className="text-stone-500 text-xs group-hover:text-orange-400 transition-colors">{t('common.viewDetails')}</span>
                      <ChevronRight size={16} className="text-stone-600 group-hover:text-orange-400 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* December Hiking Starter Pack */}
            <div className="bg-gradient-to-br from-orange-900/40 to-amber-900/30 rounded-2xl p-5 border border-orange-600/30">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-orange-500/20 rounded-xl">
                  <Backpack size={24} className="text-orange-400" />
                </div>
                <div>
                  <h3 className="text-amber-50 font-bold">{t('explore.hiking.starterPack.title')}</h3>
                  <p className="text-orange-400/80 text-sm">{t('explore.hiking.starterPack.subtitle')}</p>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-orange-400 text-xs font-bold">1</span>
                  </div>
                  <div>
                    <p className="text-amber-50 font-medium">{t('explore.hiking.starterPack.step1Title')}</p>
                    <p className="text-stone-400 text-sm">{t('explore.hiking.starterPack.step1Desc')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-orange-400 text-xs font-bold">2</span>
                  </div>
                  <div>
                    <p className="text-amber-50 font-medium">{t('explore.hiking.starterPack.step2Title')}</p>
                    <p className="text-stone-400 text-sm">{t('explore.hiking.starterPack.step2Desc')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-orange-400 text-xs font-bold">3</span>
                  </div>
                  <div>
                    <p className="text-amber-50 font-medium">{t('explore.hiking.starterPack.step3Title')}</p>
                    <p className="text-stone-400 text-sm">{t('explore.hiking.starterPack.step3Desc')}</p>
                  </div>
                </div>
              </div>

              <div className="bg-stone-900/50 rounded-xl p-3">
                <p className="text-stone-400 text-xs">
                  <span className="text-orange-400 font-semibold">{t('explore.hiking.starterPack.proTip')}</span> {t('explore.hiking.starterPack.proTipText')}
                </p>
              </div>
            </div>
          </>
        )}

        {/* ACTIVITIES TAB */}
        {activeSubTab === 'activities' && (
          <>
            {/* Activity Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {/* Favorites Filter */}
              <button
                onClick={() => {
                  setShowFavoritesOnly(!showFavoritesOnly);
                  if (!showFavoritesOnly) {
                    showToast(t('explore.toast.showingFavoritedActivities', { count: userActivityFavorites.length }), 'info');
                  }
                }}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  showFavoritesOnly
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 scale-105 shadow-lg shadow-rose-500/20'
                    : 'bg-stone-800/50 text-stone-400 border border-stone-700/50 hover:bg-stone-800/70 hover:text-stone-300'
                }`}
              >
                <Heart size={14} fill={showFavoritesOnly ? 'currentColor' : 'none'} />
                {t('explore.activities.filters.myFavorites')} {userActivityFavorites.length > 0 && `(${userActivityFavorites.length})`}
              </button>

              {[
                { id: 'all', labelKey: 'explore.activities.filters.all' },
                { id: 'featured', labelKey: 'explore.activities.filters.featured' },
                { id: 'adventure', labelKey: 'explore.activities.filters.adventure' },
                { id: 'wellness', labelKey: 'explore.activities.filters.wellness' },
                { id: 'culture', labelKey: 'explore.activities.filters.culture' },
                { id: 'entertainment', labelKey: 'explore.activities.filters.entertainment' },
                { id: 'family', labelKey: 'explore.activities.filters.family' },
                { id: 'free', labelKey: 'explore.activities.filters.free' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setActivityFilter(f.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                    activityFilter === f.id
                      ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                      : 'bg-stone-800/50 text-stone-400 border border-stone-700/50'
                  }`}
                >
                  {t(f.labelKey)}
                </button>
              ))}
            </div>

            {/* Activity Cards */}
            <div className="space-y-4">
              {filteredActivities.map(activity => (
                <button
                  key={activity.id}
                  onClick={() => setDetailActivity(activity)}
                  className="w-full text-left bg-gradient-to-br from-stone-900 to-stone-900/80 rounded-2xl overflow-hidden border border-stone-800/50 hover:border-purple-700/50 transition-all active:scale-[0.98] group"
                >
                  {/* Image Header */}
                  <div className="relative h-32 overflow-hidden">
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                      style={{ backgroundImage: `url(${activity.images[0]?.url})` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/40 to-transparent" />

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                      {activity.featured && (
                        <span className="px-2 py-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-[9px] font-bold text-white uppercase">
                          {t('explore.activities.badges.mustDo')}
                        </span>
                      )}
                      {activity.bookingRequired && (
                        <span className="px-2 py-0.5 bg-rose-500/80 rounded-full text-[9px] font-bold text-white uppercase">
                          {t('explore.activities.badges.bookAhead')}
                        </span>
                      )}
                    </div>

                    {/* Category Badge */}
                    <div className="absolute top-3 right-3">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${categoryColors[activity.category]}`}>
                        {activity.category}
                      </span>
                    </div>

                    {/* Activity Name */}
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="text-lg font-bold text-amber-50">{activity.name}</h3>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    {/* Stats Row */}
                    <div className="flex items-center gap-4 text-sm mb-3">
                      <span className="text-purple-400 font-semibold">{activity.duration}</span>
                      <span className="text-stone-500">•</span>
                      <span className="text-amber-400 font-semibold">{activity.price}</span>
                      <span className="text-stone-500">•</span>
                      <span className={`font-semibold ${activity.familyFriendly >= 8 ? 'text-emerald-400' : activity.familyFriendly >= 5 ? 'text-amber-400' : 'text-rose-400'}`}>
                        {t('explore.activities.familyScore')}: {activity.familyFriendly}/10
                      </span>
                    </div>

                    {/* December Tip Preview */}
                    <p className="text-stone-400 text-sm line-clamp-2 mb-3">{activity.decemberTip}</p>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-3 border-t border-stone-800/50">
                      <span className="text-stone-500 text-xs group-hover:text-purple-400 transition-colors">{t('common.viewDetails')}</span>
                      <ChevronRight size={16} className="text-stone-600 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {/* DAY TRIPS TAB */}
        {activeSubTab === 'daytrips' && (
          <>
            {/* Day Trip Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {/* Favorites Filter */}
              <button
                onClick={() => {
                  setShowFavoritesOnly(!showFavoritesOnly);
                  if (!showFavoritesOnly) {
                    showToast(t('explore.toast.showingFavoritedDayTrips', { count: userDayTripFavorites.length }), 'info');
                  }
                }}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  showFavoritesOnly
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 scale-105 shadow-lg shadow-rose-500/20'
                    : 'bg-stone-800/50 text-stone-400 border border-stone-700/50 hover:bg-stone-800/70 hover:text-stone-300'
                }`}
              >
                <Heart size={14} fill={showFavoritesOnly ? 'currentColor' : 'none'} />
                {t('explore.daytrips.filters.myFavorites')} {userDayTripFavorites.length > 0 && `(${userDayTripFavorites.length})`}
              </button>

              {[
                { id: 'all', labelKey: 'explore.daytrips.filters.all' },
                { id: 'featured', labelKey: 'explore.daytrips.filters.featured' },
                { id: 'quick', labelKey: 'explore.daytrips.filters.quick' },
                { id: 'nature', labelKey: 'explore.daytrips.filters.nature' },
                { id: 'mountain', labelKey: 'explore.daytrips.filters.mountain' },
                { id: 'quirky', labelKey: 'explore.daytrips.filters.quirky' },
                { id: 'family', labelKey: 'explore.daytrips.filters.family' },
                { id: 'free', labelKey: 'explore.daytrips.filters.free' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setDayTripFilter(f.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                    dayTripFilter === f.id
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      : 'bg-stone-800/50 text-stone-400 border border-stone-700/50'
                  }`}
                >
                  {t(f.labelKey)}
                </button>
              ))}
            </div>

            {/* December Day Trip Tips */}
            <div className="bg-gradient-to-r from-cyan-900/30 to-teal-900/20 rounded-2xl p-4 border border-cyan-700/30">
              <div className="flex items-center gap-2 mb-2">
                <Car size={16} className="text-cyan-400" />
                <h3 className="text-cyan-400 text-xs font-semibold uppercase tracking-wider">{t('explore.daytrips.tips.title')}</h3>
              </div>
              <ul className="space-y-1 text-stone-300 text-sm">
                <li>• {t('explore.daytrips.tips.tip1')}</li>
                <li>• {t('explore.daytrips.tips.tip2')}</li>
                <li>• {t('explore.daytrips.tips.tip3')}</li>
                <li>• {t('explore.daytrips.tips.tip4')}</li>
              </ul>
            </div>

            {/* Day Trip Cards */}
            <div className="space-y-4">
              {filteredDayTrips.map(trip => (
                <button
                  key={trip.id}
                  onClick={() => setDetailDayTrip(trip)}
                  className="w-full text-left bg-gradient-to-br from-stone-900 to-stone-900/80 rounded-2xl overflow-hidden border border-stone-800/50 hover:border-cyan-700/50 transition-all active:scale-[0.98] group"
                >
                  {/* Image Header */}
                  <div className="relative h-32 overflow-hidden">
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                      style={{ backgroundImage: `url(${trip.images[0]?.url})` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/40 to-transparent" />

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                      {trip.featured && (
                        <span className="px-2 py-0.5 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full text-[9px] font-bold text-white uppercase">
                          {t('explore.daytrips.badges.topPick')}
                        </span>
                      )}
                      {trip.price === 'Free' && (
                        <span className="px-2 py-0.5 bg-gradient-to-r from-emerald-500 to-green-500 rounded-full text-[9px] font-bold text-white uppercase">
                          {t('explore.daytrips.badges.free')}
                        </span>
                      )}
                    </div>

                    {/* Type Badge */}
                    <div className="absolute top-3 right-3">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${tripTypeColors[trip.type] || 'bg-stone-500/20 text-stone-400 border-stone-500/30'}`}>
                        {trip.type}
                      </span>
                    </div>

                    {/* Trip Name */}
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="text-lg font-bold text-amber-50">{trip.name}</h3>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    {/* Stats Row */}
                    <div className="flex items-center gap-4 text-sm mb-3">
                      <span className="text-cyan-400 font-semibold flex items-center gap-1">
                        <Car size={14} />
                        {trip.driveTime}
                      </span>
                      <span className="text-stone-500">•</span>
                      <span className="text-stone-400">{trip.distance}</span>
                      <span className="text-stone-500">•</span>
                      <span className={`font-semibold ${trip.familyFriendly >= 8 ? 'text-emerald-400' : trip.familyFriendly >= 5 ? 'text-amber-400' : 'text-rose-400'}`}>
                        {t('explore.daytrips.familyScore')}: {trip.familyFriendly}/10
                      </span>
                    </div>

                    {/* Best For Tags */}
                    <div className="flex gap-2 flex-wrap mb-3">
                      {trip.bestFor.slice(0, 3).map((tag, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 bg-stone-800 text-stone-400 rounded-full">
                          {tag}
                        </span>
                      ))}
                      {trip.bestFor.length > 3 && (
                        <span className="text-[10px] px-2 py-0.5 bg-stone-800 text-stone-500 rounded-full">
                          +{trip.bestFor.length - 3} {t('explore.daytrips.moreTag')}
                        </span>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-3 border-t border-stone-800/50">
                      <span className="text-stone-500 text-xs group-hover:text-cyan-400 transition-colors">{t('common.viewDetails')}</span>
                      <ChevronRight size={16} className="text-stone-600 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* December Day Trip Itinerary */}
            <div className="bg-gradient-to-br from-cyan-900/40 to-teal-900/30 rounded-2xl p-5 border border-cyan-600/30">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-cyan-500/20 rounded-xl">
                  <Map size={24} className="text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-amber-50 font-bold">{t('explore.daytrips.itinerary.title')}</h3>
                  <p className="text-cyan-400/80 text-sm">{t('explore.daytrips.itinerary.subtitle')}</p>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-cyan-400 text-xs font-bold">{t('explore.daytrips.itinerary.amLabel')}</span>
                  </div>
                  <div>
                    <p className="text-amber-50 font-medium">{t('explore.daytrips.itinerary.step1Title')}</p>
                    <p className="text-stone-400 text-sm">{t('explore.daytrips.itinerary.step1Desc')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-cyan-400 text-xs font-bold">{t('explore.daytrips.itinerary.pmLabel')}</span>
                  </div>
                  <div>
                    <p className="text-amber-50 font-medium">{t('explore.daytrips.itinerary.step2Title')}</p>
                    <p className="text-stone-400 text-sm">{t('explore.daytrips.itinerary.step2Desc')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-cyan-400 text-xs font-bold">{t('explore.daytrips.itinerary.evLabel')}</span>
                  </div>
                  <div>
                    <p className="text-amber-50 font-medium">{t('explore.daytrips.itinerary.step3Title')}</p>
                    <p className="text-stone-400 text-sm">{t('explore.daytrips.itinerary.step3Desc')}</p>
                  </div>
                </div>
              </div>

              <div className="bg-stone-900/50 rounded-xl p-3">
                <p className="text-stone-400 text-xs">
                  <span className="text-cyan-400 font-semibold">{t('explore.daytrips.itinerary.proTip')}</span> {t('explore.daytrips.itinerary.proTipText')}
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modals */}
      {detailTrail && (
        <HikingDetailModal
          trail={detailTrail}
          onClose={() => setDetailTrail(null)}
        />
      )}
      {detailActivity && (
        <ActivityDetailModal
          activity={detailActivity}
          onClose={() => setDetailActivity(null)}
        />
      )}
      {detailDayTrip && (
        <DayTripDetailModal
          trip={detailDayTrip}
          onClose={() => setDetailDayTrip(null)}
        />
      )}
    </div>
  );
};

// ==================== COLOR PICKER COMPONENT ====================

const ColorPicker = ({ selectedColor, onColorSelect, colors = USER_COLORS }) => {
  return (
    <div className="flex flex-wrap gap-3 justify-center">
      {colors.map((color) => (
        <button
          key={color.id}
          onClick={() => onColorSelect(color.hex)}
          className={`w-12 h-12 rounded-full transition-all duration-200 ${
            selectedColor === color.hex
              ? 'ring-4 ring-white ring-offset-2 ring-offset-stone-900 scale-110'
              : 'hover:scale-105'
          }`}
          style={{ backgroundColor: color.hex }}
        />
      ))}
    </div>
  );
};

// ==================== ADD USER MODAL ====================

const AddUserModal = ({ isOpen, onClose, onAdd }) => {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [color, setColor] = useState(USER_COLORS[0].hex);
  const { isNameDuplicate, userColors } = useUsers();
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false);

  const handleSubmit = () => {
    if (!name.trim()) return;
    onAdd(name, color);
    setName('');
    setColor(USER_COLORS[0].hex);
    onClose();
  };

  useEffect(() => {
    setShowDuplicateWarning(name.trim() && isNameDuplicate(name));
  }, [name, isNameDuplicate]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-stone-900 rounded-3xl max-w-sm w-full p-6 border border-stone-800">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">{t('profile.familyMembers.addMember')}</h2>
          <button onClick={onClose} className="p-2 hover:bg-stone-800 rounded-xl">
            <X size={20} className="text-stone-400" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-stone-300 mb-2">{t('common.name')}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('onboarding.step1.namePlaceholder')}
              className="w-full bg-stone-800 border border-stone-700 rounded-xl px-4 py-3 text-white placeholder-stone-500 focus:outline-none focus:border-amber-500"
              autoFocus
            />
            {showDuplicateWarning && (
              <p className="mt-2 text-amber-400 text-sm flex items-center gap-1">
                <AlertTriangle size={14} />
                {t('profile.validation.duplicateName')}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-300 mb-3">{t('profile.familyMembers.chooseColor')}</label>
            <ColorPicker selectedColor={color} onColorSelect={setColor} colors={userColors} />
          </div>

          <button
            onClick={handleSubmit}
            disabled={!name.trim()}
            className={`w-full py-3 rounded-xl font-semibold transition-all duration-200 ${
              name.trim()
                ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-white hover:shadow-lg hover:shadow-teal-500/25'
                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
            }`}
          >
            {t('common.add')}
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================== EDIT USER MODAL ====================

const EditUserModal = ({ user, isOpen, onClose, onSave }) => {
  const { t } = useLanguage();
  const [name, setName] = useState(user?.name || '');
  const [color, setColor] = useState(user?.color || USER_COLORS[0].hex);
  const { isNameDuplicate, userColors } = useUsers();
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setColor(user.color);
    }
  }, [user]);

  useEffect(() => {
    setShowDuplicateWarning(name.trim() && isNameDuplicate(name, user?.id));
  }, [name, isNameDuplicate, user?.id]);

  if (!isOpen || !user) return null;

  const handleSubmit = () => {
    if (!name.trim()) return;
    onSave(user.id, { name, color });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-stone-900 rounded-3xl max-w-sm w-full p-6 border border-stone-800">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">{t('profile.familyMembers.editMember')}</h2>
          <button onClick={onClose} className="p-2 hover:bg-stone-800 rounded-xl">
            <X size={20} className="text-stone-400" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-stone-300 mb-2">{t('common.name')}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500"
            />
            {showDuplicateWarning && (
              <p className="mt-2 text-amber-400 text-sm flex items-center gap-1">
                <AlertTriangle size={14} />
                {t('profile.validation.duplicateName')}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-300 mb-3">{t('profile.familyMembers.chooseColor')}</label>
            <ColorPicker selectedColor={color} onColorSelect={setColor} colors={userColors} />
          </div>

          <button
            onClick={handleSubmit}
            disabled={!name.trim()}
            className={`w-full py-3 rounded-xl font-semibold transition-all duration-200 ${
              name.trim()
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:shadow-lg hover:shadow-amber-500/25'
                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
            }`}
          >
            {t('common.save')}
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================== DELETE CONFIRMATION MODAL ====================

const DeleteConfirmModal = ({ user, isOpen, onClose, onConfirm, isLastUser }) => {
  const { t } = useLanguage();
  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-stone-900 rounded-3xl max-w-sm w-full p-6 border border-stone-800">
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-full bg-rose-500/20 flex items-center justify-center mx-auto mb-4">
            <Trash2 size={28} className="text-rose-400" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">{t('confirm.removeMember')}</h2>
          {isLastUser ? (
            <p className="text-rose-400 text-sm">
              {t('profile.validation.lastMember')}. {t('profile.validation.cantRemoveLast')}
            </p>
          ) : (
            <p className="text-stone-400 text-sm">
              {t('confirm.removeMemberWarning')}
            </p>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl font-semibold bg-stone-800 text-stone-300 hover:bg-stone-700 transition-colors"
          >
            {t('common.cancel')}
          </button>
          {!isLastUser && (
            <button
              onClick={() => {
                onConfirm(user.id);
                onClose();
              }}
              className="flex-1 py-3 rounded-xl font-semibold bg-rose-500 text-white hover:bg-rose-600 transition-colors"
            >
              {t('common.remove')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ==================== EDIT DATES MODAL ====================

const EditDatesModal = ({ isOpen, onClose, tripDates, onSave }) => {
  const { t } = useLanguage();
  const [startDate, setStartDate] = useState(tripDates?.start || '2025-12-27');
  const [endDate, setEndDate] = useState(tripDates?.end || '2025-12-30');
  const [error, setError] = useState('');

  useEffect(() => {
    if (tripDates) {
      setStartDate(tripDates.start);
      setEndDate(tripDates.end);
    }
  }, [tripDates]);

  const handleSubmit = () => {
    if (new Date(endDate) <= new Date(startDate)) {
      setError(t('profile.validation.invalidDates'));
      return;
    }
    onSave(startDate, endDate);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-stone-900 rounded-3xl max-w-sm w-full p-6 border border-stone-800">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">{t('profile.tripHeader.editDates')}</h2>
          <button onClick={onClose} className="p-2 hover:bg-stone-800 rounded-xl">
            <X size={20} className="text-stone-400" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-300 mb-2">{t('profile.tripDates.start')}</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setError('');
              }}
              className="w-full bg-stone-800 border border-stone-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-300 mb-2">{t('profile.tripDates.end')}</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setError('');
              }}
              className="w-full bg-stone-800 border border-stone-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          {error && (
            <p className="text-rose-400 text-sm flex items-center gap-1">
              <AlertTriangle size={14} />
              {error}
            </p>
          )}

          <button
            onClick={handleSubmit}
            className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:shadow-lg hover:shadow-amber-500/25 transition-all duration-200"
          >
            {t('common.save')}
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================== CLEAR DATA CONFIRMATION MODAL ====================

const ClearDataModal = ({ isOpen, onClose, onConfirm }) => {
  const { t } = useLanguage();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-stone-900 rounded-3xl max-w-sm w-full p-6 border border-stone-800">
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-full bg-rose-500/20 flex items-center justify-center mx-auto mb-4">
            <Trash2 size={28} className="text-rose-400" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">{t('profile.dataManagement.clearConfirm')}</h2>
          <p className="text-stone-400 text-sm">
            {t('profile.dataManagement.clearWarning')}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl font-semibold bg-stone-800 text-stone-300 hover:bg-stone-700 transition-colors"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 py-3 rounded-xl font-semibold bg-rose-500 text-white hover:bg-rose-600 transition-colors"
          >
            {t('common.clear')}
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================== PROFILE PAGE ====================

const ProfilePage = ({ setActiveTab }) => {
  const { t } = useLanguage();
  const {
    users,
    activeUserId,
    activeUser,
    tripDates,
    lastUpdated,
    addUser,
    removeUser,
    updateUser,
    setActiveUser,
    updateTripDates,
    clearAllData,
    getTripDuration,
    formatTripDates
  } = useUsers();

  const { getTotalFavoritesCount, getActiveFavoritesByType } = useFavorites();
  const { showToast } = useToast();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [showEditDates, setShowEditDates] = useState(false);
  const [showClearData, setShowClearData] = useState(false);

  const handleAddUser = (name, color) => {
    addUser(name, color);
    showToast(`${name} ${t('profile.toast.memberAdded')}`, 'success');
  };

  const handleUpdateUser = (userId, updates) => {
    updateUser(userId, updates);
    showToast(t('profile.toast.memberUpdated'), 'success');
  };

  const handleRemoveUser = (userId) => {
    const user = users.find(u => u.id === userId);
    removeUser(userId);
    showToast(`${user?.name} ${t('profile.toast.memberRemoved')}`, 'info');
  };

  const handleSetActive = (userId) => {
    setActiveUser(userId);
    const user = users.find(u => u.id === userId);
    showToast(`${t('profile.toast.switchedTo')} ${user?.name}`, 'success');
  };

  const handleClearData = () => {
    clearAllData();
    showToast(t('profile.dataManagement.dataCleared'), 'info');
  };

  const favoritesByType = getActiveFavoritesByType();
  const totalFavorites = getTotalFavoritesCount();

  return (
    <div className="min-h-screen bg-stone-950 pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-amber-600 via-orange-500 to-rose-500 pt-12 pb-8 px-4">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-4xl">🌴</span>
          <div>
            <h1 className="text-2xl font-bold text-white">{t('profile.tripHeader.title')}</h1>
            <p className="text-white/80">{formatTripDates()} ({getTripDuration()} {t('profile.tripDates.duration')})</p>
          </div>
        </div>
        <button
          onClick={() => setShowEditDates(true)}
          className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-xl text-white text-sm font-medium hover:bg-white/30 transition-colors"
        >
          <Calendar size={16} />
          {t('profile.tripHeader.editDates')}
        </button>
      </div>

      <div className="px-4 -mt-4 space-y-4">
        {/* Family Members Section */}
        <div className="bg-stone-900/80 backdrop-blur-sm rounded-2xl p-4 border border-stone-800/50">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Users size={20} className="text-amber-400" />
              {t('profile.familyMembers.title')} ({users.length})
            </h2>
          </div>

          <div className="space-y-3">
            {users.map((user) => (
              <div
                key={user.id}
                className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                  user.id === activeUserId
                    ? 'bg-stone-800/80 ring-2 ring-offset-2 ring-offset-stone-900'
                    : 'bg-stone-800/40 hover:bg-stone-800/60'
                }`}
                style={{
                  borderLeft: `4px solid ${user.color}`,
                  ...(user.id === activeUserId && { ringColor: user.color })
                }}
              >
                <button
                  onClick={() => handleSetActive(user.id)}
                  className="flex items-center gap-3 flex-1"
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: user.color }}
                  >
                    {user.initials}
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-white">{user.name}</p>
                    {user.id === activeUserId && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400">
                        {t('profile.familyMembers.active')}
                      </span>
                    )}
                  </div>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setEditingUser(user)}
                    className="p-2 hover:bg-stone-700 rounded-lg transition-colors"
                  >
                    <Edit3 size={16} className="text-stone-400" />
                  </button>
                  <button
                    onClick={() => setDeletingUser(user)}
                    className="p-2 hover:bg-stone-700 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} className="text-rose-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="w-full mt-4 py-3 rounded-xl font-semibold bg-gradient-to-r from-teal-500 to-emerald-500 text-white flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-teal-500/25 transition-all duration-200"
          >
            <UserPlus size={18} />
            {t('profile.familyMembers.addMember')}
          </button>
        </div>

        {/* Trip Statistics */}
        <div className="bg-stone-900/80 backdrop-blur-sm rounded-2xl p-4 border border-stone-800/50">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
            <Trophy size={20} className="text-amber-400" />
            {t('profile.statistics.title')}
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-stone-800/60 rounded-xl p-3">
              <p className="text-2xl font-bold text-white">{totalFavorites}</p>
              <p className="text-sm text-stone-400">{t('profile.statistics.totalFavorites')}</p>
            </div>
            <div className="bg-stone-800/60 rounded-xl p-3">
              <p className="text-2xl font-bold text-white">{users.length}</p>
              <p className="text-sm text-stone-400">{t('profile.statistics.familyMembers')}</p>
            </div>
          </div>

          {activeUser && (
            <div className="mt-4 p-3 bg-stone-800/40 rounded-xl">
              <p className="text-sm text-stone-400 mb-2">{activeUser.name} {t('favorites.myFavorites')}:</p>
              <div className="flex flex-wrap gap-2">
                {favoritesByType.golf > 0 && (
                  <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg text-xs">
                    ⛳ {favoritesByType.golf} {t('home.favorites.golf')}
                  </span>
                )}
                {favoritesByType.restaurants > 0 && (
                  <span className="px-2 py-1 bg-amber-500/20 text-amber-400 rounded-lg text-xs">
                    🍽️ {favoritesByType.restaurants} {t('home.favorites.restaurants')}
                  </span>
                )}
                {favoritesByType.pickleball > 0 && (
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs">
                    🏓 {favoritesByType.pickleball} {t('home.favorites.pickleball')}
                  </span>
                )}
                {favoritesByType.hiking > 0 && (
                  <span className="px-2 py-1 bg-teal-500/20 text-teal-400 rounded-lg text-xs">
                    🥾 {favoritesByType.hiking} {t('home.favorites.hikes')}
                  </span>
                )}
                {favoritesByType.activities > 0 && (
                  <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded-lg text-xs">
                    🎯 {favoritesByType.activities} {t('home.favorites.activities')}
                  </span>
                )}
                {favoritesByType.daytrips > 0 && (
                  <span className="px-2 py-1 bg-rose-500/20 text-rose-400 rounded-lg text-xs">
                    🚗 {favoritesByType.daytrips} {t('home.favorites.trips')}
                  </span>
                )}
              </div>
            </div>
          )}

          {lastUpdated && (
            <p className="text-xs text-stone-500 mt-3">
              {t('profile.statistics.lastUpdated')}: {new Date(lastUpdated).toLocaleString()}
            </p>
          )}
        </div>

        {/* Data Management */}
        <div className="bg-stone-900/80 backdrop-blur-sm rounded-2xl p-4 border border-stone-800/50">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
            <Settings size={20} className="text-stone-400" />
            {t('profile.dataManagement.title')}
          </h2>

          <div className="space-y-3">
            <button
              className="w-full py-3 px-4 rounded-xl bg-stone-800/60 text-stone-300 flex items-center gap-3 hover:bg-stone-800 transition-colors"
              onClick={() => showToast(t('profile.dataManagement.exportComingSoon'), 'info')}
            >
              <Download size={18} />
              {t('profile.dataManagement.exportData')}
            </button>

            <button
              onClick={() => setShowClearData(true)}
              className="w-full py-3 px-4 rounded-xl bg-rose-500/10 text-rose-400 flex items-center gap-3 hover:bg-rose-500/20 transition-colors"
            >
              <Trash2 size={18} />
              {t('profile.dataManagement.clearData')}
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <AddUserModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddUser}
      />

      <EditUserModal
        user={editingUser}
        isOpen={!!editingUser}
        onClose={() => setEditingUser(null)}
        onSave={handleUpdateUser}
      />

      <DeleteConfirmModal
        user={deletingUser}
        isOpen={!!deletingUser}
        onClose={() => setDeletingUser(null)}
        onConfirm={handleRemoveUser}
        isLastUser={users.length <= 1}
      />

      <EditDatesModal
        isOpen={showEditDates}
        onClose={() => setShowEditDates(false)}
        tripDates={tripDates}
        onSave={updateTripDates}
      />

      <ClearDataModal
        isOpen={showClearData}
        onClose={() => setShowClearData(false)}
        onConfirm={handleClearData}
      />
    </div>
  );
};

// ==================== ONBOARDING MODAL ====================

const OnboardingModal = ({ isOpen, onComplete, onSkip }) => {
  const { t } = useLanguage();
  const { addUser, updateTripDates, userColors } = useUsers();
  const [step, setStep] = useState(1);
  const [members, setMembers] = useState([{ name: '', color: USER_COLORS[0].hex }]);
  const [startDate, setStartDate] = useState('2025-12-27');
  const [endDate, setEndDate] = useState('2025-12-30');
  const [dateError, setDateError] = useState('');

  const addMember = () => {
    const nextColorIndex = members.length % USER_COLORS.length;
    setMembers([...members, { name: '', color: USER_COLORS[nextColorIndex].hex }]);
  };

  const updateMember = (index, field, value) => {
    const updated = [...members];
    updated[index][field] = value;
    setMembers(updated);
  };

  const removeMember = (index) => {
    if (members.length > 1) {
      setMembers(members.filter((_, i) => i !== index));
    }
  };

  const canProceed = members.some(m => m.name.trim());

  const handleComplete = () => {
    if (new Date(endDate) <= new Date(startDate)) {
      setDateError(t('profile.validation.invalidDates'));
      return;
    }

    // Add all members with names
    members.forEach(m => {
      if (m.name.trim()) {
        addUser(m.name, m.color);
      }
    });

    // Set trip dates
    updateTripDates(startDate, endDate);

    onComplete();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-stone-900 rounded-3xl max-w-md w-full p-6 border border-stone-800 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <span className="text-5xl mb-4 block">🌴</span>
          <h1 className="text-2xl font-bold text-white mb-2">{t('onboarding.welcome')}</h1>
          <p className="text-stone-400">{t('onboarding.letsSetup')}</p>
          <button
            onClick={onSkip}
            className="mt-3 text-stone-500 text-sm hover:text-stone-300 transition-colors underline underline-offset-2"
          >
            {t('onboarding.skipForNow')}
          </button>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className={`w-3 h-3 rounded-full ${step >= 1 ? 'bg-amber-500' : 'bg-stone-700'}`} />
          <div className="w-8 h-0.5 bg-stone-700" />
          <div className={`w-3 h-3 rounded-full ${step >= 2 ? 'bg-amber-500' : 'bg-stone-700'}`} />
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-white">{t('onboarding.step1.title')}</h2>

            <div className="space-y-3 max-h-60 overflow-y-auto">
              {members.map((member, index) => (
                <div key={index} className="flex items-center gap-3 bg-stone-800/60 rounded-xl p-3">
                  <button
                    onClick={() => {
                      const nextColor = USER_COLORS[(USER_COLORS.findIndex(c => c.hex === member.color) + 1) % USER_COLORS.length].hex;
                      updateMember(index, 'color', nextColor);
                    }}
                    className="w-10 h-10 rounded-full flex-shrink-0 transition-transform hover:scale-110"
                    style={{ backgroundColor: member.color }}
                  />
                  <input
                    type="text"
                    value={member.name}
                    onChange={(e) => updateMember(index, 'name', e.target.value)}
                    placeholder={t('onboarding.step1.namePlaceholder')}
                    className="flex-1 bg-transparent text-white placeholder-stone-500 focus:outline-none"
                  />
                  {members.length > 1 && (
                    <button
                      onClick={() => removeMember(index)}
                      className="p-2 hover:bg-stone-700 rounded-lg"
                    >
                      <X size={16} className="text-stone-400" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={addMember}
              className="w-full py-2 rounded-xl border-2 border-dashed border-stone-700 text-stone-400 hover:border-stone-600 hover:text-stone-300 transition-colors flex items-center justify-center gap-2"
            >
              <Plus size={16} />
              {t('onboarding.step1.addAnother')}
            </button>

            <button
              onClick={() => setStep(2)}
              disabled={!canProceed}
              className={`w-full py-3 rounded-xl font-semibold transition-all duration-200 ${
                canProceed
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:shadow-lg hover:shadow-amber-500/25'
                  : 'bg-stone-800 text-stone-500 cursor-not-allowed'
              }`}
            >
              {t('common.next')}
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-white">{t('onboarding.step2.title')}</h2>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-stone-400 mb-1">{t('onboarding.step2.startDate')}</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setDateError('');
                  }}
                  className="w-full bg-stone-800 border border-stone-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-sm text-stone-400 mb-1">{t('onboarding.step2.endDate')}</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setDateError('');
                  }}
                  className="w-full bg-stone-800 border border-stone-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {dateError && (
                <p className="text-rose-400 text-sm flex items-center gap-1">
                  <AlertTriangle size={14} />
                  {dateError}
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 rounded-xl font-semibold bg-stone-800 text-stone-300 hover:bg-stone-700 transition-colors"
              >
                {t('common.back')}
              </button>
              <button
                onClick={handleComplete}
                className="flex-1 py-3 rounded-xl font-semibold bg-gradient-to-r from-teal-500 to-emerald-500 text-white hover:shadow-lg hover:shadow-teal-500/25 transition-all duration-200"
              >
                {t('onboarding.startPlanning')} →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ==================== USER SWITCHER MODAL ====================

const UserSwitcherModal = ({ isOpen, onClose, setActiveTab }) => {
  const { t } = useLanguage();
  const { users, activeUserId, setActiveUser } = useUsers();
  const { showToast } = useToast();

  const handleSwitch = (userId) => {
    setActiveUser(userId);
    const user = users.find(u => u.id === userId);
    showToast(`${t('userSwitcher.switchedTo')} ${user?.name}`, 'success');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center">
      <div
        className="bg-stone-900 rounded-t-3xl sm:rounded-3xl max-w-sm w-full p-4 border border-stone-800 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1 bg-stone-700 rounded-full mx-auto mb-4 sm:hidden" />

        <h2 className="text-lg font-semibold text-white mb-4">{t('userSwitcher.title')}</h2>

        <div className="space-y-2 max-h-80 overflow-y-auto">
          {users.map((user) => (
            <button
              key={user.id}
              onClick={() => handleSwitch(user.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                user.id === activeUserId
                  ? 'bg-stone-800'
                  : 'hover:bg-stone-800/50'
              }`}
              style={{
                boxShadow: user.id === activeUserId ? `0 0 20px ${user.color}30` : 'none'
              }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: user.color }}
              >
                {user.initials}
              </div>
              <span className="flex-1 text-left text-white font-medium">{user.name}</span>
              {user.id === activeUserId && (
                <Check size={18} className="text-emerald-400" />
              )}
            </button>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-stone-800">
          <button
            onClick={() => {
              onClose();
              setActiveTab('profile');
            }}
            className="w-full py-3 rounded-xl bg-stone-800 text-stone-300 font-medium hover:bg-stone-700 transition-colors flex items-center justify-center gap-2"
          >
            <Settings size={16} />
            {t('userSwitcher.manageFamily')}
          </button>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-2 py-3 text-stone-500 font-medium"
        >
          {t('common.cancel')}
        </button>
      </div>
    </div>
  );
};

// ==================== CHAT ASSISTANT ====================

const ChatAssistant = ({ onViewGolfCourse, onViewRestaurant }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasShownGreeting, setHasShownGreeting] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const { t } = useLanguage();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && !hasShownGreeting) {
      setMessages([{
        role: 'assistant',
        content: `👋 Hi! I'm your Palm Springs assistant.\n\nI can help you:\n• Find golf deals and courses\n• Recommend restaurants\n• Suggest activities & hikes\n• Answer trip questions\n• Plan your itinerary\n\nTry asking:\n💬 "Best golf deals under $100"\n💬 "Where should we eat dinner?"\n💬 "Easy hikes for beginners"`,
        timestamp: new Date()
      }]);
      setHasShownGreeting(true);
    }
  }, [isOpen, hasShownGreeting]);

  const suggestedQuestions = [
    { emoji: '🏌️', text: 'Golf deals' },
    { emoji: '🍽️', text: 'Dinner spots' },
    { emoji: '🥾', text: 'Easy hikes' },
    { emoji: '📅', text: 'Plan Saturday' },
    { emoji: '🏠', text: 'WiFi password' },
    { emoji: '💰', text: 'Budget activities' },
  ];

  const getContextForQuestion = (question) => {
    const lowerQ = question.toLowerCase();
    let context = '';

    // Golf context
    if (lowerQ.includes('golf') || lowerQ.includes('course') || lowerQ.includes('tee')) {
      context += `\n\nGOLF COURSES DATA:\n`;
      GOLF_COURSES.forEach(c => {
        context += `- ${c.name}: ${c.priceRange}, ${c.difficulty} difficulty, Slope ${c.slope}, Best time: ${c.bestTime}. ${c.decemberSuitability}\n`;
      });
    }

    // Restaurant context
    if (lowerQ.includes('eat') || lowerQ.includes('food') || lowerQ.includes('dinner') || lowerQ.includes('lunch') || lowerQ.includes('breakfast') || lowerQ.includes('restaurant')) {
      context += `\n\nRESTAURANT DATA:\n`;
      Object.values(RESTAURANTS).flat().slice(0, 15).forEach(r => {
        context += `- ${r.name}: ${r.cuisine}, ${r.priceRange}, ${r.neighborhood}. ${r.mustTry || ''}\n`;
      });
    }

    // Hiking context
    if (lowerQ.includes('hike') || lowerQ.includes('trail') || lowerQ.includes('walk') || lowerQ.includes('outdoor')) {
      context += `\n\nHIKING TRAILS:\n`;
      HIKING_TRAILS.forEach(t => {
        context += `- ${t.name}: ${t.difficulty}, ${t.distance}, ${t.elevationGain} elevation. ${t.highlight}\n`;
      });
    }

    // Pickleball context
    if (lowerQ.includes('pickleball') || lowerQ.includes('pickle')) {
      context += `\n\nPICKLEBALL VENUES:\n`;
      PICKLEBALL_VENUES.forEach(v => {
        context += `- ${v.name}: ${v.courts} courts, ${v.skillLevel}, ${v.type}. ${v.bestTime}\n`;
      });
    }

    // Activities context
    if (lowerQ.includes('activity') || lowerQ.includes('activities') || lowerQ.includes('do') || lowerQ.includes('spa') || lowerQ.includes('museum')) {
      context += `\n\nACTIVITIES:\n`;
      ACTIVITIES.slice(0, 10).forEach(a => {
        context += `- ${a.name}: ${a.category}, ${a.priceRange}, ${a.duration}. ${a.highlight}\n`;
      });
    }

    // Day trips context
    if (lowerQ.includes('day trip') || lowerQ.includes('drive') || lowerQ.includes('joshua') || lowerQ.includes('trip')) {
      context += `\n\nDAY TRIPS:\n`;
      DAY_TRIPS.forEach(t => {
        context += `- ${t.name}: ${t.driveTime} drive, ${t.type}. ${t.highlight}\n`;
      });
    }

    // WiFi/accommodation
    if (lowerQ.includes('wifi') || lowerQ.includes('password') || lowerQ.includes('stay') || lowerQ.includes('house') || lowerQ.includes('airbnb')) {
      context += `\n\nACCOMMODATION:\nStaying at: ${ACCOMMODATION.name}\nAddress: ${ACCOMMODATION.address}\nCheck-in: ${ACCOMMODATION.checkIn}\nCheck-out: ${ACCOMMODATION.checkOut}\nWiFi Network: ${ACCOMMODATION.wifi.network}\nWiFi Password: ${ACCOMMODATION.wifi.password}\nHost: ${ACCOMMODATION.contact.name}, Phone: ${ACCOMMODATION.contact.phone}`;
    }

    return context;
  };

  const handleSend = async (messageText = inputValue) => {
    if (!messageText.trim() || isLoading) return;

    const userMessage = {
      role: 'user',
      content: messageText.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const context = getContextForQuestion(messageText);

      const systemPrompt = `You are a helpful Palm Springs vacation assistant for a family trip Dec 27-30, 2025.

Current context:
- Weather: 68-75°F highs, clear skies expected
- Trip dates: Dec 27-30, 2025
- Accommodation: ${ACCOMMODATION.name}, ${ACCOMMODATION.address}
- WiFi: Network "${ACCOMMODATION.wifi.network}", Password "${ACCOMMODATION.wifi.password}"
- Host: ${ACCOMMODATION.contact.name}, ${ACCOMMODATION.contact.phone}

When answering:
- Be concise and helpful (2-3 paragraphs max)
- Use emojis sparingly for visual breaks
- Format lists with bullets when showing multiple options
- Include specific details (prices, times, locations)
- Suggest booking strategies when relevant

For golf questions, prioritize value courses:
- Tahquitz Creek Legend: $70-90 twilight
- Escena Golf Club: $80-110 twilight
- Eagle Falls: $80-110

For restaurants, mention reservation requirements.
${context}`;

      const conversationHistory = messages.slice(-10).map(m => ({
        role: m.role,
        content: m.content
      }));
      conversationHistory.push({ role: 'user', content: messageText });

      const response = await fetch('/.netlify/functions/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          system: systemPrompt,
          messages: conversationHistory
        })
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const data = await response.json();
      const assistantMessage = {
        role: 'assistant',
        content: data.content[0].text,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat API Error:', error);
      console.error('API Key configured?', !!import.meta.env.VITE_ANTHROPIC_API_KEY);
      console.error('API Key prefix:', import.meta.env.VITE_ANTHROPIC_API_KEY?.substring(0, 10) + '...');

      let errorMessage = '😅 Sorry, I\'m having trouble connecting right now.';
      if (!import.meta.env.VITE_ANTHROPIC_API_KEY) {
        errorMessage = '🔑 API key not configured. Please add VITE_ANTHROPIC_API_KEY to your environment variables.';
      } else if (error.message?.includes('401') || error.message?.includes('403')) {
        errorMessage = '🔑 API key is invalid. Please check your Anthropic API key.';
      }

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `${errorMessage}\n\nIn the meantime, you can browse the app tabs for golf courses, restaurants, and activities!`,
        timestamp: new Date(),
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestionClick = (text) => {
    handleSend(text);
  };

  const clearConversation = () => {
    setMessages([]);
    setHasShownGreeting(false);
  };

  return (
    <>
      {/* Floating AI Chat Button - Large & Prominent */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-28 right-4 flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-teal-500 via-emerald-500 to-teal-500 bg-[length:200%_100%] shadow-2xl shadow-teal-500/40 text-white font-semibold hover:scale-105 active:scale-95 transition-all z-40 ${!isOpen ? 'animate-shimmer' : ''}`}
        aria-label={isOpen ? 'Close chat' : 'Open AI assistant'}
      >
        {isOpen ? (
          <>
            <X size={22} />
            <span className="text-sm">Close</span>
          </>
        ) : (
          <>
            <Sparkles size={22} />
            <span className="text-sm">Ask AI</span>
          </>
        )}
      </button>

      {/* Chat Panel - Larger */}
      {isOpen && (
        <div className="fixed bottom-28 right-4 w-[calc(100vw-2rem)] sm:w-[420px] h-[550px] sm:h-[600px] bg-stone-950 rounded-3xl shadow-2xl border border-stone-800/80 flex flex-col overflow-hidden z-40 animate-slide-up">
          {/* Header */}
          <div className="bg-gradient-to-r from-teal-600 to-emerald-600 p-4 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2 text-white">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <Sparkles size={16} />
              </div>
              <div>
                <span className="font-semibold text-sm">Palm Springs Assistant</span>
                <p className="text-[10px] text-teal-100/80">Powered by Claude AI</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={clearConversation}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                title="Clear conversation"
              >
                <Trash2 size={16} className="text-white/80" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X size={18} className="text-white" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] ${
                    msg.role === 'user'
                      ? 'bg-teal-600/20 border border-teal-500/30 rounded-2xl rounded-br-md'
                      : 'bg-stone-800/60 border border-stone-700/50 rounded-2xl rounded-bl-md'
                  } px-4 py-3`}
                >
                  {msg.role === 'assistant' && (
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-5 h-5 rounded-full bg-teal-500/20 flex items-center justify-center">
                        <Sparkles size={10} className="text-teal-400" />
                      </div>
                      <span className="text-[10px] text-teal-400 font-medium">AI Assistant</span>
                    </div>
                  )}
                  <p className={`text-sm whitespace-pre-wrap ${
                    msg.role === 'user' ? 'text-teal-50' : 'text-stone-200'
                  }`}>
                    {msg.content}
                  </p>
                  <p className={`text-[10px] mt-2 ${
                    msg.role === 'user' ? 'text-teal-400/60 text-right' : 'text-stone-500'
                  }`}>
                    {msg.timestamp.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-stone-800/60 border border-stone-700/50 rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-teal-500/20 flex items-center justify-center">
                      <Sparkles size={10} className="text-teal-400" />
                    </div>
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-2 h-2 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-2 h-2 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 border-t border-stone-800/80 flex-shrink-0 bg-stone-900/50">
            {/* Suggested Questions */}
            <div className="flex gap-2 mb-3 overflow-x-auto pb-1 scrollbar-hide">
              {suggestedQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestionClick(q.text)}
                  disabled={isLoading}
                  className="flex-shrink-0 px-3 py-1.5 bg-stone-800/60 hover:bg-stone-700/60 border border-stone-700/50 rounded-full text-xs text-stone-300 hover:text-teal-300 transition-colors disabled:opacity-50"
                >
                  {q.emoji} {q.text}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div className="flex gap-2">
              <textarea
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything about Palm Springs..."
                disabled={isLoading}
                rows={1}
                className="flex-1 bg-stone-800/60 border border-stone-700/50 rounded-xl px-4 py-2.5 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:border-teal-500/50 focus:ring-1 focus:ring-teal-500/30 resize-none disabled:opacity-50"
                style={{ maxHeight: '100px' }}
              />
              <button
                onClick={() => handleSend()}
                disabled={!inputValue.trim() || isLoading}
                className="w-10 h-10 bg-gradient-to-br from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 disabled:from-stone-700 disabled:to-stone-700 rounded-xl flex items-center justify-center text-white transition-all disabled:opacity-50"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom animation styles */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .animate-shimmer {
          animation: shimmer 3s ease-in-out infinite;
        }
      `}</style>
    </>
  );
};

// ==================== TRANSLATE BUTTON (Fixed Top Right) ====================

const TranslateButton = () => {
  const { language, toggleLanguage } = useLanguage();

  return (
    <button
      onClick={toggleLanguage}
      className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 border border-violet-400/30 rounded-xl text-sm font-semibold text-white shadow-lg shadow-violet-500/30 transition-all active:scale-95"
    >
      <Globe size={20} />
      <span>{language === 'en' ? '🇻🇳 Dịch sang Tiếng Việt' : '🇺🇸 Translate to English'}</span>
    </button>
  );
};

// ==================== APP CONTENT (Inside UserProvider) ====================

const AppContent = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [detailItem, setDetailItem] = useState(null);
  const [showUserSwitcher, setShowUserSwitcher] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [hasSkippedOnboarding, setHasSkippedOnboarding] = useState(() => {
    try {
      return localStorage.getItem('palm-springs-skipped-onboarding') === 'true';
    } catch {
      return false;
    }
  });
  const { needsOnboarding } = useUsers();

  // Show onboarding when needed (unless skipped)
  useEffect(() => {
    if (needsOnboarding && !hasSkippedOnboarding) {
      setShowOnboarding(true);
    }
  }, [needsOnboarding, hasSkippedOnboarding]);

  const handleSkipOnboarding = () => {
    setHasSkippedOnboarding(true);
    setShowOnboarding(false);
    try {
      localStorage.setItem('palm-springs-skipped-onboarding', 'true');
    } catch {}
  };

  return (
    <FavoritesProvider>
      <FilterProvider>
        <ToastProvider>
          <div className="min-h-screen bg-stone-950 text-stone-100 font-sans antialiased">
            <style>{`
              @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&display=swap');
              * { font-family: 'DM Sans', system-ui, sans-serif; }
              .scrollbar-hide::-webkit-scrollbar { display: none; }
              .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
              @keyframes slide-up {
                from { transform: translateY(100%); opacity: 0; }
                to { transform: translateY(0); opacity: 1; }
              }
              .animate-slide-up { animation: slide-up 0.3s ease-out; }
            `}</style>

            {/* Fixed Translate Button - Top Right */}
            <TranslateButton />

            {activeTab === 'home' && <HomePage setActiveTab={setActiveTab} setDetailItem={setDetailItem} />}
            {activeTab === 'golf' && <GolfPage setDetailItem={setDetailItem} />}
            {activeTab === 'pickleball' && <PickleballPage />}
            {activeTab === 'food' && <FoodPage />}
            {activeTab === 'explore' && <ExplorePage />}
            {activeTab === 'profile' && <ProfilePage setActiveTab={setActiveTab} />}

            <NavBar
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onUserClick={() => setShowUserSwitcher(true)}
            />

            {/* AI Chat Assistant */}
            <ChatAssistant />

            {detailItem?.type === 'golf' && (
              <GolfDetailModal
                course={detailItem.item}
                onClose={() => setDetailItem(null)}
              />
            )}

            {/* User Switcher Modal */}
            <UserSwitcherModal
              isOpen={showUserSwitcher}
              onClose={() => setShowUserSwitcher(false)}
              setActiveTab={setActiveTab}
            />

            {/* Onboarding Modal */}
            <OnboardingModal
              isOpen={showOnboarding}
              onComplete={() => setShowOnboarding(false)}
              onSkip={handleSkipOnboarding}
            />
          </div>
        </ToastProvider>
      </FilterProvider>
    </FavoritesProvider>
  );
};

// ==================== MAIN APP ====================

export default function PalmSpringsApp() {
  return (
    <LanguageProvider>
      <UserProvider>
        <AppContent />
      </UserProvider>
    </LanguageProvider>
  );
}
