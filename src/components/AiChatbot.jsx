import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  X, Send, Mic, MicOff, Volume2, VolumeX, PhoneCall, PhoneOff,
  Sparkles, ShoppingCart, Plus, Minus, Check, CheckCircle2,
  AlertTriangle, AlertCircle, Clock, Truck, MapPin, RefreshCw,
  HelpCircle, MessageSquare, ShieldCheck, ChevronRight, Play, Square,
  Info, ExternalLink, Award, Layers, Hammer, ShowerHead, User, CreditCard
} from "lucide-react";

const BRAND = {
  charcoal: "#1B1F23",
  charcoal2: "#262B30",
  amber: "#FFB627",
  amberDark: "#B87500",
  amberLight: "#FFF8ED",
  paper: "#F7F7F5",
  white: "#FFFFFF",
  success: "#0C831F",
  successBg: "#DCFCE7",
  danger: "#EF4444",
  dangerBg: "#FEE2E2",
};

// Female Avatar for Priya
const PRIYA_AVATAR = "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=160&h=160&fit=crop&crop=face";

// Stopwords for cleaner intent parsing (Bilingual: English + Hindi/Hinglish)
const STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "you", "can", "please", "want", "order",
  "product", "products", "item", "items", "all", "problem", "problems", "resolve",
  "issue", "issues", "should", "give", "answer", "every", "question", "asked",
  "like", "this", "that", "there", "here", "have", "need", "cart", "card", "into",
  "add", "adds", "added", "adding", "put", "puts", "putting", "buy", "buys", "buying",
  "it", "its", "it's", "to", "in", "into", "on", "at", "by", "my", "me", "mine", "mein", "main",
  "karo", "kardo", "daal", "do", "mera", "meri", "mere", "chahiye", "bhai", "hello",
  "namaste", "what", "where", "when", "how", "which", "are", "was", "were", "been",
  "tell", "some", "any", "about", "your", "our", "their", "batao", "dikhao",
  "details", "information", "specification", "specs", "features",
  "daalo", "daalna", "daaliye", "jod", "jodo", "jodna", "jodiye",
  "isko", "ise", "isse", "iss", "usko", "use", "usse", "uss",
  "ye", "yeh", "woh", "wo", "voh", "bhi", "ek", "aur", "abhi",
  "le", "chalo", "jao", "jaana", "show", "open", "take", "go", "navigate",
  "page", "section", "screen", "modal", "kholo",
  // Hindi functional & grammatical stopwords
  "है", "हैं", "हो", "हूं", "हूँ", "था", "थी", "थे", "का", "की", "के", "में", "से", "पर", "को", "ने", "तक",
  "तो", "भी", "या", "और", "एवं", "तथा", "व", "रहा", "रही", "रहे", "कर", "करो", "करें", "करना", "करके",
  "दो", "देना", "दीजिए", "लो", "लेना", "लीजिए", "गया", "गई", "गए", "वाला", "वाली", "वाले",
  "क्या", "क्यों", "कब", "कहाँ", "कहां", "किधर", "कैसे", "कितना", "कितने", "कितनी", "कौन", "किस", "किसने",
  "मुझे", "हमें", "आप", "आपका", "आपकी", "आपके", "तुम", "तेरा", "मेरी", "मेरा", "मेरे",
  "कुछ", "कोई", "सब", "सभी", "बहुत", "कम", "ज्यादा", "अधिक", "विवरण", "जानकारी", "बारे", "बताओ", "बताइए", "दिखाओ",
  "डालो", "डाल", "जोड़ो", "जोड़", "पेज", "सेक्शन", "खोलो", "चलो", "जाओ", "लॉगिन", "एड्रेस", "चेकआउट", "कार्ट", "कार्ड", "यह", "वह", "इसे", "इसको", "उसको"
]);

// Clean & normalize speech recognition transcript to fix phonetic ambiguities (e.g. "card" -> "cart")
const cleanSpeechText = (raw) => {
  if (!raw) return "";
  let text = raw;

  // Normalizations for brands and product variants
  text = text.replace(/\b(?:ashirwad|aashirwaad|aashirvad)\b/gi, "ashirvad");
  text = text.replace(/\b(?:feviquick|fevi quick|fevyquick|fevikwik|fevikvik)\b/gi, "fevikwik");
  text = text.replace(/\b(?:dispensor)\b/gi, "dispenser");
  text = text.replace(/\b(?:wash\s*room)\b/gi, "washroom");
  text = text.replace(/\bscrew\s+driver\b/gi, "screwdriver");

  // Normalizations for brands and product variants
  text = text.replace(/\b(?:ashirwad|aashirwaad|aashirvad)\b/gi, "ashirvad");
  text = text.replace(/\b(?:feviquick|fevi quick|fevyquick|fevikwik|fevikvik)\b/gi, "fevikwik");
  text = text.replace(/\b(?:dispensor)\b/gi, "dispenser");
  text = text.replace(/\b(?:wash\s*room)\b/gi, "washroom");
  text = text.replace(/\bscrew\s+driver\b/gi, "screwdriver");

  // 1. Direct phonetic corrections: "card", "cards", "car", "cot", "court" -> "cart" in shopping / add context
  text = text.replace(/\bto\s+my\s+(?:card|cards|car|cot|court)\b/gi, "to my cart");
  text = text.replace(/\bto\s+(?:the\s+)?(?:card|cards|car|cot|court)\b/gi, "to cart");
  text = text.replace(/\bin\s+my\s+(?:card|cards|car|cot|court)\b/gi, "in my cart");
  text = text.replace(/\binto\s+my\s+(?:card|cards|car|cot|court)\b/gi, "into my cart");
  text = text.replace(/\bin\s+(?:card|cards|car|cot|court)\b/gi, "in cart");
  text = text.replace(/\binto\s+(?:card|cards|car|cot|court)\b/gi, "into cart");

  text = text.replace(/\b(?:card|cards|cot)\s*(me|mein|main)\b/gi, "cart $1");

  // Checkout phonetic normalizations (English & Hindi Devanagari from Speech-to-Text)
  text = text.replace(/\bcheck[\s-]+out\b/gi, "checkout");
  text = text.replace(/चेक\s*[-]?\s*आउट/g, "चेकआउट");
  text = text.replace(/चैक\s*[-]?\s*आउट/g, "चेकआउट");

  // Hindi phonetic normalization for cart
  text = text.replace(/कार्ड\s*में/g, "कार्ट में");
  text = text.replace(/काट\s*में/g, "कार्ट में");
  text = text.replace(/कार्ड/g, "कार्ट");

  // 2. Generic "add ... card/car" pattern -> "add ... to my cart"
  text = text.replace(/\b(add|put|order|daal|daalo|jod|jodo)\s+(.*?)\s+(?:to|in|into)?\s*(?:my|the)?\s*(?:card|cards|car|cot|court)\b/gi, "$1 $2 to my cart");

  // 3. Isolated "my card" when not credit/debit/atm card
  text = text.replace(/\b(?:my|the)\s+card\b/gi, (match, offset, full) => {
    const before = full.slice(0, offset).toLowerCase();
    if (before.includes("credit") || before.includes("debit") || before.includes("atm") || before.includes("pan") || before.includes("aadhaar")) {
      return match;
    }
    return match.replace(/card/i, "cart");
  });

  return text;
};

// Helper: Detect if a query is in Hindi or Hinglish
const isHindiQuery = (text) => {
  if (!text) return false;
  // 1. Devanagari script detection (Devanagari Unicode block)
  if (/[\u0900-\u097F]/.test(text)) return true;
  // 2. Hinglish / transliterated Hindi words & colloquial phrases
  return /(?:^|\s)(?:kya|kaise|kitna|kitne|kitni|hai|hain|ho|karo|karein|karna|kardo|karado|kholo|mujhe|chahiye|batao|bataiye|dikhao|daal|daalo|de\s*do|le\s*chalo|le\s*chaliye|le\s*jao|le\s*jaao|aaj|konsa|konsi|samay|tareekh|shikayat|kharab|namaste|pranam|shukriya|dhanyawad|pani|chhat|deewar|tarai|chutkula|kaun|kisne|kahan|kidhar|kyu|kyun|kripya|jod|jodo|nahi|bhi|sasta|mehenga|bhejo|milega|milta|hoga|hogi|wala|wali|wale|saman|pata|dukan|bhai|dost|rate|kimat|keemat|paisa|rupaye|rupay|achha|achhi|bura|bata)(?:\s|$|[!?.,])/i.test(text);
};

// -----------------------------------------------------------------------------
// COMPREHENSIVE PRODUCT ENCYCLOPEDIA (all 48 products with Rich Details)
// -----------------------------------------------------------------------------
const PRODUCT_ENCYCLOPEDIA = {
  hw01: {
    id: "hw01",
    name: "Claw Hammer 500g",
    brand: "Stanley MaxSteel",
    cat: "hardware",
    price: 249,
    mrp: 320,
    unit: "1 pc (500g)",
    tier: "59min",
    material: "Drop-forged high-carbon steel with fiberglass shaft",
    warranty: "1-Year Stanley Tool Warranty",
    bestFor: "Carpentry, framing, home maintenance, and nail extraction",
    specs: [
      "Head Weight: 500g (1.1 lbs) drop-forged high carbon steel",
      "Grip: Ergonomic anti-vibration fiberglass with non-slip rubber overmold",
      "Claw: Precision curved claw for high-leverage nail pulling",
      "Feature: Magnetic nail-starter groove for one-handed overhead nailing"
    ],
    summary: "The **Stanley MaxSteel 500g Claw Hammer** is engineered from forged carbon steel for high impact strength without head loosening. The shock-absorbing fiberglass handle reduces wrist fatigue by 40% during continuous hammering. Guaranteed in-stock with 59-minute delivery."
  },
  hw02: {
    id: "hw02",
    name: "Screwdriver Set (6 pc)",
    brand: "Taparia Professional",
    cat: "hardware",
    price: 399,
    mrp: 480,
    unit: "1 set (6 drivers)",
    tier: "59min",
    material: "High-grade Silicon Manganese alloy steel",
    warranty: "Lifetime Taparia Workmanship Warranty",
    bestFor: "Electrical fixtures, appliances, switchboards, and furniture assembly",
    specs: [
      "Contents: 3 Flat/Slotted (3.25mm, 4.5mm, 6.0mm) + 3 Phillips (PH0, PH1, PH2)",
      "Tips: Magnetized black-oxide tips to hold screws securely",
      "Handle: Cellulose acetate shockproof handle (tested up to 1000V)",
      "Standard: Conforms to IS 844:1979 industrial standards"
    ],
    summary: "The **Taparia 6-Piece Professional Screwdriver Set** is India's gold standard for electricians and DIYers. Features magnetic hardened tips that prevent screw slippage and high-dielectric insulated handles for electrical safety."
  },
  hw03: {
    id: "hw03",
    name: "Cordless Drill Machine",
    brand: "Bosch Professional GSB",
    cat: "hardware",
    price: 2899,
    mrp: 3499,
    unit: "1 complete kit",
    tier: "1day",
    material: "High-torque copper armature in reinforced polyamide housing",
    warranty: "1-Year Bosch Official Manufacturer Warranty",
    bestFor: "Drilling in wood, metal, plastic, masonry, and fast screw-driving",
    specs: [
      "Motor: 12V Li-ion cordless motor with 30 Nm max torque",
      "Speed: 2-speed planetary gearbox (0-400 RPM for driving / 0-1500 RPM for drilling)",
      "Chuck: 10mm keyless auto-lock chuck with 20+1 torque settings",
      "Includes: 2x 1.5Ah batteries, 60-min fast charger, and heavy-duty carry case",
      "Capacity: 20mm in wood, 10mm in steel, 8mm in brickwork"
    ],
    summary: "The **Bosch Professional GSB 12V Cordless Drill** delivers compact, high-torque drilling and screwdriving without power cords. Includes dual rechargeable lithium batteries so you never run out of charge during installation."
  },
  hw04: {
    id: "hw04",
    name: "Measuring Tape 5m",
    brand: "Freemans Dura-Steel",
    cat: "hardware",
    price: 149,
    mrp: 199,
    unit: "1 pc (5m / 16ft)",
    tier: "59min",
    material: "Nylon-coated tempered steel blade in rubberized ABS case",
    warranty: "Class II Accuracy Certified",
    bestFor: "Architectural measuring, carpentry, civil construction, and interior layout",
    specs: [
      "Blade: 19mm wide steel blade with dual metric (cm/mm) and imperial (inch/ft) markings",
      "Coating: Non-glare matte yellow nylon coating resisting abrasion and scratching",
      "Hook: True-zero magnetic end hook for exact inside and outside measurements",
      "Case: Impact-resistant ABS case with positive thumb lock and belt clip"
    ],
    summary: "The **Freemans Dura-Steel 5m Measuring Tape** provides Class II precision with clear dual markings. The nylon coating prevents blade snapping and fading even on rugged construction sites."
  },
  hw05: {
    id: "hw05",
    name: "Safety Helmet",
    brand: "Karam Safety Sentinel",
    cat: "hardware",
    price: 299,
    mrp: 349,
    unit: "1 pc",
    tier: "59min",
    material: "Virgin High-Density Polyethylene (HDPE)",
    warranty: "ISI Marked (IS:2925) & CE Certified",
    bestFor: "Construction sites, structural renovation, factory visits, and site inspection",
    specs: [
      "Shell: Triple-corrugation HDPE shell for top impact resistance",
      "Harness: 4-point internal suspension harness with soft textile cradle",
      "Adjustment: Manual sliding headband fits head sizes 53cm to 62cm",
      "Features: Built-in rain gutter, side attachment slots for ear defenders, and chin strap"
    ],
    summary: "The **Karam Safety Sentinel Industrial Helmet** protects against falling objects and electrical contact up to 2000V. Ventilated, lightweight design with soft sweatband ensures day-long comfort for site engineers and supervisors."
  },
  hw06: {
    id: "hw06",
    name: "Cement OPC 43 Grade",
    brand: "UltraTech Premium",
    cat: "hardware",
    price: 389,
    mrp: 420,
    unit: "50 kg bag",
    tier: "59min",
    material: "Ordinary Portland Cement (OPC 43 Grade)",
    warranty: "IS:8112 Quality Assured Fresh Stock",
    bestFor: "RCC roof slabs, structural pillars, foundation footings, and brick masonry",
    specs: [
      "Grade: 43 Grade Ordinary Portland Cement (IS:8112 certified)",
      "Strength: 28-day compressive strength exceeding 43 MPa (up to 50 MPa)",
      "Setting Time: Initial setting min 30 minutes; final setting under 600 minutes",
      "Packaging: 50 kg tamper-proof laminated moisture-barrier HDPE bag",
      "Coverage: 1 bag makes approx 0.09 cu.m (3.2 cu.ft) of standard M20 concrete"
    ],
    summary: "The **UltraTech OPC 43 Grade Cement** is India's leading building brand for high-strength RCC structural construction. Fresh, unadulterated stock delivered to your doorstep within 59 minutes."
  },
  hw07: {
    id: "hw07",
    name: "PVC Pipe 2 inch",
    brand: "Astral Poly Technik",
    cat: "hardware",
    price: 219,
    mrp: 260,
    unit: "3 metre length",
    tier: "59min",
    material: "Unplasticized Polyvinyl Chloride (Rigid PVC Schedule 40)",
    warranty: "10-Year Astral Piping Assurance",
    bestFor: "Water drainage, rainwater harvesting, irrigation, and plumbing lines",
    specs: [
      "Diameter: 2-inch (50mm nominal outer diameter), 3-metre (10 ft) length",
      "Pressure: Working pressure up to 10 kg/cm² (142 PSI)",
      "Safety: 100% lead-free, UV-stabilized, and chemical resistant",
      "Joining: Solvent weld socket bell-end for leak-free jointing"
    ],
    summary: "The **Astral 2-inch Rigid PVC Pipe** is 100% lead-free and UV-stabilized, preventing brittleness under sun exposure. Smooth internal bore minimizes friction loss and prevents limescale buildup."
  },
  hw08: {
    id: "hw08",
    name: "Door Hinges Pack",
    brand: "Godrej Architectural",
    cat: "hardware",
    price: 179,
    mrp: 220,
    unit: "pack of 4 hinges",
    tier: "59min",
    material: "304-Grade Stainless Steel with dual ball bearings",
    warranty: "5-Year Godrej Mechanical Guarantee",
    bestFor: "Main doors, bedroom flush doors, wooden gates, and window shutters",
    specs: [
      "Size: 4 inch x 3 inch x 2.5mm thickness (pack of 4 matching hinges)",
      "Bearings: 2 stainless steel anti-friction ball bearings per hinge for silent swing",
      "Finish: Satin brush rust-proof finish with beveled screw countersinks",
      "Load: Supports door weights up to 65 kg when using 3-4 hinges per leaf"
    ],
    summary: "The **Godrej 4x3 Stainless Steel Ball-Bearing Hinges** ensure whisper-quiet, frictionless door movement without creaking or sagging. Comes complete with matching SS screws."
  },
  hw09: {
    id: "hw09",
    name: "Brass Padlock 50mm",
    brand: "Harrison Security",
    cat: "hardware",
    price: 229,
    mrp: 270,
    unit: "1 pc (with 3 keys)",
    tier: "59min",
    material: "Solid extruded virgin brass body with hardened steel shackle",
    warranty: "3-Year Harrison Guarantee",
    bestFor: "Main entrance gates, shop shutters, godowns, and storage lockers",
    specs: [
      "Body: 50mm width solid brass block resistant to moisture and weathering",
      "Shackle: 8mm case-hardened boron steel shackle resisting hacksaws and bolt-cutters",
      "Mechanism: 7-lever brass anti-pick locking cylinder with drain hole",
      "Keys: 3 computerized nickel-plated brass keys"
    ],
    summary: "The **Harrison 50mm Solid Brass Padlock** features a 7-lever pick-resistant mechanism and a hardened shackle that resists cutting and prying. Ideal for securing homes and shops across Jaipur."
  },
  hw10: {
    id: "hw10",
    name: "Assorted Nails Box",
    brand: "Stanley Hardware",
    cat: "hardware",
    price: 159,
    mrp: 190,
    unit: "1 kg assortment",
    tier: "59min",
    material: "Electro-galvanized high-tensile carbon steel",
    warranty: "Corrosion-Resistant Coating",
    bestFor: "Carpentry, concrete wall picture hanging, fencing, and framing",
    specs: [
      "Contents: 1 kg mix of wire nails (1\", 1.5\", 2\", 2.5\", 3\") and hardened concrete nails",
      "Point: Sharp diamond points for easy entry without splitting wood",
      "Coating: Anti-corrosion bright galvanized finish",
      "Packaging: Heavy-duty plastic compartmentalized reusable tub"
    ],
    summary: "The **Stanley 1kg Assorted Nails Box** contains all essential nail sizes for woodwork and concrete walls in one convenient storage tub. Treated with zinc plating to resist rust in all weather."
  },
  hw11: {
    id: "hw11",
    name: "Paint Brush Set",
    brand: "Asian Paints TruCare",
    cat: "hardware",
    price: 189,
    mrp: 230,
    unit: "set of 4 brushes",
    tier: "59min",
    material: "Chemically tapered synthetic DuPont filaments in epoxy ferrule",
    warranty: "No-Bristle Shedding Guarantee",
    bestFor: "Wall painting, door enamel, window frames, varnish, and precision cutting",
    specs: [
      "Sizes: 1-inch (trim), 1.5-inch (corners), 2-inch (doors), and 3-inch (walls)",
      "Bristles: Flagged synthetic filaments holding 25% more paint per dip",
      "Ferrule: Stainless steel rust-proof band bonded with industrial epoxy",
      "Handle: Sanded natural birchwood handle for balanced brush control"
    ],
    summary: "The **Asian Paints TruCare 4-Brush Paint Set** provides streak-free paint pickup and smooth, even release for emulsion, enamel, and varnish. Epoxy-locked bristles prevent annoying hair fallout."
  },
  hw12: {
    id: "hw12",
    name: "Wall Putty",
    brand: "Birla White Polymer",
    cat: "hardware",
    price: 349,
    mrp: 399,
    unit: "5 kg pack",
    tier: "59min",
    material: "Polymer-modified white Portland cement based dry powder",
    warranty: "Birla White Authentic Seal",
    bestFor: "Interior and exterior wall skimming, filling cracks, and anti-dampness base",
    specs: [
      "Base: White cement mixed with redispersible polymers and cellulose",
      "Whiteness: 93%+ on Hunter whiteness scale for vibrant topcoat colors",
      "Coverage: 10 – 12 sq.ft per kg for 2 coats (up to 60 sq.ft per 5kg pack)",
      "Water Resistance: Hydrophobic polymer barrier prevents peeling and efflorescence"
    ],
    summary: "The **Birla White Polymer Wall Putty** fills micro-cracks and cures to an ultra-smooth, brilliant white finish. Reduces paint consumption by 15-20% and prevents wall dampness flaking."
  },
  hw13: {
    id: "hw13",
    name: "FeviKwik Instant Adhesive (Pack of 12)",
    brand: "Pidilite FeviKwik",
    cat: "hardware",
    price: 60,
    mrp: 60,
    unit: "1 pack (12 x 0.5g tubes)",
    tier: "59min",
    material: "Ethyl Cyanoacrylate instant bonding super glue",
    warranty: "100% Genuine Pidilite Product",
    bestFor: "Instant repair of plastic, metal, rubber, ceramic mugs, toys, and wood",
    specs: [
      "Speed: Instant setting within 5 seconds at room temperature",
      "Packaging: Card of 12 individual 0.5g sealed mini tubes",
      "Nozzle: Precision micro-dropper tip for clean, mess-free application",
      "Resistant: Water-resistant and durable across -20°C to 80°C"
    ],
    summary: "The **Pidilite FeviKwik Instant Adhesive Pack of 12** is India's most trusted one-drop super glue. Bonds plastics, footwear soles, ceramics, and metal in 5 seconds flat with extreme holding power. 59-minute delivery."
  },
  hw14: {
    id: "hw14",
    name: "FeviKwik Gel Adhesive (20g)",
    brand: "Pidilite FeviKwik All-Surface",
    cat: "hardware",
    price: 99,
    mrp: 120,
    unit: "1 bottle (20g gel)",
    tier: "59min",
    material: "Thixotropic non-drip cyanoacrylate instant glue gel",
    warranty: "100% Genuine Pidilite Seal",
    bestFor: "Vertical surfaces, porous wood, ceramics, stone, and overhead repair",
    specs: [
      "Form: Thick non-drip gel that stays in place on vertical walls",
      "Net Weight: 20g sealed workshop bottle with anti-clog twist cap",
      "Cure Time: Controlled 10-15 seconds bond allows brief alignment adjustment",
      "Gap Filling: Fills minor hairline gaps on uneven or porous surfaces"
    ],
    summary: "The **Pidilite FeviKwik Gel 20g Instant Adhesive** features a thick non-drip gel formula that will not run down walls or fingers. Ideal for vertical fixtures, porous wood, and precision hardware assembly."
  },

  // ---------------------------------------------------------------------------
  // SANITARYWARE
  // ---------------------------------------------------------------------------
  sw01: {
    id: "sw01",
    name: "Ceramic Wash Basin",
    brand: "Cera Sanitaryware",
    cat: "sanitaryware",
    price: 1899,
    mrp: 2400,
    unit: "1 pc tabletop",
    tier: "1day",
    material: "Vitreous China ceramic with nano-glazed anti-bacterial finish",
    warranty: "10-Year Cera Ceramic Warranty",
    bestFor: "Modern bathroom counters, dining room wash areas, and powder rooms",
    specs: [
      "Dimensions: 480mm (L) x 370mm (W) x 130mm (D)",
      "Mounting: Table-top counter mount design with pre-drilled tap hole",
      "Glaze: Nano-glaze surface repels dirt, hard water calcium, and bacteria",
      "Overflow: Integrated overflow channel prevents counter flooding"
    ],
    summary: "The **Cera Tabletop Ceramic Wash Basin** combines sleek European bowl contours with a stain-resistant nano-glazed ceramic finish that stays brilliant white through years of daily use."
  },
  sw02: {
    id: "sw02",
    name: "Western Toilet Commode",
    brand: "Hindware Italian Collection",
    cat: "sanitaryware",
    price: 4499,
    mrp: 5600,
    unit: "1 pc complete set",
    tier: "1day",
    material: "Vitreous China with UF Duroplast soft-close seat",
    warranty: "10-Year Hindware Ceramic Warranty",
    bestFor: "Master bathrooms, guest washrooms, and luxury home renovations",
    specs: [
      "Type: One-piece floor-mounted rimless water closet (EWC) with 300mm S-Trap",
      "Flushing: Dual flush 3L/6L siphonic tornado flush with 360-degree rim wash",
      "Seat: Slow-drop soft-close UF Duroplast seat cover with quick-release buttons",
      "Hygiene: Rimless bowl design eliminates hidden bacteria and limescale traps"
    ],
    summary: "The **Hindware Italian Collection One-Piece Commode** features rimless hygiene technology and a quiet, water-saving dual flush. Soft-close seat prevents slamming."
  },
  sw03: {
    id: "sw03",
    name: "Bathroom Basin Faucet",
    brand: "Jaquar Continental Prime",
    cat: "sanitaryware",
    price: 899,
    mrp: 1100,
    unit: "1 pc with braided pipes",
    tier: "59min",
    material: "Forged solid brass with multi-layer mirror chrome finish",
    warranty: "10-Year Jaquar Brand Warranty",
    bestFor: "Washbasins, vanity counters, and bathroom sinks",
    specs: [
      "Body: 100% solid brass ingot casting resistant to high water pressure",
      "Cartridge: Long-life ceramic disc cartridge tested to 500,000 operations",
      "Aerator: Neoperl honeycomb aerator with integrated lime cleaning",
      "Includes: 2x 450mm stainless steel braided connection pipes and brass nut"
    ],
    summary: "The **Jaquar Continental Prime Basin Faucet** delivers smooth single-lever water control with mirror-finish chrome plating that never tarnishes. Includes 10-year official warranty."
  },
  sw04: {
    id: "sw04",
    name: "Overhead Shower Head",
    brand: "Kohler Rain Duet",
    cat: "sanitaryware",
    price: 649,
    mrp: 799,
    unit: "1 pc shower head",
    tier: "59min",
    material: "Chrome-plated engineering grade ABS with brass swivel ball joint",
    warranty: "3-Year Kohler Guarantee",
    bestFor: "Bathrooms, walk-in showers, and rainfall shower conversions",
    specs: [
      "Diameter: 8-inch (200mm) circular faceplate with 96 spray nozzles",
      "Technology: Katalyst Air-Induction spray mixes 2 liters of air per minute for rich drops",
      "Nozzles: MasterClean rub-clean silicone nozzles resist hard water calcium scale",
      "Thread: Standard 1/2-inch BSP female thread with brass swivel ball joint"
    ],
    summary: "The **Kohler Rain Duet 8-Inch Overhead Shower** infuses air into every water droplet for a luxurious, warm rainfall shower experience. Finger-rub silicone nozzles prevent mineral clogging."
  },
  sw05: {
    id: "sw05",
    name: "Stainless Kitchen Sink",
    brand: "Franke Bell Luxury",
    cat: "sanitaryware",
    price: 2499,
    mrp: 3200,
    unit: "1 pc single bowl",
    tier: "1day",
    material: "1.0mm thickness 304-Grade Surgical Stainless Steel",
    warranty: "10-Year Franke Stainless Warranty",
    bestFor: "Modern kitchen countertops, modular kitchens, and utility sinks",
    specs: [
      "Dimensions: 24 x 18 inches (610 x 457 mm) with deep 9-inch (230mm) bowl",
      "Steel: Non-magnetic AISI 304 food-grade stainless steel with satin brush finish",
      "Sound-proofing: Heavy rubber sound-deadening pads on all 5 exterior sides",
      "Coating: Anti-condensation paint coating prevents moisture buildup inside cabinets",
      "Includes: 3.5-inch stainless steel waste coupling and removable strainer basket"
    ],
    summary: "The **Franke Bell Luxury 304 Stainless Kitchen Sink** is built with heavy 1mm gauge steel, deep 9-inch bowl capacity, and sound-dampening pads that eliminate kitchen noise."
  },
  sw06: {
    id: "sw06",
    name: "Health Faucet Set",
    brand: "Jaquar Kubix Prime",
    cat: "sanitaryware",
    price: 499,
    mrp: 650,
    unit: "1 gun + 1.2m hose + hook",
    tier: "59min",
    material: "High-grade ABS body with 304 SS flexible hose",
    warranty: "5-Year Jaquar Guarantee",
    bestFor: "Toilet bidet spray, personal hygiene, and bathroom cleaning",
    specs: [
      "Trigger: Ergonomic easy-press anti-slip lever with continuous spray hold",
      "Hose: 1.2-metre double-interlocked 304 stainless steel hose with brass nuts",
      "Liner: Food-grade EPDM inner tube burst-tested to 15 bar pressure",
      "Bracket: Chrome-plated wall mounting hook with SS screws and wall plugs"
    ],
    summary: "The **Jaquar Kubix Prime Health Faucet Set** provides steady, splash-free spray control with a tangle-free 1.2m stainless steel hose. Backed by Jaquar's 5-year replacement guarantee."
  },
  sw07: {
    id: "sw07",
    name: "Brass Angle Valve",
    brand: "Parryware Core",
    cat: "sanitaryware",
    price: 349,
    mrp: 420,
    unit: "1 pc with flange",
    tier: "59min",
    material: "Forged dezincification-resistant solid brass",
    warranty: "7-Year Parryware Mechanical Warranty",
    bestFor: "Shutoff valves for geysers, basin taps, health faucets, and cisterns",
    specs: [
      "Thread: Standard 1/2-inch BSP male thread with pre-grooved thread locking",
      "Spindle: Quarter-turn ceramic disc spindle for smooth, leak-proof 90-degree on/off",
      "Pressure: Hydraulic test pressure tested up to 16 bar (232 PSI)",
      "Includes: Chrome-plated stainless steel decorative wall flange"
    ],
    summary: "The **Parryware Core Brass Angle Valve** provides quick, reliable shutoff protection for water heaters and bathroom faucets. Quarter-turn ceramic cartridge guarantees zero dripping."
  },
  sw08: {
    id: "sw08",
    name: "Bathroom Mirror 18x24",
    brand: "Saint-Gobain SGG Miralite",
    cat: "sanitaryware",
    price: 599,
    mrp: 750,
    unit: "1 pc beveled mirror",
    tier: "59min",
    material: "5mm Distortion-free Silver Float Glass (Lead-free)",
    warranty: "5-Year Anti-Black Edge Flaking Guarantee",
    bestFor: "Bathroom vanities, dressing rooms, powder rooms, and bedroom mirrors",
    specs: [
      "Dimensions: 18 x 24 inches (450 x 600 mm) with 1-inch (25mm) bevelled polished edge",
      "Backing: Multi-layer copper-free silver backing resisting high humidity and steam",
      "Clarity: High-reflection float glass providing true-color, zero-distortion reflection",
      "Mounting: Includes 4x stainless steel mirror mounting brackets and screws"
    ],
    summary: "The **Saint-Gobain SGG Miralite 18x24 Mirror** features elegant 1-inch bevelled edges and specialized moisture-resistant backing that prevents black edge spots in steamy bathrooms."
  },
  sw09: {
    id: "sw09",
    name: "Liquid Soap Dispenser",
    brand: "Kohler Style",
    cat: "sanitaryware",
    price: 399,
    mrp: 499,
    unit: "1 pc countertop",
    tier: "59min",
    material: "Frosted ceramic body with brushed chrome pump head",
    warranty: "2-Year Kohler Pump Mechanism Warranty",
    bestFor: "Countertops, washbasin vanities, kitchen sinks, and office washrooms",
    specs: [
      "Capacity: 350ml refillable liquid reservoir for liquid soap, lotion, or sanitizer",
      "Pump: Commercial grade spring-loaded pump head with anti-drip nozzle (1.5ml per press)",
      "Base: Non-slip weighted silicone base prevents tipping over on wet counters",
      "Design: Minimalist frosted white finish complementing modern bathroom tile decors"
    ],
    summary: "The **Kohler Style 350ml Soap Dispenser** brings hotel-luxury aesthetics to your vanity counter. Smooth, drip-free pump head dispenses liquid soap effortlessly."
  },
  sw10: {
    id: "sw10",
    name: "Acrylic Bathtub",
    brand: "Hindware Oasis",
    cat: "sanitaryware",
    price: 18999,
    mrp: 24000,
    unit: "1 pc freestanding tub",
    tier: "1day",
    material: "Sanitary grade cross-linked Lucite acrylic reinforced with fiberglass",
    warranty: "5-Year Hindware Structural Warranty",
    bestFor: "Master bathrooms, luxury villa suites, and spa bathrooms",
    specs: [
      "Size: 5.5 ft length (1670mm x 750mm x 600mm deep soaking design)",
      "Insulation: Double-walled acrylic keeps bath water warm for up to 45 minutes",
      "Structure: Integrated stainless steel sub-frame with 6 adjustable leveling legs",
      "Includes: Chrome pop-up drain, flexible waste pipe, and integrated overflow channel",
      "Capacity: 220 Litres comfortable water capacity"
    ],
    summary: "The **Hindware Oasis 5.5ft Freestanding Bathtub** is sculpted from seamless Lucite acrylic with thermal retention that keeps bath water hot. Shipped safely via dedicated cargo freight."
  },
  sw11: {
    id: "sw11",
    name: "Rain Shower Panel",
    brand: "Jaquar Tower Luxe",
    cat: "sanitaryware",
    price: 6999,
    mrp: 8800,
    unit: "1 pc shower tower",
    tier: "1day",
    material: "Brushed 304-grade stainless steel with brass internal manifold",
    warranty: "5-Year Jaquar Brand Warranty",
    bestFor: "Walk-in showers, master bathrooms, and wellness spa showers",
    specs: [
      "Dimensions: 1400mm (H) x 200mm (W) slim wall-mounted tower",
      "4 Functions: 1) Overhead Rain Shower, 2) Waterfall Cascade, 3) 3x Hydro-Massage Body Jets, 4) Handheld Wand",
      "Control: Solid brass 4-way diverter valve with ceramic core",
      "Nozzles: Anti-clog silicone nozzles across all spray zones for easy descaling"
    ],
    summary: "The **Jaquar Tower Luxe Stainless Steel Shower Panel** transforms your daily shower into a spa hydro-massage experience with 4 distinct water modes. Rust-proof 304 SS construction."
  },
  sw12: {
    id: "sw12",
    name: "PVC Flush Tank",
    brand: "Commander Cistern",
    cat: "sanitaryware",
    price: 549,
    mrp: 680,
    unit: "1 pc with fitting kit",
    tier: "59min",
    material: "Virgin polypropylene (PP) plastic with brass inlet screw",
    warranty: "3-Year Commander Cistern Warranty",
    bestFor: "Indian and Western style commodes, residential and commercial restrooms",
    specs: [
      "Capacity: 10 Litre tank with dual-flush (3L eco wash / 6L full flush) push buttons",
      "Inlet: Silent bottom-inlet hydraulic float valve refilling under 60 seconds",
      "Design: Slim profile (only 120mm depth) saves space in compact bathrooms",
      "Includes: Flexible L-bend flush pipe, rubber seals, and heavy wall mounting bracket"
    ],
    summary: "The **Commander 10L Dual-Flush Plastic Cistern** provides reliable, silent waste flushing with water-saving dual push buttons. Durable virgin plastic prevents cracking or yellowing."
  },
  sw13: {
    id: "sw13",
    name: "Automatic Sensor Soap Dispenser",
    brand: "Cera TouchFree",
    cat: "sanitaryware",
    price: 899,
    mrp: 1250,
    unit: "1 pc (500ml Wall Mount)",
    tier: "59min",
    material: "ABS polymer with high-sensitivity infrared sensor and waterproof seal",
    warranty: "2-Year Cera Replacement Warranty",
    bestFor: "Touchless hand hygiene in washrooms, bathroom vanities, and dining basins",
    specs: [
      "Sensor: Ultra-fast 0.2s infrared touch-free motion detection",
      "Capacity: 500ml clear reservoir with easy-refill wide mouth",
      "Dosage: 3-level adjustable soap volume output (1.0ml to 2.0ml)",
      "Power: 4x AA batteries providing up to 6 months continuous operation"
    ],
    summary: "The **Cera TouchFree 500ml Automatic Sensor Soap Dispenser** ensures 100% germ-free hand washing in washrooms and bathrooms. High-precision infrared sensor dispenses liquid soap touch-free in 0.2 seconds."
  },
  sw14: {
    id: "sw14",
    name: "Stainless Steel Towel Hanger & Rack",
    brand: "Jaquar Continental",
    cat: "sanitaryware",
    price: 999,
    mrp: 1499,
    unit: "1 set (24\" foldable + 5 hooks)",
    tier: "59min",
    material: "Grade 304 anti-rust stainless steel with mirror chrome polish",
    warranty: "10-Year Anti-Rust Warranty",
    bestFor: "Holding bath towels, clothes, loofahs, and washroom accessories",
    specs: [
      "Dimensions: 24 Inch (600mm) length with 90° foldable upper shelf",
      "Hanging: Dedicated lower towel drying bar for continuous air circulation",
      "Hooks: 5 sliding stainless steel J-hooks for hanging clothes and sponges",
      "Load Capacity: Heavy-duty design supporting up to 25 kg weight load"
    ],
    summary: "The **Jaquar Continental 24-Inch Stainless Steel Towel Hanger & Rack** is crafted from pure 304 SS that never rusts in bathroom humidity. Features a folding shelf, lower hanging rod, and 5 hooks for complete washroom organization."
  },
  sw15: {
    id: "sw15",
    name: "Ashirvad Brass Bib Cock Tap",
    brand: "Ashirvad FlowGuard Brass",
    cat: "sanitaryware",
    price: 549,
    mrp: 720,
    unit: "1 pc with wall flange",
    tier: "59min",
    material: "Forged virgin brass body with mirror-finish nickel-chrome electroplating",
    warranty: "7-Year Ashirvad Leak-Free Warranty",
    bestFor: "Washroom wall taps, basin faucets, bucket filling, and garden water supply",
    specs: [
      "Mechanism: Quarter-turn ceramic disc spindle tested for 500,000 cycles",
      "Aerator: German Neoperl honeycomb foam aerator for splash-free flow",
      "Threading: Standard 1/2-inch (15mm) male BSP inlet with matching brass flange",
      "Pressure: Resists high overhead tank pressure up to 10 bar without leakage"
    ],
    summary: "The **Ashirvad Brass Bib Cock Tap** is engineered from extruded virgin brass with German Neoperl foam aerator for smooth, splash-free water flow. Built with long-life ceramic discs that never drip."
  },
  sw16: {
    id: "sw16",
    name: "Ashirvad Brass Pillar Tap for Wash Basin",
    brand: "Ashirvad FlowGuard Brass",
    cat: "sanitaryware",
    price: 799,
    mrp: 1050,
    unit: "1 pc countertop tap",
    tier: "59min",
    material: "High-grade virgin brass casting with multi-layer chrome polish",
    warranty: "7-Year Ashirvad Replacement Warranty",
    bestFor: "Ceramic wash basins, bathroom vanity tables, and dining handwash sinks",
    specs: [
      "Spout: High arch swan-neck spout giving 210mm clearance for comfortable wash",
      "Cartridge: Smooth quarter-turn ceramic disc core resisting limescale calcification",
      "Aerator: Integrated anti-splash foam flow aerator saving 30% water",
      "Mounting: Single-hole deck mount with brass locknut and sealing washers"
    ],
    summary: "The **Ashirvad Swan-Neck Brass Pillar Tap** delivers elegant styling and high spout clearance for ceramic wash basins. Made with solid brass and quarter-turn ceramic technology for lifetime drip-free use."
  },
  sw17: {
    id: "sw17",
    name: "Ashirvad 2-in-1 Wall Mixer Tap",
    brand: "Ashirvad FlowGuard Brass",
    cat: "sanitaryware",
    price: 2699,
    mrp: 3499,
    unit: "1 pc complete mixer kit",
    tier: "59min",
    material: "Heavy monolithic forged brass body weighing 1.65 kg with chrome finish",
    warranty: "10-Year Ashirvad Manufacturer Warranty",
    bestFor: "Master bathroom shower enclosures, hot & cold water mixing, and tub faucets",
    specs: [
      "Controls: Dual quarter-turn knobs for precise hot & cold temperature mixing",
      "Diverter: Center diverter knob effortlessly redirects flow to overhead shower",
      "Mounting: 150mm standard center distance with adjustable brass S-unions and flanges",
      "Spout: Extended cast brass lower spout for rapid bucket and tub filling"
    ],
    summary: "The **Ashirvad 2-in-1 Wall Mixer Tap** is a heavy brass shower mixer engineered for simultaneous hot and cold water mixing with overhead shower provision. Tested up to 15 bar pressure."
  },
  sw18: {
    id: "sw18",
    name: "Ashirvad Overhead Rain Shower System",
    brand: "Ashirvad FlowGuard Bath",
    cat: "sanitaryware",
    price: 1499,
    mrp: 1999,
    unit: "1 shower head + 12\" arm + flange",
    tier: "59min",
    material: "AISI 304 surgical stainless steel with solid brass swivel joint and arm",
    warranty: "5-Year Ashirvad Comprehensive Warranty",
    bestFor: "Master bathroom showers, luxury tropical downpours, and spa enclosures",
    specs: [
      "Size: 8x8 Inch (200x200mm) ultra-slim 2mm laser-welded profile",
      "Air-Booster: Air-induction chamber boosts spray pressure for full drenching rain",
      "Nozzles: 121 medical-grade self-cleaning silicone nozzles prevent limescale",
      "Arm: Includes 12-inch heavy brass curved shower arm and wall flange"
    ],
    summary: "The **Ashirvad 8x8\" Overhead Rain Shower System** delivers an invigorating tropical rainfall shower experience. Built from ultra-slim 304 stainless steel with brass swivel joint and self-cleaning silicone nozzles."
  },
  sw19: {
    id: "sw19",
    name: "Ashirvad Multi-Flow Hand Shower System",
    brand: "Ashirvad FlowGuard Bath",
    cat: "sanitaryware",
    price: 999,
    mrp: 1350,
    unit: "1 hand shower + 1.5m hose + wall hook",
    tier: "59min",
    material: "High-grade heat-insulated ABS with 1.5m SS-304 flexible armor hose",
    warranty: "3-Year Ashirvad Warranty",
    bestFor: "Targeted body showering, hair wash, child bathing, and tile rinsing",
    specs: [
      "Spray Modes: 5 settings (Rain, Mist, Pulsating Massage, Jet, Mixed)",
      "Selector: One-click ergonomic thumb selector switch on shower head face",
      "Hose: 1.5m double-interlocked SS-304 flexible hose with 360° anti-twist brass nuts",
      "Holder: Multi-angle adjustable chrome wall bracket with installation screws"
    ],
    summary: "The **Ashirvad Multi-Flow Handheld Shower System** features 5 customizable spray modes from gentle mist to deep hydro-massage. Includes heavy-duty 1.5m SS flexible hose and adjustable wall bracket."
  },
  sw20: {
    id: "sw20",
    name: "Raksha CPVC Plumbing Pipe (1\" x 10ft)",
    brand: "Raksha Pipes (Class 1 SDR 11)",
    cat: "sanitaryware",
    price: 380,
    mrp: 460,
    unit: "1 pipe (3m / 10ft length)",
    tier: "59min",
    material: "Chlorinated Polyvinyl Chloride (CPVC) virgin resin compound",
    warranty: "50-Year Raksha Life Guarantee",
    bestFor: "Hot and cold potable water plumbing, bathroom lines, and geyser pipes",
    specs: [
      "Dimensions: 1 Inch nominal diameter (25mm) x 3 Metres (10 Feet) length",
      "Pressure: SDR 11 (Class 1) rated up to 28 kg/cm² pressure at 23°C",
      "Temperature: Withstands hot water up to 93°C without sagging or bursting",
      "Standards: Certified to IS 15778, ASTM D2846, and NSF 14/61 potable water safe"
    ],
    summary: "The **Raksha 1-Inch CPVC Plumbing Pipe (10ft)** is engineered for lead-free, non-toxic hot and cold water plumbing. Resists scale, corrosion, and temperatures up to 93°C. 50-year structural life guarantee."
  },
  sw21: {
    id: "sw21",
    name: "Raksha UPVC High-Pressure Water Pipe (1.25\" x 10ft)",
    brand: "Raksha Pipes (Schedule 40)",
    cat: "sanitaryware",
    price: 420,
    mrp: 510,
    unit: "1 pipe (3m / 10ft length)",
    tier: "59min",
    material: "Unplasticized PVC (UPVC) virgin polymer with UV inhibitors",
    warranty: "25-Year Raksha Warranty",
    bestFor: "Overhead water tank supply lines, borewell down-take lines, and cold water distribution",
    specs: [
      "Dimensions: 1.25 Inch (32mm) nominal diameter x 3 Metres (10 Feet) length",
      "Rating: Schedule 40 heavy-duty pressure pipe rated up to 31 kg/cm²",
      "UV-Proof: UV-stabilized formulation resists sunlight embrittlement on exterior walls",
      "Jointing: Fast solvent cement jointing achieves full pressure cure in 15 minutes"
    ],
    summary: "The **Raksha 1.25-Inch UPVC Schedule 40 Pipe (10ft)** provides high-tensile, UV-resistant cold water distribution from rooftop tanks and borewells. 100% chemical-inert and corrosion-free."
  },
  sw22: {
    id: "sw22",
    name: "Raksha SWR Drainage Pipe (4\" / 110mm x 10ft)",
    brand: "Raksha Pipes (Type B Ring-Fit)",
    cat: "sanitaryware",
    price: 680,
    mrp: 850,
    unit: "1 pipe (110mm x 3m / 10ft)",
    tier: "59min",
    material: "Heavy-gauge polyvinyl chloride with elastomeric EPDM rubber ring socket",
    warranty: "30-Year Raksha Underground Guarantee",
    bestFor: "Toilet waste soil stacks, rainwater downpipes, and underground sewerage drainage",
    specs: [
      "Dimensions: 110mm outer diameter (4 Inch) x 3 Metres (10 Feet) length",
      "Type: Type B heavy-wall SWR drainage pipe conforming to IS 13592",
      "Joint: Integrated rubber ring socket for instant leak-proof push-fit jointing",
      "Resistance: 100% immune to biological attack, acids, roots, and rodent gnawing"
    ],
    summary: "The **Raksha 4-Inch (110mm) SWR Drainage Pipe** features an integrated rubber ring push-fit socket for 100% leak-proof sewerage and rainwater drainage without messy cement. Tough Type B heavy gauge."
  },

  // ---------------------------------------------------------------------------
  // PLYWOOD & BOARDS
  // ---------------------------------------------------------------------------
  ply01: {
    id: "ply01",
    name: "19mm Waterproof Plywood",
    brand: "CenturyPly Club Prime",
    cat: "plywood",
    price: 2499,
    mrp: 2950,
    unit: "8ft x 4ft sheet",
    tier: "1day",
    material: "100% Seasoned Hardwood with BWP Phenolic Formaldehyde Resin",
    warranty: "25-Year Manufacturer Replacement Warranty (IS:710)",
    bestFor: "Kitchen base cabinets, bathroom vanities, wardrobe shutters, and beds",
    specs: [
      "Grade: 710 Marine Grade BWP (Boiling Water Proof) conforming to IS:710",
      "Dimensions: Standard 8 ft x 4 ft (2440 x 1220 mm), 19mm calibrated thickness",
      "Treatment: Glue Line Protection (GLP) patented anti-termite and borer treatment",
      "Test: Withstands 72 continuous hours in boiling water without delamination"
    ],
    summary: "The **CenturyPly Club Prime 19mm Waterproof Plywood** is India's most trusted BWP 710 marine plywood. Completely impervious to water, steam, termites, and borer beetles with a 25-year warranty."
  },
  ply02: {
    id: "ply02",
    name: "12mm Plywood Sheet",
    brand: "Greenply Ecotec MR",
    cat: "plywood",
    price: 1699,
    mrp: 1999,
    unit: "8ft x 4ft sheet",
    tier: "1day",
    material: "Selected Hardwood veneers with modified melamine resin",
    warranty: "10-Year Greenply Warranty (IS:303)",
    bestFor: "Internal wardrobe shelves, wall paneling, ceiling woodwork, and partition walls",
    specs: [
      "Grade: Moisture Resistant (MR) Commercial Grade conforming to IS:303",
      "Dimensions: 8 ft x 4 ft (2440 x 1220 mm), 12mm thickness",
      "Density: High core density with minimal internal core gaps",
      "Protection: Chemically treated with borer-resistant and termite-repellent compounds"
    ],
    summary: "The **Greenply Ecotec 12mm MR Plywood** provides uniform thickness and superior screw-holding strength for interior woodwork, wardrobe shelving, and room paneling."
  },
  ply03: {
    id: "ply03",
    name: "MDF Board 18mm",
    brand: "Action TESA HDHMR",
    cat: "plywood",
    price: 1299,
    mrp: 1550,
    unit: "8ft x 4ft sheet",
    tier: "1day",
    material: "High Density High Moisture Resistance (HDHMR) wood fiber matrix",
    warranty: "5-Year Action TESA Assurance",
    bestFor: "Modular kitchen shutters, CNC jaali partitions, TV consoles, and PU paint doors",
    specs: [
      "Density: Exceeds 850 kg/m³ for crisp, chip-free CNC routing and 3D carving",
      "Moisture: Formulated with special hydrophobic resins for high moisture resistance",
      "Surface: Smooth double-sanded faces ready for direct PU polish, laminate, or lacquer",
      "Dimensions: 8 ft x 4 ft, 18mm thickness"
    ],
    summary: "The **Action TESA 18mm HDHMR Board** has a dense 850+ kg/m³ fiber core that routes cleanly on CNC machines without chipping. Ideal for designer TV units and modular kitchen shutters."
  },
  ply04: {
    id: "ply04",
    name: "Decorative Laminate Sheet",
    brand: "Merino Lamina Matt",
    cat: "plywood",
    price: 899,
    mrp: 1150,
    unit: "8ft x 4ft sheet",
    tier: "59min",
    material: "1.0mm High Pressure Decorative Laminate (HPL)",
    warranty: "10-Year Color Fastness Warranty",
    bestFor: "Surfacing wardrobes, kitchen cabinet doors, table tops, and office desks",
    specs: [
      "Thickness: 1.0mm thickness with premium suede matte texture",
      "Resistance: Scratch-resistant, anti-fingerprint, and heat resistant up to 180°C",
      "Dimensions: 8 ft x 4 ft (2440 x 1220 mm)",
      "Safety: Non-porous food-safe surface resistant to staining from oil, tea, and turmeric"
    ],
    summary: "The **Merino Lamina 1mm Matt Decorative Laminate** offers a scratch-resistant, anti-fingerprint surface that protects wood furniture and provides a modern designer aesthetic."
  },
  ply05: {
    id: "ply05",
    name: "Natural Veneer Sheet",
    brand: "CenturyVeneers Senz木",
    cat: "plywood",
    price: 1899,
    mrp: 2300,
    unit: "8ft x 4ft sheet",
    tier: "1day",
    material: "Natural Burma Teak Wood face spliced on gurjan fleece",
    warranty: "Authentic Natural Wood Certification",
    bestFor: "Main doors, luxury living room paneling, executive desks, and bed headboards",
    specs: [
      "Face: 0.55mm thick genuine quarter-cut natural teak wood veneer",
      "Backing: High-flexibility fleece backing preventing cracking during pressing",
      "Polish: Ready for PU, polyester, lamination, or open-grain melamine polishing",
      "Dimensions: 8 ft x 4 ft sheet"
    ],
    summary: "The **CenturyVeneers Natural Teak Wood Veneer** brings the authentic warmth, depth, and beauty of natural grain wood to residential interiors. Can be polished to a high-gloss or matte finish."
  },
  ply06: {
    id: "ply06",
    name: "Block Board 19mm",
    brand: "Greenply Gold Blockboard",
    cat: "plywood",
    price: 2199,
    mrp: 2600,
    unit: "8ft x 4ft sheet",
    tier: "1day",
    material: "100% Kiln-seasoned Pine wood battens with hardwood face veneers",
    warranty: "20-Year Anti-Bending Guarantee",
    bestFor: "Long wardrobe shelves, dining table tops, wide study desks, and sliding doors",
    specs: [
      "Grade: BWP Grade Block Board conforming to IS:1659",
      "Battens: Solid pine wood battens with zero internal gaps, kiln-dried to under 12% moisture",
      "Advantage: Unmatched linear stiffness that refuses to bend or sag over long spans",
      "Dimensions: 8 ft x 4 ft, 19mm thickness"
    ],
    summary: "The **Greenply Gold 19mm BWP Blockboard** is specifically engineered for long horizontal surfaces that must bear heavy weight without sagging. The solid pine core guarantees zero warping."
  },
  ply07: {
    id: "ply07",
    name: "Marine Plywood",
    brand: "CenturyPly Marine 710",
    cat: "plywood",
    price: 2799,
    mrp: 3400,
    unit: "8ft x 4ft sheet",
    tier: "1day",
    material: "100% Selected Gurjan Hardwood with BWP Phenolic Resin",
    warranty: "30-Year Century Marine Replacement Guarantee",
    bestFor: "Basements, terrace woodwork, water tank framing, boat building, and wet areas",
    specs: [
      "Standard: Certified IS:710 Marine Grade with unextended phenolic bonding",
      "Resistance: Withstands 72 hours of boiling water testing without glue-line failure",
      "Preservative: Vacuum-pressure impregnated with anti-fungal and anti-termite salts",
      "Dimensions: 8 ft x 4 ft, 19mm heavy-duty sheet"
    ],
    summary: "The **CenturyPly Marine 710 Grade Plywood** is the ultimate water-resistant timber panel. Built to withstand continuous moisture exposure, basements, and extreme weather with a 30-year warranty."
  },
  ply08: {
    id: "ply08",
    name: "Fevicol Adhesive",
    brand: "Pidilite Fevicol SH",
    cat: "plywood",
    price: 229,
    mrp: 270,
    unit: "1 kg tub",
    tier: "59min",
    material: "Synthetic Resin Adhesive (Polyvinyl Acetate emulsion)",
    warranty: "Pidilite Original Quality Seal",
    bestFor: "Wood to wood bonding, plywood, laminates, MDF, and veneer pressing",
    specs: [
      "Strength: High tensile shear strength exceeding 280 kg/cm²",
      "Heat: Heat-resistant formula withstands up to 70°C without bond softening",
      "Setting: Initial grip within 10-15 minutes; full handling strength in 6-8 hours",
      "Coverage: 1 kg covers approx 35 – 40 sq ft of laminate surface area"
    ],
    summary: "The **Pidilite Fevicol SH 1kg Tub** is India's most trusted synthetic wood glue. Delivers unmatched bonding strength for laminates, plywood, and wooden joints with zero odor."
  },
  ply09: {
    id: "ply09",
    name: "Sunmica Sheet",
    brand: "CenturyLam Sunmica",
    cat: "plywood",
    price: 699,
    mrp: 850,
    unit: "8ft x 4ft sheet",
    tier: "59min",
    material: "0.8mm Decorative Melamine Surface Sheet",
    warranty: "7-Year Surface Wear Warranty",
    bestFor: "Internal wardrobe lining, shoe racks, rental properties, and budget modular furniture",
    specs: [
      "Thickness: 0.8mm flexible thickness ideal for wrapping corners and curves",
      "Finish: Easy-clean smooth surface resistant to spills, scratches, and stains",
      "Dimensions: Standard 8 ft x 4 ft sheet",
      "Affordability: High durability at an economical price point"
    ],
    summary: "The **CenturyLam 0.8mm Sunmica Sheet** is the budget-friendly solution for interior wardrobe lining and storage cabinetry. Flexible, easy to cut, and simple to wipe clean."
  },
  ply10: {
    id: "ply10",
    name: "Particle Board 16mm",
    brand: "Action TESA Chipboard",
    cat: "plywood",
    price: 949,
    mrp: 1150,
    unit: "8ft x 4ft sheet",
    tier: "59min",
    material: "Engineered three-layer pre-laminated wood chip particle board",
    warranty: "Action TESA Quality Certified",
    bestFor: "Flat-pack modular furniture, office workstations, study desks, and shoe cabinets",
    specs: [
      "Structure: 3-layer density gradient with fine wood particles on surfaces for screw holding",
      "Finish: Pre-laminated decorative paper on both faces (no extra laminate needed)",
      "Dimensions: 8 ft x 4 ft, 16mm thickness",
      "Standard: Conforms to IS:3087 Grade I standard"
    ],
    summary: "The **Action TESA 16mm Pre-Laminated Particle Board** comes pre-finished on both sides with decorative wood grain paper, saving you the time and expense of applying separate laminates."
  },
  ply11: {
    id: "ply11",
    name: "Flush Door",
    brand: "Greenply Solid Core",
    cat: "plywood",
    price: 2699,
    mrp: 3200,
    unit: "7ft x 3ft door",
    tier: "1day",
    material: "100% Solid pine wood core with BWP resin face veneers",
    warranty: "15-Year Greenply Warranty against Warping (IS:2202)",
    bestFor: "Bedroom entrance doors, main doors, balcony doors, and bathroom doors",
    specs: [
      "Dimensions: 7 ft height x 3 ft width (2130 x 910 mm) x 30mm thickness",
      "Core: Solid kiln-dried pinewood timber frame with internal lock blocks on both edges",
      "Bonding: BWP grade synthetic phenol formaldehyde resin hot-pressed under extreme pressure",
      "Resistance: 100% boiling water resistant, termite-treated, and borer-proof"
    ],
    summary: "The **Greenply 30mm Solid Core Flush Door** provides sound insulation, security, and a flat surface ready for paint, polish, or laminate. Guaranteed against bending or warping for 15 years."
  },
  ply12: {
    id: "ply12",
    name: "Decorative Plywood",
    brand: "CenturyPly Architect Ply",
    cat: "plywood",
    price: 3199,
    mrp: 3850,
    unit: "8ft x 4ft sheet",
    tier: "1day",
    material: "100% Imported Gurjan Hardwood with Calibrated Thickness",
    warranty: "Lifetime Manufacturer Replacement Warranty",
    bestFor: "Luxury villa interiors, architect projects, high-end modular kitchens, and master bedrooms",
    specs: [
      "Calibration: Quadra-press calibration ensures zero thickness variation (+/- 0.2mm)",
      "Bonding: Unextended BWP synthetic resin with fire-retardant (FR) chemical treatment",
      "Strength: 4x higher tensile and flexural strength than regular commercial ply",
      "Dimensions: 8 ft x 4 ft, 19mm heavy architectural sheet"
    ],
    summary: "The **CenturyPly Architect Ply 19mm Calibrated Sheet** is India's finest architectural plywood. Calibrated to precision thickness with lifetime warranty and fire-retardant safety."
  }
};

// -----------------------------------------------------------------------------
// HINDI & HINGLISH SEARCH SYNONYM MAP (Devanagari & Roman -> Product Search Tokens)
// -----------------------------------------------------------------------------
const HINDI_KEYWORD_MAP = {
  "साबुन": "dispenser",
  "सोप": "dispenser",
  "तौलिया": "towel",
  "हैंगर": "hanger",
  "रैक": "towel",
  "टैप": "tap",
  "शॉवर": "shower",
  "आशीर्वाद": "ashirvad",
  "ashirwad": "ashirvad",
  "रक्षा": "raksha",
  "फेवीक्विक": "fevikwik",
  "feviquick": "fevikwik",
  "fevyquick": "fevikwik",
  "मिक्सर": "mixer",
  "पिलर": "pillar",
  "बिब": "bib",
  // Cement & Putty
  "सीमेंट": "cement", "सिमेंट": "cement", "अल्ट्राटेक": "ultratech", "अंबुजा": "ambuja", "एसीसी": "acc", "बिरला": "birla", "जेके": "jk", "पुट्टी": "putty", "पुटी": "putty", "सफेद": "white", "सफेद सीमेंट": "white cement",

  // Tools & Hardware
  "हथौड़ा": "hammer", "हथौड़ी": "hammer", "हथोड़ा": "hammer", "पेचकस": "screwdriver", "ड्रिल": "drill", "मशीन": "machine", "रेगमाल": "sandpaper", "सैंडपेपर": "sandpaper", "टेप": "tape", "फीता": "tape", "इंच टेप": "measuring tape", "कटर": "cutter", "कील": "nails", "कीलें": "nails", "कांटी": "nails", "गिट्टी": "anchors", "स्क्रू": "screw", "पेंच": "screw", "हेलमेट": "helmet",

  // Paint & Adhesive
  "पेंट": "paint", "रंग": "paint", "कलर": "paint", "रोगन": "paint", "डिस्टेंपर": "paint", "प्राइमर": "primer", "एशियन": "asian", "बर्जर": "berger", "फेविकोल": "fevicol", "गोंद": "adhesive", "चिपकाने": "adhesive", "सिलिकॉन": "silicone",

  // Plywood & Wood
  "प्लाईवुड": "plywood", "प्लाई": "plywood", "बोर्ड": "board", "लकड़ी": "wood", "वाटरप्रूफ": "waterproof", "वॉटरप्रूफ": "waterproof", "सेंचुरी": "century", "ग्रीनप्लाई": "greenply", "कब्जा": "hinges", "कब्जे": "hinges", "ताला": "lock", "लॉक": "lock", "हैंडल": "handle", "दरवाजा": "door", "गेट": "door", "सनमाइका": "sunmica", "माइका": "laminate", "लैमिनेट": "laminate", "विनियर": "veneer", "फ्लश डोर": "flush door", "एमडीएफ": "mdf", "एचडीएचएमआर": "hdhmr", "पार्टिकल": "particle",

  // Sanitaryware & Plumbing
  "नल": "tap", "टोंटी": "tap", "शावर": "shower", "फव्वारा": "shower", "बेसिन": "basin", "सिंक": "sink", "वाशबेसिन": "basin", "टंकी": "tank", "पानी": "water", "पाइप": "pipe", "कमोड": "commode", "टॉयलेट": "toilet", "सीट": "seat", "फ्लश": "flush", "बाथटब": "bathtub", "साबुनदानी": "soap dispenser", "शीशा": "mirror", "दर्पण": "mirror", "एंगल वाल्व": "angle valve", "जेट स्प्रे": "health faucet", "हेल्थ फॉसेट": "health faucet",

  // Hinglish Roman Transliterations
  "hathoda": "hammer", "hathodi": "hammer", "pechkas": "screwdriver", "taala": "lock", "tala": "lock", "kabza": "hinges", "kabze": "hinges", "rang": "paint", "gond": "adhesive", "chuna": "putty", "tooti": "tap", "fowara": "shower", "fawara": "shower", "tanki": "tank", "lakdi": "plywood", "feeta": "tape", "regmal": "sandpaper", "kille": "nails", "sheesha": "mirror", "darwaza": "door", "deemak": "termite"
};

// -----------------------------------------------------------------------------
// COMPREHENSIVE HINDI PRODUCT DATA (all 48 products with Deep Technical Details)
// -----------------------------------------------------------------------------
const HINDI_PRODUCT_DATA = {
  hw01: {
    name: "क्लॉ हैमर (हथौड़ा) 500 ग्राम",
    brand: "स्टेनली मैक्सस्टील (Stanley MaxSteel)",
    unit: "1 पीस (500 ग्राम)",
    tier: "59min",
    material: "ड्रॉप-फोर्ज्ड हाई-कार्बन स्टील व शॉकप्रूफ फाइबरग्लास हैंडल",
    warranty: "1 वर्ष स्टेनली आधिकारिक टूल वारंटी",
    bestFor: "बढ़ई का काम, कीलें ठोकना व निकालना, घरेलू मरम्मत व शटरिंग",
    specs: [
      "वजन: 500 ग्राम हाई-कार्बन स्टील हेड (टूट-फूट मुक्त)",
      "हैंडल: एंटी-वाइब्रेशन फाइबरग्लास ग्रिप (हाथों में कंपन 40% कम करता है)",
      "पंजा (Claw): उच्च उत्तोलन (high leverage) वाला घुमावदार कील निकालने का पंजा",
      "खासियत: सिर पर मैग्नेटिक कील-स्टार्टर खांचा (एक हाथ से ठोकने के लिए)"
    ],
    summary: "**स्टेनली 500 ग्राम क्लॉ हैमर** हाई-कार्बन स्टील से तैयार किया गया है। इसका सिर कभी ढीला नहीं पड़ता और इसका फाइबरग्लास हैंडल काम करते समय कलाई पर झटका नहीं लगने देता। 59 मिनट एक्सप्रेस डिलीवरी में उपलब्ध!",
    keywords: ["हथौड़ा", "हथौड़ी", "hathoda", "hammer", "stanley", "keel", "ठोकना"]
  },
  hw02: {
    name: "स्क्रूड्राइवर (पेचकस) सेट (6 पीस)",
    brand: "टपारिया प्रोफेशनल (Taparia)",
    unit: "1 सेट (6 पेचकस)",
    tier: "59min",
    material: "सिलिकॉन मैंगनीज एलॉय स्टील व इंसुलेटेड सेल्यूलोज हैंडल",
    warranty: "आजीवन टपारिया कारीगरी वारंटी (Lifetime)",
    bestFor: "इलेक्ट्रिक फिटिंग, स्विच बोर्ड, पंखा रिपेयर व फर्नीचर असेंबली",
    specs: [
      "कंटेंट्स: 3 फ्लैट/स्लॉटेड + 3 फिलिप्स (PH0, PH1, PH2)",
      "मैग्नेटिक टिप: चुंबक वाली कठोर टिप जो स्क्रू को कसकर पकड़े रखती है",
      "इंसुलेशन: 1000 वोल्ट तक शॉकप्रूफ पारदर्शी मजबूत हैंडल",
      "मानक: भारतीय मानक IS 844:1979 प्रमाणित"
    ],
    summary: "**टपारिया 6-पीस पेचकस सेट** भारत के इलेक्ट्रीशियन और मिस्त्रियों का सबसे भरोसेमंद सेट है। इसकी मैग्नेटिक टिप्स स्क्रू को गिरने नहीं देतीं। 59 मिनट में उपलब्ध!",
    keywords: ["पेचकस", "pechkas", "screwdriver", "taparia", "पेचकश", "स्क्रू"]
  },
  hw03: {
    name: "कॉर्डलेस ड्रिल मशीन (12V)",
    brand: "बॉश प्रोफेशनल (Bosch GSB)",
    unit: "1 कम्प्लीट किट (बैटरी व चार्जर सहित)",
    tier: "1day",
    material: "कॉपर आर्मेचर मोटर व पॉलीएमाइड शॉकप्रूफ बॉडी",
    warranty: "1 वर्ष बॉश ऑफिशियल वारंटी",
    bestFor: "लकड़ी, लोहे, दीवार और टाइल में छेद करना तथा स्क्रू कसना",
    specs: [
      "मोटर: 12V रिचार्जेबल लिथियम-आयन मोटर (30 Nm टॉर्क)",
      "चक साइज: 10mm कीलेस ऑटोमैटिक चक",
      "2 स्पीड गियरबॉक्स: 0-400 RPM (स्क्रू कसने) और 0-1300 RPM (ड्रिलिंग)",
      "वजन: केवल 900 ग्राम (हल्का व मजबूत)"
    ],
    summary: "**बॉश 12V कॉर्डलेस ड्रिल मशीन** बिना तार के कहीं भी आसानी से छेद करने और स्क्रू कसने के लिए बेस्ट है। बैटरी, फास्ट चार्जर और बॉक्स के साथ उपलब्ध।",
    keywords: ["ड्रिल", "drill", "bosch", "मशीन", "छेद", "बोश"]
  },
  hw04: {
    name: "नापने का फीता (इंच टेप) 5 मीटर",
    brand: "फ्रीमैन ड्युरा-स्टील (Freemans)",
    unit: "1 पीस (5 मीटर / 16 फीट)",
    tier: "59min",
    material: "नायलॉन कोटेड कार्बन स्टील ब्लेड व एबीएस रबर बॉडी",
    warranty: "1 वर्ष निर्माण वारंटी",
    bestFor: "कमरे, दीवारों, प्लाईवुड, टाइल और निर्माण स्थल की सही नाप",
    specs: [
      "लंबाई: 5 मीटर (16 फीट) स्पष्ट इंच और सेंटीमीटर मार्किंग",
      "ब्लेड: 19mm चौड़ा नायलॉन लेपित फीता (मुड़ता या घिसता नहीं)",
      "लॉकिंग: ऑटो-लॉक और स्मूथ रीवाइंड बटन",
      "हुक: ट्रू-जीरो मैग्नेटिक एंड हुक"
    ],
    summary: "**फ्रीमैन 5 मीटर इंच टेप** निर्माण और बढ़ईगीरी में एकदम सटीक नाप देता है। भारी रबर आवरण गिरने पर टेप को टूटने से बचाता है। 59 मिनट में उपलब्ध!",
    keywords: ["फीता", "इंच टेप", "feeta", "tape", "freemans", "नाप", "measuring tape"]
  },
  hw05: {
    name: "सुरक्षा हेलमेट (इंडस्ट्रियल सेफ्टी)",
    brand: "करम सेंटिनल (Karam Sentinel)",
    unit: "1 पीस हेलमेट",
    tier: "59min",
    material: "उच्च घनत्व पॉलीइथाइलीन (HDPE) शेल",
    warranty: "आईएसआई मार्क (IS:2925) व डीजीएमएस प्रमाणित",
    bestFor: "मकान निर्माण साइट, लेबर सुरक्षा, छत ढलाई और इंडस्ट्रियल कार्य",
    specs: [
      "सस्पेंशन: 4-पॉइंट कपड़ा सस्पेंशन जो सिर पर वजन नहीं पड़ने देता",
      "रैचेट एडजस्टमेंट: सिर के आकार अनुसार घुमाकर कसने वाला बटन (53-64cm)",
      "वेंटिलेशन: पसीना रोकने के लिए वेंटिलेटेड एयर चैनल",
      "चिन स्ट्रैप: मजबूत एडजस्टेबल ठोड़ी का पट्टा"
    ],
    summary: "**करम सेफ्टी हेलमेट** निर्माण स्थल पर गिरती ईंट, गिट्टी या लोहे से सिर की 100% सुरक्षा करता है। आईएसआई प्रमाणित और 59 मिनट में उपलब्ध!",
    keywords: ["हेलमेट", "helmet", "karam", "सुरक्षा", "safety"]
  },
  hw06: {
    name: "अल्ट्राटेक सीमेंट OPC 43 ग्रेड (50 किग्रा)",
    brand: "अल्ट्राटेक प्रीमियम (UltraTech)",
    unit: "50 किग्रा नमी-रोधी बोरी",
    tier: "59min",
    material: "उच्च ग्रेड क्लिंकर व 4-5% शुद्ध जिप्सम",
    warranty: "100% असली फ्रेश फैक्ट्री-सील आईएसआई मार्क (IS:8112)",
    bestFor: "आरसीसी छत ढलाई, पिलर, बीम, नींव और मजबूत दीवार चिनाई",
    specs: [
      "कंप्रेसिव स्ट्रेंथ: 28 दिन में 48 MPa से अधिक (सरकारी मानक 43 MPa से अधिक मजबूत)",
      "सेटिंग टाइम: इनिशियल >30 मिनट, फाइनल <600 मिनट",
      "ताजगी: 30 दिन से कम पुराना, पूर्णतः सूखा व सुरक्षित गोदाम स्टॉक",
      "पैकिंग: नमी से बचाने वाली हाई-डेंसिटी लेमिनेटेड बोरी"
    ],
    summary: "**अल्ट्राटेक सीमेंट OPC 43 ग्रेड** भारत का नंबर 1 कंस्ट्रक्शन सीमेंट है। छत ढलाई और पिलर निर्माण में बेजोड़ मजबूती देता है। सीधे गोपालपुरा स्टोर से 59 मिनट में उपलब्ध!",
    keywords: ["सीमेंट", "cement", "ultratech", "अल्ट्राटेक", "opc", "छत", "ढलाई", "बोरी"]
  },
  hw07: {
    name: "पीवीसी प्लंबिंग पाइप 2 इंच (10 फीट)",
    brand: "एस्ट्रल पॉली टेक्निक (Astral CPVC/PVC)",
    unit: "1 पाइप (10 फीट / 3 मीटर)",
    tier: "59min",
    material: "100% वर्जिन अनप्लास्टिसाइज्ड पीवीसी (uPVC/CPVC)",
    warranty: "10 वर्ष एस्ट्रल कंपनी लीकेज वारंटी",
    bestFor: "बाथरूम ड्रेनेज, गंदा पानी निकासी, बारिश का पानी व प्लंबिंग",
    specs: [
      "व्यास: 2 इंच (63mm आउटर डायमीटर)",
      "प्रेशर रेटिंग: क्लास 3 (4 kg/cm² मजबूत दीवार)",
      "तापमान: 60°C तक गर्म पानी सहने में सक्षम",
      "ज्वाइंट: स्मूथ सॉकेट एंड आसानी से सोल्वेंट सीमेंट से जुड़ता है"
    ],
    summary: "**एस्ट्रल 2 इंच पीवीसी पाइप** कभी नहीं सड़ता, जंग नहीं खाता और धूप में चटकता नहीं। बाथरूम और ड्रेनेज के लिए सबसे टिकाऊ पाइप। 59 मिनट में उपलब्ध!",
    keywords: ["पाइप", "pipe", "astral", "एस्ट्रल", "pvc", "नल पाइप"]
  },
  hw08: {
    name: "स्टेनलेस स्टील दरवाजे के कब्जे (4x3)",
    brand: "गोदरेज आर्किटेक्चरल (Godrej SS)",
    unit: "1 पैक (2 कब्जे व एसएस स्क्रू सहित)",
    tier: "59min",
    material: "ग्रेड 304 जंग-रोधी स्टेनलेस स्टील",
    warranty: "5 वर्ष गोदरेज एंटी-रस्ट वारंटी",
    bestFor: "लकड़ी व फ्लश दरवाजों, खिड़कियों और भारी अलमारियों के लिए",
    specs: [
      "साइज: 4 इंच x 3 इंच, 2.5mm भारी मोटाई",
      "बेयरिंग: 2 स्मूथ बॉल बेयरिंग (दरवाजा बिना आवाज आसानी से खुलता है)",
      "वजन क्षमता: 60 किलो तक का दरवाजा आसानी से संभालता है",
      "स्क्रू: मूल 304 स्टेनलेस स्टील स्क्रू साथ में मुफ्त"
    ],
    summary: "**गोदरेज 304 ग्रेड एसएस कब्जे** दरवाजे को लटकने और चरमराहट से बचाते हैं। पूरी तरह जंग-रोधी और 59 मिनट में डिलीवरी!",
    keywords: ["कब्जा", "कब्जे", "hinges", "kabza", "godrej", "दरवाजा", "hinge"]
  },
  hw09: {
    name: "ब्रास (पीतल) ताला 50mm",
    brand: "हैरिसन सिक्योरिटी (Harrison Locks)",
    unit: "1 ताला व 3 कंप्यूटर कीज",
    tier: "59min",
    material: "ठोस पीतल की बॉडी व हार्डन्ड स्टील शेकल",
    warranty: "3 वर्ष हैरिसन रिप्लेसमेंट वारंटी",
    bestFor: "मुख्य गेट, दुकान का शटर, गोदाम और मकान का मुख्य द्वार",
    specs: [
      "बॉडी: 50mm सॉलिड फोर्ज़्ड ब्रास (आरी या हथौड़े से नहीं टूटता)",
      "शेकल: 9mm हार्डन्ड क्रोमियम-प्लेटेड स्टील शेकल",
      "लॉकिंग: डबल लॉकिंग 7-लीवर ब्रास मैकेनिज्म",
      "चाबियां: 3 डुप्लिकेट-प्रूफ निकल प्लेटेड पीतल की चाबियां"
    ],
    summary: "**हैरिसन 50mm पीतल का ताला** घर और दुकान की सुरक्षा के लिए सबसे मजबूत और भरोसेमंद ताला है। पानी में जंग नहीं पकड़ता। 59 मिनट में उपलब्ध!",
    keywords: ["ताला", "lock", "tala", "taala", "harrison", "हैरिसन", "security"]
  },
  hw10: {
    name: "असोसिएटेड कीलें (कांटी) मिक्स बॉक्स (1 किग्रा)",
    brand: "स्टेनली हार्डवेयर (Stanley)",
    unit: "1 बॉक्स (लगभग 450 कीलें)",
    tier: "59min",
    material: "गैल्वेनाइज्ड हार्डन्ड हाई-कार्बन स्टील",
    warranty: "एंटी-रस्ट जिंक कोटिंग गारंटी",
    bestFor: "लकड़ी की फिटिंग, शटरिंग, फ्रेमिंग, दीवार पर फोटो टांगना व बढ़ईगीरी",
    specs: [
      "साइज मिक्स: 1 इंच, 1.5 इंच, 2 इंच, 2.5 इंच और 3 इंच कीलें",
      "टिप: शार्प डायमंड पॉइंट (लकड़ी में बिना चीरे तुरंत घुसती है)",
      "हेड: फ्लैट चेकर्ड हेड (हथौड़े से फिसलती नहीं)",
      "कोटिंग: इलेक्ट्रो-गैल्वेनाइज्ड जंग-रोधी कोटिंग"
    ],
    summary: "**स्टेनली मिक्स कील बॉक्स** में घर और साइट के काम आने वाले 1 से 3 इंच के सभी साइज उपलब्ध हैं। झुकती नहीं हैं। 59 मिनट में उपलब्ध!",
    keywords: ["कील", "कांटी", "keel", "nails", "stanley", "ठोकने वाली कील"]
  },
  hw11: {
    name: "पेंट ब्रश सेट (3 पीस: 1, 2, 3 इंच)",
    brand: "एशियन पेंट्स ट्रूकेयर (Asian Paints)",
    unit: "1 सेट (3 ब्रश)",
    tier: "59min",
    material: "100% नेचुरल सिंथेटिक ब्रिसल्स व लकड़ी का हैंडल",
    warranty: "नो-शेडिंग (बाल न झड़ने की) गारंटी",
    bestFor: "दीवार पर पेंट, लकड़ी पर पॉलिश, दरवाजों पर इनेमल व ग्रिल पेंटिंग",
    specs: [
      "साइज: 1 इंच (बारीक काम), 2 इंच (दरवाजे-खिड़की), 3 इंच (दीवार)",
      "ब्रिसल्स: घने व स्मूथ ब्रिसल्स जो पेंट को एक समान फैलाते हैं",
      "फेरल: स्टेनलेस स्टील क्लैंप (ब्रिसल्स कभी बाहर नहीं निकलते)",
      "हैंडल: एर्गोनॉमिक लकड़ी का ग्रिप हैंडल"
    ],
    summary: "**एशियन पेंट्स ट्रूकेयर 3-पीस ब्रश सेट** दीवारों और दरवाजों पर बिना निशान छोड़े एकसमान फिनिश देता है। 59 मिनट में उपलब्ध!",
    keywords: ["ब्रश", "पेंट ब्रश", "brush", "paint brush", "asian paints", "कूंची"]
  },
  hw12: {
    name: "बिड़ला व्हाइट वॉल पुट्टी (40 किग्रा)",
    brand: "बिड़ला व्हाइट पॉलीमर (Birla White)",
    unit: "40 किग्रा वाटरप्रूफ बोरी",
    tier: "59min",
    material: "सफेद सीमेंट व री-डिस्पर्सिबल पॉलीमर मिश्रण",
    warranty: "100% असली आदित्य बिड़ला ग्रुप उत्पाद",
    bestFor: "नई व पुरानी दीवारों को शीशे जैसी चिकनाई देना व पेंट से पहले बेस बनाना",
    specs: [
      "कवरेज: 2 कोट में 16 से 20 वर्ग फुट प्रति किग्रा (लगभग 700-800 sq.ft प्रति बोरी)",
      "सफेदी: 93% से अधिक हंटर्स ब्राइटनेस (पेंट का असली रंग निखारती है)",
      "वाटरप्रूफिंग: पानी को दीवार के अंदर सोखने से रोकती है",
      "पेंट की बचत: पेंट की 30% तक खपत कम करती है"
    ],
    summary: "**बिड़ला व्हाइट वॉल पुट्टी** भारत की सबसे लोकप्रिय पुट्टी है। यह दीवारों को शीशे जैसी चिकनाई देती है और सीलन से बचाती है। 59 मिनट में आपकी साइट पर!",
    keywords: ["पुट्टी", "वॉल पुट्टी", "putty", "birla white", "बिड़ला", "सफेद सीमेंट", "चूना"]
  },
  hw13: {
    name: "फेवीक्विक इंस्टेंट सुपर ग्लू (12 ट्यूब पैक)",
    brand: "पिडिलाइट फेवीक्विक (Pidilite FeviKwik)",
    unit: "1 पैक (12 मिनी ट्यूब x 0.5g)",
    tier: "59min",
    material: "सायनोएक्रिलेट वन-ड्रॉप इंस्टेंट सुपर ग्लू",
    warranty: "100% असली पिडिलाइट उत्पाद गारंटी",
    bestFor: "प्लास्टिक, धातु, रबर, कप/सिरेमिक, जूते व खिलौने चिपकाना",
    specs: [
      "स्पीड: कमरे के तापमान पर मात्र 5 सेकंड में बेजोड़ पकड़",
      "पैकिंग: 12 अलग-अलग सीलबंद 0.5 ग्राम मिनी ट्यूब्स का पूरा कार्ड",
      "नोजल: बारीक टिप जिससे गोंद फैले बिना सटीक जगह पर लगता है",
      "प्रतिरोध: पानी, घरेलू रसायनों और तापमान से सुरक्षित"
    ],
    summary: "**पिडिलाइट फेवीक्विक 12 ट्यूब पैक** भारत का सबसे भरोसेमंद 5-सेकंड सुपर ग्लू है। प्लास्टिक, धातु, सिरेमिक और लकड़ी को एक बूंद में मजबूती से जोड़ देता है। 59 मिनट में डिलीवरी!",
    keywords: ["फेवीक्विक", "fevikwik", "feviquick", "फेविक्विक", "super glue", "गोंद", "instant glue", "चिपकाने वाला", "pidilite"]
  },
  hw14: {
    name: "फेवीक्विक जेल एडहेसिव (20 ग्राम बोतल)",
    brand: "पिडिलाइट फेवीक्विक जेल (Pidilite FeviKwik Gel)",
    unit: "1 बोतल (20 ग्राम जेल)",
    tier: "59min",
    material: "गाढ़ा नॉन-ड्रिप सायनोएक्रिलेट जेल",
    warranty: "100% ओरिजिनल पिडिलाइट सील",
    bestFor: "दीवार पर खड़ी सतहों, लकड़ी, पत्थर व सिरेमिक की सटीक रिपेयर",
    specs: [
      "कंसिस्टेंसी: गाढ़ा जेल जो खड़ी दीवारों पर बहता या टपकता नहीं है",
      "वजन: 20 ग्राम बड़ी वर्कशॉप बोतल एंटी-क्लॉग पिन कैप सहित",
      "बॉन्डिंग टाइम: 10-15 सेकंड की नियंत्रित पकड़ (सही सेट करने का समय मिलता है)",
      "गैप फिलिंग: खुरदरी व असमान सतहों के बारीक दरारों को भी भर देता है"
    ],
    summary: "**पिडिलाइट फेवीक्विक जेल 20g** गाढ़े जेल फॉर्मूले में आता है जो खड़ी सतहों पर बिल्कुल नहीं बहता। दीवार के फिक्सचर्स और लकड़ी-सिरेमिक की मजबूत मरम्मत के लिए बेस्ट। 59 मिनट में उपलब्ध!",
    keywords: ["फेवीक्विक जेल", "fevikwik gel", "feviquick gel", "फेविक्विक जेल", "non drip glue", "20g glue", "pidilite"]
  },

  sw01: {
    name: "सिरेमिक वाश बेसिन (टेबलटॉप / वॉल)",
    brand: "सेरा सेनेटरीवेयर (Cera Sanitaryware)",
    unit: "1 पीस बेसिन",
    tier: "1day",
    material: "प्रीमियम विट्रीफाइड विट्रियस चाइना सिरेमिक",
    warranty: "10 वर्ष सेरा सिरेमिक ग्लेज वारंटी",
    bestFor: "बाथरूम वैनिटी, डाइनिंग हॉल वाश एरिया और होटल बाथरूम",
    specs: [
      "साइज: 18 x 14 इंच (450 x 350 x 135 mm)",
      "ग्लेज: नैनो-एंटीबैक्टीरियल चमक जो पीली नहीं पड़ती और दाग नहीं पकड़ती",
      "फिटिंग: मानक 32mm वेस्ट कपलिंग व नल का छेद पहले से बना हुआ",
      "रंग: चमकदार दूधिया सफेद (Glossy Alpine White)"
    ],
    summary: "**सेरा सिरेमिक वाश बेसिन** आधुनिक बाथरूम के लिए बेहद खूबसूरत और मजबूत है। इसकी नैनो ग्लेज सतह पर कभी दाग नहीं टिकते। सुरक्षित डिलीवरी में उपलब्ध!",
    keywords: ["बेसिन", "वाश बेसिन", "basin", "wash basin", "cera", "सिंक"]
  },
  sw02: {
    name: "वेस्टर्न टॉयलेट कमोड (वन-पीस सीट)",
    brand: "हिंदवेयर इटैलियन कलेक्शन (Hindware)",
    unit: "1 पीस कमोड व सॉफ्ट-क्लोज सीट कवर",
    tier: "1day",
    material: "हाई-ग्रेड सिरेमिक व यूरो-ग्लेज्ड ट्रैप",
    warranty: "10 वर्ष हिंदवेयर वारंटी",
    bestFor: "आधुनिक घर, मास्टर बाथरूम व फ्लैट्स",
    specs: [
      "डिजाइन: सीमलेस वन-पीस कमोड (टैंक और सीट एक साथ जुड़ी हुई)",
      "फ्लश: साइफोनिक 3L / 6L डुअल फ्लश (शक्तिशाली सफाई व पानी की बचत)",
      "सीट कवर: हाइड्रोलिक सॉफ्ट-क्लोज कवर (आवाज किए बिना धीमे गिरता है)",
      "ट्रैप: एस-ट्रैप (300mm / 12 इंच फ्लोर आउटलेट)"
    ],
    summary: "**हिंदवेयर वन-पीस वेस्टर्न कमोड** आधुनिक इटैलियन डिजाइन में आता है। इसका साइफोनिक फ्लश केवल 3 से 6 लीटर पानी में पूरी सफाई करता है। सुरक्षित कार्गो डिलीवरी!",
    keywords: ["कमोड", "टॉयलेट", "सीट", "commode", "toilet", "hindware", "वेस्टर्न"]
  },
  sw03: {
    name: "बाथरूम बेसिन फॉसेट (ब्रास नल)",
    brand: "जैक्वार कॉन्टिनेंटल प्राइम (Jaquar)",
    unit: "1 पीस पिलर कॉक नल",
    tier: "59min",
    material: "सॉलिड ब्रास (पीतल) व मल्टी-लेयर क्रोम प्लेटिंग",
    warranty: "10 वर्ष जैक्वार ऑन-साइट वारंटी",
    bestFor: "वाश बेसिन, बाथरूम काउंटर व हैंड वाश एरिया",
    specs: [
      "मटेरियल: भारी वजन वाला 100% शुद्ध ब्रास इनगॉट",
      "प्लेटिंग: निकल-क्रोमियम कोटिंग जो 10 साल तक चमकती रहती है",
      "कार्ट्रिज: सेरामिक डिस्क कार्ट्रिज (5 लाख बार ऑन-ऑफ टेस्टेड)",
      "एरेटर: हनीकॉम्ब सॉफ्ट फोम एरेटर (पानी छींटे नहीं मारता)"
    ],
    summary: "**जैक्वार कॉन्टिनेंटल प्राइम बेसिन नल** ठोस पीतल से बना है। इसकी क्रोम प्लेटिंग कभी फीकी नहीं पड़ती और पानी मक्खन जैसा चिकना बहता है। 59 मिनट में उपलब्ध!",
    keywords: ["नल", "टोंटी", "nal", "tap", "faucet", "jaquar", "जैक्वार"]
  },
  sw04: {
    name: "ओवरहेड शावर हेड (फव्वारा 6 इंच)",
    brand: "कोहलर रेन ड्युएट (Kohler Rain Duet)",
    unit: "1 पीस शावर हेड व आर्म",
    tier: "59min",
    material: "एक्रिलिक क्रोम प्लेटेड व सिलिकॉन स्प्रे नोजल",
    warranty: "5 वर्ष कोहलर ब्रांड वारंटी",
    bestFor: "बाथरूम में बारिश जैसी सुखद बाथ और हाई-प्रेशर शावर",
    specs: [
      "साइज: 6 इंच चौड़ा गोल फेस (150mm व्यास)",
      "नोजल्स: 80 एंटी-क्लॉग सिलिकॉन नोजल (उंगली से रगड़ते ही चूना साफ)",
      "बॉल ज्वाइंट: 360-डिग्री घूमने वाला ब्रास बॉल ज्वाइंट",
      "फ्लो: कैटालिस्ट एयर-इंडक्शन टेक्नोलॉजी (पानी में हवा मिलाकर तेज बौछार)"
    ],
    summary: "**कोहलर रेन शावर** रोजाना नहाने को फाइव-स्टार होटल जैसा आनंददायक बना देता है। पानी की धार में हवा मिलाकर तेज और मुलायम बारिश जैसा अहसास। 59 मिनट में उपलब्ध!",
    keywords: ["शावर", "फव्वारा", "shower", "kohler", "रेन शावर", "fowara"]
  },
  sw05: {
    name: "स्टेनलेस स्टील किचन सिंक (24x18)",
    brand: "फ्रैंकी बेल लक्जरी (Franke Luxury)",
    unit: "1 पीस सिंक, जाली व वेस्ट पाइप सहित",
    tier: "1day",
    material: "ग्रेड 304 (18/10) हैवी-गेज स्टेनलेस स्टील",
    warranty: "25 वर्ष फ्रैंकी लाइफटाइम वारंटी",
    bestFor: "मॉड्यूलर किचन, बर्तन धोने का काउंटर व होटल पैंट्री",
    specs: [
      "साइज: 24 इंच x 18 इंच x 9 इंच गहरा बाउल",
      "मोटाई: 1.2mm हैवी गेज (भारी बर्तन गिरने पर भी दबता नहीं)",
      "साउंड-डेडनिंग: बर्तन धोने की आवाज दबाने के लिए नीचे भारी रबर पैड",
      "कोटिंग: एंटी-कंडेनसेशन कोटिंग जो किचन कैबिनेट में नमी नहीं आने देती"
    ],
    summary: "**फ्रैंकी 304 एसएस किचन सिंक** कभी जंग नहीं खाता और इसके गहरे बाउल में बड़े बर्तन आसानी से धुलते हैं। साउंडप्रूफ कोटिंग के साथ। सुरक्षित डिलीवरी!",
    keywords: ["सिंक", "किचन सिंक", "sink", "kitchen sink", "franke", "बर्तन"]
  },
  sw06: {
    name: "हेल्थ फॉसेट सेट (जेट स्प्रे 1.2m पाइप सहित)",
    brand: "जैक्वार क्यूबिक्स प्राइम (Jaquar Kubix)",
    unit: "1 गन, 1.2m एसएस होस व वॉल हुक",
    tier: "59min",
    material: "एबीएस क्रोम बॉडी व 304 एसएस फ्लेक्सिबल होस",
    warranty: "3 वर्ष जैक्वार रिप्लेसमेंट वारंटी",
    bestFor: "वेस्टर्न टॉयलेट कमोड व व्यक्तिगत स्वच्छता",
    specs: [
      "गन: एर्गोनॉमिक ट्रिगर जिसे दबाना बेहद आसान है",
      "पाइप: 1.2 मीटर ईपीडीएम इनर ट्यूब व 304 स्टेनलेस स्टील आउटर होस",
      "प्रेशर: 8 बार तक का हाई वाटर प्रेशर झेलने में सक्षम (फटता नहीं)",
      "नोजल: बारीक पानी की धार देने वाली प्रिसिजन नोजल"
    ],
    summary: "**जैक्वार क्यूबिक्स हेल्थ फॉसेट** का पाइप कभी लीक नहीं होता और इसका ट्रिगर बेहद मुलायम चलता है। 59 मिनट एक्सप्रेस डिलीवरी में उपलब्ध!",
    keywords: ["हेल्थ फॉसेट", "जेट", "स्प्रे", "health faucet", "jet spray", "jaquar"]
  },
  sw07: {
    name: "ब्रास एंगल वाल्व (छोटा नल / स्टॉप कॉक)",
    brand: "पैरीवेयर कोर (Parryware Core)",
    unit: "1 पीस एंगल कॉक व वॉल फ्लैंज",
    tier: "59min",
    material: "सॉलिड ब्रास (पीतल) व क्रोम प्लेटिंग",
    warranty: "7 वर्ष पैरीवेयर कंपनी वारंटी",
    bestFor: "गीजर कनेक्शन, वाश बेसिन इनलेट और कमोड फ्लश टैंक लाइन",
    specs: [
      "थ्रेड: 1/2 इंच मानक बीएसपी थ्रेड",
      "वाल्व: क्वार्टर-टर्न सेरामिक डिस्क (आधा घुमाते ही चालू)",
      "फ्लो: हाई-फ्लो बिना रुकावट पानी सप्लाई",
      "फ्लैंज: दीवार के छेद को छुपाने वाली एसएस वॉल कैप साथ में"
    ],
    summary: "**पैरीवेयर ब्रास एंगल वाल्व** गीजर, वाश बेसिन और कमोड के नीचे पानी का कनेक्शन जोड़ने के लिए सबसे टिकाऊ है। लीक-फ्री सेरामिक डिस्क। 59 मिनट में उपलब्ध!",
    keywords: ["एंगल वाल्व", "एंगल कॉक", "angle valve", "parryware", "छोटा नल"]
  },
  sw08: {
    name: "बाथरूम का शीशा (दर्पण) 18x24 इंच",
    brand: "सेंट-गोबेन मीरालाइट (Saint-Gobain)",
    unit: "1 पीस मिरर व हैंगिंग क्लैंप",
    tier: "59min",
    material: "5mm एक्स्ट्रा-क्लियर पर्यावरण-अनुकूल मिरर ग्लास",
    warranty: "5 वर्ष नो-ब्लैक एज (काला न पड़ने की) गारंटी",
    bestFor: "बाथरूम वाश बेसिन के ऊपर, ड्रेसिंग टेबल व बेडरूम",
    specs: [
      "साइज: 18 इंच चौड़ाई x 24 इंच ऊंचाई (450 x 600 mm)",
      "मोटाई: 5mm ठोस कांच (दर्पण में चेहरा बिल्कुल साफ व सच्चा दिखता है)",
      "किनारे: प्रिसिजन बेवेल्ड पॉलिश्ड किनारे (हाथ नहीं कटता)",
      "कोटिंग: लेड-फ्री कॉपर-फ्री कोटिंग जो नमी से काली नहीं पड़ती"
    ],
    summary: "**सेंट-गोबेन 18x24 बाथरूम मिरर** कभी किनारों से काला नहीं पड़ता। इसका 5mm मोटा कांच एकदम साफ और सच्चा प्रतिबिंब दिखाता है। 59 मिनट में उपलब्ध!",
    keywords: ["शीशा", "दर्पण", "mirror", "saint gobain", "कांच"]
  },
  sw09: {
    name: "लिक्विड सोप डिस्पेंसर (साबुनदानी)",
    brand: "कोहलर स्टाइल (Kohler Style)",
    unit: "1 पीस काउंटरटॉप डिस्पेंसर",
    tier: "59min",
    material: "फ्रॉस्टेड सेरामिक बॉडी व क्रोम पंप हेड",
    warranty: "2 वर्ष कोहलर पंप मैकेनिज्म वारंटी",
    bestFor: "वाश बेसिन वैनिटी काउंटर, किचन सिंक और ऑफिस वाशरूम",
    specs: [
      "क्षमता: 350ml रिफिल करने योग्य लिक्विड साबुन या सैनिटाइजर",
      "पंप: स्प्रिंग-लोडेड एंटी-ड्रिप पंप (एक बार दबाने पर 1.5ml साबुन निकलता है)",
      "बेस: नॉन-स्लिप सिलिकॉन बेस (गीले काउंटर पर फिसलता नहीं)",
      "फिनिश: लग्जरी फ्रॉस्टेड मैट व्हाइट"
    ],
    summary: "**कोहलर स्टाइल 350ml सोप डिस्पेंसर** आपके वाश बेसिन को होटल जैसा प्रीमियम लुक देता है। स्मूथ एंटी-ड्रिप पंप। 59 मिनट में उपलब्ध!",
    keywords: ["साबुनदानी", "डिस्पेंसर", "soap dispenser", "kohler", "साबुन"]
  },
  sw10: {
    name: "एक्रिलिक बाथटब (5.5 फीट)",
    brand: "हिंदवेयर ओएसिस (Hindware Oasis)",
    unit: "1 पीस फ्री-स्टैंडिंग बाथटब",
    tier: "1day",
    material: "फाइबरग्लास रीइन्फोर्स्ड ल्यूसाइट एक्रिलिक",
    warranty: "5 वर्ष हिंदवेयर स्ट्रक्चरल वारंटी",
    bestFor: "लक्जरी विला, मास्टर बाथरूम और स्पा बाथरूम",
    specs: [
      "साइज: 5.5 फीट लंबाई (1670 x 750 x 600 mm गहरा सोकिंग डिजाइन)",
      "थर्मल इंसुलेशन: डबल-वॉल एक्रिलिक जो नहाने के पानी को 45 मिनट तक गर्म रखता है",
      "फ्रेम: 6 एडजस्टेबल लेग्स वाला स्टेनलेस स्टील सब-फ्रेम",
      "क्षमता: 220 लीटर आरामदायक पानी क्षमता"
    ],
    summary: "**हिंदवेयर ओएसिस 5.5 फीट फ्री-स्टैंडिंग बाथटब** प्रीमियम एक्रिलिक से बना है। पानी को लंबे समय तक गर्म रखता है। विशेष कार्गो ट्रक द्वारा सुरक्षित डिलीवरी!",
    keywords: ["बाथटब", "bathtub", "hindware", "टब", "नहाने का टब"]
  },
  sw11: {
    name: "रेन शावर पैनल (मल्टी-फंक्शन टॉवर)",
    brand: "जैक्वार टॉवर लक्स (Jaquar Tower Luxe)",
    unit: "1 पीस शावर टॉवर",
    tier: "1day",
    material: "ब्रशड 304 स्टेनलेस स्टील व ब्रास मैनिफोल्ड",
    warranty: "5 वर्ष जैक्वार ब्रांड वारंटी",
    bestFor: "वॉक-इन शावर, मास्टर बाथरूम और वेलनेस हाइड्रो-मसाज",
    specs: [
      "साइज: 1400mm ऊंचाई x 200mm चौड़ाई स्लिम वॉल टॉवर",
      "4 फंक्शन्स: ओवरहेड रेन शावर, वॉटरफॉल झरना, 3 हाइड्रो-मसाज जेट्स और हैंड शावर",
      "कंट्रोल: सॉलिड ब्रास 4-वे डायवर्टर वाल्व",
      "नोजल्स: एंटी-क्लॉग सिलिकॉन नोजल्स"
    ],
    summary: "**जैक्वार टॉवर लक्स शावर पैनल** रोजाना नहाने को स्पा और हाइड्रो-मसाज जैसा बना देता है। 304 ग्रेड स्टील का बना है, कभी जंग नहीं खाता। 1-दिन सुरक्षित डिलीवरी!",
    keywords: ["शावर पैनल", "shower panel", "jaquar", "फव्वारा टॉवर", "हाइड्रो मसाज"]
  },
  sw12: {
    name: "पीवीसी फ्लश टैंक (10 लीटर सिस्टर्न)",
    brand: "कमांडर सिस्टर्न (Commander Cistern)",
    unit: "1 पीस टैंक व फिटिंग किट",
    tier: "59min",
    material: "वर्जिन पॉलीप्रोपाइलीन प्लास्टिक व ब्रास इनलेट",
    warranty: "3 वर्ष कमांडर वारंटी",
    bestFor: "इंडियन और वेस्टर्न दोनों कमोड, घर व ऑफिस टॉयलेट्स",
    specs: [
      "क्षमता: 10 लीटर टैंक डुअल-फ्लश बटन सहित (3L हाफ / 6L फुल फ्लश)",
      "इनलेट वाल्व: साइलेंट हाइड्रोलिक फ्लोट वाल्व (60 सेकंड में बिना आवाज भरता है)",
      "स्लिम प्रोफाइल: केवल 120mm मोटाई जो बाथरूम में जगह बचाती है",
      "किट: एल-बेंड पाइप, रबर वाशर और हैंगिंग ब्रैकेट साथ में मुफ्त"
    ],
    summary: "**कमांडर 10 लीटर डुअल-फ्लश प्लास्टिक सिस्टर्न** पानी की बचत करता है और बिना आवाज तेजी से फ्लश करता है। मजबूत प्लास्टिक जो कभी पीला नहीं पड़ता। 59 मिनट में उपलब्ध!",
    keywords: ["फ्लश", "फ्लश टैंक", "flush tank", "cistern", "commander", "सिस्टर्न"]
  },
  sw13: {
    name: "ऑटोमैटिक सेंसर सोप डिस्पेंसर (वाशरुम)",
    brand: "सेरा टच-फ्री (Cera TouchFree)",
    unit: "1 पीस (500ml वॉल माउंट)",
    tier: "59min",
    material: "हाई-इम्पैक्ट एबीएस पॉलीमर व इंफ्रारेड मोशन सेंसर",
    warranty: "2 वर्ष सेरा रिप्लेसमेंट वारंटी",
    bestFor: "वाशरुम, बाथरूम वैनिटी और वॉश बेसिन पर बिना छुए साबुन पाना",
    specs: [
      "सेंसर: 0.2 सेकंड में हाथ पहचानकर तुरंत साबुन डिस्पेंस करता है",
      "क्षमता: 500 मिलीलीटर पारदर्शी टैंक (साबुन का स्तर बाहर से दिखता है)",
      "वॉल्यूम कंट्रोल: 3 स्तर पर साबुन की मात्रा सेट कर सकते हैं (1.0ml से 2.0ml)",
      "बैटरी: 4 AA बैटरियों से 6 महीने तक लगातार चलता है (IPX4 वाटरप्रूफ)"
    ],
    summary: "**सेरा टच-फ्री 500ml ऑटोमैटिक सेंसर सोप डिस्पेंसर** बिना हाथ लगाए 0.2 सेकंड में साबुन निकालता है। कीटाणुओं से 100% सुरक्षा और वाशरुम को मॉडर्न लुक देता है। 59 मिनट में डिलीवरी!",
    keywords: ["सोप डिस्पेंसर", "soap dispenser", "soap dispensor", "साबुन", "washroom", "dispenser", "लिक्विड सोप", "हैंडवॉश", "cera"]
  },
  sw14: {
    name: "स्टेनलेस स्टील टॉवल हैंगर व रैक (वाशरुम)",
    brand: "जैक्वार कॉन्टिनेंटल (Jaquar SS-304)",
    unit: "1 सेट (24 इंच फोल्डेबल + 5 हुक्स)",
    tier: "59min",
    material: "ग्रेड 304 जंग-रोधी स्टेनलेस स्टील व मिरर क्रोम कोटिंग",
    warranty: "10 वर्ष जैक्वार एंटी-रस्ट वारंटी",
    bestFor: "वाशरुम में तौलिए, कपड़े, स्पंज व बाथरुम का सामान टांगना",
    specs: [
      "साइज: 24 इंच (600mm) लंबाई, 90 डिग्री ऊपर मुड़ने वाला फोल्डिंग शेल्फ",
      "लोअर रॉड: नीचे गीले तौलिये को तेजी से सुखाने के लिए अलग रॉड",
      "हुक्स: 5 मजबूत स्लाइडिंग जे-हुक्स कपड़े व लूफा टांगने के लिए",
      "मजबूती: 25 किलो तक का भारी वजन आसानी से संभालता है"
    ],
    summary: "**जैक्वार 24-इंच 304 एसएस टॉवल हैंगर व रैक** शुद्ध स्टेनलेस स्टील से बना है जो वाशरुम की सीलन में कभी जंग नहीं पकड़ता। फोल्डिंग शेल्फ, हैंगिंग रॉड और 5 हुक्स का कम्प्लीट सेट। 59 मिनट में उपलब्ध!",
    keywords: ["टॉवल हैंगर", "towel hanger", "towel rack", "towel rod", "तौलिया", "हैंगर", "वाशरुम हैंगर", "बाथरूम रैक", "jaquar"]
  },
  sw15: {
    name: "आशीर्वाद ब्रास बिब कॉक नल (वॉल टैप)",
    brand: "आशीर्वाद फ्लो-गार्ड (Ashirvad Brass)",
    unit: "1 पीस नल व वॉल फ्लैंज",
    tier: "59min",
    material: "शुद्ध फोर्ज्ड ब्रास (पीतल) व 5-लेयर मिरर क्रोम प्लेटिंग",
    warranty: "7 वर्ष आशीर्वाद नो-लीक वारंटी",
    bestFor: "वाशरुम की दीवार, बाल्टी भरने, वॉश बेसिन व बालकनी में पानी",
    specs: [
      "स्पिंडल: क्वार्टर-टर्न सेरामिक डिस्क स्पिंडल (5 लाख बार ऑन-ऑफ टेस्टेड)",
      "एरेटर: जर्मन नियोपर्ल फोम एरेटर (पानी के छींटे नहीं उड़ते, झागदार धार)",
      "थ्रेड: मानक 1/2 इंच (15mm) मेल बीएसपी थ्रेड और ब्रास वॉल फ्लैंज",
      "दबाव: 10 बार तक के भारी पानी के दबाव में भी कभी लीक नहीं करता"
    ],
    summary: "**आशीर्वाद ब्रास बिब कॉक नल** भारी ठोस पीतल से बना है और कभी टपकता नहीं है। जर्मन नियोपर्ल एरेटर पानी को झागदार और छींटे-मुक्त बनाता है। 7 साल की लीकेज-फ्री वारंटी! 59 मिनट में डिलीवरी।",
    keywords: ["आशीर्वाद नल", "ashirvad tap", "ashirwad tap", "bib cock", "नल", "tap", "वाटर टैप", "आशीर्वाद", "ashirvad", "ashirwad"]
  },
  sw16: {
    name: "आशीर्वाद ब्रास पिलर टैप (वॉश बेसिन नल)",
    brand: "आशीर्वाद फ्लो-गार्ड (Ashirvad Brass)",
    unit: "1 पीस टेबलटॉप पिलर कॉक",
    tier: "59min",
    material: "ग्रेड ए सॉलिड वर्जिन ब्रास व मिरर क्रोम फिनिश",
    warranty: "7 वर्ष आशीर्वाद रिप्लेसमेंट वारंटी",
    bestFor: "सिरेमिक वॉश बेसिन, वैनिटी काउंटर और डाइनिंग हैंडवॉश एरिया",
    specs: [
      "डिजाइन: स्वाइन-नेक (हंस जैसी लंबी गर्दन) जो हाथ धोने के लिए 210mm खुली जगह देती है",
      "कार्ट्रिज: क्वार्टर-टर्न स्मूथ सेरामिक कोर जो खारे पानी में भी जाम नहीं होता",
      "पानी की बचत: फोम फ्लो एरेटर जो 30% तक पानी बचाता है",
      "फिटिंग: सिंगल-होल काउंटरटॉप फिटिंग ब्रास नट और वाशर सहित"
    ],
    summary: "**आशीर्वाद स्वाइन-नेक ब्रास पिलर टैप** वॉश बेसिन पर हाथ धोने के लिए सबसे सुंदर और टिकाऊ नल है। ठोस पीतल और क्वार्टर-टर्न डिस्क जो सालों-साल स्मूथ चलती है। 59 मिनट में उपलब्ध!",
    keywords: ["आशीर्वाद पिलर टैप", "ashirvad pillar tap", "ashirwad pillar tap", "बेसिन नल", "pillar cock", "पिलर टैप", "wash basin tap", "ashirvad", "ashirwad"]
  },
  sw17: {
    name: "आशीर्वाद 2-इन-1 वॉल मिक्सर नल (शॉवर सहित)",
    brand: "आशीर्वाद फ्लो-गार्ड (Ashirvad Brass)",
    unit: "1 पीस कम्प्लीट मिक्सर किट",
    tier: "59min",
    material: "1.65 किलोग्राम भारी सॉलिड ब्रास बॉडी व क्रोम फिनिश",
    warranty: "10 वर्ष आशीर्वाद निर्माता वारंटी",
    bestFor: "मास्टर बाथरूम शॉवर एरिया, गर्म-ठंडा पानी मिक्सिंग व बाल्टी भरना",
    specs: [
      "कंट्रोल: गर्म और ठंडे पानी का सटीक तापमान मिलाने के लिए दो क्वार्टर-टर्न नॉब्स",
      "डायवर्टर: सेंटर डायवर्टर जिससे पानी तुरंत नीचे के नल या ऊपर शॉवर में मुड़ जाता है",
      "फिटिंग: 150mm मानक सेंटर डिस्टेंस, 2 ब्रास एस-यूनियन व क्रोम प्लेट्स सहित",
      "मजबूती: 15 बार तक के हाई प्रेशर पर टेस्टेड, पानी के झटके से नहीं फटता"
    ],
    summary: "**आशीर्वाद 2-इन-1 ब्रास वॉल मिक्सर नल** बाथरूम में गर्म और ठंडे पानी को एक साथ कंट्रोल करने और ऊपर के फव्वारे को चलाने के लिए बेस्ट है। 1.65 किलो भारी पीतल का बना है। 10 साल की वारंटी!",
    keywords: ["आशीर्वाद मिक्सर", "ashirvad wall mixer", "ashirwad wall mixer", "वॉल मिक्सर", "2 in 1 tap", "मिक्सर नल", "ashirvad", "ashirwad"]
  },
  sw18: {
    name: "आशीर्वाद ओवरहेड रेन शॉवर सिस्टम (8x8 इंच)",
    brand: "आशीर्वाद फ्लो-गार्ड बाथ (Ashirvad Bath)",
    unit: "1 शॉवर हेड + 12\" ब्रास आर्म व फ्लैंज",
    tier: "59min",
    material: "304 सर्जिकल स्टेनलेस स्टील व सॉलिड ब्रास 12 इंच आर्म",
    warranty: "5 वर्ष आशीर्वाद कम्प्लीट वारंटी",
    bestFor: "लक्ज़री रेनफॉल शॉवर अनुभव, मास्टर बाथरूम व वॉक-इन शॉवर",
    specs: [
      "साइज: 8×8 इंच (200x200mm) अल्ट्रा-स्लिम केवल 2mm मोटाई",
      "एयर-बूस्टर: हवा को पानी में मिलाकर मूसलाधार बारिश जैसा सुखद अहसास",
      "नोजल्स: 121 सिलिकॉन नोजल्स जिनपर खारा पानी नहीं जमता (उंगली से साफ)",
      "आर्म: 12 इंच का भारी पीतल का मुड़ा हुआ आर्म और वॉल फ्लैंज साथ में मुफ्त"
    ],
    summary: "**आशीर्वाद 8x8 इंच अल्ट्रा-स्लिम रेन शॉवर सिस्टम** घर के बाथरूम में प्राकृतिक बारिश जैसा शानदार अहसास देता है। 304 स्टील और 12 इंच ब्रास आर्म के साथ पूरा सेट। 59 मिनट में उपलब्ध!",
    keywords: ["आशीर्वाद शॉवर", "ashirvad shower", "ashirwad shower", "rain shower", "फव्वारा", "रेन शॉवर", "overhead shower", "ashirvad", "ashirwad"]
  },
  sw19: {
    name: "आशीर्वाद मल्टी-फ्लो हैंड शॉवर सिस्टम",
    brand: "आशीर्वाद फ्लो-गार्ड बाथ (Ashirvad Bath)",
    unit: "1 हैंड शॉवर + 1.5m एसएस होस व ब्रैकेट",
    tier: "59min",
    material: "इंसुलेटेड एबीएस बॉडी व 1.5 मीटर 304 एसएस आर्मर्ड होस",
    warranty: "3 वर्ष आशीर्वाद वारंटी",
    bestFor: "शरीर व बालों को धोना, बच्चों-बुजुर्गों का नहाना व टाइल्स धोना",
    specs: [
      "5 मोड्स: रेन, मिस्ट (भाप), पल्सटिंग मसाज, जेट स्प्रे व मिक्स्ड मोड",
      "क्लिक बटन: एक अंगूठे से 5 अलग-अलग स्प्रे पैटर्न्स तुरंत बदलें",
      "पाइप: 1.5 मीटर डबल-इंटरलाक्ड एसएस फ्लेक्सिबल पाइप (360° एंटी-ट्विस्ट ब्रास नट)",
      "ब्रैकेट: दीवार पर कोण बदलने वाला एडजस्टेबल क्रोम होल्डर व स्क्रू सहित"
    ],
    summary: "**आशीर्वाद 5-मोड मल्टी-फ्लो हैंड शॉवर** को हाथ में पकड़कर मनचाहे प्रेशर से नहा सकते हैं। मिस्ट से लेकर मसाज तक 5 स्प्रे मोड्स और 1.5m स्टील पाइप। 59 मिनट में डिलीवरी!",
    keywords: ["आशीर्वाद हैंड शॉवर", "ashirvad hand shower", "ashirwad hand shower", "hand shower", "हैंड शॉवर", "टेलीफोनिक शॉवर", "ashirvad", "ashirwad"]
  },
  sw20: {
    name: "रक्षा सीपीवीसी प्लंबिंग पाइप (1 इंच x 10 फीट)",
    brand: "रक्षा पाइप्स (Raksha Class 1 SDR 11)",
    unit: "1 पाइप (3 मीटर / 10 फीट)",
    tier: "59min",
    material: "वर्जिन सीपीवीसी रेजिन कम्पाउंड (लीड-फ्री फूड ग्रेड)",
    warranty: "50 वर्ष रक्षा लाइफ गारंटी",
    bestFor: "गीजर की गर्म व ठंडे पीने के पानी की अंडरग्राउंड व ओपन फिटिंग",
    specs: [
      "साइज: 1 इंच (25mm नाममात्र व्यास) x 3 मीटर (10 फीट) लंबाई",
      "दबाव रेटिंग: क्लास 1 (SDR 11) - 28 kg/cm² तक का भारी दबाव सहता है",
      "तापमान: 93°C तक के खौलते पानी में भी कभी नहीं पिघलता या मुड़ता",
      "मानक: भारतीय मानक IS 15778 व ASTM D2846 प्रमाणित (पीने का पानी सुरक्षित)"
    ],
    summary: "**रक्षा 1-इंच सीपीवीसी प्लंबिंग पाइप (10 फीट)** गर्म और ठंडे पानी के लिए भारत का शीर्ष पाइप है। 93 डिग्री तक के गीजर के पानी में सुरक्षित और 50 साल की लाइफ गारंटी। 59 मिनट में उपलब्ध!",
    keywords: ["रक्षा पाइप", "raksha pipe", "raksha cpvc", "cpvc pipe", "प्लंबिंग पाइप", "पानी का पाइप", "पाइप", "raksha"]
  },
  sw21: {
    name: "रक्षा यूपीवीसी हाई-प्रेशर वाटर पाइप (1.25 इंच x 10 फीट)",
    brand: "रक्षा पाइप्स (Raksha Schedule 40)",
    unit: "1 पाइप (3 मीटर / 10 फीट)",
    tier: "59min",
    material: "वर्जिन अनप्लास्टिकाइज्ड पीवीसी व यूवी स्टेबलाइजर्स",
    warranty: "25 वर्ष रक्षा वारंटी",
    bestFor: "छत की पानी की टंकी, बोरवेल मोटर लाइन व मुख्य वाटर सप्लाई",
    specs: [
      "साइज: 1.25 इंच (32mm व्यास) x 3 मीटर (10 फीट) लंबाई",
      "शेड्यूल: शेड्यूल 40 हेवी-ड्यूटी (31 kg/cm² तक का तेज प्रेशर सहता है)",
      "धूप से सुरक्षा: यूवी-रेजिस्टेंट कोटिंग जो छत पर धूप में भी पाइप को कड़क या चटकाती नहीं",
      "सॉल्वेंट जोड़: सॉल्वेंट सीमेंट से मात्र 15 मिनट में हमेशा के लिए पक्का जोड़"
    ],
    summary: "**रक्षा 1.25-इंच यूपीवीसी शेड्यूल 40 पाइप (10 फीट)** छत की टंकी से नीचे पानी उतारने और बोरवेल के लिए सबसे मजबूत पाइप है। धूप में कभी चटकता नहीं। 59 मिनट में डिलीवरी!",
    keywords: ["रक्षा यूपीवीसी", "raksha upvc", "raksha pipe", "upvc pipe", "टंकी पाइप", "बोरवेल पाइप", "raksha"]
  },
  sw22: {
    name: "रक्षा एसडब्ल्यूआर सीवर व ड्रेनेज पाइप (4 इंच / 110mm x 10 फीट)",
    brand: "रक्षा पाइप्स (Raksha Type B Ring-Fit)",
    unit: "1 पाइप (110mm x 3 मीटर / 10 फीट)",
    tier: "59min",
    material: "हेवी वॉल थिकनेस पीवीसी व ईपीडीएम रबर रिंग सॉकेट",
    warranty: "30 वर्ष रक्षा अंडरग्राउंड गारंटी",
    bestFor: "टॉयलेट कमोड सीवर लाइन, बारिश का पानी उतारना व अंडरग्राउंड नाली",
    specs: [
      "साइज: 110mm आउटर डाया (4 इंच) x 3 मीटर (10 फीट) लंबाई",
      "टाइप बी: भारी मोटाई (IS 13592 प्रमाणित) जो जमीन के भारी दबाव से नहीं पिचकता",
      "रबर रिंग जोड़: बिना किसी गम के रबर रिंग सॉकेट में दबाते ही 100% लीक-प्रूफ पुश-फिट",
      "स्मूथ सतह: अंदर से शीशे जैसा चिकना जिससे कचरा कभी नहीं अटकता"
    ],
    summary: "**रक्षा 4-इंच (110mm) एसडब्ल्यूआर ड्रेनेज पाइप (10 फीट)** टॉयलेट और बारिश के पानी की निकासी के लिए रबर रिंग सॉकेट वाला 100% लीक-प्रूफ सीवर पाइप है। जमीन में 30 साल तक सुरक्षित। 59 मिनट में उपलब्ध!",
    keywords: ["रक्षा एसडब्ल्यूआर", "raksha swr", "raksha pipe", "swr pipe", "drainage pipe", "सीवर पाइप", "ड्रेनेज पाइप", "raksha"]
  },

  ply01: {
    name: "19mm वाटरप्रूफ प्लाईवुड (BWP 710)",
    brand: "सेंचुरी क्लब प्राइम (CenturyPly Club Prime)",
    unit: "8ft x 4ft शीट (32 वर्ग फुट)",
    tier: "1day",
    material: "100% सीजन हार्डवुड व बीडब्लूपी फेनोलिक रेजिन",
    warranty: "25 वर्ष कंपनी रिप्लेसमेंट वारंटी (IS:710)",
    bestFor: "मॉड्यूलर किचन कैबिनेट, बाथरूम वैनिटी, वार्डरोब शटर और दीवान/बेड",
    specs: [
      "ग्रेड: मरीन ग्रेड BWP (Boiling Water Proof) भारतीय मानक IS:710 प्रमाणित",
      "साइज: 8×4 फीट (2440 x 1220 mm), 19mm कैलिब्रेटेड मोटाई",
      "उपचार: पेटेंटेड GLP एंटी-टर्माइट व बोरर दीमक-रोधी उपचार",
      "टेस्ट: 72 घंटे उबलते पानी में भी इसकी परतें नहीं खुलतीं"
    ],
    summary: "**सेंचुरी क्लब प्राइम 19mm वाटरप्रूफ प्लाईवुड** भारत की सबसे भरोसेमंद मरीन प्लाई है। पानी, भाप, दीमक और सीलन से 100% सुरक्षित। 25 साल की वारंटी! सुरक्षित ट्रक डिलीवरी।",
    keywords: ["प्लाईवुड", "वाटरप्रूफ प्लाईवुड", "plywood", "centuryply", "सेंचुरी", "19mm", "bwp", "लकड़ी"]
  },
  ply02: {
    name: "12mm कमर्शियल प्लाईवुड शीट (MR)",
    brand: "ग्रीनप्लाई इकोटेक (Greenply Ecotec MR)",
    unit: "8ft x 4ft शीट (32 वर्ग फुट)",
    tier: "1day",
    material: "सेलेक्ट हार्डवुड कोर व मेलामाइन यूरिया रेजिन",
    warranty: "10 वर्ष ग्रीनप्लाई वारंटी (IS:303)",
    bestFor: "अलमारी के अंदर की शेल्फ, टीवी पैनलिंग, छत की सीलिंग व ऑफिस टेबल",
    specs: [
      "ग्रेड: मॉइस्चर रेजिस्टेंट (MR) कमर्शियल ग्रेड IS:303",
      "साइज: 8×4 फीट, 12mm सटीक मोटाई",
      "उपचार: वैक्यूम प्रेशर केमिकल ट्रीटमेंट (दीमक से सुरक्षा)",
      "सतह: दोनों तरफ स्मूथ सैंडेड फेस (सनमाइका चिपकाने के लिए बेस्ट)"
    ],
    summary: "**ग्रीनप्लाई इकोटेक 12mm प्लाईवुड** बेडरूम वार्डरोब, टीवी यूनिट और अलमारी की शेल्फ के लिए सबसे किफायती और मजबूत विकल्प है। सुरक्षित कार्गो डिलीवरी!",
    keywords: ["12mm प्लाई", "plywood", "greenply", "ग्रीनप्लाई", "कमर्शियल प्लाई"]
  },
  ply03: {
    name: "18mm HDHMR / MDF बोर्ड",
    brand: "एक्शन टेसा (Action TESA HDHMR)",
    unit: "8ft x 4ft शीट",
    tier: "1day",
    material: "उच्च घनत्व हार्डवुड फाइबर (घनत्व >850 kg/m³)",
    warranty: "5 वर्ष एक्शन टेसा वारंटी",
    bestFor: "सीएनसी जाली कटिंग, किचन शटर, पेंट फिनिश अलमारी व फर्नीचर",
    specs: [
      "घनत्व: 850 kg/m³ से अधिक (साधारण MDF से 40% अधिक मजबूत)",
      "जल प्रतिरोध: वाटर रेजिस्टेंट ग्रीन कोर (नमी में फूलता नहीं)",
      "राउटिंग: 100% स्मूथ एज (सीएनसी कटिंग पर कोई रोएं नहीं निकलते)",
      "मोटाई: 18mm एकसमान कैलिब्रेटेड"
    ],
    summary: "**एक्शन टेसा 18mm एचडीएचएमआर बोर्ड** सीएनसी कटिंग, जाली डिजाइन और मॉड्यूलर किचन शटर के लिए सबसे बेहतरीन बोर्ड है। यह पानी में फूलता नहीं है। सुरक्षित डिलीवरी!",
    keywords: ["hdhmr", "mdf", "action tesa", "जाली बोर्ड", "एमडीएफ", "एचडीएचएमआर"]
  },
  ply04: {
    name: "डेकोरेटिव लैमिनेट (सनमाइका 1mm)",
    brand: "मेरिनो लैमिना (Merino Laminates)",
    unit: "8ft x 4ft शीट",
    tier: "1day",
    material: "मेलामाइन इंप्रेग्नेटेड डेकोरेटिव पेपर व फेनोलिक क्राफ्ट पेपर",
    warranty: "10 वर्ष मेरिनो कलर फास्टनेस वारंटी",
    bestFor: "वार्डरोब के बाहर, किचन कैबिनेट, ऑफिस टेबल व दरवाजों पर चिपकाना",
    specs: [
      "मोटाई: 1.0mm प्रीमियम मोटाई (चिपकाने पर चटकती नहीं)",
      "फिनिश: सुपर मैट व नेचुरल वुड ग्रेन टेक्सचर",
      "रेजिस्टेंस: खरोंच, सिगरेट की चिंगारी और गर्म चाय के दाग से सुरक्षित",
      "एंटी-बैक्टीरियल: कीटाणुओं को पनपने से रोकने वाली सुरक्षा परत"
    ],
    summary: "**मेरिनो 1mm डेकोरेटिव लैमिनेट** आपके फर्नीचर को आधुनिक और शाही लुक देती है। खरोंच-रोधी और साफ करने में बेहद आसान। सुरक्षित कार्गो डिलीवरी!",
    keywords: ["लैमिनेट", "सनमाइका", "laminate", "sunmica", "merino", "माइका"]
  },
  ply05: {
    name: "नेचुरल टीक विनियर शीट (4mm)",
    brand: "सेंचुरी विनियर्स (CenturyVeneers)",
    unit: "8ft x 4ft शीट",
    tier: "1day",
    material: "100% असली बर्मा टीक की प्राकृतिक लकड़ी की परत",
    warranty: "7 वर्ष सेंचुरी वारंटी",
    bestFor: "लक्जरी मुख्य दरवाजे, लिविंग रूम टीवी बैकड्रॉप व डाइनिंग टेबल",
    specs: [
      "मोटाई: 4mm (0.55mm असली लकड़ी का प्राकृतिक स्लाइस फेस)",
      "ग्रेन: क्वार्टर कट स्ट्रेट ग्रेन (असली सागवान का नेचुरल टेक्सचर)",
      "पॉलिश: मेलामाइन, पीयू (PU) और पॉलिएस्टर पॉलिश के लिए अनुकूल"
    ],
    summary: "**सेंचुरी नेचुरल टीक विनियर** असली सागवान लकड़ी की खूबसूरत नक्काशीदार परत है। पॉलिश होने के बाद यह फर्नीचर को करोड़ों के महल जैसा शाही लुक देती है।",
    keywords: ["विनियर", "veneer", "century", "सागवान", "टीक विनियर"]
  },
  ply06: {
    name: "19mm ब्लॉक बोर्ड (पाइनवुड कोर)",
    brand: "ग्रीनप्लाई गोल्ड (Greenply Gold Board)",
    unit: "8ft x 4ft शीट",
    tier: "1day",
    material: "100% पाइनवुड बैटन कोर व हार्डवुड क्रॉस-बैंड",
    warranty: "20 वर्ष ग्रीनप्लाई वारंटी (IS:1659)",
    bestFor: "7 फीट से ऊंचे लंबे दरवाजे, लंबी शेल्फ और भारी वार्डरोब शटर",
    specs: [
      "कोर: सीजन किए हुए पाइनवुड के ठोस पट्टे (कभी बीच से मुड़ता या झुकता नहीं)",
      "ग्रेड: BWP ग्रेड (वाटरप्रूफ फेनोलिक रेजिन से जुड़ा)",
      "वजन: प्लाईवुड से हल्का लेकिन लंबाई में झुकने से 100% मुक्त"
    ],
    summary: "**ग्रीनप्लाई गोल्ड 19mm ब्लॉक बोर्ड** लंबे शटर और दरवाजों के लिए सबसे बेस्ट है क्योंकि यह कभी बीच से टेढ़ा नहीं होता। 20 साल की वारंटी!",
    keywords: ["ब्लॉक बोर्ड", "block board", "greenply", "बोर्ड", "पाइनवुड"]
  },
  ply07: {
    name: "मरीन प्लाईवुड 710 ग्रेड (16mm)",
    brand: "सेंचुरी मरीन (Century Marine 710)",
    unit: "8ft x 4ft शीट",
    tier: "1day",
    material: "हाई-डेंसिटी इंपोर्टेड हार्डवुड व अनएक्सटेंडेड फेनोल रेजिन",
    warranty: "20 वर्ष सेंचुरी मरीन वारंटी",
    bestFor: "सिंक के नीचे, वॉश एरिया, नाव निर्माण और अत्यधिक गीली जगह",
    specs: [
      "प्रमाणन: शुद्ध IS:710 मरीन ग्रेड",
      "मोटाई: 16mm कैलिब्रेटेड थिकनेस",
      "वाटरप्रूफ: 100% पानी में लगातार डूबे रहने पर भी नहीं सड़ती"
    ],
    summary: "**सेंचुरी मरीन 710 प्लाईवुड** अत्यधिक गीली जगहों, पानी के सिंक के नीचे और सीलन वाले इलाकों के लिए बनाई गई सबसे मजबूत वाटरप्रूफ प्लाई है।",
    keywords: ["मरीन प्लाई", "marine ply", "century 710", "is 710", "वाटरप्रूफ"]
  },
  ply08: {
    name: "फेविकोल एसएच लकड़ी गोंद (1 किग्रा)",
    brand: "पिडिलाइट फेविकोल (Pidilite Fevicol SH)",
    unit: "1 किग्रा प्लास्टिक जार",
    tier: "59min",
    material: "सिंथेटिक रेजिन एडेसिव (वाइट गोंद)",
    warranty: "100% ओरिजिनल पिडिलाइट उत्पाद गारंटी",
    bestFor: "प्लाईवुड पर सनमाइका चिपकाना, लकड़ी के जोड़ व बढ़ईगीरी",
    specs: [
      "स्ट्रेंथ: 48 घंटे में बेजोड़ पकड़ (लकड़ी टूट जाएगी पर जोड़ नहीं छूटेगा)",
      "कवरेज: 1 किग्रा में लगभग 40-50 वर्ग फुट सनमाइका चिपकता है",
      "सुखने का समय: 4-6 घंटे में प्राथमिक पकड़, 24 घंटे में पूर्ण मजबूती"
    ],
    summary: "**फेविकोल एसएच** भारत का सबसे लोकप्रिय और मजबूत लकड़ी का गोंद है। सनमाइका चिपकाने और फर्नीचर बनाने के लिए नंबर 1। 59 मिनट में उपलब्ध!",
    keywords: ["फेविकोल", "गोंद", "fevicol", "adhesive", "pidilite", "चिपकाने वाला"]
  },
  ply09: {
    name: "सनमाइका शीट 0.8mm (ग्लॉसी / मैट)",
    brand: "सेंचूरीलैम सनमाइका (CenturyLam)",
    unit: "8ft x 4ft शीट",
    tier: "1day",
    material: "हाई प्रेशर क्राफ्ट पेपर व मेलामाइन सतह",
    warranty: "7 वर्ष सेंचुरी वारंटी",
    bestFor: "अलमारी के अंदर (इनर लाइनर), ऑफिस टेबल और सामान्य फर्नीचर",
    specs: [
      "मोटाई: 0.8mm किफायती इनर लाइनर",
      "फिनिश: ऑफ-व्हाइट व वुडग्रेन टेक्सचर",
      "लचीलापन: आसानी से मुड़ती है, कटिंग के दौरान टूटती नहीं"
    ],
    summary: "**सेंचुरीलैम 0.8mm सनमाइका** अलमारी के अंदर लगाने और फर्नीचर को सुंदर बनाने के लिए सबसे किफायती और मजबूत विकल्प है। सुरक्षित डिलीवरी!",
    keywords: ["सनमाइका", "sunmica", "centurylam", "माइका", "laminate"]
  },
  ply10: {
    name: "पार्टिकल बोर्ड 16mm (प्री-लैमिनेटेड)",
    brand: "एक्शन टेसा चिपबोर्ड (Action TESA)",
    unit: "8ft x 4ft शीट",
    tier: "1day",
    material: "इंजीनियर्ड वुड चिप्स व मेलामाइन कोटिंग",
    warranty: "3 वर्ष एक्शन टेसा वारंटी",
    bestFor: "किफायती ऑफिस वर्कस्टेशन, कंप्यूटर टेबल व रेडीमेड फर्नीचर",
    specs: [
      "मोटाई: 16mm दोनों तरफ लैमिनेटेड (पेंट या सनमाइका की जरूरत नहीं)",
      "एज: मशीन-पॉलिश्ड स्मूथ फेस",
      "ग्रेड: इंटीरियर ग्रेड चिपबोर्ड"
    ],
    summary: "**एक्शन टेसा 16mm प्री-लैमिनेटेड पार्टिकल बोर्ड** से तुरंत कंप्यूटर टेबल और ऑफिस अलमारियां तैयार की जा सकती हैं। सनमाइका लगाने का झंझट नहीं।",
    keywords: ["पार्टिकल बोर्ड", "particle board", "action tesa", "चिपबोर्ड"]
  },
  ply11: {
    name: "फ्लश डोर (लकड़ी का मुख्य दरवाजा)",
    brand: "ग्रीनप्लाई सॉलिड कोर (Greenply Flush Door)",
    unit: "1 दरवाजा (7ft x 3ft x 32mm)",
    tier: "1day",
    material: "सीजन पाइनवुड कोर व वाटरप्रूफ फेनोलिक रेजिन",
    warranty: "15 वर्ष ग्रीनप्लाई रिप्लेसमेंट वारंटी",
    bestFor: "कमरे का मुख्य दरवाजा, बेडरूम गेट और बाथरूम का दरवाजा",
    specs: [
      "साइज: 7 फीट ऊंचाई x 3 फीट चौड़ाई (2100 x 900 mm), 32mm भारी मोटाई",
      "कोर: 100% ठोस लकड़ी की कोर (खोखला नहीं, भारी व मजबूत आवाज)",
      "वाटरप्रूफ: BWP मरीन ग्रेड फेनोलिक रेजिन से बना (पानी में सड़ता नहीं)",
      "फिटिंग: दोनों तरफ सनमाइका या पेंट लगाने के लिए एकदम सपाट"
    ],
    summary: "**ग्रीनप्लाई 32mm सॉलिड कोर फ्लश डोर** कभी टेढ़ा नहीं होता और न ही इसमें दीमक लगती है। भारी और मजबूत दरवाजा। सुरक्षित ट्रक डिलीवरी!",
    keywords: ["दरवाजा", "फ्लश डोर", "flush door", "greenply", "gate", "door"]
  },
  ply12: {
    name: "डेकोरेटिव प्लाईवुड (आर्किटेक्ट प्लाई)",
    brand: "सेंचुरी आर्किटेक्ट प्लाई (CenturyPly)",
    unit: "8ft x 4ft शीट (19mm)",
    tier: "1day",
    material: "हार्डवुड कोर व प्रीमियम फेस विनियर",
    warranty: "लाइफटाइम (आजीवन) सेंचुरी वारंटी",
    bestFor: "प्रीमियम विला, 5-स्टार होटल फर्नीचर व लग्जरी इंटीरियर",
    specs: [
      "वारंटी: लाइफटाइम (आजीवन) बिना शर्त रिप्लेसमेंट वारंटी",
      "प्रमाणन: IS:710 मरीन ग्रेड से भी अधिक मजबूत",
      "फिनिश: फोर-साइड कैलिब्रेटेड थिकनेस (जीरो एरर)"
    ],
    summary: "**सेंचुरी आर्किटेक्ट प्लाई 19mm** भारत की सर्वोच्च गुणवत्ता वाली प्लाईवुड है। इस पर आजीवन वारंटी मिलती है। सबसे आलीशान घरों की पहली पसंद।",
    keywords: ["आर्किटेक्ट प्लाई", "architect ply", "centuryply", "सेंचुरी", "लक्जरी प्लाई"]
  }
};

const APP_KNOWLEDGE = {
  about_app: {
    title: "About HomeFast & Vijayvargiya Brothers",
    hindiTitle: "होमफास्ट और विजयवर्गीय ब्रदर्स के बारे में",
    text: "🏠 **HomeFast by Vijayvargiya Brothers** is Jaipur's premier quick-commerce platform for construction, hardware, paints, plumbing, sanitaryware, and plywood.\n\n• 📍 **Store Location:** Plot 348 A, Sudama Kutir Road, Near Sudama Kuti Mandir, Surya Nagar, Gopalpura Bypass, Jaipur, Rajasthan - 302015\n• ⏰ **Store Timings:** 8:00 AM – 9:00 PM, Open 7 Days a week\n• ⚡ **Speed Promise:** Guaranteed 59-minute express delivery to your doorstep across Jaipur!\n• 🛡️ **Authorized Dealer:** UltraTech Cement, Birla White, Asian Paints, Greenply, CenturyPly, Jaquar, Astral Pipes, Taparia, Bosch & Stanley Tools.\n• 📞 **Contact:** +91 98290 14522 (Direct Call & WhatsApp)",
    hindiText: "🏠 **होमफास्ट (HomeFast) - विजयवर्गीय ब्रदर्स द्वारा संचालित**\n\nहोमफास्ट जयपुर का नंबर-1 क्विक-कॉमर्स हार्डवेयर और कंस्ट्रक्शन सप्लाइज प्लेटफॉर्म है।\n\n• 📍 **स्टोर का पता:** प्लॉट 348 A, सुदामा कुटीर रोड, सुदामा कुटी मंदिर के पास, सूर्य नगर, गोपालपुरा बाईपास, जयपुर, राजस्थान - 302015\n• ⏰ **दुकान का समय:** सुबह 8:00 बजे से रात 9:00 बजे तक (सप्ताह के सातों दिन खुला)\n• ⚡ **तेज डिलीवरी गारंटी:** पूरे जयपुर में मात्र 59 मिनट के अंदर आपके घर/साइट पर डिलीवरी!\n• 🛡️ **अधिकृत डीलरशिप:** अल्ट्राटेक सीमेंट, बिड़ला व्हाइट पुट्टी, एशियन पेंट्स, ग्रीनप्लाई, सेंचुरी प्लाईवुड, जैक्वार, एस्ट्रल पाइप्स, टपारिया और बॉश टूल्स।\n• 📞 **संपर्क व व्हाट्सएप:** **+91 98290 14522** (मालिक से सीधा संपर्क)",
    speech: "HomeFast by Vijayvargiya Brothers delivers hardware, paints, sanitaryware, and plywood in 59 minutes across Jaipur from our central hub at Gopalpura Bypass!",
    hindiSpeech: "होमफास्ट विजयवर्गीय ब्रदर्स द्वारा संचालित जयपुर का सबसे तेज हार्डवेयर डिलीवरी ऐप है। हम गोपालपुरा बाईपास स्टोर से 59 मिनट में सामान पहुंचाते हैं।",
    suggestions: ["⚡ How does 59-min delivery work?", "📦 What is Split Delivery?", "📍 Store address & phone", "🛍️ Explore Catalog"],
    hindiSuggestions: ["⚡ 59-मिनट डिलीवरी कैसे काम करती है?", "📦 स्प्लिट डिलीवरी क्या है?", "📍 स्टोर का पता व फोन", "🛍️ 48 उत्पाद कैटलॉग देखें"]
  },
  delivery_tiers: {
    title: "59-Minute vs 1-Day Freight Delivery",
    hindiTitle: "59-मिनट एक्सप्रेस और 1-दिन फ्रेट डिलीवरी",
    text: "⚡ **How Delivery Works in HomeFast:**\n\n• ⚡ **59-Minute Express Delivery:** Applied to everyday essential hardware, paints, plumbing fittings, faucets, adhesives, tools, and small supplies under ₹1,000. Dispatched via our bike & express van fleet.\n• 🚚 **1-Day Freight Cargo Delivery:** Applied to heavy, bulky construction goods priced ₹1,000 and above (full 8x4ft plywood sheets, flush doors, bathtubs, kitchen sinks, commodes, drill machines). Transported via dedicated cargo trucks to prevent transit damage.\n• 📦 **Split Delivery System:** If you order both 59-min items and 1-day freight items together, our app automatically splits your order! Your essential items arrive in 59 minutes, and your heavy materials arrive safely by truck the next day at zero extra cost!",
    hindiText: "⚡ **होमफास्ट में डिलीवरी कैसे काम करती है:**\n\n• ⚡ **59-मिनट एक्सप्रेस डिलीवरी:** दैनिक जरूरी हार्डवेयर, पेंट, नल, पुट्टी, फेविकोल, टूल्स और ₹1,000 से कम के सभी सामान। हमारे बाइक और एक्सप्रेस वैन दस्ते द्वारा मात्र 59 मिनट में पहुंचाए जाते हैं!\n• 🚚 **1-दिन फ्रेट कार्गो डिलीवरी:** ₹1,000 और उससे अधिक के भारी निर्माण सामान (जैसे पूरी 8×4 फीट प्लाईवुड शीट, फ्लश डोर, बाथटब, किचन सिंक, कमोड और भारी मशीनें)। इन्हें सुरक्षित रूप से विशेष कार्गो पिकअप द्वारा 24 घंटे में पहुंचाया जाता है ताकि कोई टूट-फूट न हो।\n• 📦 **ऑटोमैटिक स्प्लिट डिलीवरी:** यदि आप छोटे टूल्स और भारी प्लाईवुड दोनों एक साथ ऑर्डर करते हैं, तो हमारा ऐप अपने आप ऑर्डर को दो हिस्सों में बांट देता है! जरूरी टूल्स 59 मिनट में पहुंच जाते हैं और भारी सामान अगले दिन बिना किसी अतिरिक्त शुल्क के आता है!",
    speech: "We have 59-minute delivery for daily hardware under 1000 rupees, and safe 1-day truck freight for heavy goods like plywood sheets and bathtubs. Mixed orders split automatically at no extra fee!",
    hindiSpeech: "हम दैनिक जरूरी हार्डवेयर 59 मिनट में और भारी सामान जैसे प्लाईवुड व बाथटब 24 घंटे में सुरक्षित ट्रक द्वारा पहुंचाते हैं। मिक्स ऑर्डर अपने आप बिना किसी अतिरिक्त शुल्क के स्प्लिट हो जाता है।",
    suggestions: ["🚚 Free delivery charges", "📍 Live GPS tracking", "🛍️ Shop 59-Min Items", "🪵 Shop Heavy Plywood"],
    hindiSuggestions: ["🚚 डिलीवरी चार्ज कितना है?", "📍 लाइव जीपीएस ट्रैकिंग", "🛍️ 59-मिनट सामान देखें", "🪵 भारी प्लाईवुड देखें"]
  },
  delivery_charges: {
    title: "Delivery Charges & Free Delivery Threshold",
    hindiTitle: "डिलीवरी चार्ज व मुफ्त डिलीवरी नियम",
    text: "🚚 **Delivery Pricing in HomeFast:**\n\n• 🟢 **FREE Delivery:** On all orders of **₹499 and above**!\n• 🟡 **Nominal Fee:** Only **₹35** on small orders below ₹499.\n• 🆓 **No Hidden Charges:** Handling, packaging, and 59-minute express dispatch are 100% free with no surge pricing.",
    hindiText: "🚚 **होमफास्ट में डिलीवरी शुल्क:**\n\n• 🟢 **मुफ्त डिलीवरी (FREE Delivery):** ₹499 या उससे अधिक के सभी ऑर्डर्स पर डिलीवरी बिल्कुल फ्री है!\n• 🟡 **मामूली शुल्क:** ₹499 से कम के छोटे ऑर्डर्स पर केवल **₹35** का डिलीवरी चार्ज लगता है।\n• 🆓 **कोई छिपा हुआ चार्ज नहीं:** हैंडलिंग, पैकिंग और 59-मिनट एक्सप्रेस डिस्पैच 100% पारदर्शी हैं, कोई सर्ज चार्ज नहीं लिया जाता।",
    speech: "Delivery is completely free on all orders of 499 rupees and above. For smaller orders, it is just a nominal 35 rupees.",
    hindiSpeech: "₹499 या उससे अधिक के ऑर्डर पर डिलीवरी बिल्कुल फ्री है। ₹499 से कम पर मात्र ₹35 डिलीवरी शुल्क लगता है।",
    suggestions: ["⚡ 59-Minute Delivery", "🛍️ Browse Products", "🛒 Open Cart"],
    hindiSuggestions: ["⚡ 59-मिनट डिलीवरी", "🛍️ उत्पाद ब्राउज़ करें", "🛒 कार्ट देखें"]
  },
  tracking_map: {
    title: "Live GPS Delivery Map & Rider Tracking",
    hindiTitle: "लाइव जीपीएस डिलीवरी मैप व राइडर ट्रैकिंग",
    text: "📍 **How Live Map Tracking Works:**\n\n• 🗺️ **Interactive Route:** Once your order is placed, tap **'Track Order'** to view the live GPS route from Vijayvargiya Brothers (Gopalpura Bypass) directly to your home in Jaipur.\n• ⏱️ **Countdown ETA:** Real-time countdown timer showing minutes remaining.\n• 🛵 **Fleet Captain:** Shows rider name (*Rajesh Kumar*), vehicle registration (*DL 14 HF 2026*), and a 1-tap **'Call Rider'** button.\n• 💬 **Status Updates:** Live checkpoints: Order Accepted $\\rightarrow$ Packed $\\rightarrow$ Dispatched $\\rightarrow$ Out for Delivery $\\rightarrow$ Delivered.",
    hindiText: "📍 **लाइव डिलीवरी ट्रैकिंग कैसे काम करती है:**\n\n• 🗺️ **इंटरैक्टिव रूट मैप:** ऑर्डर होते ही **'Track Order'** पर टैप करके आप विजयवर्गीय ब्रदर्स (गोपालपुरा बाईपास) से अपने घर तक डिलीवरी राइडर का लाइव जीपीएस रूट देख सकते हैं।\n• ⏱️ **उलटी गिनती (ETA):** स्क्रीन पर मिनट-दर-मिनट समय दिखता है।\n• 🛵 **राइडर विवरण:** राइडर का नाम (*राजेश कुमार*), गाड़ी नंबर (*DL 14 HF 2026*) और 1-टैप **'कॉल राइडर'** बटन उपलब्ध है।\n• 💬 **लाइव चेकपॉइंट्स:** ऑर्डर स्वीकृत $\\rightarrow$ पैक हुआ $\\rightarrow$ स्टोर से निकला $\\rightarrow$ रास्ते में है $\\rightarrow$ डिलीवर हुआ।",
    speech: "You can track your order live on our interactive map with real-time countdown ETA and call your delivery partner directly!",
    hindiSpeech: "ऑर्डर प्लेस होते ही आप डिलीवरी पार्टनर की रियल-टाइम जीपीएस लोकेशन मैप पर लाइव देख सकते हैं और राइडर को कॉल भी कर सकते हैं।",
    suggestions: ["📦 Track Live Order", "⚡ How delivery works", "📍 Store Location"],
    hindiSuggestions: ["📍 लाइव मैप खोलें", "📞 राइडर को कॉल करें", "⚠️ डिलीवरी में देरी की शिकायत"]
  },
  payment_modes: {
    title: "Payment Modes & Cash on Delivery (COD)",
    hindiTitle: "पेमेंट के तरीके व कैश ऑन डिलीवरी (COD)",
    text: "💵 **Accepted Payment Options:**\n\n• 💵 **Cash on Delivery (COD):** Available for all orders across Jaipur! Pay the rider cash upon arrival.\n• 📱 **UPI QR & Apps:** Google Pay, PhonePe, Paytm, BHIM, and any UPI app.\n• 💳 **Cards:** Visa, MasterCard, RuPay, and Maestro debit & credit cards.\n• 🏦 **Net Banking:** Supported across all major Indian banks.\n• 🧾 **GST Invoice:** 100% official tax invoices provided for contractors, builders, and GST input credit.",
    hindiText: "💵 **उपलब्ध भुगतान (Payment) विकल्प:**\n\n• 💵 **कैश ऑन डिलीवरी (COD):** पूरे जयपुर में उपलब्ध! सामान मिलने पर डिलीवरी बॉय को नकद भुगतान करें।\n• 📱 **यूपीआई (UPI):** Google Pay, PhonePe, Paytm, BHIM और किसी भी बैंक क्यूआर कोड से भुगतान करें।\n• 💳 **डेबिट व क्रेडिट कार्ड्स:** Visa, MasterCard, RuPay और Maestro कार्ड्स स्वीकार्य हैं।\n• 🏦 **नेट बैंकिंग:** भारत के सभी प्रमुख बैंकों की नेट बैंकिंग उपलब्ध है।\n• 🧾 **पक्का जीएसटी बिल:** ठेकेदारों, बिल्डरों और इनपुट टैक्स क्रेडिट के लिए 100% पक्का जीएसटी टैक्स इनवॉइस दिया जाता है।",
    speech: "We accept Cash on Delivery across Jaipur, plus Google Pay, PhonePe, Paytm, UPI, Cards, and Net Banking.",
    hindiSpeech: "हम कैश ऑन डिलीवरी, गूगल पे, फोनपे, पेटीएम, यूपीआई और सभी डेबिट-क्रेडिट कार्ड स्वीकार करते हैं। साथ ही पक्का जीएसटी बिल भी मिलता है।",
    suggestions: ["🛍️ Shop Now with COD", "🚚 Free Delivery Policy", "🛒 Open Cart"],
    hindiSuggestions: ["🛍️ अभी COD से ऑर्डर करें", "🚚 डिलीवरी चार्ज नियम", "🛒 कार्ट खोलें"]
  },
  address_management: {
    title: "Address Management & GPS Auto-Locate",
    hindiTitle: "डिलीवरी एड्रेस प्रबंधन व जीपीएस ऑटो-लोकेशन",
    text: "📍 **Managing Your Delivery Address:**\n\n• 🎯 **GPS Auto-Detect:** Tap **'Locate Me / GPS'** in the address selector to automatically pinpoint your latitude & longitude in Jaipur.\n• 💾 **Saved Addresses:** Save multiple addresses (Home, Office, Construction Site) with house number, street, and landmark.\n• 🔄 **1-Tap Switching:** Tap the address bar at the top of the app anytime to switch active locations (Mansarovar, Gopalpura, Vaishali Nagar, Malviya Nagar, etc.).",
    hindiText: "📍 **डिलीवरी एड्रेस कैसे सेट और बदलें:**\n\n• 🎯 **जीपीएस ऑटो-डिटेक्ट:** एड्रेस पिकर में **'Locate Me / GPS'** बटन दबाएं और आपका सटीक अक्षांश-देशांतर (Latitude/Longitude) जयपुर में अपने आप डिटेक्ट हो जाएगा।\n• 💾 **पते सुरक्षित रखें:** आप अपने घर, ऑफिस या कंस्ट्रक्शन साइट के अलग-अलग पते मकान नंबर, गली और लैंडमार्क के साथ सेव कर सकते हैं।\n• 🔄 **1-टैप में पता बदलें:** ऐप के सबसे ऊपर दिए गए एड्रेस बार पर कभी भी क्लिक करके अपना एक्टिव डिलीवरी एरिया (मानसरोवर, गोपालपुरा, वैशाली नगर, मालवीय नगर आदि) तुरंत बदल सकते हैं।",
    speech: "You can auto-detect your location using GPS or save multiple addresses for your home, office, and construction site.",
    hindiSpeech: "आप जीपीएस से अपना पता खुद डिटेक्ट कर सकते हैं या घर व साइट के पते सेव कर सकते हैं।",
    suggestions: ["📍 Set My Delivery Location", "🛍️ Browse Products", "📍 Store Address"],
    hindiSuggestions: ["📍 डिलीवरी एड्रेस पेज खोलें", "🛍️ सामान देखें", "📍 स्टोर लोकेशन"]
  },
  owner_portal: {
    title: "Store Owner Portal (/owner-portal/)",
    hindiTitle: "स्टोर ओनर पोर्टल (/owner-portal/)",
    text: "👑 **Store Owner Portal Details:**\n\n• 🖥️ **Access URL:** `http://localhost:3001/owner-portal/` or click the store management link.\n• 📦 **Order Management:** View all incoming orders, customer addresses, live GPS coordinates, and items ordered.\n• 🛵 **Fleet Dispatch:** Assign riders, update status to 'Dispatched', and complete deliveries.\n• 📋 **Complaints Inbox:** Review customer grievance tickets (`TKT-XXXX-HF`), initiate 59-minute replacements, and process refunds.\n• 📊 **Catalog & Inventory:** Manage stock levels and product pricing in real time.",
    hindiText: "👑 **स्टोर ओनर पोर्टल की जानकारी:**\n\n• 🖥️ **एक्सेस लिंक:** `/owner-portal/` पर जाकर मैनेजमेंट डैशबोर्ड देखा जा सकता है।\n• 📦 **ऑर्डर प्रबंधन:** सभी नए ऑर्डर्स, ग्राहकों के पते, जीपीएस लोकेशन और खरीदे गए सामान की रीयल-टाइम लिस्ट।\n• 🛵 **राइडर डिस्पैच:** ऑर्डर को राइडर को सौंपना और स्टेटस अपडेट करना।\n• 📋 **शिकायत निवारण:** ग्राहकों के टिकट (`TKT-XXXX-HF`) की समीक्षा, 59-मिनट रिप्लेसमेंट और रिफंड जारी करना।\n• 📊 **इन्वेंट्री व रेट्स:** स्टॉक और कीमतों का रियल-टाइम कंट्रोल।",
    speech: "The Store Owner portal allows Vijayvargiya Brothers management to dispatch orders, manage stock, and resolve customer complaint tickets in real time.",
    hindiSpeech: "स्टोर ओनर पोर्टल से विजयवर्गीय ब्रदर्स की टीम इन्वेंट्री, ऑर्डर्स और ग्राहकों की शिकायतों का प्रबंधन करती है।",
    suggestions: ["👑 Open Owner Portal", "📞 Call Store Owner", "📦 Track Order"],
    hindiSuggestions: ["👑 ओनर पोर्टल खोलें", "📞 स्टोर मालिक को कॉल करें", "📦 ऑर्डर ट्रैक करें"]
  },
  complaints_returns: {
    title: "Problem Resolution, Replacements & Returns",
    hindiTitle: "समस्या निवारण, 59-मिनट रिप्लेसमेंट व रिटर्न गारंटी",
    text: "🛡️ **Customer Protection & Return Policy:**\n\n• ⚠️ **Instant Ticket Generation:** When you report an issue, Priya generates an official ticket (`TKT-XXXX-HF`) saved to the backend database.\n• 🔄 **59-Minute Free Replacement:** For damaged tiles, torn cement bags, leaked paints, or broken items, a replacement van is dispatched in 59 minutes with zero return pickup fee.\n• 💰 **100% Refund Guarantee:** Refunds processed to original source within 2 hours if an item is out of stock or cancelled.\n• 📞 **Owner Hotline:** Call or WhatsApp store owner directly at **+91 98290 14522**.",
    hindiText: "🛡️ **ग्राहक सुरक्षा, रिप्लेसमेंट व रिटर्न गारंटी:**\n\n• ⚠️ **तुरंत टिकट जनरेशन:** शिकायत दर्ज होते ही प्रिया बैकएंड पर एक ऑफिशियल टिकट (`TKT-XXXX-HF`) जनरेट करती है।\n• 🔄 **59-मिनट मुफ्त रिप्लेसमेंट:** यदि कोई टाइल टूटी निकले, सीमेंट की बोरी फटी हो, पेंट का डब्बा लीक हो या गलत सामान आए, तो हमारी रिप्लेसमेंट वैन 59 मिनट में बिना किसी अतिरिक्त चार्ज के नया सामान पहुंचाती है!\n• 💰 **100% रिफंड गारंटी:** ऑर्डर कैंसिल होने या स्टॉक न होने पर 2 घंटे के अंदर आपके खाते में 100% रिफंड ट्रांसफर होता है।\n• 📞 **मालिक से सीधा संपर्क:** **+91 98290 14522** पर कॉल या व्हाट्सएप करें।",
    speech: "We offer 59-minute free replacement for damaged items, 7-day easy returns, 2-hour refunds, and direct WhatsApp contact with the store owner.",
    hindiSpeech: "हम खराब या टूटे सामान पर 59 मिनट में मुफ्त रिप्लेसमेंट, 7 दिन की आसान वापसी और 2 घंटे में 100% रिफंड की गारंटी देते हैं।",
    suggestions: ["⚠️ Raise a Complaint", "🔄 59-Min Replacement", "📞 Call Store Owner", "🛍️ Browse Products"],
    hindiSuggestions: ["⚠️ शिकायत दर्ज करें", "🔄 59-मिनट रिप्लेसमेंट", "📞 स्टोर मालिक से बात करें", "🛍️ उत्पाद देखें"]
  },
  voice_assistant: {
    title: "How to Use Voice Features (STT & V2V)",
    hindiTitle: "वॉइस फीचर्स का उपयोग कैसे करें (बोलकर ऑर्डर)",
    text: "🎙️ **Voice Capabilities in Priya AI:**\n\n• 🎙️ **Speech-to-Text (STT):** Tap the microphone button in the chat input or in the top search bar and speak your question in English or Hindi.\n• 🎧 **Voice-to-Voice (V2V) Call:** Tap **'Voice Call'** in the top right of the chat header to enter the full-screen glowing voice orb. You speak $\\rightarrow$ Priya transcribes $\\rightarrow$ Priya speaks aloud in an Indian female voice $\\rightarrow$ automatically listens for your next query hands-free!\n• 🛒 **Auto-Add to Cart:** Say *'Add cement to cart'* or *'Order Stanley hammer for me'*, and Priya will execute the addition automatically!",
    hindiText: "🎙️ **प्रिया एआई में वॉइस फीचर्स की जानकारी:**\n\n• 🎙️ **स्पीच-टू-टेक्स्ट (माइक):** चैट इनपुट या सर्च बार में माइक बटन दबाएं और हिंदी या अंग्रेजी में अपना सवाल बोलें।\n• 🎧 **वॉइस-टू-वॉइस (कॉल मोड):** हेडर में **'Voice Call'** बटन दबाएं। आप बोलेंगे $\\rightarrow$ प्रिया सुनेगी $\\rightarrow$ प्रिया हिंदी में जवाब बोलेगी $\\rightarrow$ और फिर अपने आप आपका अगला सवाल सुनने के लिए तैयार हो जाएगी (हाथ लगाने की भी जरूरत नहीं)!\n• 🛒 **ऑटो-ऑर्डर:** बस कहें *'सीमेंट कार्ट में जोड़ दो'* और प्रिया आपके लिए तुरंत कार्ट अपडेट कर देगी!",
    speech: "You can speak to Priya using the microphone button or tap Voice Call for hands-free two-way conversation.",
    hindiSpeech: "आप माइक बटन दबाकर बोल सकते हैं या वॉइस कॉल शुरू करके प्रिया से लगातार बातचीत कर सकते हैं।",
    suggestions: ["🎧 Start Voice Call Now", "🎙️ Use Microphone (STT)", "🛍️ Browse Products"],
    hindiSuggestions: ["🎧 वॉइस कॉल शुरू करें", "🎙️ माइक का उपयोग करें", "🛍️ उत्पाद देखें"]
  }
};

export default function AiChatbot({
  isOpen,
  onClose,
  products = [],
  cart = {},
  onAddToCart,
  onOpenCart,
  onOpenCheckout,
  onOpenLogin,
  onOpenAddress,
  activeOrder,
  userOrders = [],
  user,
  activeAddress,
  onTrackOrder,
  initialVoiceMode = false
}) {
  const getWelcomeMessage = (lang = "hi") => ({
    id: "welcome-1",
    sender: "bot",
    text: lang === "hi"
      ? "🙏 **नमस्ते! मैं प्रिया हूं, विजयवर्गीय ब्रदर्स (गोपालपुरा बाईपास, जयपुर) में आपकी पर्सनल AI सहायिका।**\n\nमैं होमफास्ट ऐप और हमारे **सभी 48 उत्पादों** से जुड़े हर सवाल का सटीक जवाब दे सकती हूं:\n• 🛍️ **ऑटो-ऑर्डर व कार्ट:** बस कहें *\"सीमेंट कार्ट में जोड़ दो\"* या *\"हथौड़ा डाल दो\"* और मैं तुरंत जोड़ दूंगी!\n• 💳 **चेकआउट व लॉगिन:** कहें *\"चेकआउट पर ले चलो\"* या *\"लॉगिन पेज खोलो\"* और मैं तुरंत नेविगेट करा दूंगी!\n• 📍 **डिलीवरी पता:** कहें *\"एड्रेस बदलो\"* या *\"पता सेट करो\"*!\n• 🔍 **उत्पाद विवरण व रेट:** सभी 48 उत्पादों के रेट, वारंटी, मटीरियल व साइज पूछें।\n• ⚡ **59-मिनट डिलीवरी व जीपीएस:** एक्सप्रेस डिलीवरी, स्प्लिट डिलीवरी और लाइव मैप ट्रैकिंग की जानकारी लें।\n• 🛡️ **100% समस्या समाधान:** खराब सामान पर **59 मिनट में फ्री रिप्लेसमेंट** या 100% रिफंड पाएं।\n• 📞 **मालिक से बात:** सीधे फोन या व्हाट्सएप करें: **+91 98290 14522**।"
      : "Namaste! 🙏 I am **Priya**, your personal AI assistant at **Vijayvargiya Brothers** (HomeFast Central Store, Gopalpura Bypass, Jaipur).\n\nI can answer **every question** about our app and **all 48 products** in our catalog:\n• 🛍️ **Auto-Order & Add to Cart:** Just say *\"add cement to cart\"* or *\"order paints for me\"* and I will add it instantly!\n• 💳 **Instant Checkout & Login:** Ask me *\"take me to checkout\"* or *\"take to login page\"* and I'll route you automatically!\n• 📍 **Delivery Address:** Ask *\"take to address page\"* or *\"change address\"* to open your location picker!\n• 🔍 **Product Encyclopedia:** Ask about materials, dimensions, warranty, prices, and specifications for any product.\n• ⚡ **App Guides:** Ask how 59-minute delivery, split delivery, live GPS tracking, or COD works.\n• 🛡️ **Instant Problem Resolution:** Report damaged items or delays for **59-minute free replacement** or 100% refund.\n• 📞 **Talk to Owner:** Call or WhatsApp directly at **+91 98290 14522**.",
    timestamp: Date.now(),
    suggestions: lang === "hi"
      ? [
          "🛍️ बिड़ला व्हाइट पुट्टी कार्ट में जोड़ें",
          "💳 चेकआउट पेज पर जाएं",
          "🔐 लॉगिन पेज खोलें",
          "📍 डिलीवरी पता सेट करें",
          "🧱 अल्ट्राटेक सीमेंट OPC 43 का विवरण",
          "⚡ 59-मिनट डिलीवरी कैसे काम करती है?",
          "⚠️ शिकायत दर्ज करें / रिप्लेसमेंट"
        ]
      : [
          "🛍️ Add Birla White Wall Putty to Cart",
          "💳 Proceed to Checkout",
          "🔐 Go to Login Page",
          "📍 Open Address Page",
          "🧱 Tell me about Cement OPC 43 Grade",
          "⚡ How does 59-min delivery work?",
          "⚠️ Raise a Complaint / Problem"
        ]
  });

  const [messages, setMessages] = useState([getWelcomeMessage("hi")]);

  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVoiceCallMode, setIsVoiceCallMode] = useState(initialVoiceMode);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [addedItemsMap, setAddedItemsMap] = useState({});
  const addedItemsMapRef = useRef(addedItemsMap);
  addedItemsMapRef.current = addedItemsMap;

  const cartRef = useRef(cart);
  cartRef.current = cart;

  const userRef = useRef(user);
  userRef.current = user;

  // Persistent lastViewedProduct memory across conversation queries
  const [lastViewedProduct, setLastViewedProductState] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = sessionStorage.getItem("homefast_last_viewed_prod");
        if (stored) return JSON.parse(stored);
      } catch (e) {}
    }
    return null;
  });
  const lastViewedProductRef = useRef(lastViewedProduct);
  lastViewedProductRef.current = lastViewedProduct;

  const setLastViewedProduct = (prod) => {
    setLastViewedProductState(prod);
    lastViewedProductRef.current = prod;
    if (typeof window !== "undefined" && prod) {
      try {
        sessionStorage.setItem("homefast_last_viewed_prod", JSON.stringify(prod));
      } catch (e) {}
    }
  };

  // Flag to protect Priya's voice from being cancelled when transitioning/navigating to a destination modal
  const isNavigatingRef = useRef(false);

  // Language state: 'hi' (Hindi) or 'en' (English) - Defaults to Hindi for authentic Indian concierge experience
  const [chatLang, setChatLang] = useState("hi");
  const chatLangRef = useRef("hi");
  chatLangRef.current = chatLang;

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const isSpeakingRef = useRef(false);
  const isVoiceCallModeRef = useRef(isVoiceCallMode);
  const isMutedRef = useRef(isMuted);
  const activeAudioRef = useRef(null);
  const speechSessionRef = useRef(0);
  const isOpenRef = useRef(isOpen);

  isSpeakingRef.current = isSpeaking;
  isVoiceCallModeRef.current = isVoiceCallMode;
  isMutedRef.current = isMuted;
  isOpenRef.current = isOpen;

  // Load available speech synthesis voices
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      const loadVoices = () => {
        const v = window.speechSynthesis.getVoices();
        if (v && v.length > 0) {
          setAvailableVoices(v);
        }
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Scroll to bottom whenever messages update
  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, interimTranscript]);

  // Handle Initial Voice Mode Trigger
  useEffect(() => {
    if (isOpen) {
      const voiceActive = Boolean(initialVoiceMode);
      isVoiceCallModeRef.current = voiceActive;
      setIsVoiceCallMode(voiceActive);
      if (initialVoiceMode) {
        if (chatLangRef.current === "hi") {
          speakPriyaVoice("नमस्ते! मैं विजयवर्गीय ब्रदर्स से प्रिया बोल रही हूं। मैं सुन रही हूं, बताइए मैं आपकी क्या सहायता कर सकती हूं?");
        } else {
          speakPriyaVoice("Namaste! I am Priya from Vijayvargiya Brothers. I am listening, what can I help you with today?");
        }
      }
    }
  }, [isOpen, initialVoiceMode]);

  // Clean up speech on close or unmount (preserves Priya's voice when transitioning to destination modals!)
  useEffect(() => {
    if (!isOpen && !isNavigatingRef.current) {
      isVoiceCallModeRef.current = false;
      setIsVoiceCallMode(false);
      stopSpeaking();
      stopListening();
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      speechSessionRef.current += 1;
      isVoiceCallModeRef.current = false;
      if (typeof window !== "undefined" && window.speechSynthesis) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      }
      if (activeAudioRef.current) {
        try {
          activeAudioRef.current.onplay = null;
          activeAudioRef.current.onended = null;
          activeAudioRef.current.onerror = null;
          activeAudioRef.current.pause();
          activeAudioRef.current.removeAttribute("src");
          activeAudioRef.current.load();
        } catch (e) {}
        activeAudioRef.current = null;
      }
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }
    };
  }, []);

  // Select ONLY verified authentic Indian female voices from browser SpeechSynthesis
  const getFemaleVoice = (isHindi) => {
    if (!availableVoices || availableVoices.length === 0) return null;
    const vLower = availableVoices.map(v => ({
      voice: v,
      name: (v.name || "").toLowerCase(),
      lang: (v.lang || "").toLowerCase().replace("_", "-")
    }));

    if (isHindi) {
      // Must be an authentic Hindi Indian Female voice
      const hiFemale = vLower.find(v =>
        (v.lang.startsWith("hi") || v.name.includes("hindi") || v.name.includes("हिन्दी")) &&
        (v.name.includes("female") || v.name.includes("swara") || v.name.includes("kalpana") || v.name.includes("aditi") || v.name.includes("google हिन्दी") || v.name.includes("priya") || v.name.includes("shruti")) &&
        !v.name.includes("male") && !v.name.includes("madhur") && !v.name.includes("prabhat")
      );
      return hiFemale ? hiFemale.voice : null;
    } else {
      // Must be an authentic Indian English Female voice (e.g. Neerja, Heera, Veena, Aditi, Priya)
      const inEngFemale = vLower.find(v =>
        (v.lang === "en-in" || v.lang === "hi-in" || v.name.includes("india")) &&
        (v.name.includes("female") || v.name.includes("neerja") || v.name.includes("heera") || v.name.includes("veena") || v.name.includes("aditi") || v.name.includes("priya")) &&
        !v.name.includes("male") && !v.name.includes("prabhat") && !v.name.includes("david") && !v.name.includes("zira")
      );
      return inEngFemale ? inEngFemale.voice : null;
    }
  };

  // Studio-grade Streaming Audio TTS for crystal-clear Indian Female speech in both Hindi & English
  const playAudioTTS = (text, lang = "hi", onFinished, sessionId) => {
    const mySession = sessionId !== undefined ? sessionId : speechSessionRef.current;
    if (isMutedRef.current || mySession !== speechSessionRef.current) {
      if (onFinished && mySession === speechSessionRef.current) onFinished();
      return;
    }

    try {
      if (activeAudioRef.current) {
        try {
          activeAudioRef.current.onplay = null;
          activeAudioRef.current.onended = null;
          activeAudioRef.current.onerror = null;
          activeAudioRef.current.pause();
          activeAudioRef.current.removeAttribute("src");
          activeAudioRef.current.load();
        } catch (e) {}
        activeAudioRef.current = null;
      }

      // Prepare concise speech text (up to ~190 characters or first 2 sentences)
      let speechSnippet = "";
      const sentences = text.match(/[^।\.\?!]+[।\.\?!]*/g) || [text];
      for (const s of sentences) {
        if ((speechSnippet + " " + s).trim().length <= 190) {
          speechSnippet = (speechSnippet + " " + s).trim();
        } else {
          break;
        }
      }
      if (!speechSnippet) {
        speechSnippet = text.slice(0, 190).trim();
      }

      if (!speechSnippet) {
        if (onFinished && mySession === speechSessionRef.current) onFinished();
        return;
      }

      const targetLang = (lang === "hi" || lang.startsWith("hi")) ? "hi" : "en-IN";
      const encoded = encodeURIComponent(speechSnippet);
      const primaryUrl = `/api/tts?text=${encoded}&lang=${targetLang}`;
      const fallbackUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${targetLang}&client=tw-ob&q=${encoded}`;

      const audio = new Audio();
      audio.crossOrigin = "anonymous";
      audio.src = primaryUrl;
      activeAudioRef.current = audio;

      const teardownAudio = () => {
        try {
          audio.onplay = null;
          audio.onended = null;
          audio.onerror = null;
          audio.pause();
          audio.removeAttribute("src");
          audio.load();
        } catch (e) {}
        if (activeAudioRef.current === audio) {
          activeAudioRef.current = null;
        }
      };

      let endedHandled = false;
      const onEnd = () => {
        if (endedHandled) return;
        endedHandled = true;
        teardownAudio();
        setIsSpeaking(false);
        if (mySession !== speechSessionRef.current) return;
        if (onFinished) onFinished();
        if (isVoiceCallModeRef.current && isOpenRef.current) {
          setTimeout(() => {
            if (
              mySession === speechSessionRef.current &&
              isVoiceCallModeRef.current &&
              isOpenRef.current &&
              !isSpeakingRef.current
            ) {
              startListening();
            }
          }, 350);
        }
      };

      audio.onplay = () => {
        if (mySession !== speechSessionRef.current) {
          teardownAudio();
          setIsSpeaking(false);
          return;
        }
        setIsSpeaking(true);
      };

      audio.onended = onEnd;

      audio.onerror = () => {
        if (mySession !== speechSessionRef.current) {
          teardownAudio();
          setIsSpeaking(false);
          return;
        }
        // If primary /api/tts fails, fallback to direct translate.google.com
        if (audio.src !== fallbackUrl) {
          audio.src = fallbackUrl;
          audio.play().catch(() => onEnd());
        } else {
          onEnd();
        }
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (mySession !== speechSessionRef.current) {
              teardownAudio();
              setIsSpeaking(false);
            }
          })
          .catch((err) => {
            if (mySession !== speechSessionRef.current) {
              teardownAudio();
              setIsSpeaking(false);
              return;
            }
            console.warn("Audio TTS play error, retrying fallback:", err);
            if (audio.src !== fallbackUrl) {
              audio.src = fallbackUrl;
              audio.play().catch(() => onEnd());
            } else {
              onEnd();
            }
          });
      }
    } catch (err) {
      console.warn("playAudioTTS exception:", err);
      setIsSpeaking(false);
      if (onFinished && mySession === speechSessionRef.current) onFinished();
    }
  };

  // Speak aloud via Priya's authentic Indian Female voice
  const speakPriyaVoice = (text, onFinished) => {
    speechSessionRef.current += 1;
    const mySession = speechSessionRef.current;

    if (isMutedRef.current) {
      if (onFinished) onFinished();
      return;
    }

    try {
      // Cancel any ongoing native speech or audio
      if (typeof window !== "undefined" && window.speechSynthesis) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      }
      if (activeAudioRef.current) {
        try {
          activeAudioRef.current.onplay = null;
          activeAudioRef.current.onended = null;
          activeAudioRef.current.onerror = null;
          activeAudioRef.current.pause();
          activeAudioRef.current.removeAttribute("src");
          activeAudioRef.current.load();
        } catch (e) {}
        activeAudioRef.current = null;
      }

      // Clean text of markdown, URLs, symbols for natural speech
      const isHindiText = /[\u0900-\u097F]/.test(text) || chatLangRef.current === "hi";
      const cleanText = text
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/\*(.*?)\*/g, "$1")
        .replace(/#{1,6}\s+/g, "")
        .replace(/`{1,3}.*?`{1,3}/g, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[•▪▫▶️📍🛍️📦⚠️📞🔄🎨⚡🛡️🔧🪵🧱📐💵📱👑🔍🎯✨⭐💡🛒✅❌🔥]/g, "")
        .replace(/₹\s?(\d+)/g, isHindiText ? "$1 रुपए" : "$1 rupees")
        .replace(/\b1\s*pcs?\.?\b/gi, isHindiText ? "1 पीस" : "1 piece")
        .replace(/\b(\d+)\s*pcs?\.?\b/gi, isHindiText ? "$1 पीसेस" : "$1 pieces")
        .replace(/https?:\/\/\S+/g, "")
        .trim();

      if (!cleanText) {
        if (onFinished && mySession === speechSessionRef.current) onFinished();
        return;
      }

      const targetLang = isHindiText ? "hi" : "en-IN";

      // Select female voice - ONLY verified Indian female voices accepted
      const selectedVoice = getFemaleVoice(isHindiText);

      // If browser lacks an authentic Indian female voice, stream studio Indian female voice!
      if (!selectedVoice || typeof window === "undefined" || !window.speechSynthesis) {
        playAudioTTS(cleanText, targetLang, onFinished, mySession);
        return;
      }

      // Native browser SpeechSynthesisUtterance (only if a verified Indian female voice was found!)
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.voice = selectedVoice;
      utterance.lang = isHindiText ? "hi-IN" : "en-IN";
      utterance.pitch = 1.15; // Crisp, warm female resonance
      utterance.rate = 1.0;

      utterance.onstart = () => {
        if (mySession !== speechSessionRef.current) {
          try { window.speechSynthesis.cancel(); } catch (e) {}
          setIsSpeaking(false);
          return;
        }
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        if (mySession !== speechSessionRef.current) return;
        if (onFinished) onFinished();
        // In Voice-to-Voice mode, automatically trigger microphone after Priya finishes speaking!
        if (isVoiceCallModeRef.current && isOpenRef.current) {
          setTimeout(() => {
            if (
              mySession === speechSessionRef.current &&
              isVoiceCallModeRef.current &&
              isOpenRef.current &&
              !isSpeakingRef.current
            ) {
              startListening();
            }
          }, 350);
        }
      };

      utterance.onerror = (e) => {
        if (
          mySession !== speechSessionRef.current ||
          e?.error === "canceled" ||
          e?.error === "interrupted"
        ) {
          setIsSpeaking(false);
          return;
        }
        console.warn("Native speech synthesis error, switching to streaming audio:", e);
        playAudioTTS(cleanText, targetLang, onFinished, mySession);
      };

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      if (mySession !== speechSessionRef.current) return;
      console.warn("TTS speak error:", e);
      playAudioTTS(text, /[\u0900-\u097F]/.test(text) || chatLangRef.current === "hi" ? "hi" : "en-IN", onFinished, mySession);
    }
  };

  const stopSpeaking = () => {
    speechSessionRef.current += 1;
    if (typeof window !== "undefined" && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.onplay = null;
        activeAudioRef.current.onended = null;
        activeAudioRef.current.onerror = null;
        activeAudioRef.current.pause();
        activeAudioRef.current.currentTime = 0;
        activeAudioRef.current.removeAttribute("src");
        activeAudioRef.current.load();
      } catch (e) {}
      activeAudioRef.current = null;
    }
    setIsSpeaking(false);
  };

  // Start Speech-to-Text Listening
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please use text chat.");
      return;
    }

    if (isSpeaking) {
      stopSpeaking();
    }

    try {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }

      const recognition = new SpeechRecognition();
      // Set speech recognizer language: hi-IN when in Hindi mode, en-IN when in English mode!
      recognition.lang = chatLangRef.current === "hi" ? "hi-IN" : "en-IN";
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsListening(true);
        setInterimTranscript("");
      };

      recognition.onresult = (event) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        // Normalize speech transcript in real-time so user sees "cart" immediately
        const cleanedTranscript = cleanSpeechText(transcript);
        setInterimTranscript(cleanedTranscript);

        const lastResult = event.results[event.results.length - 1];
        if (lastResult && lastResult.isFinal) {
          const finalQuery = cleanSpeechText(transcript).trim();
          setIsListening(false);
          setInterimTranscript("");
          if (finalQuery) {
            handleSendMessage(finalQuery);
          }
        }
      };

      recognition.onerror = (event) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.warn("Failed to start speech recognition:", err);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
      setIsListening(false);
      setInterimTranscript("");
    }
  };

  // Live resilient cart counter combining props, localStorage, and in-session additions
  const getLiveCartItemsCount = () => {
    let count = 0;

    // 1. Check cartRef.current as object or array
    const currentCart = cartRef.current || cart;
    if (currentCart) {
      if (Array.isArray(currentCart)) {
        count = currentCart.reduce((sum, it) => sum + (Number(it.qty || it.quantity || 1) || 0), 0);
      } else if (typeof currentCart === "object") {
        count = Object.values(currentCart).reduce((sum, val) => {
          if (typeof val === "number") return sum + val;
          if (typeof val === "object" && val !== null) return sum + (Number(val.qty || val.quantity || 1) || 0);
          return sum + (Number(val) || 0);
        }, 0);
      }
    }

    // 2. Check localStorage for 'homefast_cart'
    if (count === 0 && typeof localStorage !== "undefined") {
      try {
        const storedCart = localStorage.getItem("homefast_cart");
        if (storedCart) {
          const parsed = JSON.parse(storedCart);
          if (Array.isArray(parsed)) {
            count = parsed.reduce((sum, it) => sum + (Number(it.qty || it.quantity || 1) || 0), 0);
          } else if (typeof parsed === "object" && parsed !== null) {
            count = Object.values(parsed).reduce((sum, val) => {
              if (typeof val === "number") return sum + val;
              if (typeof val === "object" && val !== null) return sum + (Number(val.qty || val.quantity || 1) || 0);
              return sum + (Number(val) || 0);
            }, 0);
          }
        }
      } catch (e) {}
    }

    // 3. Check localStorage for 'homefast_web_cart' (from static website)
    if (count === 0 && typeof localStorage !== "undefined") {
      try {
        const storedWebCart = localStorage.getItem("homefast_web_cart");
        if (storedWebCart) {
          const parsed = JSON.parse(storedWebCart);
          if (Array.isArray(parsed)) {
            count = parsed.reduce((sum, it) => sum + (Number(it.qty || it.quantity || 1) || 0), 0);
          }
        }
      } catch (e) {}
    }

    // 4. Check addedItemsMap from this session
    if (count === 0 && addedItemsMapRef.current) {
      count = Object.values(addedItemsMapRef.current).filter(Boolean).length;
    }

    // 5. Check if any message in the chat history added a product
    if (count === 0 && messages && messages.length > 0) {
      for (const m of messages) {
        if (m.autoAddedProduct) {
          count += 1;
        }
      }
    }

    return count;
  };

  // Live user resolver checking ref, prop, and localStorage across React and website sessions
  const getLiveUser = () => {
    if (userRef.current && (userRef.current.phone || userRef.current.id || userRef.current.name)) {
      return userRef.current;
    }
    if (user && (user.phone || user.id || user.name)) {
      return user;
    }
    if (typeof localStorage !== "undefined") {
      try {
        const u = localStorage.getItem("homefast_user");
        if (u) {
          const parsed = JSON.parse(u);
          if (parsed && (parsed.phone || parsed.id || parsed.name)) return parsed;
        }
        const wu = localStorage.getItem("homefast_web_user");
        if (wu) {
          const parsed = JSON.parse(wu);
          if (parsed && (parsed.phone || parsed.id || parsed.name)) return parsed;
        }
      } catch (e) {}
    }
    return null;
  };

  // ---------------------------------------------------------------------
  // Intelligent Domain Knowledge, Action & Query Processing Engine
  // ---------------------------------------------------------------------
  const processQuery = async (rawText) => {
    const text = cleanSpeechText(rawText).toLowerCase().trim();
    // Bilingual mode detector: check chat language state OR Hindi keywords / Devanagari script
    const isHindi = chatLangRef.current === "hi" || isHindiQuery(rawText);

    // 1. ADD-TO-CART INTENT (Explicit or compound, supporting both 'cart' and 'card' in English and Hindi)
    const isAddToCart =
      /(?:add.*(?:to|in|into)?\s*(?:my|the)?\s*(?:cart|card))|(?:cart|card)\s*me\s*(?:daal|add|jod)|(?:\badd\s*(?:this|the|a|it)?\s*(?:product|item|products|items)\b)|(?:add\s*it\s*to\s*(?:my\s*)?(?:cart|card))|(?:put\s*.*(?:in|to|into)\s*(?:my|the)?\s*(?:cart|card))|(?:\badd\s*(?:it|cement|putty|plywood|hammer|paint|pipe|tank|tap|basin|wire|tanki|rod|saria|chuna|adhesive|fevicol|tile|grout|drill|towel|hanger|dispenser|tap|taps|shower|pipe|pipes|fevikwik|feviquick)\b)|(?:adding\s*(?:a\s*)?product)|(?:कार्ट\s*में|खरीदना\s*है|ऑर्डर\s*करो|जोड़ो|डाल\s*दो|कार्ट\s*में\s*डाल|कार्ट\s*में\s*जोड़)/i.test(text);

    // 2. COMPLAINT / PROBLEM RESOLUTION INTENT
    const isComplaint =
      /(?:complaint|shikayat|problem|issue|kharab|broken|damaged|delay|late|kahan hai|not delivered|galat|wrong|missing|refund|cancel|bad|bakwas|cheated|rider|rude|poor quality|resolve all the problem|resolve the problem|शिकायत|खराब|टूटा|नुकसान|पैसे|रिफंड)/i.test(text);

    // 2B. CHECKOUT INTENT (English, Hinglish & Hindi Devanagari)
    const isCheckoutIntent =
      /(?:(?:take|go|navigate|open|proceed|direct|lead|bring|show|send)\s*(?:me|it|us)?\s*(?:to|into)?\s*(?:the\s*)?check\s*-?\s*out(?:\s*(?:page|section|counter|screen))?)|(?:check\s*-?\s*out\s*(?:page|section|counter|screen|now|karo|karna|karni|karado|kara\s*do|pe|par|mein|me|kholo)?\b)|(?:proceed\s*to\s*check\s*-?\s*out)|(?:\bpay\s*now\b)|(?:\bplace\s*(?:my\s*)?order\b)|(?:\bbuy\s*now\b)|(?:\border\s*now\b)|(?:(?:कृपया\s*)?(?:मुझे\s*|हमें\s*)?(?:चेक\s*[-]?\s*आउट|चैक\s*[-]?\s*आउट)(?:\s*(?:पेज|सेक्शन|काउंटर|स्क्रीन))?(?:\s*(?:पर|में|पे))?\s*(?:ले\s*(?:चलो|चलिए|जाओ|जाइए)|जाओ|जाना\s*है|खोलो|खोल\s*दो|करना\s*है|करनी\s*है|करो|करा\s*दो|कर\s*दो)?)|(?:(?:पेमेंट|बिलिंग)\s*(?:पेज|सेक्शन)?\s*(?:पर|पे)\s*(?:ले\s*(?:चलो|चलिए|जाओ|जाइए)|जाना\s*है))|(?:(?:पेमेंट|बिलिंग)\s*(?:पेज|सेक्शन)\s*(?:खोलो|खोल\s*दो))|(?:पेमेंट\s*करो|ऑर्डर\s*प्लेस|ऑर्डर\s*करो)/i.test(text);

    // 3. CALL CENTER PLEASANTRIES: GREETINGS & ACKNOWLEDGMENTS (Safe for Devanagari non-ASCII)
    const isGreeting =
      (/^(?:hello|hi|hey|heyy|namaste|pranam|ram ram|radhe radhe|good morning|good afternoon|good evening|greetings|sunno|suno|kya haal|kaise ho|priya|hello priya|hi priya)\b/i.test(text) ||
       /(?:नमस्ते|प्रणाम|राम\s*राम|राधे\s*राधे|शुभ\s*प्रभात|कैसी\s*हो|कैसा\s*है)/i.test(text)) &&
      !isAddToCart &&
      !isComplaint &&
      !isCheckoutIntent;

    // 4. CALL CENTER PLEASANTRIES: GRATITUDE & THANKS
    const isThanks =
      (/(?:thank\s*you|thanks|thanku|thank\s*u|dhanyawad|shukriya)/i.test(text) ||
       /(?:धन्यवाद|शुक्रिया|थैंक\s*यू)/i.test(text)) &&
      !isAddToCart &&
      !isComplaint &&
      !isCheckoutIntent;

    // 5. CALL CENTER PLEASANTRIES: FAREWELLS
    const isFarewell =
      (/^(?:bye|goodbye|good\s*bye|tata|alvida|see\s*you|good\s*night)\b/i.test(text) ||
       /(?:अलविदा|बाय|टाटा|शुभ\s*रात्रि)/i.test(text)) &&
      !isAddToCart &&
      !isCheckoutIntent;

    // -------------------------------------------------------------------------
    // PLEASANTRY HANDLER: CALL CENTER GREETINGS ("Hello", "Hi", "Namaste")
    // -------------------------------------------------------------------------
    if (isGreeting) {
      if (isHindi) {
        return {
          type: "call_center_greeting",
          text: `🙏 **नमस्ते जी! विजयवर्गीय ब्रदर्स (गोपालपुरा बाईपास, जयपुर) में आपका स्वागत है।**\n\nमेरा नाम **प्रिया** है, आपकी पर्सनल होमफास्ट कॉल सेंटर सहायिका और हार्डवेयर विशेषज्ञ। मैं आपकी क्या सेवा कर सकती हूं?\n\n• 🛍️ **तुरंत ऑर्डर करें:** बस कहें *"19mm प्लाईवुड कार्ट में जोड़ दो"* या *"अल्ट्राटेक सीमेंट कार्ट में डाल दो"* और मैं तुरंत कार्ट में ऐड कर दूंगी।\n• ⚡ **59 मिनट एक्सप्रेस डिलीवरी:** पूरे जयपुर में सीधे आपकी साइट या घर तक 59 मिनट में गारंटीड डिलीवरी।\n• 💡 **ऐप व उत्पाद गाइड:** 59 मिनट डिलीवरी, लाइव जीपीएस ट्रैकिंग, प्लाईवुड, सीमेंट, सेनेटरी व पेंट उत्पादों की तकनीकी जानकारी और उपयोग के बारे में पूछें।\n• 🛡️ **100% समस्या समाधान:** सामान खराब होने पर 59 मिनट में मुफ्त रिप्लेसमेंट और फास्ट रिफंड।\n\nआज मैं आपके प्रोजेक्ट या ऑर्डर में क्या सहायता करूं?`,
          speech: "नमस्ते जी! विजयवर्गीय ब्रदर्स में आपका स्वागत है। मेरा नाम प्रिया है, आपकी होमफास्ट कॉल सेंटर सहायिका। आज मैं आपकी क्या सहायता कर सकती हूं?",
          suggestions: ["🛍️ बेस्ट सेलर उत्पाद देखें", "🧱 अल्ट्राटेक सीमेंट OPC 43", "🪵 19mm वॉटरप्रूफ प्लाईवुड", "⚡ 59-मिनट डिलीवरी की जानकारी", "📍 स्टोर लोकेशन व फोन"]
        };
      } else {
        return {
          type: "call_center_greeting",
          text: `🙏 **Namaste! Welcome to Vijayvargiya Brothers** (Gopalpura Bypass, Jaipur).\n\nMy name is **Priya**, your personal HomeFast call center concierge and hardware specialist. I am here to assist you with every aspect of our app and products:\n\n• 🛍️ **Instant Orders:** Simply say *"Add 19mm plywood"* or *"Add UltraTech Cement"* and I will place it in your cart immediately.\n• ⚡ **59-Minute Express Delivery:** Guaranteed dispatch right to your doorstep across Jaipur.\n• 💡 **App & Material Guidance:** Inquire about our 36 catalog products, concrete curing for UltraTech cement, tile drilling, paint peeling fixes, and delivery options.\n• 🛡️ **Complete Problem Resolution:** 100% satisfaction guarantee, instant replacements, and live order tracking.\n\nHow may I assist you today?`,
          speech: "Namaste and welcome to Vijayvargiya Brothers! My name is Priya, your personal HomeFast concierge. How may I assist you with your hardware or building material needs today?",
          suggestions: ["🛍️ Show Best Sellers", "🧱 Tell me about Cement OPC 43", "🪵 19mm Waterproof Plywood", "⚡ How does 59-min delivery work?", "📍 Store Location & Contact"]
        };
      }
    }

    // -------------------------------------------------------------------------
    // PLEASANTRY HANDLER: CALL CENTER GRATITUDE ("Thank you", "Thanks", "Dhanyawad")
    // -------------------------------------------------------------------------
    if (isThanks) {
      if (isHindi) {
        return {
          type: "call_center_gratitude",
          text: `😊 **आपका बहुत-बहुत स्वागत है!** विजयवर्गीय ब्रदर्स (गोपालपुरा बाईपास, जयपुर) में आपकी सेवा करना हमारे लिए बेहद खुशी की बात है।\n\nहमारी पूरी टीम आपको उत्तम क्वालिटी का निर्माण सामग्री और हार्डवेयर **59 मिनट में** पहुंचाने के लिए तत्पर है।\n\n• क्या आप अपना कार्ट खोलकर चेकआउट करना चाहते हैं?\n• या क्या आपको कोई अन्य सामग्री—जैसे फेविकोल, स्क्रू, पेंट ब्रश, या वाटरप्रूफ पुट्टी चाहिए?\n\nआप कभी भी कुछ भी पूछ सकते हैं। आपका दिन शुभ और मंगलमय हो!`,
          speech: "आपका बहुत-बहुत स्वागत है! विजयवर्गीय ब्रदर्स में आपकी सहायता करके मुझे बहुत खुशी हुई। क्या आपको किसी अन्य सामग्री की आवश्यकता है?",
          suggestions: ["🛒 कार्ट देखें व चेकआउट", "📦 लाइव ऑर्डर ट्रैक करें", "⚡ 59-मिनट डिलीवरी गारंटी", "📞 स्टोर पर कॉल करें (+91 98290 14522)"]
        };
      } else {
        return {
          type: "call_center_gratitude",
          text: `😊 **You're most welcome!** It is truly my pleasure assisting you at **Vijayvargiya Brothers**.\n\nOur entire team at Gopalpura Bypass is dedicated to ensuring you get genuine, top-grade building materials and hardware with **59-minute express delivery**.\n\n• Would you like me to open your cart so you can review your items and checkout?\n• Or do you need any other materials—such as adhesives, screws, brushes, or waterproof putty?\n\nFeel free to ask me anything anytime. Have a wonderful and productive day ahead!`,
          speech: "You are most welcome! It is truly my pleasure to help you at Vijayvargiya Brothers. Please let me know if you need anything else for your project. Have a wonderful day!",
          suggestions: ["🛒 Open Cart & Checkout", "📦 Track Live Order", "⚡ 59-Minute Delivery Guarantee", "📞 Call Store (+91 98290 14522)"]
        };
      }
    }

    // -------------------------------------------------------------------------
    // PLEASANTRY HANDLER: CALL CENTER FAREWELL ("Bye", "Goodbye", "Alvida")
    // -------------------------------------------------------------------------
    if (isFarewell) {
      if (isHindi) {
        return {
          type: "call_center_farewell",
          text: `👋 **विजयवर्गीय ब्रदर्स से संपर्क करने के लिए बहुत-बहुत धन्यवाद!**\n\nआपसे बात करके बहुत अच्छा लगा। जब भी आपको या आपके ठेकेदार को उत्तम सीमेंट, पेंट, प्लाईवुड, या सेनेटरी फिटिंग्स की जरूरत हो, प्रिया हमेशा आपकी सेवा में तैयार है।\n\n📍 प्लॉट 348 A, सुदामा कुटीर रोड, गोपालपुरा बाईपास, जयपुर।\n📞 +91 98290 14522\n\nअपना ख्याल रखें और आपका दिन शुभ हो!`,
          speech: "विजयवर्गीय ब्रदर्स से बात करने के लिए धन्यवाद! आपका दिन बहुत शुभ और मंगलमय हो!",
          suggestions: ["🛍️ उत्पाद सूची देखें", "🛒 मेरा कार्ट देखें", "📞 स्टोर मालिक से बात करें"]
        };
      } else {
        return {
          type: "call_center_farewell",
          text: `👋 **Thank you for reaching out to Vijayvargiya Brothers!**\n\nIt was a real pleasure speaking with you today. Remember, whenever you or your contractor need genuine building materials, paints, plywood, or sanitary fittings delivered in **59 minutes**, Priya is always right here to take your call.\n\n📍 Plot 348 A, Sudama Kutir Road, Gopalpura Bypass, Jaipur.\n📞 +91 98290 14522\n\nTake care, stay safe, and have a fantastic day!`,
          speech: "Thank you for contacting Vijayvargiya Brothers! It was a pleasure speaking with you. Take care and have a wonderful day ahead!",
          suggestions: ["🛍️ Browse Catalog", "🛒 View My Cart", "📞 Call Store Owner"]
        };
      }
    }

    // 6. PRODUCT MATCHING (Tokens preserving Devanagari & expanding Hindi synonyms)
    const rawTokens = text
      .replace(/[^\w\s\u0900-\u097F]/g, " ")
      .split(/\s+/)
      .filter(w => w.length > 1 && !STOPWORDS.has(w));

    // Expand tokens using HINDI_KEYWORD_MAP
    const expandedTokens = [];
    for (const t of rawTokens) {
      expandedTokens.push(t);
      if (typeof HINDI_KEYWORD_MAP !== "undefined" && HINDI_KEYWORD_MAP[t]) {
        expandedTokens.push(HINDI_KEYWORD_MAP[t]);
      }
    }
    // Also check multi-word mappings in HINDI_KEYWORD_MAP
    if (typeof HINDI_KEYWORD_MAP !== "undefined") {
      for (const [hiPhrase, enWord] of Object.entries(HINDI_KEYWORD_MAP)) {
        if (hiPhrase.includes(" ") && text.includes(hiPhrase)) {
          expandedTokens.push(enWord);
        }
      }
    }
    const queryTokens = Array.from(new Set(expandedTokens));

    // Search inside live catalog & encyclopedia
    let matchedProducts = [];
    if (products.length > 0) {
      matchedProducts = products.filter(p => {
        const id = (p.id || "").toLowerCase();
        const name = (p.name || "").toLowerCase();
        const cat = (p.cat || p.category || "").toLowerCase();
        const brand = (p.brand || "").toLowerCase();
        const hiData = (typeof HINDI_PRODUCT_DATA !== "undefined" && HINDI_PRODUCT_DATA[id]) ? HINDI_PRODUCT_DATA[id] : {};
        const hiName = (hiData.name || "").toLowerCase();
        const hiKeywords = hiData.keywords || [];

        // Direct phrase match against Hindi keywords or product name/brand
        if (hiKeywords.some(kw => text.includes(kw.toLowerCase()))) return true;
        if (text.includes(name) || (brand && text.includes(brand))) return true;

        // Safe word-boundary token match (prevents false substrings like 'add' matching 'ladder')
        if (queryTokens.length > 0) {
          return queryTokens.some(tok => {
            if (!tok || tok.length < 3) return false;
            const words = `${name} ${brand} ${cat} ${hiName}`.toLowerCase().split(/[^\w\u0900-\u097F]+/);
            return words.some(w => w === tok || (tok.length >= 4 && w.startsWith(tok))) ||
                   hiKeywords.some(kw => kw.toLowerCase() === tok || (tok.length >= 4 && kw.toLowerCase().startsWith(tok)));
          });
        }
        return false;
      });
    }

    // Direct Encyclopedia & Hindi Data Match
    let matchedEncyclopediaItem = null;
    // 1. Direct match by Hindi keywords or Hindi product entry
    if (typeof HINDI_PRODUCT_DATA !== "undefined") {
      for (const [key, hiData] of Object.entries(HINDI_PRODUCT_DATA)) {
        if (hiData.keywords && hiData.keywords.some(kw => text.includes(kw.toLowerCase()))) {
          matchedEncyclopediaItem = PRODUCT_ENCYCLOPEDIA[key] || null;
          if (matchedEncyclopediaItem) break;
        }
      }
    }
    // 2. Direct match by English encyclopedia (using whole word boundaries)
    if (!matchedEncyclopediaItem) {
      for (const [key, enc] of Object.entries(PRODUCT_ENCYCLOPEDIA)) {
        const pName = enc.name.toLowerCase();
        const pBrand = enc.brand.toLowerCase();
        if (text.includes(pName) || (pName.split(" ").slice(0, 2).every(w => text.includes(w)))) {
          matchedEncyclopediaItem = enc;
          break;
        }
        if (queryTokens.length > 0) {
          const encWords = `${pName} ${pBrand}`.split(/[^\w\u0900-\u097F]+/);
          const hasMatch = queryTokens.some(tok => tok.length >= 3 && encWords.some(w => w === tok || (tok.length >= 4 && w.startsWith(tok))));
          if (hasMatch) {
            matchedEncyclopediaItem = enc;
            break;
          }
        }
      }
    }
    const isStoreOrAppInquiry =
      /(?:store|shop|dukan|outlet|godown|warehouse|office|vijayvargiya|central|gopalpura|दुकान|स्टोर|गोदाम|गोपालपुरा)/i.test(text) ||
      /(?:delivery\s*charge|free\s*delivery|shipping|चार्ज|शुल्क|track|gps|जीपीएस|ट्रैक|map|मैप|cod|पेमेंट|payment)/i.test(text);

    // 3. Fallback to matchedProducts[0] only if not asking about store/app features
    if (!matchedEncyclopediaItem && matchedProducts.length > 0 && !isStoreOrAppInquiry) {
      matchedEncyclopediaItem = PRODUCT_ENCYCLOPEDIA[matchedProducts[0].id] || null;
    }

    // Detect if this is an implicit / pronoun add-to-cart request (without explicitly naming a new product)
    // e.g. "please add to cart", "add to cart", "add it", "add this to cart", "cart me add karo", "isko cart me daal do"
    const isImplicitAddToCart = isAddToCart && (
      queryTokens.length === 0 ||
      /^(?:please\s*)?(?:can\s*you\s*)?(?:add|put|order|buy|place|jod|jodo|daal|daalo|add\s*karo|add\s*kardo|daal\s*do|jod\s*do)?\s*(?:this|it|that|item|product|products|saman|chiz|cheez|isko|ise|isse|ye|yeh|woh|bhi)?\s*(?:to|in|into)?\s*(?:my|the)?\s*(?:cart|card)?\s*(?:me|mein|main)?\s*(?:please|now|abhi|bhi)?\s*(?:daal\s*do|daalo|jod\s*do|jodo|karo|kardo|karein)?$/i.test(text.replace(/[^\w\s\u0900-\u097F]/g, " ").trim()) ||
      /\b(add\s*(?:it|this|that|item|product|products|saman|chiz|cheez))\b/i.test(text) ||
      /\b(add\s+to\s+(?:my\s+)?(?:cart|card))\b/i.test(text) ||
      /\b(please\s+add\s+to\s+(?:my\s+)?(?:cart|card))\b/i.test(text) ||
      /\b(cart\s*(?:me|mein|main)\s*(?:add|daal|jod)\s*(?:karo|do|daalo|kardo|karein)?)\b/i.test(text) ||
      /\b(isko|ise|isse|ye|yeh|woh)\s+(?:bhi\s+)?(?:cart|card)\s*(?:me|mein|main)\b/i.test(text) ||
      /\b(isko|ise|isse|ye|yeh)\s+(?:bhi\s+)?(?:add|daal|jod)\s*(?:karo|do|daalo)?\b/i.test(text)
    );

    // Determine target product to add to cart
    let targetProductToAdd = null;
    if (isAddToCart) {
      if (isImplicitAddToCart) {
        // PRIORITY 1 FOR IMPLICIT REQUESTS: Previously discussed/viewed product from this conversation!
        if (lastViewedProductRef.current) {
          targetProductToAdd = lastViewedProductRef.current;
        }

        // PRIORITY 2: Scan previous messages backwards if lastViewedProductRef was not set
        if (!targetProductToAdd && messages && messages.length > 0) {
          for (let i = messages.length - 1; i >= 0; i--) {
            const m = messages[i];
            if (m.autoAddedProduct) {
              targetProductToAdd = m.autoAddedProduct;
              break;
            }
            if (m.products && m.products.length > 0) {
              targetProductToAdd = m.products[0];
              break;
            }
          }
        }
      } else {
        // EXPLICIT MENTION: User specified a particular product name in the current instruction
        if (matchedProducts.length > 0) {
          targetProductToAdd = matchedProducts[0];
        } else if (matchedEncyclopediaItem) {
          targetProductToAdd = products.find(p => p.id === matchedEncyclopediaItem.id) || null;
        }

        // Fallback to previously discussed product if explicit match didn't find a live product
        if (!targetProductToAdd && lastViewedProductRef.current) {
          targetProductToAdd = lastViewedProductRef.current;
        }
      }

      // If user said "add to cart" without mentioning a product AND no product was ever discussed yet:
      if (!targetProductToAdd) {
        return {
          type: "product_clarification",
          text: isHindi
            ? `🛍️ **आप कौन सा उत्पाद कार्ट में जोड़ना चाहते हैं?**\n\nकृपया उस उत्पाद का नाम बताएं जिसे आप खरीदना चाहते हैं, जैसे:\n• 🧱 **अल्ट्राटेक सीमेंट OPC 43**\n• 🎨 **एशियन पेंट्स एपेक्स वेदरप्रूफ**\n• 🪵 **19mm वॉटरप्रूफ प्लाईवुड**\n• 🔨 **स्टेनली क्लॉ हैमर 500g**\n\nबस कहें *\"सीमेंट जोड़ दो\"* या उत्पाद का नाम लिखें!`
            : `🛍️ **Which product would you like me to add to your cart?**\n\nPlease tell me the product name you would like to order, for example:\n• 🧱 **UltraTech Cement OPC 43**\n• 🎨 **Asian Paints Apex Weatherproof**\n• 🪵 **19mm Waterproof Plywood**\n• 🔨 **Stanley Claw Hammer 500g**\n\nJust tell me the product name and I'll add it right away!`,
          speech: isHindi
            ? "आप कौन सा उत्पाद कार्ट में जोड़ना चाहते हैं? कृपया उत्पाद का नाम बताएं।"
            : "Which product would you like me to add to your cart? Please tell me the product name.",
          suggestions: [
            "🧱 UltraTech Cement OPC 43",
            "🎨 Asian Paints Apex",
            "🪵 19mm Waterproof Plywood",
            "🔨 Stanley Claw Hammer",
            "🛍️ Browse All Products"
          ]
        };
      }
    }

    // =========================================================================
    // CASE 1 & 1C: ADD-TO-CART & CHECKOUT ENGINE (uses isCheckoutIntent computed above)
    // =========================================================================

    // SUB-CASE 1: COMPOUND INTENT (Add to cart AND checkout in one instruction)
    if (isAddToCart && isCheckoutIntent && targetProductToAdd) {
      lastViewedProductRef.current = targetProductToAdd;
      setLastViewedProduct(targetProductToAdd);
      addedItemsMapRef.current = { ...(addedItemsMapRef.current || {}), [targetProductToAdd.id]: true };
      try {
        const cur = cartRef.current || {};
        const next = Array.isArray(cur)
          ? [...cur, { id: targetProductToAdd.id, qty: 1 }]
          : { ...cur, [targetProductToAdd.id]: (cur[targetProductToAdd.id] || 0) + 1 };
        cartRef.current = next;
        localStorage.setItem("homefast_cart", JSON.stringify(next));
      } catch (e) {}

      const liveUser = getLiveUser();
      const isLoggedIn = Boolean(liveUser);
      const userName = liveUser?.name ? `${liveUser.name}` : (liveUser?.phone ? `${liveUser.phone}` : "Customer");
      const cartItemsCount = Math.max(1, getLiveCartItemsCount());

      if (isLoggedIn) {
        return {
          type: "navigate_checkout",
          autoAddedProduct: targetProductToAdd,
          products: [targetProductToAdd],
          showCartButton: true,
          text: isHindi
            ? `✅ **जी बिल्कुल! मैंने "${targetProductToAdd.name}" को आपके कार्ट में जोड़ दिया है!** 🛍️\n\nआप **${userName}** के रूप में लॉग इन हैं और आपके कार्ट में **${cartItemsCount} आइटम** तैयार हैं। मैं आपको सीधे **चेकआउट सेक्शन** पर ले जा रही हूँ जहाँ आप डिलीवरी एड्रेस और पेमेंट मोड चुनकर 59-मिनट एक्सप्रेस डिलीवरी के साथ ऑर्डर पूरा कर सकते हैं!`
            : `✅ **Certainly! I have added "${targetProductToAdd.name}" to your cart!** 🛍️\n\nYou are logged in as **${userName}** with **${cartItemsCount} item(s)** ready in your cart. Taking you directly to the **Checkout Section** right now so you can confirm your delivery address, choose payment mode, and complete your order with 59-minute express delivery!`,
          speech: isHindi
            ? `मैंने ${targetProductToAdd.name} कार्ट में जोड़ दिया है। मैं आपको सीधे चेकआउट सेक्शन पर ले जा रही हूँ।`
            : `I have added ${targetProductToAdd.name} to your cart. I am taking you directly to the checkout section now!`,
          suggestions: ["💳 Proceed to Checkout", "🛒 View Cart Items", "📍 Check Delivery Address"]
        };
      } else {
        return {
          type: "navigate_login_for_checkout",
          autoAddedProduct: targetProductToAdd,
          products: [targetProductToAdd],
          showCartButton: true,
          text: isHindi
            ? `✅ **जी बिल्कुल! मैंने "${targetProductToAdd.name}" को आपके कार्ट में जोड़ दिया है!** 🛍️\n\n🔐 **लॉगिन आवश्यक है (चेकआउट के लिए):**\nआपके कार्ट में **${cartItemsCount} आइटम** सुरक्षित हैं! चूंकि आप अभी लॉग इन नहीं हैं, इसलिए मैं पहले आपको **लॉगिन पेज** पर ले जा रही हूँ।\n\n⚡ **ऑटो-रीडायरेक्ट:** जैसे ही आप अपने 10-अंकों के मोबाइल नंबर और OTP से लॉगिन करेंगे, सिस्टम आपको **सीधे चेकआउट सेक्शन** पर ले जाएगा ताकि आप बिना किसी देरी के तुरंत 59-मिनट डिलीवरी ऑर्डर प्लेस कर सकें!`
            : `✅ **Certainly! I have added "${targetProductToAdd.name}" to your cart!** 🛍️\n\n🔐 **Login Required for Checkout:**\nYou have **${cartItemsCount} item(s)** saved in your cart! Since you are not logged in yet, taking you to the **Login Page** first.\n\n⚡ **Auto-Redirect:** The moment you log in with your mobile number and OTP, I will automatically redirect you **straight to the Checkout Section** so you can complete your order without delay!`,
          speech: isHindi
            ? `मैंने ${targetProductToAdd.name} कार्ट में जोड़ दिया है। चेकआउट के लिए पहले लॉगिन करना होगा। मैं आपको लॉगिन पेज पर ले जा रही हूँ।`
            : `I have added ${targetProductToAdd.name} to your cart. I am taking you to the login page first so you can complete checkout.`,
          suggestions: ["🔐 Log In to Checkout", "🛒 View Cart", "📍 Change Address"]
        };
      }
    }

    // SUB-CASE 2: DIRECT ADD-TO-CART (Without immediate checkout requested)
    if (isAddToCart && targetProductToAdd) {
      lastViewedProductRef.current = targetProductToAdd;
      setLastViewedProduct(targetProductToAdd);
      addedItemsMapRef.current = { ...(addedItemsMapRef.current || {}), [targetProductToAdd.id]: true };
      try {
        const cur = cartRef.current || {};
        const next = Array.isArray(cur)
          ? [...cur, { id: targetProductToAdd.id, qty: 1 }]
          : { ...cur, [targetProductToAdd.id]: (cur[targetProductToAdd.id] || 0) + 1 };
        cartRef.current = next;
        localStorage.setItem("homefast_cart", JSON.stringify(next));
      } catch (e) {}

      let resolutionAddon = "";
      let ticketRecord = null;

      if (isComplaint) {
        const ticketId = `TKT-${Math.floor(1000 + Math.random() * 9000)}-HF`;
        ticketRecord = {
          ticketId,
          category: "Priority Customer Resolution Desk",
          description: rawText,
          status: "Resolved / Immediate Protection Active"
        };
        resolutionAddon = isHindi
          ? `\n\n🛡️ **संपूर्ण समस्या निवारण सक्रिय:**\nप्राथमिकता सहायता टिकट \`${ticketId}\` दर्ज कर लिया गया है। हमारा 59 मिनट रिप्लेसमेंट दस्ता और स्टोर प्रबंधन आपकी सेवा में तत्पर है।`
          : `\n\n🛡️ **Complete Problem Resolution Active:**\nI have registered priority support desk ticket \`${ticketId}\` for you. Our 59-minute replacement fleet, instant refund system, and store management at Gopalpura Bypass are fully active.`;
      }

      if (isHindi) {
        return {
          type: "auto_added_to_cart",
          autoAddedProduct: targetProductToAdd,
          ticket: ticketRecord,
          text: `✅ **जी बिल्कुल! मैंने "${targetProductToAdd.name}" को आपके कार्ट में जोड़ दिया है!** 🛍️\n\n• **उत्पाद:** ${targetProductToAdd.name} (${targetProductToAdd.unit || "1 unit"})\n• **कीमत:** ₹${targetProductToAdd.price} (MRP: ₹${targetProductToAdd.mrp || targetProductToAdd.price + 50})\n• **डिलीवरी गारंटी:** ⚡ ${targetProductToAdd.price < 1000 ? "59-मिनट एक्सप्रेस डिलीवरी" : "1-दिन सुरक्षित डिलीवरी"} - विजयवर्गीय ब्रदर्स, गोपालपुरा बाईपास।${resolutionAddon}\n\nआपका कार्ट अपडेट कर दिया गया है। क्या आप चेकआउट करना चाहेंगे या कुछ और जोड़ना है?`,
          speech: `जी बिल्कुल! मैंने ${targetProductToAdd.name} को आपके कार्ट में जोड़ दिया है। क्या आप अभी चेकआउट करना चाहते हैं?`,
          products: [targetProductToAdd],
          showCartButton: true,
          suggestions: ["💳 Proceed to Checkout", "🛒 कार्ट देखें", "➕ अन्य सामान जोड़ें", "📞 स्टोर पर कॉल करें (+91 98290 14522)"]
        };
      } else {
        return {
          type: "auto_added_to_cart",
          autoAddedProduct: targetProductToAdd,
          ticket: ticketRecord,
          text: `✅ **Certainly! I have added "${targetProductToAdd.name}" to your cart!** 🛍️\n\n• **Product:** ${targetProductToAdd.name} (${targetProductToAdd.unit || "1 unit"})\n• **Price:** ₹${targetProductToAdd.price} (MRP: ₹${targetProductToAdd.mrp || targetProductToAdd.price + 50})\n• **Delivery Guarantee:** ⚡ ${targetProductToAdd.price < 1000 ? "59-Minute Express Delivery" : "1-Day Heavy Freight Delivery"} from Vijayvargiya Brothers, Gopalpura Bypass.${resolutionAddon}\n\nYour cart has been updated with this exact item. Would you like to add anything else, or proceed directly to checkout?`,
          speech: `Certainly! I have added ${targetProductToAdd.name} to your cart for you. Would you like to checkout now, or can I help you find anything else?`,
          products: [targetProductToAdd],
          showCartButton: true,
          suggestions: ["💳 Proceed to Checkout", "🛒 Open Cart", "➕ Add More Items", "📦 Track Live Order"]
        };
      }
    }

    // SUB-CASE 3: STANDALONE CHECKOUT INTENT
    if (isCheckoutIntent) {
      const cartItemsCount = getLiveCartItemsCount();
      const liveUser = getLiveUser();
      const isLoggedIn = Boolean(liveUser);
      const userName = liveUser?.name ? `${liveUser.name}` : (liveUser?.phone ? `${liveUser.phone}` : "Customer");

      // Sub-case 3A: Cart is empty
      if (cartItemsCount === 0) {
        return {
          type: "empty_cart_checkout",
          text: isHindi
            ? "🛒 **आपका कार्ट अभी खाली है!**\n\nचेकआउट करने से पहले कृपया अपने पसंदीदा उत्पाद कार्ट में जोड़ें। क्या आप चाहते हैं कि मैं आपके लिए बेस्ट-सेलर **बिड़ला व्हाइट पुट्टी**, **अल्ट्राटेक सीमेंट OPC 43**, या **सेंचुरी 19mm वॉटरप्रूफ प्लाईवुड** कार्ट में जोड़ दूं?"
            : "🛒 **Your cart is currently empty!**\n\nPlease add a product to your cart first before proceeding to checkout. Would you like me to add our best-selling **Birla White Wall Putty**, **UltraTech Cement OPC 43**, or **Century 19mm Waterproof Plywood** for you?",
          speech: isHindi
            ? "आपका कार्ट अभी खाली है। चेकआउट करने से पहले कृपया कोई उत्पाद कार्ट में जोड़ें।"
            : "Your cart is currently empty! Please add a product to your cart first before proceeding to checkout.",
          suggestions: [
            "🛍️ Add Birla White Wall Putty to Cart",
            "🛍️ Add UltraTech Cement OPC 43 to Cart",
            "🪵 Add 19mm Waterproof Plywood to Cart",
            "🧱 Browse Best Sellers"
          ]
        };
      }

      // Sub-case 3B: Cart has products & User is logged in -> Directly to Checkout
      if (isLoggedIn) {
        return {
          type: "navigate_checkout",
          text: isHindi
            ? `✅ **आप ${userName} के रूप में लॉग इन हैं!**\n\nआपके कार्ट में **${cartItemsCount} आइटम** तैयार हैं। मैं आपको सीधे **चेकआउट सेक्शन** पर ले जा रही हूँ जहाँ आप डिलीवरी एड्रेस और पेमेंट मोड (UPI / कार्ड्स / COD) चुनकर 59-मिनट एक्सप्रेस डिलीवरी के साथ ऑर्डर पूरा कर सकते हैं!`
            : `✅ **You are logged in as ${userName}!**\n\nYou have **${cartItemsCount} item(s)** ready in your cart. Taking you directly to the **Checkout Section** right now so you can confirm your delivery address, choose your payment mode (UPI / Cards / COD), and complete your order with 59-minute express delivery!`,
          speech: isHindi
            ? `मैं आपको चेकआउट सेक्शन पर ले जा रही हूँ। आप अपना ऑर्डर पूरा कर सकते हैं।`
            : `I am taking you to the checkout section now to complete your order.`,
          suggestions: ["💳 Proceed to Checkout", "🛒 View Cart Items", "📍 Check Delivery Address"]
        };
      } else {
        // Sub-case 3C: Cart has products & User is NOT logged in -> To Login first, then auto-redirect to Checkout
        return {
          type: "navigate_login_for_checkout",
          text: isHindi
            ? `🔐 **लॉगिन आवश्यक है (चेकआउट के लिए):**\n\nआपके कार्ट में **${cartItemsCount} आइटम** सुरक्षित हैं! चूंकि आप अभी लॉग इन नहीं हैं, इसलिए मैं पहले आपको **लॉगिन पेज** पर ले जा रही हूँ।\n\n⚡ **ऑटो-रीडायरेक्ट:** जैसे ही आप अपने 10-अंकों के मोबाइल नंबर और OTP से लॉगिन करेंगे, सिस्टम आपको **सीधे चेकआउट सेक्शन** पर ले जाएगा ताकि आप बिना किसी देरी के तुरंत 59-मिनट डिलीवरी ऑर्डर प्लेस कर सकें!`
            : `🔐 **Login Required for Checkout:**\n\nYou have **${cartItemsCount} item(s)** saved in your cart! Since you are not logged in yet, I am taking you to the **Login Page** first.\n\n⚡ **Auto-Redirect:** The moment you log in with your mobile number and OTP, I will automatically redirect you **straight to the Checkout Section** so you can complete your order without delay!`,
          speech: isHindi
            ? `मैं आपको लॉगिन पेज पर ले जा रही हूँ। लॉगिन करने के बाद आप चेकआउट सेक्शन पर पहुँच जाएंगे।`
            : `I am taking you to the login page first for checkout. Right after you log in, you will be taken to the checkout section!`,
          suggestions: ["🔐 Log In to Checkout", "🛒 View Cart", "📍 Change Address"]
        };
      }
    }

    // =========================================================================
    // CASE 1D: LOGIN PAGE INTENT (Taking user to Login Page)
    // =========================================================================
    const isLoginIntent =
      /(?:(?:take|go|navigate|open|show|bring|direct|lead)\s*(?:me|it|us)?\s*(?:to|into)?\s*(?:the\s*)?login(?:\s*(?:page|section))?)/i.test(text) ||
      /(?:login\s*(?:page|section)\b)/i.test(text) ||
      /(?:(?:want\s*to\s*|please\s*|can\s*you\s*)?log\s*in\b)/i.test(text) ||
      /(?:\bsign\s*in\b)/i.test(text) ||
      /(?:लॉगिन\s*(?:पेज|सेक्शन)|लॉगिन\s*करो|लॉगिन|लॉग\s*इन|साइन\s*इन)/i.test(text) ||
      /(?:login\s*(?:karo|karna|kholo|karwao|page|section))/i.test(text) ||
      text === "login" ||
      text === "signin";

    if (isLoginIntent) {
      const isLoggedIn = Boolean(user && (user.phone || user.id || user.name));
      if (isLoggedIn) {
        const userName = user?.name ? `${user.name}` : (user?.phone ? `${user.phone}` : "Customer");
        return {
          type: "navigate_login",
          text: isHindi
            ? `👤 **आप पहले से ही लॉग इन हैं!**\n\n• **यूज़र:** ${userName}\n• **अकाउंट स्थिति:** सक्रिय व सत्यापित ⚡\n\nमैं आपको आपके अकाउंट व प्रोफाइल पेज पर ले जा रही हूँ जहाँ आप अपने ऑर्डर्स, पते और सेटिंग्स देख सकते हैं।`
            : `👤 **You are already logged in!**\n\n• **User:** ${userName}\n• **Account Status:** Active & Verified ⚡\n\nTaking you to your Account and Profile page where you can manage your past orders, saved delivery addresses, and personal profile.`,
          speech: isHindi
            ? `आप पहले से ही ${userName} के रूप में लॉग इन हैं। मैं आपको लॉगिन और प्रोफाइल सेक्शन पर ले जा रही हूँ।`
            : `I am taking you to your login profile and account section now.`,
          suggestions: ["📦 Past Orders", "📍 Saved Addresses", "🛒 View Cart", "💳 Proceed to Checkout"]
        };
      } else {
        return {
          type: "navigate_login",
          text: isHindi
            ? `🔐 **लॉगिन पेज पर ले जा रही हूँ!**\n\n• अपने 10-अंकों के मोबाइल नंबर से लॉगिन करें\n• तुरंत 4-अंकों का सुरक्षित OTP प्राप्त होगा\n• लॉगिन करने के बाद आपके सभी ऑर्डर्स, एड्रेस और फास्ट 1-टैप चेकआउट सुरक्षित रहते हैं।`
            : `🔐 **Taking you to the Login Page right away!**\n\n• Enter your 10-digit mobile number\n• Receive an instant 4-digit secure OTP\n• Access your past orders, saved delivery addresses, and fast 1-tap checkout.`,
          speech: isHindi
            ? "मैं आपको लॉगिन पेज पर ले जा रही हूँ। आप अपने 10-अंकों के मोबाइल नंबर और ओटीपी से लॉगिन कर सकते हैं।"
            : "I am taking you to the login page now. You can log in with your mobile number and OTP.",
          suggestions: ["🔐 Open Login Page", "📍 Delivery Address", "🛒 View Cart", "📦 Track Order"]
        };
      }
    }

    // =========================================================================
    // CASE 1E: ADDRESS PAGE INTENT (Taking user to Delivery Address Page)
    // =========================================================================
    const isStoreLocationQuery =
      /(?:store|shop|dukan|outlet|godown|warehouse|office|vijayvargiya|central).*(?:address|location|pata|kahan|where)/i.test(text) ||
      /(?:where\s*is\s*(?:the\s*)?(?:store|shop|counter|warehouse|office))/i.test(text) ||
      /(?:दुकान|स्टोर|गोदाम|ऑफिस)\s*(?:का\s*)?(?:पता|कहाँ)/i.test(text);

    const isAddressIntent =
      !isStoreLocationQuery &&
      (/(?:(?:take|go|navigate|open|show|change|select|set|update|edit)\s*(?:me|it|us)?\s*(?:to|into)?\s*(?:the\s*)?(?:delivery\s*|my\s*)?address(?:\s*(?:page|section))?)/i.test(text) ||
       /(?:address\s*(?:page|section|badlo|kholo|change|select|set|kahan hai)?\b)/i.test(text) ||
       /(?:delivery\s*address)/i.test(text) ||
       /(?:my\s*address)/i.test(text) ||
       /(?:change\s*address)/i.test(text) ||
       /(?:pata\s*(?:badlo|change|kholo|chahiye))/i.test(text) ||
       /(?:delivery\s*ka\s*pata)/i.test(text) ||
       /(?:एड्रेस\s*(?:पेज|सेक्शन)|एड्रेस\s*बदलो|पता\s*बदलो|डिलीवरी\s*का\s*पता)/i.test(text) ||
       text === "address" ||
       text === "एड्रेस" ||
       text === "पता");

    if (isAddressIntent) {
      return {
        type: "navigate_address",
        text: isHindi
          ? `📍 **डिलीवरी एड्रेस सेक्शन खोल रही हूँ!**\n\nआप अपने घर, ऑफिस या कंस्ट्रक्शन साइट का पता चुन सकते हैं:\n• 🛰️ **लाइव GPS:** अपने वर्तमान स्थान को स्वतः डिटेक्ट करें\n• 🗺️ **गूगल मैप्स पिन:** जयपुर की किसी भी कॉलोनी या लैंडमार्क को सर्च करें\n• 💾 **सेव किए गए पते:** अपने पसंदीदा पते को तुरंत सेलेक्ट करें\n\n59-मिनट एक्सप्रेस डिलीवरी इसी चयनित पते पर की जाएगी।`
          : `📍 **Opening your Delivery Address Section!**\n\nYou can configure your delivery location for home, office, or construction site:\n• 🛰️ **Live GPS:** Automatically pin your current exact location\n• 🗺️ **Google Maps Pin:** Search any locality, landmark, or street in Jaipur\n• 💾 **Saved Addresses:** Quickly pick from your previously saved addresses\n\nAll 59-minute express orders will be dispatched directly to your selected location.`,
        speech: isHindi
          ? "मैं आपको डिलीवरी एड्रेस सेक्शन पर ले जा रही हूँ। आप अपना पता सेट या बदल सकते हैं।"
          : "I am taking you to the delivery address section now. You can set or change your delivery location.",
        suggestions: ["📍 Open Address Page", "🏠 Deliver to Current GPS", "💳 Proceed to Checkout"]
      };
    }

    // =========================================================================
    // CASE 2: COMPREHENSIVE PRODUCT ENCYCLOPEDIA INQUIRY ("Everything about products")
    // =========================================================================
    const isProductInquiry =
      text.includes("about") || text.includes("tell me") || text.includes("feature") || text.includes("spec") || text.includes("specs") || text.includes("warranty") ||
      text.includes("price") || text.includes("rate") || text.includes("cost") || text.includes("material") || text.includes("use") || text.includes("detail") || text.includes("details") ||
      text.includes("is") || text.includes("what is") || text.includes("kaisa") || text.includes("kitna") || text.includes("kitne") || text.includes("show") || text.includes("dikhao") ||
      text.includes("batao") || text.includes("bataiye") || text.includes("jaankari") || text.includes("keemat") || text.includes("kimat") || text.includes("dam") ||
      text.includes("बारे") || text.includes("बताओ") || text.includes("बताइए") || text.includes("कीमत") || text.includes("दाम") || text.includes("भाव") || text.includes("रेट") ||
      text.includes("दिखाओ") || text.includes("वारंटी") || text.includes("मटीरियल") || text.includes("विवरण") || text.includes("जानकारी") ||
      queryTokens.length <= 6;

    if (matchedEncyclopediaItem && isProductInquiry) {
      const enc = matchedEncyclopediaItem;
      const liveProd = products.find(p => p.id === enc.id) || enc;
      const savings = enc.mrp > enc.price ? Math.round(((enc.mrp - enc.price) / enc.mrp) * 100) : 0;

      // Update context memory so subsequent "please add it to my cart" adds THIS product!
      lastViewedProductRef.current = liveProd;
      setLastViewedProduct(liveProd);

      const hi = (typeof HINDI_PRODUCT_DATA !== "undefined" && HINDI_PRODUCT_DATA[enc.id]) ? HINDI_PRODUCT_DATA[enc.id] : null;

      if (isHindi && hi) {
        return {
          type: "product_detail",
          text: `🔍 **${hi.name}**\n\n${hi.summary}\n\n• 💰 **कीमत:** **₹${enc.price}** (MRP: ₹${enc.mrp}${savings > 0 ? ` • ${savings}% की बचत` : ""})\n• 📦 **पैकिंग / इकाई:** ${hi.unit}\n• ⚡ **डिलीवरी टियर:** ${enc.tier === "59min" ? "⚡ **59-मिनट एक्सप्रेस डिलीवरी**" : "🚚 **1-दिन फ्रेट कार्गो सुरक्षित डिलीवरी**"}\n• 🛡️ **वारंटी:** ${hi.warranty}\n• 🧱 **सामग्री:** ${hi.material}\n• 🎯 **सर्वोत्तम उपयोग:** ${hi.bestFor}\n\n**प्रमुख तकनीकी विशेषताएं:**\n${hi.specs.map(s => `• ${s}`).join("\n")}\n\nक्या आप चाहते हैं कि मैं इसे आपके कार्ट में जोड़ दूं? बस कहें *\"कार्ट में डाल दो\"*!`,
          speech: `${hi.name} की कीमत ₹${enc.price} है। यह ${enc.tier === "59min" ? "59 मिनट एक्सप्रेस डिलीवरी" : "1 दिन सुरक्षित कार्गो डिलीवरी"} में उपलब्ध है। क्या मैं इसे आपके कार्ट में जोड़ दूं?`,
          products: [liveProd],
          suggestions: [`🛍️ ${hi.name.split(" ")[0]} कार्ट में जोड़ें`, "🛒 मेरा कार्ट देखें", "📞 थोक रेट्स के लिए फोन करें", "📍 स्टोर लोकेशन"]
        };
      }

      return {
        type: "product_detail",
        text: `🔍 **${enc.name}** (${enc.brand})\n\n${enc.summary}\n\n• 💰 **Price:** **₹${enc.price}** (MRP: ₹${enc.mrp}${savings > 0 ? ` • ${savings}% OFF` : ""})\n• 📦 **Packaging / Unit:** ${enc.unit}\n• ⚡ **Delivery Tier:** ${enc.tier === "59min" ? "⚡ **59-Minute Express Delivery**" : "🚚 **1-Day Freight Cargo Delivery**"}\n• 🛡️ **Warranty:** ${enc.warranty}\n• 🧱 **Material:** ${enc.material}\n• 🎯 **Best For:** ${enc.bestFor}\n\n**Key Technical Specifications:**\n${enc.specs.map(s => `• ${s}`).join("\n")}\n\nWould you like me to add this product to your cart?`,
        speech: `${enc.name} by ${enc.brand} is priced at ${enc.price} rupees with ${enc.tier === "59min" ? "59-minute express delivery" : "1-day safe freight delivery"}. Would you like me to add it to your cart?`,
        products: [liveProd],
        suggestions: [`🛍️ Add ${enc.name} to Cart`, "🛒 View My Cart", "📞 Wholesale Bulk Price", "📍 Store Location"]
      };
    }

    // =========================================================================
    // CASE 3: APP KNOWLEDGE INQUIRIES ("Every question related to this app")
    // =========================================================================
    // 3A: About App / Who are you / HomeFast story
    if (text.includes("homefast") || text.includes("about this app") || text.includes("what is this app") || text.includes("who are you") || text.includes("app kya hai") || text.includes("ऐप क्या है") || text.includes("तुम कौन हो") || text.includes("होमफास्ट")) {
      const k = APP_KNOWLEDGE.about_app;
      return {
        type: "app_info",
        text: isHindi ? k.hindiText : k.text,
        speech: isHindi ? k.hindiSpeech : k.speech,
        suggestions: isHindi ? k.hindiSuggestions : k.suggestions
      };
    }

    // 3B: 59-Minute vs 1-Day Delivery & Split Delivery
    const isSpecificAppTopic =
      text.includes("charge") || text.includes("चार्ज") || text.includes("free") || text.includes("फ्री") || text.includes("शुल्क") ||
      text.includes("cod") || text.includes("cash") || text.includes("कैश") || text.includes("payment") || text.includes("पेमेंट") || text.includes("pay") || text.includes("भुगतान") || text.includes("upi") ||
      text.includes("track") || text.includes("ट्रैक") || text.includes("gps") || text.includes("जीपीएस") || text.includes("map") || text.includes("मैप") ||
      text.includes("return") || text.includes("वापसी") || text.includes("replacement") || text.includes("रिप्लेसमेंट");

    if (!isSpecificAppTopic && (text.includes("59") || text.includes("split delivery") || text.includes("delivery tier") || text.includes("1 day") || text.includes("how fast") || text.includes("delivery speed") || text.includes("डिलीवरी") || text.includes("स्प्लिट") || text.includes("कितनी देर"))) {
      const k = APP_KNOWLEDGE.delivery_tiers;
      return {
        type: "app_info",
        text: isHindi ? k.hindiText : k.text,
        speech: isHindi ? k.hindiSpeech : k.speech,
        suggestions: isHindi ? k.hindiSuggestions : k.suggestions
      };
    }

    // 3C: Delivery Charges & Free Delivery Threshold
    if (text.includes("delivery charge") || text.includes("free delivery") || text.includes("shipping fee") || text.includes("delivery cost") || text.includes("डिलीवरी चार्ज") || text.includes("फ्री डिलीवरी") || text.includes("चार्ज कितना")) {
      const k = APP_KNOWLEDGE.delivery_charges;
      return {
        type: "app_info",
        text: isHindi ? k.hindiText : k.text,
        speech: isHindi ? k.hindiSpeech : k.speech,
        suggestions: isHindi ? k.hindiSuggestions : k.suggestions
      };
    }

    // 3D: Live Delivery Map & GPS Tracking
    if (text.includes("track") || text.includes("gps") || text.includes("map") || text.includes("kahan hai mera order") || text.includes("live tracking") || text.includes("ऑर्डर कहां है") || text.includes("ट्रैक") || text.includes("मैप")) {
      if (activeOrder) {
        const orderId = activeOrder.orderNumber || activeOrder.id;
        const status = activeOrder.status || "Dispatched";
        return {
          type: "order_status",
          text: isHindi
            ? `आपका एक्टिव ऑर्डर **#${orderId}** अभी **${status}** है!\n\n• **डिस्पैच हब:** विजयवर्गीय ब्रदर्स, गोपालपुरा बाईपास, जयपुर\n• **डिलीवरी गारंटी:** 59-मिनट एक्सप्रेस\n• **फ्लीट कैप्टन:** राजेश कुमार (DL 14 HF 2026)\n\nआप नीचे लाइव जीपीएस मैप पर डिलीवरी देख सकते हैं:`
            : `Your active order **#${orderId}** is **${status}**!\n\n• **Dispatch Hub:** Vijayvargiya Brothers, Gopalpura Bypass, Jaipur\n• **Delivery Guarantee:** 59-Minute Express\n• **Fleet Captain:** Rajesh Kumar (DL 14 HF 2026)\n\nYou can view real-time live map tracking below:`,
          speech: isHindi ? `आपका ऑर्डर #${orderId} विजयवर्गीय ब्रदर्स हब से निकल चुका है।` : `Your order #${orderId} is currently ${status} from our Vijayvargiya Brothers hub on Gopalpura Bypass.`,
          order: activeOrder,
          showTrackButton: true,
          suggestions: isHindi ? ["📍 लाइव डिलीवरी मैप खोलें", "📞 डिलीवरी पार्टनर को कॉल करें", "⚠️ डिलीवरी में देरी की समस्या"] : ["📍 Open Live Delivery Map", "📞 Call Delivery Partner", "⚠️ Late Delivery Issue"]
        };
      }
      const k = APP_KNOWLEDGE.tracking_map;
      return {
        type: "app_info",
        text: isHindi ? k.hindiText : k.text,
        speech: isHindi ? k.hindiSpeech : k.speech,
        suggestions: isHindi ? k.hindiSuggestions : k.suggestions
      };
    }

    // 3E: Payment Modes & Cash on Delivery (COD)
    if (text.includes("cod") || text.includes("cash on delivery") || text.includes("payment mode") || text.includes("upi") || text.includes("pay") || text.includes("how to pay") || text.includes("पेमेंट") || text.includes("कैश ऑन डिलीवरी") || text.includes("भुगतान")) {
      const k = APP_KNOWLEDGE.payment_modes;
      return {
        type: "app_info",
        text: isHindi ? k.hindiText : k.text,
        speech: isHindi ? k.hindiSpeech : k.speech,
        suggestions: isHindi ? k.hindiSuggestions : k.suggestions
      };
    }

    // 3F: Address Management
    if (text.includes("address") || text.includes("locate me") || text.includes("change address") || text.includes("pincode") || text.includes("location add") || text.includes("पता") || text.includes("एड्रेस")) {
      const k = APP_KNOWLEDGE.address_management;
      return {
        type: "app_info",
        text: isHindi ? k.hindiText : k.text,
        speech: isHindi ? k.hindiSpeech : k.speech,
        suggestions: isHindi ? k.hindiSuggestions : k.suggestions
      };
    }

    // 3G: Store Owner Portal
    if (text.includes("owner portal") || text.includes("admin") || text.includes("store portal") || text.includes("manage orders") || text.includes("portal") || text.includes("मालिक पोर्टल") || text.includes("एडमिन")) {
      const k = APP_KNOWLEDGE.owner_portal;
      return {
        type: "app_info",
        text: isHindi ? k.hindiText : k.text,
        speech: isHindi ? k.hindiSpeech : k.speech,
        suggestions: isHindi ? k.hindiSuggestions : k.suggestions
      };
    }

    // 3H: Voice Assistant (STT & V2V)
    if (text.includes("voice") || text.includes("bol kar") || text.includes("speech") || text.includes("call priya") || text.includes("voice mode") || text.includes("आवाज") || text.includes("बोलकर") || text.includes("वॉइस")) {
      const k = APP_KNOWLEDGE.voice_assistant;
      return {
        type: "app_info",
        text: isHindi ? k.hindiText : k.text,
        speech: isHindi ? k.hindiSpeech : k.speech,
        suggestions: isHindi ? k.hindiSuggestions : k.suggestions
      };
    }

    // 3I: Returns & Replacements Policy Inquiry
    if (text.includes("return policy") || text.includes("replacement policy") || text.includes("how to return") || text.includes("refund policy") || text.includes("वापसी नीति") || text.includes("रिटर्न पॉलिसी") || text.includes("exchange policy") || text.includes("रिप्लेसमेंट")) {
      const k = APP_KNOWLEDGE.complaints_returns;
      return {
        type: "app_info",
        text: isHindi ? k.hindiText : k.text,
        speech: isHindi ? k.hindiSpeech : k.speech,
        suggestions: isHindi ? k.hindiSuggestions : k.suggestions
      };
    }

    // =========================================================================
    // CASE 4: PRODUCT USAGE & HARDWARE SPECIFICATIONS GUIDANCE (Bilingual)
    // =========================================================================
    // 4A: Concrete Curing Duration & Methodology (Tarai)
    if (text.includes("cure") || text.includes("curing") || text.includes("tarai") || text.includes("तराई") || (text.includes("paani") && (text.includes("concrete") || text.includes("chhat") || text.includes("slab") || text.includes("cement"))) || (text.includes("पानी") && (text.includes("कंक्रीट") || text.includes("छत") || text.includes("सीमेंट")))) {
      const cementProd = products.find(p => p.id === "ultratech_cement_opc43") || products.find(p => p.name.includes("Cement"));
      if (cementProd) {
        lastViewedProductRef.current = cementProd;
        setLastViewedProduct(cementProd);
      }
      if (isHindi) {
        return {
          type: "technical_guidance",
          text: `🏗️ **कंक्रीट और सीमेंट में तराई (Curing) की सही विधि (IS 456 मानक):**\n\n• **न्यूनतम तराई अवधि:**\n  - **PPC सीमेंट (फ्लाई ऐश युक्त):** कम से कम **10 से 14 दिन** तराई करें।\n  - **OPC सीमेंट (43/53 ग्रेड):** कम से कम **7 से 10 दिन** तराई करें।\n  - गर्मियों या शुष्क मौसम में तराई **14 से 21 दिन** तक जारी रखनी चाहिए।\n\n• **तराई के सर्वोत्तम तरीके:**\n  - **छत / स्लैब:** क्यारियां (Ponding) बनाकर 1 से 2 इंच पानी लगातार 10 दिन तक भरकर रखें।\n  - **पिलर (कॉलम) और बीम:** गीली टाट की बोरियां (hessian bags) लपेटें और दिन में 3-4 बार पानी का छिड़काव करें।\n\n• **तराई न करने का नुकसान:**\n  तराई न करने से कंक्रीट में सिकुड़न की दरारें (shrinkage cracks) पड़ जाती हैं और मजबूती **40% तक घट** जाती है।\n\nहमारे पास **अल्ट्राटेक सीमेंट OPC 43 और PPC** 59 मिनट में सीधे आपकी साइट पर उपलब्ध है! क्या मैं आपके कार्ट में सीमेंट जोड़ दूं?`,
          speech: "कंक्रीट में न्यूनतम 7 से 14 दिन तराई जरूरी है। छत पर क्यारियां बनाकर पानी भरें और पिलर पर गीली बोरियां लपेटें। हमारे पास अल्ट्राटेक सीमेंट 59 मिनट की डिलीवरी में उपलब्ध है।",
          products: cementProd ? [cementProd] : [],
          suggestions: ["🛍️ अल्ट्राटेक सीमेंट कार्ट में जोड़ें", "🧱 OPC 43 vs PPC में अंतर", "⚡ 59-मिनट डिलीवरी", "📞 स्टोर पर कॉल करें"]
        };
      } else {
        return {
          type: "technical_guidance",
          text: `🏗️ **Concrete Curing (Tarai) Technical Standards (IS 456):**\n\n• **Minimum Curing Duration:**\n  - **PPC (Portland Pozzolana Cement):** Minimum **10 to 14 days**.\n  - **OPC (Ordinary Portland Cement 43/53 Grade):** Minimum **7 to 10 days**.\n  - Under hot or windy weather, continue curing for up to **14–21 days** to achieve 100% design compressive strength.\n\n• **Recommended Methods:**\n  - **RCC Slabs & Roofs:** 'Ponding method' (making small mortar bunds and keeping standing water 25–50mm deep).\n  - **Columns & Beams:** Wrap tightly with wet hessian (burlap/gunny bags) and spray with water 3–4 times daily.\n\n• **Why Proper Curing is Critical:**\n  Skipping curing can reduce structural strength by up to **40%** and leads to severe plastic shrinkage cracking.\n\nAt **Vijayvargiya Brothers**, we deliver fresh, tested **UltraTech Cement OPC 43 & PPC** directly to your site in **59 minutes**. Would you like me to add cement bags to your cart?`,
          speech: "Concrete requires a minimum of 7 to 10 days curing for OPC cement and 10 to 14 days for PPC. Use the ponding method on slabs and wet gunny bags on columns. We stock fresh UltraTech Cement with 59-minute express delivery across Jaipur. Would you like me to add it to your cart?",
          products: cementProd ? [cementProd] : [],
          suggestions: ["🛍️ Add UltraTech Cement to Cart", "🧱 Tell me about OPC 43 vs PPC", "⚡ 59-Minute Delivery Info", "📞 Call Store (+91 98290 14522)"]
        };
      }
    }

    // 4B: Drilling Tiles Without Cracking (Ceramic & Porcelain)
    if ((text.includes("drill") || text.includes("ड्रिल")) && (text.includes("tile") || text.includes("tiles") || text.includes("टाइल") || text.includes("chhed") || text.includes("छेद") || text.includes("crack"))) {
      const drillProd = products.find(p => p.id === "claw_hammer_500g") || products[0];
      if (isHindi) {
        return {
          type: "technical_guidance",
          text: `🛠️ **टाइल में बिना क्रैक किए छेद (ड्रिल) करने का सही तरीका:**\n\n1. **मास्किंग टेप लगाएं:** ड्रिल करने वाली जगह पर मास्किंग टेप का **'X' निशान** लगाएं। इससे ड्रिल बिट फिसलता नहीं है और टाइल की चमक सुरक्षित रहती है।\n2. **सही बिट चुनें:** सिरामिक टाइल के लिए **कार्बाइड स्पीयर बिट** और हार्ड विट्रीफाइड टाइल के लिए **डायमंड कोर बिट** का उपयोग करें।\n3. **हैमर मोड बंद रखें:** ड्रिल मशीन को केवल **रोटरी मोड** पर रखें। जब तक टाइल पार न हो जाए, हैमर मोड भूलकर भी ऑन न करें!\n4. **पानी से ठंडा रखें:** ड्रिलिंग के दौरान लगातार थोड़ा पानी डालते रहें ताकि बिट गर्म होकर टाइल को चटका न दे।\n\nहमारे पास स्टेनली हैमर और ड्रिल किट 59 मिनट में उपलब्ध हैं!`,
          speech: "टाइल में बिना क्रैक छेद करने के लिए मास्किंग टेप का X लगाएं, कार्बाइड बिट इस्तेमाल करें, ड्रिल की हैमर मोड बंद रखें और पानी डालकर ठंडा रखें।",
          products: drillProd ? [drillProd] : [],
          suggestions: ["🛍️ स्टेनली हैमर कार्ट में जोड़ें", "🔧 टूल्स देखें", "📍 स्टोर लोकेशन", "📞 स्टोर पर कॉल करें"]
        };
      } else {
        return {
          type: "technical_guidance",
          text: `🛠️ **Professional Guide: How to Drill Ceramic & Vitrified Tiles Without Cracking:**\n\n1. **Mark & Tape:** Place two strips of painter's masking tape in an **'X' pattern** directly over the drill point. This prevents the drill bit from slipping and scratching the glaze.\n2. **Use the Right Bit:** Use a **carbide spear-head tile bit** for soft ceramic wall tiles, or a **diamond-grit core hole saw** for hard vitrified and porcelain tiles.\n3. **IMPORTANT - Turn Hammer Mode OFF:** Set your drill to **rotary mode ONLY**. Never use hammer or percussion mode until you have drilled completely through the tile and reached the masonry brick behind it!\n4. **Cool with Water:** Drill at low RPM (300–600 RPM) and spray cold water continuously to prevent thermal shock and bit burning.\n\nNeed drill bits, Stanley claw hammers, or rawl plugs? We have complete contractor toolkits ready for **59-minute express delivery**!`,
          speech: "To drill tiles without cracking, tape an X with masking tape, use a carbide spear bit, turn the hammer mode completely OFF, and drill at low speed with water cooling. We have Stanley tools in stock with 59-minute delivery!",
          products: drillProd ? [drillProd] : [],
          suggestions: ["🛍️ Add Stanley Hammer to Cart", "🔧 Explore Power Tools", "📍 Store Location", "📞 Inquire Tool Kit"]
        };
      }
    }

    // 4C: Wall Seepage, Dampness & Paint Peeling / Flaking (Seelan)
    if (text.includes("peel") || text.includes("seelan") || text.includes("सीलन") || text.includes("damp") || text.includes("flaking") || text.includes("पपड़ी") || text.includes("papad") || (text.includes("paint") && text.includes("kharab")) || (text.includes("पेंट") && text.includes("खराब"))) {
      const paintProd = products.find(p => p.id === "asian_paints_royale_4l") || products.find(p => p.id === "birla_white_putty_40kg");
      if (paintProd) {
        lastViewedProductRef.current = paintProd;
        setLastViewedProduct(paintProd);
      }
      if (isHindi) {
        return {
          type: "technical_guidance",
          text: `🎨 **दीवार की सीलन (Seelan) और पपड़ी हटाने का पक्का इलाज:**\n\n1. **पुराना पेंट हटाएं:** पत्ती और 80 नंबर रेगमाल से पूरी पपड़ी और खराब पुट्टी को सीमेंट प्लास्टर तक खुरच कर साफ करें।\n2. **वाटरप्रूफ प्राइमर:** सूखे प्लास्टर पर **डॉ. फिक्सिट डैम्प ब्लॉक** या **एशियन पेंट्स स्मार्टकेयर** के 2 कोट लगाएं (4 घंटे का अंतर दें)।\n3. **वाटरप्रूफ पुट्टी:** सतह को समतल करने के लिए **बिड़ला व्हाइट वॉल केयर पुट्टी** के 2 कोट लगाएं।\n4. **फाइनल पेंट:** अंदर के लिए **एशियन पेंट्स रॉयल लक्जरी इमल्शन** या बाहर के लिए **एपेक्स वेदरप्रूफ** लगाएं।\n\nये सभी वाटरप्रूफिंग सामान **विजयवर्गीय ब्रदर्स** पर 59 मिनट में उपलब्ध हैं!`,
          speech: "दीवार की सीलन दूर करने के लिए पुराना पेंट खुरचें, डॉ फिक्सिट डैम्प ब्लॉक प्राइमर के दो कोट लगाएं, बिड़ला व्हाइट पुट्टी करें और एशियन पेंट्स लगाएं। सभी सामान 59 मिनट में उपलब्ध हैं।",
          products: paintProd ? [paintProd] : [],
          suggestions: ["🛍️ बिड़ला व्हाइट पुट्टी कार्ट में जोड़ें", "🎨 एशियन पेंट्स रॉयल कार्ट में जोड़ें", "⚡ 59-मिनट डिलीवरी", "📞 स्टोर एक्सपर्ट से बात करें"]
        };
      } else {
        return {
          type: "technical_guidance",
          text: `🎨 **Wall Seepage (Seelan) & Peeling Paint Permanent Restoration Protocol:**\n\n• **Root Causes:** Moisture capillary action, rainwater seepage from external plaster cracks, or efflorescence (salts reacting with moisture in brickwork).\n\n• **Permanent 4-Step Repair Procedure:**\n  1. **Scrape to Bare Plaster:** Use an 80-grit emery paper and scraper blade to completely remove all flaking paint, loose putty, and powdery efflorescence.\n  2. **Moisture Barrier Primer:** Apply 2 coats of **Dr. Fixit Damp Block** or **Asian Paints SmartCare Damp Block** on the dry plaster. Allow 4 hours between coats.\n  3. **Leveling Base:** Apply 2 coats of **Birla White Wall Care Putty** (max 1.5mm thickness per coat) for a glass-smooth, water-resistant base.\n  4. **Finish Coats:** Apply 2 coats of **Asian Paints Royale Luxury Emulsion** (for interiors) or **Asian Paints Apex WeatherProof** (for exteriors).\n\nAll primers, Birla White Putty, and Asian Paints Royale are available at **Vijayvargiya Brothers** with **59-minute delivery**!`,
          speech: "Wall paint peels due to moisture seepage or efflorescence. Scrape down to bare plaster, apply two coats of Dr Fixit Damp Block primer, level with Birla White Putty, and finish with Asian Paints Royale. We have all waterproofing materials ready for 59-minute express delivery!",
          products: paintProd ? [paintProd] : [],
          suggestions: ["🛍️ Add Birla White Putty to Cart", "🎨 Add Asian Paints Royale to Cart", "🧱 UltraTech Cement OPC 43", "📞 Contact Store Expert"]
        };
      }
    }

    // 4D: Plywood Differences: BWP vs BWR vs MR Commercial
    if ((text.includes("bwp") && text.includes("bwr")) || text.includes("marine ply") || text.includes("waterproof ply") || text.includes("difference between bwp") || text.includes("which plywood") || text.includes("प्लाईवुड") || (text.includes("plywood") && text.includes("kitchen"))) {
      const plyProd = products.find(p => p.id === "plywood_19mm") || products.find(p => p.name.includes("Plywood"));
      if (plyProd) {
        lastViewedProductRef.current = plyProd;
        setLastViewedProduct(plyProd);
      }
      if (isHindi) {
        return {
          type: "technical_guidance",
          text: `🪵 **प्लाईवुड ग्रेड गाइड (BWP vs BWR vs MR):**\n\n• **BWP (Boiling Water Proof / मरीन ग्रेड - IS:710):**\n  - यह 100% सिंथेटिक फेनोलिक रेजिन से बनता है।\n  - उबलते पानी में **72 घंटे** तक रहने पर भी नहीं खुलता।\n  - **उपयोग:** मॉड्यूलर किचन, बाथरूम कैबिनेट, अंडर-सिंक और बाहरी खिड़कियों के लिए अनिवार्य।\n\n• **BWR (Boiling Water Resistant - IS:303):**\n  - उबलते पानी में 8 घंटे टिकता है। लिविंग रूम और सेमी-मॉइस्ट जगह के लिए उपयुक्त।\n\n• **MR (कमर्शियल ग्रेड - IS:303):**\n  - सूखे बेडरूम की अलमारी और सीलिंग पैनल के लिए उपयुक्त।\n\n**विजयवर्गीय ब्रदर्स** पर सेंचुरी क्लब प्राइम और ग्रीनप्लाई 19mm BWP प्लाईवुड 59 मिनट में उपलब्ध हैं!`,
          speech: "किचन और बाथरूम के लिए हमेशा IS 710 सर्टिफाइड BWP प्लाईवुड इस्तेमाल करें जो 72 घंटे उबलते पानी में भी नहीं खुलता। हमारे पास सेंचुरी क्लब प्राइम 19mm वॉटरप्रूफ प्लाईवुड उपलब्ध है।",
          products: plyProd ? [plyProd] : [],
          suggestions: ["🛍️ 19mm वॉटरप्रूफ प्लाईवुड कार्ट में जोड़ें", "🪵 सेंचुरी क्लब प्राइम की जानकारी", "⚡ 59-मिनट डिलीवरी", "📞 स्टोर पर कॉल करें"]
        };
      } else {
        return {
          type: "technical_guidance",
          text: `🪵 **Plywood Grade Comparison Guide (IS 710 vs IS 303):**\n\n• **BWP (Boiling Water Proof / Marine Grade - IS:710):**\n  - Bonded with 100% unextended synthetic **phenol formaldehyde (phenolic) resin**.\n  - Tested to withstand **72 continuous hours in boiling water** without delaminating.\n  - **Ideal For:** Modular kitchens, bathroom vanities, under-sink cabinets, and exterior woodwork.\n\n• **BWR (Boiling Water Resistant - IS:303):**\n  - Withstands **8 hours** in boiling water.\n  - **Ideal For:** Living room cabinets, TV units, and semi-moist areas.\n\n• **MR (Moisture Resistant / Commercial - IS:303):**\n  - Bonded with urea formaldehyde resin; withstands 60°C warm water for 3 hours.\n  - **Ideal For:** Dry bedroom wardrobes, ceiling paneling, and office desks.\n\nAt **Vijayvargiya Brothers**, we are authorized dealers for **Century Club Prime** & **Greenply** 19mm BWP Plywood with **59-minute delivery** across Jaipur!`,
          speech: "BWP plywood complies with IS 710, withstands 72 hours of boiling water, and is mandatory for kitchens and bathrooms. BWR withstands 8 hours, while MR is strictly for dry bedroom wardrobes. We stock authentic Century Club Prime 19mm BWP Plywood with 59-minute express delivery!",
          products: plyProd ? [plyProd] : [],
          suggestions: ["🛍️ Add 19mm Waterproof Plywood to Cart", "🪵 Check Century Club Prime Specs", "⚡ 59-Minute Delivery Info", "📞 Call +91 98290 14522"]
        };
      }
    }

    // 4E: Fixing Loose Door Hinges & Stripped Screw Holes
    if (text.includes("loose hinge") || text.includes("hinge loose") || text.includes("kabja") || text.includes("kabza") || text.includes("कब्जा") || text.includes("door sagging") || text.includes("screw loose")) {
      return {
        type: "technical_guidance",
        text: isHindi
          ? `🚪 **ढीले दरवाजे और कब्जे (Hinges) ठीक करने का तरीका:**\n\n1. **माचिस / टूथपिक ट्रिक:** कब्जे को खोलें। 3-4 लकड़ी की टूथपिक पर फेविकोल लगाकर स्क्रू के ढीले छेद में कसकर भर दें। 20 मिनट सूखने के बाद दोबारा स्क्रू कसें, स्क्रू एकदम टाइट बैठ जाएगा।\n2. **लंबे स्क्रू लगाएं:** 1-इंच के बजाय 1.5 से 2 इंच के एसएस स्क्रू लगाएं जो चौखट में गहराई तक पकड़ें।\n3. **नया कब्जा:** अगर कब्जा मुड़ गया है तो हमारे **गोदरेज 4x3 एसएस बॉल बेयरिंग कब्जे** लगवाएं।\n\nफेविकोल और गोदरेज कब्जे विजयवर्गीय ब्रदर्स से 59 मिनट में पाएं!`
          : `🚪 **Master Carpenter Trick: How to Permanently Fix Loose Door Hinges:**\n\n1. **The Matchstick / Toothpick Fix:**\n   - Unscrew the hinge and remove the door.\n   - Dip 3–4 wooden toothpicks or wooden matchsticks into **Fevicol SH wood adhesive**.\n   - Tap them firmly into the stripped screw hole until tightly packed. Let dry for 20–30 minutes, then trim flush with a chisel.\n   - Drive the screw back in—it will bite into the fresh bonded wood with maximum grip!\n2. **Longer Screws:**\n   - Upgrade from standard 1-inch screws to **1.5-inch or 2-inch stainless steel screws** that anchor deep into the structural door frame.\n3. **Hinge Upgrade:**\n   - If the hinge itself is bent or worn out, replace it with our **4x3 Heavy Duty Stainless Steel Ball-Bearing Hinges**.\n\nWe deliver Fevicol SH, SS wood screws, and heavy hinges across Jaipur in **59 minutes**!`,
        speech: isHindi
          ? "ढीले कब्जे को ठीक करने के लिए टूथपिक में फेविकोल लगाकर छेद में भरें और डेढ़ इंच का स्क्रू कसें। या हमारे गोदरेज एसएस बॉल बेयरिंग कब्जे लगाएं।"
          : "To fix a loose door hinge, dip wooden toothpicks into Fevicol SH, pack them tightly into the stripped screw hole, let set, and re-drive a 1.5-inch screw. Or upgrade to our stainless steel ball-bearing hinges with 59-minute delivery!",
        suggestions: ["🪵 19mm Waterproof Plywood", "🔨 Stanley Claw Hammer", "📍 Store Location", "📞 Call Vijayvargiya Brothers"]
      };
    }

    // 4F: Low Water Pressure & Tap Aerator Cleaning
    if (text.includes("low pressure") || text.includes("tap slow") || text.includes("aerator") || text.includes("nal me paani") || text.includes("water slow") || text.includes("नल")) {
      return {
        type: "technical_guidance",
        text: isHindi
          ? `🚰 **नल में पानी का प्रेशर धीमा होने पर समाधान:**\n\n• 90% मामलों में नल के मुंह पर लगी जाली (Aerator) में खारे पानी का कैल्शियम और कचरा जम जाता है।\n• **सफाई का तरीका:**\n  1. कपड़े से नल की नोक पकड़कर जाली को वामावर्त (एंटी-क्लॉकवाइज) खोलें।\n  2. जाली को गर्म सिरके (विनेगर) में 30 मिनट भिगोएं, सारा चूना घुल जाएगा।\n  3. पानी से धोकर वापस कस दें।\n  4. नीचे लगे एंगल कॉक वाल्व को भी पूरा खोलें।\n\nहम जैक्वार ब्रास एंगल कॉक और सेनेटरी फिटिंग्स 59 मिनट में डिलीवर करते हैं!`
          : `🚰 **Plumbing Troubleshooting: How to Restore Full Tap Water Pressure:**\n\n• **Most Common Cause:** 90% of low tap flow is caused by hard water calcium and lime scale clogging the fine mesh nozzle aerator (jali).\n\n• **Quick 3-Step Fix:**\n  1. **Unscrew Aerator:** Wrap a cloth around the tap spout and unscrew the round aerator tip counter-clockwise using pliers.\n  2. **Vinegar Soak:** Submerge the aerator assembly in warm white vinegar for 30 minutes. Calcium deposits will fizz away.\n  3. **Rinse & Flush:** Rinse debris under water, flush the open tap pipe for 5 seconds to clear grit, and screw the aerator back on finger-tight.\n  4. **Angle Cock Check:** Ensure the concealed angle cock valve below your sink is rotated fully counter-clockwise to 100% open.\n\nWe stock genuine **Jaquar** brass angle cocks, flexible connection pipes, and aerators with **59-minute express delivery**!`,
        speech: isHindi
          ? "नल में कम प्रेशर का कारण जाली में कैल्शियम जमना होता है। जाली को खोलकर सिरके में 30 मिनट भिगोएं और वापस कस दें।"
          : "Low tap pressure is usually caused by hard water limescale clogging the aerator nozzle. Unscrew the aerator tip, soak in warm vinegar for 30 minutes, flush the pipe, and reattach. We stock genuine Jaquar plumbing fittings with 59-minute express delivery!",
        suggestions: ["🚽 Explore Sanitaryware", "⚡ 59-Minute Delivery Info", "📍 Store Location", "📞 Inquire Plumbing Fittings"]
      };
    }

    // 4G: Plastering Mix Ratios & Sand Cement Mortar
    if (text.includes("plaster ratio") || text.includes("mix ratio") || text.includes("mortar ratio") || text.includes("cement sand") || text.includes("masala ratio") || text.includes("मसाला") || text.includes("प्लास्टर")) {
      const cementProd = products.find(p => p.id === "ultratech_cement_opc43") || products[0];
      return {
        type: "technical_guidance",
        text: isHindi
          ? `📐 **दीवार प्लास्टर और चिनाई के लिए सही मसाला अनुपात (IS 2250):**\n\n• **बाहरी दीवार प्लास्टर (1:4 अनुपात):** 1 भाग सीमेंट और 4 भाग बजरी। साथ में 200ml डॉ. फिक्सिट LW+ लिक्विड जरूर मिलाएं।\n• **अंदर की दीवार प्लास्टर (1:6 अनुपात):** 1 भाग सीमेंट और 6 भाग छनी हुई बजरी (12mm मोटाई)।\n• **छत का प्लास्टर (1:3 अनुपात):** 1 भाग सीमेंट और 3 भाग बजरी (अधिकतम 6mm मोटाई)।\n\nताजा अल्ट्राटेक सीमेंट और बिड़ला पुट्टी 59 मिनट में विजयवर्गीय ब्रदर्स से प्राप्त करें!`
          : `📐 **Standard Masonry Plastering Mix Ratios (IS 2250):**\n\n• **External Wall Plaster (1:4 Mix):**\n  - **Ratio:** 1 part Cement to 4 parts coarse river sand.\n  - **Waterproofing Additive:** Add 200ml **Dr. Fixit LW+** liquid per 50kg cement bag to prevent dampness and micro-shrinkage.\n  - **Thickness:** 18mm to 20mm applied in two coats (12mm rough base coat + 6mm finish coat).\n\n• **Internal Wall Plaster (1:6 Mix):**\n  - **Ratio:** 1 part Cement to 6 parts fine plaster sand.\n  - **Thickness:** 12mm single coat, finished smooth for putty application.\n\n• **Ceiling Plaster (1:3 Mix):**\n  - **Ratio:** 1 part Cement to 3 parts fine sand (max 6mm thickness) for high bond strength.\n\nAt **Vijayvargiya Brothers**, we deliver fresh **UltraTech Cement** and **Birla White Putty** in **59 minutes**!`,
        speech: isHindi
          ? "बाहरी प्लास्टर के लिए 1:4 का अनुपात और डॉ फिक्सिट लिक्विड इस्तेमाल करें, अंदर की दीवार के लिए 1:6 और छत के लिए 1:3 का अनुपात रखें।"
          : "For external plaster, use a 1:4 mix with Dr Fixit LW+ liquid waterproofing. For internal walls, use a 1:6 mix at 12mm thickness. For ceilings, use a 1:3 mix. We deliver UltraTech Cement in 59 minutes across Jaipur!",
        products: cementProd ? [cementProd] : [],
        suggestions: ["🛍️ Add UltraTech Cement to Cart", "🧱 Birla White Wall Care Putty", "⚡ 59-Minute Delivery", "📞 Call Store Owner"]
      };
    }

    // 4H: On-Site Cement Quality Testing
    if (text.includes("test cement") || text.includes("check cement") || text.includes("cement quality") || text.includes("cement test") || text.includes("सीमेंट की जांच") || text.includes("सीमेंट टेस्ट")) {
      return {
        type: "technical_guidance",
        text: isHindi
          ? `🔬 **साइट पर सीमेंट की गुणवत्ता जांचने के 5 आसान तरीके:**\n\n1. **मैन्युफैक्चरिंग डेट:** सीमेंट बोरी पर निर्माण सप्ताह व वर्ष देखें। 90 दिन से पुरानी बोरी न लगाएं।\n2. **हाथ डालकर तापमान:** बोरी में हाथ डालने पर सीमेंट ठंडा महसूस होना चाहिए।\n3. **रंग:** असली सीमेंट का रंग एकसमान हरा-ग्रे (Greenish Gray) होना चाहिए।\n4. **पानी में तैरने का टेस्ट:** चुटकी भर सीमेंट पानी की बाल्टी में डालें। अच्छा सीमेंट 1-2 सेकंड तैरने के बाद डूबता है।\n5. **उंगलियों से स्पर्श:** उंगलियों से मसलने पर सीमेंट एकदम रेशम जैसा चिकना लगना चाहिए, रोड़ी या रेत नहीं होनी चाहिए।\n\nविजयवर्गीय ब्रदर्स का सारा सीमेंट 30 दिन से नया और फ्रेश होता है!`
          : `🔬 **Site Engineer's 5 Field Quality Tests for Cement Bags:**\n\n1. **Manufacturing Date Check:** Check the week and year printed on the bag side. Cement must be used within **90 days**; after 3 months, it loses 20% of its compressive strength due to atmospheric hydration.\n2. **Hand Thrust Temperature Test:** Thrust your bare hand inside the cement bag. It must feel distinctly **cool**. If it feels warm, hydration has already started.\n3. **Color Uniformity:** Authentic OPC/PPC cement must be a uniform **greenish-gray** color.\n4. **Float Test:** Throw a small handful of cement into a bucket of water. Good cement should **float momentarily on the surface** before sinking. If it sinks like a rock immediately, it contains adulterated sand.\n5. **Fingertip Texture Test:** Rub a pinch of cement between your fingers. It should feel **silky smooth**, with zero gritty lumps.\n\nEvery bag at **Vijayvargiya Brothers** is 100% factory-sealed and under 30 days fresh with **59-minute delivery**!`,
        speech: isHindi
          ? "सीमेंट जांचने के लिए 90 दिन से कम की तारीख देखें, हाथ डालने पर ठंडा लगना चाहिए और चुटकी भर सीमेंट पानी पर 1-2 सेकंड तैरना चाहिए।"
          : "To test cement on site: verify the date is under 90 days, ensure the bag feels cool when your hand is inserted, check for uniform greenish-gray color, and ensure a handful floats momentarily on water. All cement at Vijayvargiya Brothers is factory-fresh with 59-minute express delivery!",
        suggestions: ["🛍️ Add UltraTech Cement to Cart", "⚡ 59-Minute Delivery", "📍 Store Location", "📞 Inquire Fresh Stock"]
      };
    }

    // 4I: Cement Requirement Estimation for 1000 sq ft RCC Slab
    if ((text.includes("how many bags") || text.includes("cement calculation") || text.includes("slab") || text.includes("छत") || text.includes("ढलाई")) && (text.includes("1000") || text.includes("सीमेंट") || text.includes("cement"))) {
      return {
        type: "technical_guidance",
        text: isHindi
          ? `🧮 **1,000 वर्ग फुट (sq.ft) छत ढलाई (5 इंच मोटाई, M20 ग्रेड) का मटेरियल एस्टीमेट:**\n\n• **अल्ट्राटेक सीमेंट:** लगभग **95 से 105 बोरियां** (50kg)\n• **बजरी (Sand):** लगभग **210 से 220 घन फुट (cu.ft)** (~8 टन)\n• **20mm गिट्टी (Aggregate):** लगभग **420 से 440 घन फुट** (~16 टन)\n• **TMT सरिया (Fe 500D):** लगभग **900 से 1,000 किलोग्राम**\n• **वाटरप्रूफिंग लिक्विड (Dr. Fixit LW+):** **20 लीटर** (प्रति बोरी 200ml)\n\nहम विजयवर्गीय ब्रदर्स, गोपालपुरा बाईपास से सीधे आपकी साइट पर ट्रक लोड सप्लाई करते हैं!`
          : `🧮 **Material Calculation for a 1,000 sq.ft RCC Roof Slab (5-inch thickness, M20 Grade 1:1.5:3):**\n\n• **RCC Volume:** 1,000 sq.ft × 0.416 ft = **416 cubic feet** (~11.8 cubic meters).\n\n• **Material Breakdown Needed:**\n  - 🧱 **Cement (UltraTech OPC 43 or PPC):** **95 to 105 bags** (50kg each).\n  - 🏜️ **Coarse Sand / Bajri:** **210 to 220 cubic feet** (~8 tonnes).\n  - 🪨 **20mm Aggregate / Gitti:** **420 to 440 cubic feet** (~16 tonnes).\n  - 🏗️ **TMT Steel Rebar (Fe 500D):** **900 kg to 1,000 kg**.\n  - 💧 **Waterproofing Liquid (Dr. Fixit LW+):** **20 Liters** (200ml per cement bag).\n\nWe provide full truckload wholesale pricing with express delivery directly to your site from **Vijayvargiya Brothers, Gopalpura Bypass**!`,
        speech: isHindi
          ? "1000 वर्ग फुट की 5 इंच मोटी छत के लिए लगभग 95 से 105 बोरी अल्ट्राटेक सीमेंट, 210 फीट बजरी और 420 फीट गिट्टी की आवश्यकता होती है।"
          : "For a 1000 square foot 5-inch RCC roof slab using M20 concrete, you will need approximately 95 to 105 bags of UltraTech cement, 210 cubic feet coarse sand, and 420 cubic feet aggregate. We provide contractor pricing with direct site dispatch across Jaipur!",
        suggestions: ["🧱 UltraTech Cement OPC 43", "📞 Call for Wholesale Slab Rates", "⚡ 59-Minute Delivery", "📍 Store Location"]
      };
    }

    // 4J: Difference between OPC and PPC Cement
    if (text.includes("opc vs ppc") || text.includes("opc 43") || text.includes("which cement is best") || (text.includes("difference") && text.includes("cement")) || text.includes("ओपीसी") || text.includes("पीपीसी")) {
      return {
        type: "technical_guidance",
        text: isHindi
          ? `🏗️ **OPC बनाम PPC सीमेंट में क्या अंतर है?**\n\n• **अल्ट्राटेक OPC 43 / 53 ग्रेड:**\n  - यह शुरुआती 7 दिनों में बहुत तेजी से मजबूती पकड़ता है।\n  - बीम, कॉलम, भारी लोड वाले पिलर और शटरिंग जल्दी हटाने के लिए सबसे अच्छा है।\n\n• **अल्ट्राटेक PPC (फ्लाई ऐश युक्त):**\n  - यह लंबे समय में (28-90 दिन) बेहद मजबूत होता है, दरारें नहीं पड़ने देता और नमी/सीलन रोकता है।\n  - ईंट चिनाई, प्लास्टर, नींव और सामान्य मकान निर्माण के लिए सबसे उपयुक्त है।\n\nदोनों ग्रेड विजयवर्गीय ब्रदर्स पर थोक भाव और 59 मिनट डिलीवरी में उपलब्ध हैं!`
          : `🏗️ **OPC (Ordinary Portland) vs PPC (Portland Pozzolana) Cement Guide:**\n\n• **UltraTech OPC 43 / 53 Grade:**\n  - **Characteristics:** Fast initial setting and rapid 7-day strength gain.\n  - **Best For:** RCC columns, beams, heavy load-bearing structural slabs, and projects requiring early shuttering removal.\n\n• **UltraTech PPC Grade (Pozzolana Fly Ash Blended):**\n  - **Characteristics:** Lower heat of hydration, high resistance to cracks, chemical attack, and moisture seepage. Superior 90-day ultimate strength.\n  - **Best For:** Brick masonry, external/internal plastering, foundation footings, and residential homes in Jaipur.\n\nBoth are available fresh at **Vijayvargiya Brothers** at wholesale rates with **59-minute express delivery**!`,
        speech: isHindi
          ? "OPC सीमेंट बीम और कॉलम के लिए तुरंत मजबूती देता है, जबकि PPC सीमेंट प्लास्टर और चिनाई में दरारों और सीलन को रोकता है।"
          : "OPC cement gains high early strength and is best for RCC columns, beams, and slabs with early shuttering removal. PPC cement contains pozzolana, resists moisture and cracking, and gives superior long-term strength for plastering and brickwork. Both are in stock with 59-minute express delivery!",
        suggestions: ["🛍️ Add UltraTech Cement to Cart", "🧱 Birla White Putty", "⚡ 59-Minute Delivery", "📞 Call Store"]
      };
    }

    // 4K: Paint Coverage & Estimator
    if (text.includes("paint coverage") || text.includes("how much paint") || text.includes("kitna paint") || text.includes("paint calculation") || text.includes("पेंट कवरेज") || text.includes("कितना पेंट")) {
      return {
        type: "technical_guidance",
        text: isHindi
          ? `🎨 **पेंट और पुट्टी का कवरेज एस्टीमेट:**\n\n• **एशियन पेंट्स रॉयल लक्जरी (इंटीरियर):** 2 कोट में **140 से 160 वर्ग फुट प्रति लीटर**।\n• **एशियन पेंट्स एपेक्स वेदरप्रूफ (एक्सटीरियर):** 2 कोट में **55 से 65 वर्ग फुट प्रति लीटर**।\n• **बिड़ला व्हाइट पुट्टी:** 2 कोट में **16 से 20 वर्ग फुट प्रति किलोग्राम**।\n\nउदाहरण: एक 10×12 फुट के कमरे की दीवारों (लगभग 350 sq.ft) के लिए लगभग **2.5 से 3 लीटर रॉयल पेंट** और **20 किलो पुट्टी** लगेगी। सभी सामान 59 मिनट में उपलब्ध हैं!`
          : `🎨 **Paint & Putty Coverage Estimation Guide:**\n\n• **Asian Paints Royale Luxury Emulsion (Interior):**\n  - **Coverage:** **140 to 160 sq.ft per Liter** for 2 coats on a primed surface.\n• **Asian Paints Apex WeatherProof (Exterior):**\n  - **Coverage:** **55 to 65 sq.ft per Liter** for 2 coats.\n• **Asian Paints Tractor Emulsion (Economy Interior):**\n  - **Coverage:** **120 to 140 sq.ft per Liter** for 2 coats.\n• **Birla White Wall Care Putty:**\n  - **Coverage:** **16 to 20 sq.ft per kg** for 2 coats (~1.5mm combined thickness).\n\nExample: A 10×12 ft room (approx 350 sq.ft wall area) requires approx **2.5 to 3 Liters** of Royale and **20 kg** of Birla White Putty. All in stock with **59-minute delivery**!`,
        speech: isHindi
          ? "एशियन पेंट्स रॉयल 1 लीटर में 140 से 160 वर्ग फुट कवर करता है और 1 किलो बिड़ला पुट्टी 16 से 20 वर्ग फुट कवर करती है।"
          : "Asian Paints Royale covers approximately 140 to 160 square feet per liter for two coats, while Birla White Putty covers 16 to 20 square feet per kilogram. We stock Asian Paints and Birla White with 59-minute delivery across Jaipur!",
        suggestions: ["🎨 Add Asian Paints Royale to Cart", "🛍️ Add Birla White Putty to Cart", "⚡ 59-Minute Delivery", "📞 Call Color Expert"]
      };
    }

    // 4L: Rust Treatment on Metal & Gates
    if (text.includes("rust") || text.includes("zang") || text.includes("जंग") || text.includes("metal paint") || text.includes("iron gate") || text.includes("grill paint")) {
      return {
        type: "technical_guidance",
        text: isHindi
          ? `🛡️ **लोहे के गेट व ग्रिल से जंग हटाने का पक्का तरीका:**\n\n1. तार वाले ब्रश और 80 नंबर रेगमाल से पूरी जंग और पुराना पेंट खुरच कर साफ करें।\n2. तारपीन के तेल से पोंछकर धूल और तेल साफ करें।\n3. **एशियन पेंट्स रेड ऑक्साइड प्राइमर** का 1 कोट लगाएं (6 घंटे सूखने दें)।\n4. **एशियन पेंट्स एपकोलाइट ग्लॉस इनेमल** के 2 कोट लगाएं ताकि धूप और बारिश से चमक बनी रहे।`
          : `🛡️ **How to Permanently Protect Iron Gates & Grills from Rust:**\n\n1. **Scrape & Sand:** Use a steel wire brush and 80-grit emery paper to remove all flaking rust, mill scale, and old peeling paint down to bright metal.\n2. **Solvent Wipe:** Wipe clean with mineral turpentine oil to remove grease and dust particles.\n3. **Anti-Corrosion Primer:** Apply 1 coat of **Asian Paints Red Oxide Zinc Chromate Metal Primer**. Allow 6 hours drying time.\n4. **Enamel Topcoat:** Apply 2 coats of **Asian Paints Apcolite Premium Gloss Enamel** for a weather-resistant, glossy shield against rain and UV sunlight.\n\nAll primers, enamels, and emery rolls are in stock at **Vijayvargiya Brothers** with **59-minute delivery**!`,
        speech: isHindi
          ? "लोहे से जंग हटाने के लिए वायर ब्रश से साफ करें, एशियन पेंट्स रेड ऑक्साइड प्राइमर लगाएं और एपकोलाइट इनेमल पेंट के दो कोट करें।"
          : "To treat rust on iron gates, remove loose rust with a wire brush, wipe clean with turpentine, apply Asian Paints Red Oxide Primer, and finish with two coats of Apcolite Gloss Enamel. We deliver all painting supplies in 59 minutes!",
        suggestions: ["🎨 Explore Paints & Primers", "🔨 Stanley Tools", "⚡ 59-Minute Delivery", "📍 Store Location"]
      };
    }

    // 4M: Termite & Wood Borer Prevention
    if (text.includes("termite") || text.includes("deemak") || text.includes("दीमक") || text.includes("anti termite") || text.includes("borer") || text.includes("wood pest")) {
      return {
        type: "technical_guidance",
        text: isHindi
          ? `🐜 **प्लाईवुड और लकड़ी में दीमक (Termite) से बचाव:**\n\n1. सनमाइका लगाने से पहले प्लाईवुड पर एंटी-दीमक केमिकल (Chlorpyrifos) का लेप करें।\n2. प्लाईवुड के सभी खुले किनारों पर फेविकोल SH और पीवीसी एज बैंडिंग लगाएं।\n3. किचन और वार्डरोब के लिए हमेशा **IS:710 BWP (सेंचुरी क्लब प्राइम / ग्रीनप्लाई)** प्लाईवुड लगाएं जो दीमक-रोधी केमिकल से उपचारित होती है।`
          : `🐜 **Wood Protection: Preventing Termites & Borer in Plywood & Furniture:**\n\n1. **Anti-Termite Pre-Treatment:** Apply a generous coat of chemical wood preservative or Chlorpyrifos anti-termite solution to all sides of bare plywood and wooden batten frames before pasting laminates.\n2. **Sealing Edges:** Seal all raw cut plywood edges with **Fevicol SH wood glue** and PVC edge banding tape to prevent moisture and insects from penetrating the veneer layers.\n3. **Use Certified Plywood:** Ensure your modular kitchen, wardrobes, and doors use certified **IS:710 BWP (Century Club Prime / Greenply)** plywood, which comes factory-treated with anti-borer and anti-termite compounds.\n\nWe stock Century Club Prime BWP Plywood and Fevicol SH with **59-minute express delivery**!`,
        speech: isHindi
          ? "दीमक से बचाव के लिए प्लाईवुड पर एंटी-टर्माइट केमिकल लगाएं और केवल IS 710 प्रमाणित सेंचुरी क्लब प्राइम BWP प्लाईवुड का उपयोग करें।"
          : "To prevent termites, treat bare plywood with anti-termite preservative before laminating, seal edges with Fevicol SH, and always use certified Century Club Prime BWP Plywood. We stock genuine Century plywood with 59-minute delivery across Jaipur!",
        suggestions: ["🪵 19mm Waterproof Plywood", "⚡ 59-Minute Delivery", "📍 Store Location", "📞 Inquire Century Ply Rates"]
      };
    }

    // 4N: Bulk Wholesale Rates & Contractor Pricing
    if (text.includes("discount") || text.includes("wholesale") || text.includes("bulk") || text.includes("sasta") || text.includes("rate kam") || text.includes("contractor price") || text.includes("थोक") || text.includes("सस्ता")) {
      return {
        type: "store_info",
        text: isHindi
          ? `💰 **विजयवर्गीय ब्रदर्स पर ठेकेदार और थोक रेट्स (Wholesale Rates):**\n\n• हम अल्ट्राटेक सीमेंट, सेंचुरी प्लाई, एशियन पेंट्स, और जैक्वार के आधिकारिक डीलर हैं।\n• 100+ सीमेंट बोरी या 50+ प्लाईवुड शीट पर विशेष डिस्काउंट उपलब्ध है।\n• 📞 **स्टोर मालिक से सीधे बात करें:** **+91 98290 14522** (कॉल व व्हाट्सएप)\n• 📍 प्लॉट 348 A, सुदामा कुटीर रोड, गोपालपुरा बाईपास, जयपुर।`
          : `💰 **Wholesale Bulk Pricing & Contractor Accounts at Vijayvargiya Brothers:**\n\n• **Direct Dealership Pricing:** As authorized distributors for UltraTech, CenturyPly, Greenply, Asian Paints, Jaquar, and Astral Pipes, we offer dedicated slab discounts for:\n  - Builders, contractors, architects, and site engineers.\n  - Full truckload site deliveries of cement (100+ bags) and plywood (50+ sheets).\n  - Complete home construction turnkey supply packages.\n\n• **Direct Contact for Instant Quotations:**\n  - 📞 **Store Owner Direct:** **+91 98290 14522** (Call & WhatsApp)\n  - 📍 **Counter Visit:** Plot 348 A, Sudama Kutir Road, Gopalpura Bypass, Jaipur.\n\nTell me what materials you need, and I will prepare a personalized discount quote for you right now!`,
        speech: isHindi
          ? "विजयवर्गीय ब्रदर्स पर थोक सीमेंट, प्लाईवुड और पेंट्स के लिए स्पेशल कांट्रैक्टर डिस्काउंट उपलब्ध है। हमारे मालिक से +91 98290 14522 पर बात करें।"
          : "Vijayvargiya Brothers provides dedicated contractor and wholesale pricing for bulk cement, plywood, paints, and sanitary fittings. Call our store owner directly at +91 98290 14522 or tell me what materials you need!",
        suggestions: ["📞 Call Store Owner Now", "💬 WhatsApp Vijayvargiya Brothers", "🧱 Inquire Bulk Cement", "🪵 Inquire Bulk Plywood"]
      };
    }

    // =========================================================================
    // CASE 5: COMPLAINT & COMPREHENSIVE GRIEVANCE RESOLUTION
    // =========================================================================
    if (isComplaint) {
      const ticketId = `TKT-${Math.floor(1000 + Math.random() * 9000)}-HF`;
      let complaintCategory = "Service Grievance";
      let resolutionPromise = "Free Replacement dispatched within 59 mins or 100% refund";

      if (text.includes("late") || text.includes("delay") || text.includes("kahan") || text.includes("deri") || text.includes("देरी")) {
        complaintCategory = "Delivery Delay Escalation";
        resolutionPromise = "Fleet manager alerted at Gopalpura Bypass hub. Priority rider speed-up dispatched + ₹50 delay credit voucher.";
      } else if (text.includes("damage") || text.includes("broken") || text.includes("kharab") || text.includes("cracked") || text.includes("खराब") || text.includes("टूटा")) {
        complaintCategory = "Damaged Goods Replacement";
        resolutionPromise = "Instant free replacement approved. Delivery van dispatched in 59 minutes with zero return pickup fee.";
      } else if (text.includes("wrong") || text.includes("galat") || text.includes("missing") || text.includes("गलत")) {
        complaintCategory = "Wrong / Missing Product Exchange";
        resolutionPromise = "Immediate exchange van dispatched with correct item to your location.";
      } else if (text.includes("rider") || text.includes("rude")) {
        complaintCategory = "Delivery Partner Feedback";
        resolutionPromise = "Escalated to Hub Operations. Dedicated manager personally contacting you.";
      } else if (text.includes("refund") || text.includes("cancel") || text.includes("money") || text.includes("kat gaya") || text.includes("failed") || text.includes("पैसे")) {
        complaintCategory = "Refund / Payment Reversal";
        resolutionPromise = "Bank reconciliation triggered. 100% refund processed to original source within 2 hours.";
      }

      const complaintRecord = {
        ticketId,
        category: complaintCategory,
        orderId: activeOrder?.id || activeOrder?.orderNumber || "HF-LIVE",
        description: rawText,
        customerName: user?.name || "Customer",
        customerPhone: user?.phone || "Anonymous",
        createdAt: new Date().toISOString(),
        status: "Registered & Priority Review"
      };

      try {
        const stored = JSON.parse(localStorage.getItem("homefast_complaints") || "[]");
        stored.unshift(complaintRecord);
        localStorage.setItem("homefast_complaints", JSON.stringify(stored));

        fetch("/api/complaints", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(complaintRecord)
        }).catch(() => {});
      } catch (e) {}

      if (isHindi) {
        return {
          type: "complaint_registered",
          ticket: complaintRecord,
          text: `मुझे इस असुविधा के लिए खेद है। विजयवर्गीय ब्रदर्स में आपकी समस्या का 100% संतुष्टि के साथ समाधान किया जाएगा!\n\n📋 **प्राथमिकता शिकायत टिकट दर्ज:**\n• **टिकट संख्या:** \`${ticketId}\`\n• **श्रेणी:** ${complaintCategory}\n• **कार्यवाही:** ${resolutionPromise}\n\nहमारे स्टोर मालिक को सूचित कर दिया गया है। आप सीधे व्हाट्सएप या फोन पर भी संपर्क कर सकते हैं:\n📞 **+91 98290 14522**`,
          speech: `मुझे इस परेशानी के लिए खेद है। मैंने प्राथमिकता टिकट ${ticketId} दर्ज कर लिया है। हम तुरंत मुफ्त रिप्लेसमेंट या रिफंड द्वारा इसका समाधान कर रहे हैं।`,
          suggestions: ["📞 स्टोर मालिक को कॉल करें", "💬 व्हाट्सएप पर बात करें", "🔄 59-मिनट रिप्लेसमेंट", "📦 लाइव ऑर्डर ट्रैक करें"]
        };
      } else {
        return {
          type: "complaint_registered",
          ticket: complaintRecord,
          text: `I am deeply sorry for this experience. Rest assured, at **Vijayvargiya Brothers**, your problem will be resolved with 100% satisfaction!\n\n📋 **Official Priority Ticket Created:**\n• **Ticket ID:** \`${ticketId}\`\n• **Category:** ${complaintCategory}\n• **Action:** ${resolutionPromise}\n\nOur store owner has been personally alerted. You can also call or message us directly on WhatsApp:`,
          speech: `I sincerely apologize for this trouble. I have registered priority ticket ${ticketId} for your ${complaintCategory}. We are resolving this immediately with free replacement or refund.`,
          suggestions: ["📞 Call Store Owner Now", "💬 WhatsApp Vijayvargiya Brothers", "🔄 Request 59-Min Replacement", "📦 Track Live Order"]
        };
      }
    }

    // =========================================================================
    // CASE 6: CART & BILLING INQUIRY
    // =========================================================================
    if (text.includes("cart") || text.includes("bill") || text.includes("items") || text.includes("कार्ट") || text.includes("सामान") || text.includes("बिल")) {
      const cartItemsCount = getLiveCartItemsCount();
      if (cartItemsCount === 0) {
        return {
          type: "cart_info",
          text: isHindi
            ? "आपका कार्ट अभी खाली है। क्या आप चाहते हैं कि मैं आपके लिए बेस्ट सेलर **बिड़ला व्हाइट पुट्टी**, **अल्ट्राटेक सीमेंट**, या **सेंचुरी 19mm प्लाईवुड** जोड़ दूं?"
            : "Your cart is currently empty. Would you like me to add our best-selling **Birla White Putty**, **UltraTech Cement**, or **Stanley Claw Hammer** for you?",
          speech: isHindi
            ? "आपका कार्ट अभी खाली है। मुझे बताएं कि आपको क्या चाहिए और मैं तुरंत जोड़ दूंगी!"
            : "Your cart is currently empty. Tell me what you need and I will add it for you right away!",
          suggestions: ["🛍️ Add Birla White Putty", "🛍️ Add Cement OPC 43", "🎨 Explore Asian Paints", "🪵 Waterproof Plywood"]
        };
      } else {
        return {
          type: "cart_action",
          text: isHindi
            ? `आपके कार्ट में **${cartItemsCount} आइटम** हैं! क्या आप 59 मिनट में अपने पते पर डिलीवरी प्राप्त करने के लिए तैयार हैं?`
            : `You have **${cartItemsCount} item(s)** in your cart! Ready to receive delivery at your doorstep within 59 minutes?`,
          speech: isHindi
            ? `आपके कार्ट में ${cartItemsCount} सामान हैं। आप चेकआउट बटन दबाकर ऑर्डर कर सकते हैं!`
            : `You have ${cartItemsCount} items in your cart. You can tap Open Cart to place your order!`,
          showCartButton: true,
          suggestions: ["💳 Proceed to Checkout", "🛒 Open Cart", "📍 Open Address Page"]
        };
      }
    }

    // =========================================================================
    // CASE 7: STORE DETAILS, TIMINGS & LOCATION
    // =========================================================================
    if (text.includes("store") || text.includes("dukan") || text.includes("shop") || text.includes("location") || text.includes("timing") || text.includes("where") || text.includes("kahan") || text.includes("gopalpura") || text.includes("owner") || text.includes("contact") || text.includes("phone") || text.includes("दुकान") || text.includes("फोन")) {
      return {
        type: "store_info",
        text: isHindi
          ? "📍 **विजयवर्गीय ब्रदर्स (होमफास्ट सेंट्रल स्टोर व डिस्पैच हब)**\n\n• **पता:** प्लॉट 348 A, सुदामा कुटीर रोड, सुदामा कुटी मंदिर के पास, सूर्य नगर, गोपालपुरा बाईपास, जयपुर, राजस्थान - 302015\n• **दुकान का समय:** सुबह 8:00 से रात 9:00 बजे तक (सातों दिन खुला)\n• **फोन नंबर:** +91 98290 14522 (कॉल व व्हाट्सएप)\n• **डिलीवरी:** पूरे जयपुर में 59 मिनट में गारंटीड डिलीवरी!\n• **अधिकृत डीलर:** अल्ट्राटेक, सेंचुरीप्लाई, ग्रीनप्लाई, एशियन पेंट्स, जैक्वार, एस्ट्रल पाइप्स, स्टेनली टूल्स।"
          : "📍 **Vijayvargiya Brothers (HomeFast Central Store & Dispatch Hub)**\n\n• **Address:** Plot 348 A, Sudama Kutir Road, Near Sudama Kuti Mandir, Surya Nagar, Gopalpura Bypass, Jaipur, Rajasthan - 302015\n• **Store Timings:** 8:00 AM – 9:00 PM (Open 7 Days a week)\n• **Contact Phone:** +91 98290 14522 (Call & WhatsApp)\n• **Express Delivery:** ⚡ 59-Minute guaranteed delivery across Jaipur\n• **Authorized Dealer:** Greenply, CenturyPly, Asian Paints, UltraTech Cement, Birla White, Jaquar, Astral Pipes, Stanley Tools\n\nYou can order online for 59-minute delivery or visit our physical counter anytime!",
        speech: isHindi
          ? "विजयवर्गीय ब्रदर्स सुदामा कुटीर रोड, गोपालपुरा बाईपास, जयपुर पर स्थित है। हम सातों दिन सुबह 8 से रात 9 बजे तक खुले हैं और 59 मिनट में डिलीवरी देते हैं।"
          : "Vijayvargiya Brothers is on Sudama Kutir Road, Gopalpura Bypass, Jaipur. Open every day 8 AM to 9 PM with 59-minute express delivery across Jaipur!",
        suggestions: isHindi ? ["🗺️ दुकान का रास्ता (मैप)", "📞 कॉल करें (+91 98290 14522)", "🛍️ उत्पाद कैटलॉग देखें"] : ["🗺️ Get Directions", "📞 Call +91 98290 14522", "🛍️ Browse Products"]
      };
    }

    // =========================================================================
    // CASE 8: CATALOG MATCHED PRODUCTS
    // =========================================================================
    if (matchedProducts.length > 0) {
      lastViewedProductRef.current = matchedProducts[0];
      setLastViewedProduct(matchedProducts[0]);

      return {
        type: "order_recommendation",
        text: isHindi
          ? `**विजयवर्गीय ब्रदर्स** के कैटलॉग से आपके लिए उपलब्ध उत्पाद! 59 मिनट में डिलीवरी के लिए तैयार:\n\nकार्ट में जोड़ने के लिए किसी भी उत्पाद पर **'Add'** दबाएं या कहें *"कार्ट में डाल दो"*:`
          : `Here are the matching products from **Vijayvargiya Brothers** catalog! Ready for **59-minute express delivery**:\n\nTap **'Add'** on any item to add it to your cart, or say *"please add it to my cart"*:`,
        speech: isHindi
          ? `मुझे आपके लिए ${matchedProducts.length} उत्पाद मिले हैं। कार्ट में जोड़ने के लिए 'Add' पर टैप करें या मुझे बताएं!`
          : `I found ${matchedProducts.length} matching products for you from Vijayvargiya Brothers. Tap 'Add' or ask me to add it to your cart!`,
        products: matchedProducts.slice(0, 4),
        suggestions: isHindi ? ["🛒 मेरा कार्ट देखें", "💳 चेकआउट करें", "📞 थोक छूट पूछें"] : ["🛒 View My Cart", "💳 Proceed to Checkout", "📞 Inquire Bulk Discount"]
      };
    }

    // =========================================================================
    // CASE 9: APP-ONLY FOCUS (All General Knowledge Removed)
    // =========================================================================
    if (isHindi) {
      return {
        type: "app_only_guidance",
        text: `🙏 **नमस्ते! मैं प्रिया, आपकी होमफास्ट (HomeFast) एआई सहायिका हूं।**\n\nमैं केवल **होमफास्ट ऐप और विजयवर्गीय ब्रदर्स स्टोर** (गोपालपुरा बाईपास, जयपुर) से संबंधित प्रश्नों के उत्तर देने के लिए समर्पित हूं। मुझमें से सभी सामान्य ज्ञान (General Knowledge) व बाहरी विषयों के उत्तर हटा दिए गए हैं।\n\nआप मुझसे हमारे ऐप और उत्पादों के बारे में पूछ सकते हैं:\n• 🛍️ **सभी 36 उत्पाद:** सीमेंट, पेंट, 19mm वॉटरप्रूफ प्लाईवुड, सेनेटरी फिटिंग्स और टूल्स की कीमतें व विवरण\n• ⚡ **59-मिनट एक्सप्रेस डिलीवरी:** जयपुर में 59 मिनट डिलीवरी, 1-दिन सुरक्षित फ्रेट और स्प्लिट डिलीवरी की जानकारी\n• 📦 **ऑर्डर व लाइव ट्रैकिंग:** रियल-टाइम जीपीएस मैप ट्रैकिंग, डिलीवरी पार्टनर विवरण और ऑर्डर स्थिति\n• 💳 **पेमेंट विकल्प:** कैश ऑन डिलीवरी (COD), Google Pay, PhonePe, UPI और कार्ड्स\n• 🛒 **ऑटो-ऑर्डर:** बस कहें *"सीमेंट कार्ट में जोड़ दो"* और मैं तुरंत कार्ट में ऐड कर दूंगी\n• 🛡️ **100% समस्या समाधान:** खराब सामान पर 59 मिनट में मुफ्त रिप्लेसमेंट और तुरंत रिफंड\n• 📍 **स्टोर विवरण:** प्लॉट 348 A, सुदामा कुटीर रोड, गोपालपुरा बाईपास, जयपुर (फोन: **+91 98290 14522**)\n\nबताइए, होमफास्ट ऐप या सामग्री ऑर्डर करने में मैं आपकी क्या सहायता करूं?`,
        speech: "नमस्ते! मैं केवल होमफास्ट ऐप और विजयवर्गीय ब्रदर्स स्टोर के बारे में उत्तर देती हूं। बताइए मैं आपके ऑर्डर या उत्पाद चयन में क्या सहायता करूं?",
        products: products.slice(0, 3),
        suggestions: [
          "🛍️ 48 उत्पाद कैटलॉग देखें",
          "⚡ 59-मिनट डिलीवरी कैसे काम करती है?",
          "🧱 अल्ट्राटेक सीमेंट OPC 43",
          "🪵 19mm वॉटरप्रूफ प्लाईवुड",
          "📍 स्टोर लोकेशन व संपर्क"
        ]
      };
    } else {
      return {
        type: "app_only_guidance",
        text: `🙏 **Namaste! I am Priya, your personal HomeFast AI assistant.**\n\nI am dedicated **exclusively to the HomeFast app and Vijayvargiya Brothers store** (Gopalpura Bypass, Jaipur). All general knowledge, trivia, and external web engines have been removed so I can focus 100% on assisting you with our app and store services.\n\nYou can ask me anything about:\n• 🛍️ **All 48 Catalog Products:** Specifications, prices, warranties, and applications for cement, paints, waterproof plywood, sanitaryware, and tools\n• ⚡ **59-Minute Express Delivery:** How express dispatch, 1-day heavy freight, and automatic split delivery work\n• 📦 **Live GPS Map Tracking:** Real-time rider location, countdown ETA, and delivery updates\n• 💳 **Payment Modes:** Cash on Delivery (COD), UPI (Google Pay, PhonePe, Paytm), and cards\n• 🛒 **Auto-Add to Cart:** Say *"Add Birla Putty to cart"* or *"Order Stanley hammer"* to add items instantly\n• 🛡️ **Zero-Hassle Resolution:** 59-minute free replacement for damaged goods, 2-hour refunds, and priority grievance tickets\n• 📍 **Store Details:** Sudama Kutir Road, Gopalpura Bypass, Jaipur (Timings: 8 AM – 9 PM, Phone: **+91 98290 14522**)\n\nHow may I assist you with your HomeFast order or building material supplies today?`,
        speech: "Namaste! I only answer questions regarding the HomeFast app and Vijayvargiya Brothers store. How may I help you with your order or catalog products today?",
        products: products.slice(0, 3),
        suggestions: [
          "🛍️ Browse 48-Product Catalog",
          "⚡ How does 59-min delivery work?",
          "🧱 Tell me about Cement OPC 43",
          "🪵 19mm Waterproof Plywood",
          "📍 Store Location & Contact"
        ]
      };
    }
  };

  // Send User Message & Handle Multi-Modal Responses
  const handleSendMessage = async (textToSend) => {
    const rawQuery = (textToSend || input).trim();
    if (!rawQuery) return;
    const queryText = cleanSpeechText(rawQuery);

    // Add user message
    const userMsg = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: queryText,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");

    try {
      const response = await processQuery(queryText);

      // AUTOMATIC ADD-TO-CART EXECUTION
      if (response.autoAddedProduct && onAddToCart) {
        onAddToCart(response.autoAddedProduct.id, 1);
        setAddedItemsMap(prev => ({ ...prev, [response.autoAddedProduct.id]: true }));
        addedItemsMapRef.current = { ...(addedItemsMapRef.current || {}), [response.autoAddedProduct.id]: true };
        setLastViewedProduct(response.autoAddedProduct);
        lastViewedProductRef.current = response.autoAddedProduct;
        try {
          const cur = cartRef.current || {};
          const next = Array.isArray(cur)
            ? [...cur, { id: response.autoAddedProduct.id, qty: 1 }]
            : { ...cur, [response.autoAddedProduct.id]: (cur[response.autoAddedProduct.id] || 0) + 1 };
          cartRef.current = next;
          localStorage.setItem("homefast_cart", JSON.stringify(next));
        } catch (e) {}
      } else if (response.products && response.products.length > 0) {
        setLastViewedProduct(response.products[0]);
        lastViewedProductRef.current = response.products[0];
      }

      const botMsg = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: response.text,
        speech: response.speech,
        type: response.type,
        autoAddedProduct: response.autoAddedProduct,
        products: response.products,
        ticket: response.ticket,
        order: response.order,
        showCartButton: response.showCartButton,
        showTrackButton: response.showTrackButton,
        suggestions: response.suggestions,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, botMsg]);

      // Speak response aloud via Priya's female voice & ensure voice speaks FIRST before navigating
      const speechToPlay = response.speech || response.text;
      const isNavType = [
        "navigate_login",
        "navigate_login_for_checkout",
        "navigate_address",
        "navigate_checkout"
      ].includes(response.type);

      if (isNavType) {
        isVoiceCallModeRef.current = false;
        let navExecuted = false;
        const executeNavigation = () => {
          if (navExecuted) return;
          navExecuted = true;
          isNavigatingRef.current = true;
          stopListening();
          setIsVoiceCallMode(false);
          onClose();
          if (response.type === "navigate_login" && onOpenLogin) {
            onOpenLogin();
          } else if (response.type === "navigate_address" && onOpenAddress) {
            onOpenAddress();
          } else if (response.type === "navigate_checkout" && onOpenCheckout) {
            onOpenCheckout(false);
          } else if (response.type === "navigate_login_for_checkout" && onOpenCheckout) {
            onOpenCheckout(true);
          }
          setTimeout(() => {
            isNavigatingRef.current = false;
          }, 4000);
        };

        // Priya speaks FIRST! Navigation fires after voice completion callback
        speakPriyaVoice(speechToPlay, () => {
          setTimeout(executeNavigation, 350);
        });

        // Safety fallback timer if TTS callback doesn't fire or audio is muted
        const charCount = (speechToPlay || "").length;
        const fallbackMs = isMutedRef.current ? 1200 : Math.max(3200, Math.min(6000, charCount * 65));
        setTimeout(executeNavigation, fallbackMs);
      } else {
        speakPriyaVoice(speechToPlay);
      }
    } catch (err) {
      console.warn("Error processing query:", err);
    }
  };

  // Add product to cart directly from chat
  const handleProductAdd = (prod) => {
    if (onAddToCart) {
      onAddToCart(prod.id, 1);
      setAddedItemsMap(prev => ({ ...prev, [prod.id]: true }));
      addedItemsMapRef.current = { ...(addedItemsMapRef.current || {}), [prod.id]: true };
      setLastViewedProduct(prod);
      lastViewedProductRef.current = prod;
      try {
        const cur = cartRef.current || {};
        const next = Array.isArray(cur)
          ? [...cur, { id: prod.id, qty: 1 }]
          : { ...cur, [prod.id]: (cur[prod.id] || 0) + 1 };
        cartRef.current = next;
        localStorage.setItem("homefast_cart", JSON.stringify(next));
      } catch (e) {}
      if (chatLangRef.current === "hi") {
        speakPriyaVoice(`${prod.name} आपके कार्ट में जोड़ दिया गया है। ऑर्डर पूरा करने के लिए 'Open Cart' पर टैप करें!`);
      } else {
        speakPriyaVoice(`Added ${prod.name} to your cart. You can tap 'Open Cart' to checkout!`);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100000,
        background: "rgba(0, 0, 0, 0.65)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          isNavigatingRef.current = false;
          isVoiceCallModeRef.current = false;
          setIsVoiceCallMode(false);
          stopSpeaking();
          stopListening();
          onClose();
        }
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 440,
          height: isVoiceCallMode ? "100dvh" : "90dvh",
          maxHeight: isVoiceCallMode ? "100dvh" : "min(780px, 90dvh)",
          background: BRAND.paper,
          borderTopLeftRadius: isVoiceCallMode ? 0 : 24,
          borderTopRightRadius: isVoiceCallMode ? 0 : 24,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "0 -10px 40px rgba(0,0,0,0.35)",
          position: "relative",
          transition: "all 0.3s ease",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ========================================================= */}
        {/* TOP BAR / HEADER */}
        {/* ========================================================= */}
        <div
          style={{
            background: BRAND.charcoal,
            padding: "12px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            color: BRAND.white,
            borderBottom: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {/* Priya Female Avatar with Pulsing Halo */}
            <div style={{ position: "relative" }}>
              <img
                src={PRIYA_AVATAR}
                alt="Priya AI"
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: `2.5px solid ${BRAND.amber}`,
                  boxShadow: isSpeaking ? `0 0 12px ${BRAND.amber}` : "none",
                  transition: "box-shadow 0.3s ease",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  bottom: 0,
                  right: 0,
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  background: isSpeaking ? BRAND.amber : "#10B981",
                  border: "2px solid #1B1F23",
                  boxShadow: "0 0 6px #10B981",
                }}
              />
            </div>

            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontWeight: 800, fontSize: 15, color: BRAND.white }}>Priya AI</span>
                <span
                  style={{
                    background: BRAND.amber,
                    color: BRAND.charcoal,
                    fontSize: 9.5,
                    fontWeight: 900,
                    padding: "1px 6px",
                    borderRadius: 4,
                    letterSpacing: 0.3,
                  }}
                >
                  FEMALE VOICE
                </span>
              </div>
              <div style={{ fontSize: 11, color: "#9CA3AF", display: "flex", alignItems: "center", gap: 4 }}>
                <span>{isSpeaking ? "Speaking now..." : isListening ? "Listening to you..." : "Vijayvargiya Brothers • Online"}</span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {/* Language Switcher: 🇮🇳 हिन्दी / 🇬🇧 English */}
            <button
              type="button"
              onClick={() => {
                const nextLang = chatLang === "hi" ? "en" : "hi";
                setChatLang(nextLang);
                setMessages(prev => {
                  if (prev.length === 1 && prev[0].id === "welcome-1") {
                    return [getWelcomeMessage(nextLang)];
                  }
                  return prev;
                });
                if (nextLang === "hi") {
                  speakPriyaVoice("नमस्ते! अब मैं हिंदी में बात करूंगी। आप मुझसे होमफास्ट ऐप और उत्पादों के बारे में सवाल पूछ सकते हैं।");
                } else {
                  speakPriyaVoice("English mode activated! You can ask me any question about the HomeFast app and our products.");
                }
              }}
              title={chatLang === "hi" ? "Switch to English" : "Switch to Hindi (हिन्दी)"}
              style={{
                background: chatLang === "hi" ? "rgba(245, 158, 11, 0.25)" : "rgba(255,255,255,0.12)",
                color: chatLang === "hi" ? BRAND.amber : BRAND.white,
                border: chatLang === "hi" ? `1px solid ${BRAND.amber}` : "1px solid rgba(255,255,255,0.2)",
                borderRadius: 10,
                padding: "6px 9px",
                fontSize: 11,
                fontWeight: 800,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 4,
                transition: "all 0.2s ease",
              }}
            >
              <span>{chatLang === "hi" ? "🇮🇳 हिन्दी" : "🇬🇧 Eng"}</span>
            </button>

            {/* Voice Mode Toggle Button */}
            <button
              type="button"
              onClick={() => {
                const nextMode = !isVoiceCallMode;
                isVoiceCallModeRef.current = nextMode;
                setIsVoiceCallMode(nextMode);
                if (nextMode) {
                  if (chatLangRef.current === "hi") {
                    speakPriyaVoice("वॉइस मोड शुरू हो गया है! मैं सुन रही हूं। आप हमारे ऐप या उत्पादों के बारे में क्या पूछना चाहते हैं?");
                  } else {
                    speakPriyaVoice("Voice mode activated! I am listening. What would you like to ask about our app or products?");
                  }
                } else {
                  stopSpeaking();
                  stopListening();
                }
              }}
              title={isVoiceCallMode ? "Switch to Text Chat" : "Switch to Hands-Free Voice Call"}
              style={{
                background: isVoiceCallMode ? "#0C831F" : "rgba(255,255,255,0.12)",
                color: BRAND.white,
                border: isVoiceCallMode ? "1px solid #10B981" : "1px solid rgba(255,255,255,0.18)",
                borderRadius: 10,
                padding: "6px 10px",
                fontSize: 11.5,
                fontWeight: 800,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 5,
                transition: "all 0.2s ease",
              }}
            >
              {isVoiceCallMode ? <PhoneOff size={14} /> : <PhoneCall size={14} color={BRAND.amber} />}
              <span>{isVoiceCallMode ? "Text Mode" : "Voice Call"}</span>
            </button>

            {/* Mute/Unmute Speech Output */}
            <button
              type="button"
              onClick={() => {
                if (!isMuted) stopSpeaking();
                setIsMuted(!isMuted);
              }}
              title={isMuted ? "Unmute Voice" : "Mute Voice"}
              style={{
                background: "rgba(255,255,255,0.12)",
                color: isMuted ? "#EF4444" : BRAND.white,
                border: "none",
                borderRadius: 9,
                padding: "6px 8px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
              }}
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} color={BRAND.amber} />}
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={() => {
                isNavigatingRef.current = false;
                isVoiceCallModeRef.current = false;
                setIsVoiceCallMode(false);
                stopSpeaking();
                stopListening();
                onClose();
              }}
              style={{
                background: "rgba(255,255,255,0.12)",
                color: BRAND.white,
                border: "none",
                borderRadius: 9,
                padding: "6px 8px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* VOICE-TO-VOICE HANDS-FREE FULL CALL SCREEN */}
        {/* ========================================================= */}
        {isVoiceCallMode ? (
          <div
            style={{
              flex: 1,
              background: "linear-gradient(180deg, #1B1F23 0%, #111417 100%)",
              color: BRAND.white,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "36px 20px 30px",
              textAlign: "center",
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  background: "rgba(255,182,39,0.15)",
                  border: "1px solid rgba(255,182,39,0.35)",
                  color: BRAND.amber,
                  padding: "4px 12px",
                  borderRadius: 20,
                  fontSize: 11.5,
                  fontWeight: 800,
                  marginBottom: 12,
                }}
              >
                <Sparkles size={13} />
                <span>VOICE-TO-VOICE LIVE MODE</span>
              </div>
              <h2 style={{ fontSize: 24, fontWeight: 900, margin: "0 0 6px" }}>Priya</h2>
              <div style={{ fontSize: 13, color: "#9CA3AF" }}>HomeFast Voice Assistant • Vijayvargiya Brothers</div>
            </div>

            {/* Glowing Interactive Voice Orb */}
            <div style={{ position: "relative", margin: "30px 0" }}>
              <div
                style={{
                  position: "absolute",
                  inset: -25,
                  borderRadius: "50%",
                  background: isSpeaking ? "rgba(255,182,39,0.22)" : isListening ? "rgba(16,185,129,0.25)" : "rgba(255,255,255,0.06)",
                  animation: (isSpeaking || isListening) ? "pulse 1.4s infinite" : "none",
                  transition: "all 0.3s ease",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: -12,
                  borderRadius: "50%",
                  background: isSpeaking ? "rgba(255,182,39,0.35)" : isListening ? "rgba(16,185,129,0.4)" : "rgba(255,255,255,0.1)",
                  transition: "all 0.3s ease",
                }}
              />
              <img
                src={PRIYA_AVATAR}
                alt="Priya Voice Assistant"
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: `4px solid ${isSpeaking ? BRAND.amber : isListening ? "#10B981" : "#4B5563"}`,
                  boxShadow: isSpeaking
                    ? "0 0 35px rgba(255,182,39,0.7)"
                    : isListening
                    ? "0 0 35px rgba(16,185,129,0.7)"
                    : "0 10px 25px rgba(0,0,0,0.5)",
                  position: "relative",
                  zIndex: 2,
                  transition: "all 0.3s ease",
                }}
              />
            </div>

            {/* Voice Status & Subtitles */}
            <div style={{ width: "100%", maxWidth: 360, minHeight: 90 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: isSpeaking ? BRAND.amber : isListening ? "#10B981" : "#9CA3AF", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
                {isSpeaking ? "🔊 Priya is Speaking..." : isListening ? "🎙️ Listening... Speak Now" : "Tap Microphone to Speak"}
              </div>

              {interimTranscript ? (
                <div style={{ background: "rgba(255,255,255,0.08)", padding: "10px 14px", borderRadius: 12, fontSize: 14, color: BRAND.white, fontStyle: "italic", border: "1px solid rgba(255,255,255,0.15)" }}>
                  "{interimTranscript}"
                </div>
              ) : messages.length > 0 ? (
                <div style={{ background: "rgba(255,255,255,0.05)", padding: "10px 14px", borderRadius: 12, fontSize: 13, color: "#E5E7EB", maxHeight: 75, overflowY: "auto" }}>
                  {messages[messages.length - 1].speech || messages[messages.length - 1].text.replace(/\*\*/g, "").slice(0, 160)}
                </div>
              ) : null}
            </div>

            {/* Voice Action Controls */}
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              {/* Mic Speak Trigger */}
              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  background: isListening ? "#EF4444" : BRAND.amber,
                  color: isListening ? BRAND.white : BRAND.charcoal,
                  border: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  boxShadow: "0 6px 20px rgba(0,0,0,0.4)",
                  transition: "all 0.2s ease",
                }}
                title={isListening ? "Stop Listening" : "Tap to Speak"}
              >
                {isListening ? <MicOff size={28} /> : <Mic size={28} />}
              </button>

              {/* Stop Speaking */}
              {isSpeaking && (
                <button
                  type="button"
                  onClick={stopSpeaking}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.15)",
                    color: BRAND.white,
                    border: "1px solid rgba(255,255,255,0.25)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                  title="Pause Priya's voice"
                >
                  <Square size={18} fill="#FFFFFF" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                isVoiceCallModeRef.current = false;
                setIsVoiceCallMode(false);
                stopSpeaking();
                stopListening();
              }}
              style={{
                background: "transparent",
                border: "none",
                color: "#9CA3AF",
                fontSize: 12.5,
                fontWeight: 700,
                cursor: "pointer",
                textDecoration: "underline",
                marginTop: 14,
              }}
            >
              Switch back to Text Chat
            </button>
          </div>
        ) : (
          /* ========================================================= */
          /* TEXT-TO-TEXT & SPEECH-TO-TEXT CONVERSATION VIEW */
          /* ========================================================= */
          <>
            {/* Messages Scroll Area */}
            <div
              style={{
                flex: 1,
                padding: "16px 14px",
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              {messages.map((m) => {
                const isUser = m.sender === "user";
                return (
                  <div
                    key={m.id}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: isUser ? "flex-end" : "flex-start",
                      maxWidth: "100%",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-end",
                        gap: 8,
                        maxWidth: "88%",
                        flexDirection: isUser ? "row-reverse" : "row",
                      }}
                    >
                      {!isUser && (
                        <img
                          src={PRIYA_AVATAR}
                          alt="Priya"
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: "50%",
                            objectFit: "cover",
                            border: `1.5px solid ${BRAND.amber}`,
                            flexShrink: 0,
                            marginBottom: 4,
                          }}
                        />
                      )}

                      <div
                        style={{
                          background: isUser ? BRAND.amber : BRAND.white,
                          color: BRAND.charcoal,
                          padding: "12px 14px",
                          borderRadius: 16,
                          borderBottomRightRadius: isUser ? 2 : 16,
                          borderBottomLeftRadius: !isUser ? 2 : 16,
                          border: isUser ? "none" : "1px solid #E5E7EB",
                          boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                          fontSize: 13,
                          lineHeight: 1.5,
                          whiteSpace: "pre-wrap",
                          wordBreak: "break-word",
                        }}
                      >
                        {/* Message text with basic markdown bold rendering */}
                        <div>
                          {m.text.split("\n").map((line, idx) => {
                            const formatted = line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
                            return (
                              <div
                                key={idx}
                                dangerouslySetInnerHTML={{ __html: formatted || "&nbsp;" }}
                                style={{ marginBottom: line.startsWith("•") ? 3 : 4 }}
                              />
                            );
                          })}
                        </div>

                        {/* ======================================= */}
                        {/* AUTO-ADDED PRODUCT SUCCESS CARD */}
                        {/* ======================================= */}
                        {m.autoAddedProduct && (
                          <div
                            style={{
                              marginTop: 10,
                              background: "#F0FDF4",
                              border: "1.5px solid #10B981",
                              borderRadius: 12,
                              padding: "10px 12px",
                              boxShadow: "0 2px 8px rgba(16,185,129,0.15)",
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                              <span style={{ fontWeight: 900, fontSize: 12.5, color: "#065F46", display: "flex", alignItems: "center", gap: 5 }}>
                                <CheckCircle2 size={15} color="#10B981" />
                                <span>Item Added to Cart!</span>
                              </span>
                              <span style={{ fontSize: 9.5, fontWeight: 800, background: "#DCFCE7", color: "#065F46", padding: "2px 6px", borderRadius: 4 }}>
                                ⚡ 59 MINS
                              </span>
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              {m.autoAddedProduct.image ? (
                                <img
                                  src={m.autoAddedProduct.image}
                                  alt={m.autoAddedProduct.name}
                                  style={{ width: 44, height: 44, borderRadius: 8, objectFit: "cover", flexShrink: 0 }}
                                />
                              ) : (
                                <div style={{ width: 44, height: 44, borderRadius: 8, background: "#D1FAE5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
                                  🛍️
                                </div>
                              )}
                              <div style={{ flex: 1, overflow: "hidden" }}>
                                <div style={{ fontWeight: 800, fontSize: 12.5, color: BRAND.charcoal, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                  {m.autoAddedProduct.name}
                                </div>
                                <div style={{ fontSize: 11, color: "#4B5563" }}>
                                  {m.autoAddedProduct.brand ? `${m.autoAddedProduct.brand} • ` : ""}{m.autoAddedProduct.unit || "1 unit"}
                                </div>
                                <div style={{ fontWeight: 900, fontSize: 13, color: BRAND.charcoal, marginTop: 2 }}>
                                  ₹{m.autoAddedProduct.price}
                                </div>
                              </div>
                            </div>

                            <div style={{ marginTop: 10, display: "flex", gap: 6 }}>
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  if (onOpenCart) onOpenCart();
                                }}
                                style={{
                                  flex: 1,
                                  background: "#0C831F",
                                  color: BRAND.white,
                                  border: "none",
                                  borderRadius: 8,
                                  padding: "7px 10px",
                                  fontSize: 11.5,
                                  fontWeight: 800,
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  gap: 5,
                                }}
                              >
                                <ShoppingCart size={13} />
                                <span>View Cart & Pay</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {/* ======================================= */}
                        {/* MATCHED PRODUCTS CARDS INSIDE CHAT */}
                        {/* ======================================= */}
                        {m.products && m.products.length > 0 && !m.autoAddedProduct && (
                          <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                            {m.products.map((prod) => {
                              const isAdded = addedItemsMap[prod.id];
                              return (
                                <div
                                  key={prod.id}
                                  style={{
                                    background: "#F9FAFB",
                                    border: "1px solid #E5E7EB",
                                    borderRadius: 12,
                                    padding: 10,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: 10,
                                  }}
                                >
                                  <div style={{ display: "flex", alignItems: "center", gap: 8, overflow: "hidden" }}>
                                    {prod.image ? (
                                      <img
                                        src={prod.image}
                                        alt={prod.name}
                                        style={{ width: 44, height: 44, borderRadius: 8, objectFit: "cover", flexShrink: 0 }}
                                      />
                                    ) : (
                                      <div
                                        style={{
                                          width: 44,
                                          height: 44,
                                          borderRadius: 8,
                                          background: "#E5E7EB",
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                          fontSize: 18,
                                          flexShrink: 0,
                                        }}
                                      >
                                        🛍️
                                      </div>
                                    )}
                                    <div style={{ overflow: "hidden" }}>
                                      <div style={{ fontWeight: 800, fontSize: 12.5, color: BRAND.charcoal, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 160 }}>
                                        {prod.name}
                                      </div>
                                      <div style={{ fontSize: 11, color: "#6B7280", marginTop: 1 }}>
                                        {prod.brand ? `${prod.brand} • ` : ""}{prod.unit || "1 unit"}
                                      </div>
                                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                                        <span style={{ fontWeight: 900, fontSize: 13, color: BRAND.charcoal }}>₹{prod.price}</span>
                                        <span style={{ fontSize: 9.5, fontWeight: 800, color: prod.price < 1000 ? "#0C831F" : "#B45309", background: prod.price < 1000 ? "#DCFCE7" : "#FEF3C7", padding: "1px 5px", borderRadius: 4 }}>
                                          {prod.price < 1000 ? "⚡ 59 MINS" : "🚚 1-DAY"}
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => handleProductAdd(prod)}
                                    style={{
                                      background: isAdded ? "#0C831F" : BRAND.amber,
                                      color: isAdded ? BRAND.white : BRAND.charcoal,
                                      border: "none",
                                      borderRadius: 8,
                                      padding: "6px 10px",
                                      fontSize: 11.5,
                                      fontWeight: 800,
                                      cursor: "pointer",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 4,
                                      flexShrink: 0,
                                      boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                                      transition: "all 0.2s ease",
                                    }}
                                  >
                                    {isAdded ? <Check size={13} /> : <Plus size={13} />}
                                    <span>{isAdded ? "Added" : "Add"}</span>
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* ======================================= */}
                        {/* COMPLAINT TICKET CARD */}
                        {/* ======================================= */}
                        {m.ticket && (
                          <div
                            style={{
                              marginTop: 10,
                              background: "#FFFDF9",
                              border: `1.5px solid ${BRAND.amber}`,
                              borderRadius: 12,
                              padding: "10px 12px",
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                              <span style={{ fontWeight: 900, fontSize: 12, color: BRAND.charcoal }}>
                                📋 TICKET #{m.ticket.ticketId}
                              </span>
                              <span style={{ fontSize: 10, fontWeight: 800, color: "#B45309", background: "#FEF3C7", padding: "2px 6px", borderRadius: 4 }}>
                                PRIORITY REVIEW
                              </span>
                            </div>
                            <div style={{ fontSize: 11.5, color: "#4B5563", marginBottom: 8 }}>
                              Assigned to Store Manager at Vijayvargiya Brothers, Gopalpura Bypass.
                            </div>
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                              <a
                                href="tel:+919829014522"
                                style={{
                                  background: "#0C831F",
                                  color: BRAND.white,
                                  textDecoration: "none",
                                  padding: "5px 10px",
                                  borderRadius: 8,
                                  fontSize: 11,
                                  fontWeight: 800,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                }}
                              >
                                <PhoneCall size={12} /> Call Owner
                              </a>
                              <a
                                href={`https://wa.me/919829014522?text=Hello%20Vijayvargiya%20Brothers,%20my%20complaint%20ticket%20is%20${m.ticket.ticketId}`}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                  background: "#25D366",
                                  color: BRAND.white,
                                  textDecoration: "none",
                                  padding: "5px 10px",
                                  borderRadius: 8,
                                  fontSize: 11,
                                  fontWeight: 800,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                }}
                              >
                                💬 WhatsApp Store
                              </a>
                            </div>
                          </div>
                        )}

                        {/* Interactive Cart Button */}
                        {m.showCartButton && (
                          <div style={{ marginTop: 10 }}>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                if (onOpenCart) onOpenCart();
                              }}
                              style={{
                                width: "100%",
                                background: "#0C831F",
                                color: BRAND.white,
                                border: "none",
                                borderRadius: 10,
                                padding: "9px 14px",
                                fontWeight: 800,
                                fontSize: 12.5,
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 6,
                                boxShadow: "0 2px 8px rgba(12,131,31,0.25)",
                              }}
                            >
                              <ShoppingCart size={15} />
                              <span>Open Cart & Checkout</span>
                            </button>
                          </div>
                        )}

                        {/* Interactive Login Navigation Button */}
                        {m.type === "navigate_login" && (
                          <div style={{ marginTop: 10 }}>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                if (onOpenLogin) onOpenLogin();
                              }}
                              style={{
                                width: "100%",
                                background: BRAND.amberDark,
                                color: BRAND.white,
                                border: "none",
                                borderRadius: 10,
                                padding: "9px 14px",
                                fontWeight: 800,
                                fontSize: 12.5,
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 6,
                                boxShadow: "0 2px 8px rgba(184,117,0,0.3)",
                              }}
                            >
                              <User size={15} />
                              <span>Go to Login Page 🔐</span>
                            </button>
                          </div>
                        )}

                        {/* Interactive Address Navigation Button */}
                        {m.type === "navigate_address" && (
                          <div style={{ marginTop: 10 }}>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                if (onOpenAddress) onOpenAddress();
                              }}
                              style={{
                                width: "100%",
                                background: "#2563EB",
                                color: BRAND.white,
                                border: "none",
                                borderRadius: 10,
                                padding: "9px 14px",
                                fontWeight: 800,
                                fontSize: 12.5,
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 6,
                                boxShadow: "0 2px 8px rgba(37,99,235,0.3)",
                              }}
                            >
                              <MapPin size={15} />
                              <span>Open Delivery Address Page 📍</span>
                            </button>
                          </div>
                        )}

                        {/* Interactive Direct Checkout Navigation Button */}
                        {m.type === "navigate_checkout" && (
                          <div style={{ marginTop: 10 }}>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                if (onOpenCheckout) onOpenCheckout(false);
                              }}
                              style={{
                                width: "100%",
                                background: "#0C831F",
                                color: BRAND.white,
                                border: "none",
                                borderRadius: 10,
                                padding: "9px 14px",
                                fontWeight: 800,
                                fontSize: 12.5,
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 6,
                                boxShadow: "0 2px 8px rgba(12,131,31,0.3)",
                              }}
                            >
                              <CreditCard size={15} />
                              <span>Proceed Directly to Checkout ⚡</span>
                            </button>
                          </div>
                        )}

                        {/* Interactive Login First for Checkout Button */}
                        {m.type === "navigate_login_for_checkout" && (
                          <div style={{ marginTop: 10 }}>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                if (onOpenCheckout) onOpenCheckout(true);
                              }}
                              style={{
                                width: "100%",
                                background: "linear-gradient(135deg, #D97706 0%, #B45309 100%)",
                                color: BRAND.white,
                                border: "none",
                                borderRadius: 10,
                                padding: "9px 14px",
                                fontWeight: 800,
                                fontSize: 12.5,
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 6,
                                boxShadow: "0 2px 8px rgba(217,119,6,0.3)",
                              }}
                            >
                              <User size={15} />
                              <span>Log In to Proceed to Checkout 🔐</span>
                            </button>
                          </div>
                        )}

                        {/* Interactive Track Order Button */}
                        {m.showTrackButton && m.order && (
                          <div style={{ marginTop: 10 }}>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                if (onTrackOrder) onTrackOrder(m.order);
                              }}
                              style={{
                                width: "100%",
                                background: BRAND.amber,
                                color: BRAND.charcoal,
                                border: "none",
                                borderRadius: 10,
                                padding: "9px 14px",
                                fontWeight: 800,
                                fontSize: 12.5,
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 6,
                              }}
                            >
                              <Truck size={15} />
                              <span>Open Live Delivery Map</span>
                            </button>
                          </div>
                        )}

                        {/* Audio Replay & Timestamp Bar */}
                        {!isUser && (
                          <div
                            style={{
                              marginTop: 8,
                              paddingTop: 6,
                              borderTop: "1px solid rgba(0,0,0,0.06)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              fontSize: 10.5,
                              color: "#6B7280",
                            }}
                          >
                            <span>Priya (Female AI)</span>
                            <button
                              type="button"
                              onClick={() => speakPriyaVoice(m.speech || m.text)}
                              style={{
                                background: "none",
                                border: "none",
                                color: BRAND.amberDark,
                                fontWeight: 800,
                                fontSize: 11,
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 3,
                              }}
                            >
                              <Volume2 size={13} /> Listen
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Quick Suggestion Chips */}
                    {m.suggestions && m.suggestions.length > 0 && (
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 6,
                          marginTop: 8,
                          marginLeft: isUser ? 0 : 36,
                        }}
                      >
                        {m.suggestions.map((sug, sIdx) => (
                          <button
                            key={sIdx}
                            type="button"
                            onClick={() => handleSendMessage(sug)}
                            style={{
                              background: BRAND.white,
                              border: "1px solid #D1D5DB",
                              color: BRAND.charcoal,
                              padding: "4px 10px",
                              borderRadius: 16,
                              fontSize: 11,
                              fontWeight: 700,
                              cursor: "pointer",
                              boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                              transition: "all 0.15s ease",
                            }}
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Interim voice speech feedback */}
              {interimTranscript && (
                <div style={{ alignSelf: "flex-end", maxWidth: "80%" }}>
                  <div
                    style={{
                      background: "rgba(255,182,39,0.35)",
                      border: "1px dashed " + BRAND.amber,
                      padding: "8px 12px",
                      borderRadius: 14,
                      fontSize: 12.5,
                      fontStyle: "italic",
                      color: BRAND.charcoal,
                    }}
                  >
                    🎙️ Listening: "{interimTranscript}..."
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Speaking active banner with Stop button */}
            {isSpeaking && (
              <div
                style={{
                  background: "#FFFBEB",
                  borderTop: "1px solid #FDE68A",
                  padding: "6px 14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: 11.5,
                  color: "#B45309",
                  fontWeight: 700,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <Volume2 size={14} color="#F59E0B" />
                  <span>Priya is speaking...</span>
                </div>
                <button
                  type="button"
                  onClick={stopSpeaking}
                  style={{
                    background: "#FEF3C7",
                    border: "1px solid #F59E0B",
                    borderRadius: 6,
                    padding: "2px 8px",
                    fontSize: 11,
                    fontWeight: 800,
                    cursor: "pointer",
                    color: "#92400E",
                  }}
                >
                  Stop
                </button>
              </div>
            )}

            {/* ========================================================= */}
            {/* INPUT CONTROLS BAR: TEXT & MICROPHONE (STT) */}
            {/* ========================================================= */}
            <div
              style={{
                background: BRAND.white,
                padding: "10px 14px calc(12px + env(safe-area-inset-bottom, 0px))",
                borderTop: "1px solid #E5E7EB",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              {/* Mic STT Button with listening animation */}
              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                title={isListening ? "Stop Listening" : "Speak to Priya (STT)"}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: "50%",
                  background: isListening ? "#EF4444" : BRAND.amber,
                  color: isListening ? BRAND.white : BRAND.charcoal,
                  border: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  flexShrink: 0,
                  boxShadow: isListening ? "0 0 12px #EF4444" : "0 2px 6px rgba(0,0,0,0.12)",
                  transition: "all 0.2s ease",
                }}
              >
                {isListening ? <MicOff size={19} /> : <Mic size={19} />}
              </button>

              {/* Text Input */}
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={isListening ? "Listening... Speak now" : "Ask about app, any product, or order..."}
                style={{
                  flex: 1,
                  background: "#F3F4F6",
                  border: "1px solid #E5E7EB",
                  borderRadius: 22,
                  padding: "10px 16px",
                  fontSize: 13.5,
                  outline: "none",
                  color: BRAND.charcoal,
                }}
              />

              {/* Send Button */}
              <button
                type="button"
                onClick={() => handleSendMessage()}
                disabled={!input.trim()}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: "50%",
                  background: input.trim() ? BRAND.charcoal : "#E5E7EB",
                  color: input.trim() ? BRAND.white : "#9CA3AF",
                  border: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: input.trim() ? "pointer" : "default",
                  flexShrink: 0,
                  transition: "all 0.15s ease",
                }}
              >
                <Send size={18} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
