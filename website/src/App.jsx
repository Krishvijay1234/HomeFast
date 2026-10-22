import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Camera,
  Hammer, Wrench, Ruler, PaintBucket, Paintbrush, Lock, Package, HardHat,
  Layers, Boxes, DoorOpen, ShowerHead, Droplets, Bath, Search, ShoppingCart,
  Plus, Minus, X, ChevronRight, ChevronLeft, Check, MapPin, Clock, Truck,
  Home as HomeIcon, Zap, ShieldCheck, ArrowLeft, Star, CircleDot, Grid3x3,
  Sparkles, Nut, Drill, LocateFixed, Crosshair, Wallet, ExternalLink, Trash2,
  RotateCcw, Receipt, CheckCircle2, Printer, Calendar, Share2, User, LogOut, Phone, Info, CreditCard, QrCode, Smartphone, ThumbsUp, MessageSquare, Award,
  Navigation, Compass, Maximize2, Minimize2, Play, Pause, Radio, Building2
} from "lucide-react";
import HorizontalAdsRunner from "./components/HorizontalAdsRunner.jsx";

const BRAND = {
  charcoal: "#1B1F23",
  charcoal2: "#262B30",
  concrete: "#EDEEEC",
  paper: "#F7F7F5",
  amber: "#FFB627",
  amberDark: "#B87500",
  plywood: "#C99B66",
  plywoodDark: "#7A5A34",
  steel: "#5B7C99",
  steelDark: "#2E4A5E",
  white: "#FFFFFF",
  danger: "#D8442F",
  success: "#2E7D4F",
};

const CATEGORY_META = {
  hardware: { label: "Hardware", accent: BRAND.amber, dark: BRAND.amberDark, icon: Hammer },
  sanitaryware: { label: "Sanitaryware", accent: BRAND.steel, dark: BRAND.steelDark, icon: ShowerHead },
  plywood: { label: "Plywood", accent: BRAND.plywood, dark: BRAND.plywoodDark, icon: Layers },
};

const PRODUCTS = [
  {
    id: "hw01",
    cat: "hardware",
    name: "Claw Hammer 500g",
    brand: "Stanley MaxSteel",
    unit: "1 pc (500g)",
    price: 249,
    mrp: 320,
    rating: 4.8,
    reviews: 1840,
    icon: Hammer,
    tag: "Bestseller",
    image: "/images/claw_hammer.jpg",
    description: "Professional-grade 500g claw hammer forged from high-carbon steel with an anti-vibration ergonomic fiberglass handle designed for heavy-duty carpentry and framing.",
    features: [
      "Drop-forged, heat-treated high-carbon steel head for ultimate striking durability",
      "Shock-absorbing ribbed fiberglass handle minimizes arm fatigue and vibration",
      "Precision curved claw provides high leverage for effortless nail extraction",
      "Epoxy-bonded head assembly ensures the hammer head never loosens or detaches"
    ],
    specs: {
      "Brand": "Stanley",
      "Head Weight": "500 grams (16 oz)",
      "Head Material": "Drop-Forged High Carbon Steel",
      "Handle Material": "Reinforced Fiberglass + Non-Slip Rubber Grip",
      "Claw Type": "Curved Nail Puller Claw",
      "Warranty": "1 Year Manufacturer Warranty"
    },
    application: "Framing, cabinet making, general woodwork, and demolition."
  },
  {
    id: "hw02",
    cat: "hardware",
    name: "Screwdriver Set (6 pc)",
    brand: "Taparia Professional",
    unit: "1 set (6 drivers)",
    price: 399,
    mrp: 480,
    rating: 4.7,
    reviews: 2150,
    icon: Wrench,
    image: "/images/screwdriver_set.jpg",
    description: "Heavy-duty 6-piece magnetic tip screwdriver set containing slotted and Phillips drivers crafted from hardened chrome vanadium steel for maximum torque.",
    features: [
      "Precision-machined black oxide magnetic tips hold screws securely during alignment",
      "Hardened Chrome Vanadium (Cr-V) steel blades resist stripping and twisting",
      "Ergonomic fluted acetate handles offer comfortable high-torque gripping",
      "Oil and chemical resistant construction built for daily workshop use"
    ],
    specs: {
      "Brand": "Taparia",
      "Material": "Chrome Vanadium (Cr-V) Steel",
      "Sizes Included": "PH1x75mm, PH2x100mm, PH2x150mm, SL4x75mm, SL5x100mm, SL6x150mm",
      "Handle Type": "High-Impact Cellulose Acetate Grip",
      "Magnetic Tips": "Yes (Black Oxide Coated)",
      "Warranty": "6 Months Manufacturer Warranty"
    },
    application: "Electrical appliances, furniture assembly, automotive maintenance, and plumbing."
  },
  {
    id: "hw03",
    cat: "hardware",
    name: "Cordless Drill Machine",
    brand: "Bosch Professional GSB",
    unit: "1 complete kit",
    price: 2899,
    mrp: 3499,
    rating: 4.9,
    reviews: 3420,
    icon: Drill,
    tag: "Bestseller",
    image: "/images/cordless_drill.jpg",
    description: "12V Li-Ion brushless cordless impact drill and driver featuring 2-speed gearbox, 20+1 torque clutch settings, and built-in LED illumination.",
    features: [
      "High-efficiency brushless motor delivers 30% longer runtime and extended tool life",
      "2-speed planetary gearbox (0-400 / 0-1,500 RPM) for precise drilling and screwdriving",
      "10mm keyless auto-lock chuck enables quick one-handed bit changes",
      "Electronic Cell Protection (ECP) guards battery against overload, overheating, and deep discharge"
    ],
    specs: {
      "Brand": "Bosch",
      "Voltage": "12 Volts Max",
      "Max Torque": "30 Nm (Hard) / 14 Nm (Soft)",
      "Chuck Size": "10 mm Keyless Auto-Lock",
      "Battery Pack": "2x 2.0Ah Li-Ion + Fast Charger Included",
      "Warranty": "1 Year Bosch Official Warranty"
    },
    application: "Drilling in wood, metal, masonry walls, and fast furniture assembly."
  },
  {
    id: "hw04",
    cat: "hardware",
    name: "Measuring Tape 5m",
    brand: "Freemans Dura-Steel",
    unit: "1 pc (5m / 16ft)",
    price: 149,
    mrp: 199,
    rating: 4.6,
    reviews: 980,
    icon: Ruler,
    image: "/images/measuring_tape.jpg",
    description: "5-meter precision measuring tape with nylon-coated anti-abrasion steel blade and shock-absorbing rubberized ABS protective casing.",
    features: [
      "Nylon polymer armor coated blade resists wear, abrasion, and bending up to 2.2m standout",
      "Dual-sided metric and imperial markings for effortless readability at any angle",
      "True-zero dynamic magnetic hook for exact internal and external dimension measurements",
      "Ergonomic slide auto-lock mechanism and integrated stainless steel belt clip"
    ],
    specs: {
      "Brand": "Freemans",
      "Length": "5 Metres (16 Feet)",
      "Blade Width": "19 mm",
      "Accuracy": "Class II EEC Certified",
      "Case": "Shock-Absorbing Rubberized ABS",
      "Warranty": "6 Months Replacement Warranty"
    },
    application: "Civil construction, interior carpentry, tile layout, and architectural surveying."
  },
  {
    id: "hw05",
    cat: "hardware",
    name: "Safety Helmet",
    brand: "Karam Safety Sentinel",
    unit: "1 pc",
    price: 299,
    mrp: 349,
    rating: 4.8,
    reviews: 820,
    icon: HardHat,
    image: "/images/safety_helmet.jpg",
    description: "ISI-certified industrial safety helmet molded from high-impact virgin polymer with a 6-point textile suspension harness for superior head protection.",
    features: [
      "High-density polyethylene (HDPE) shell provides high impact and penetration resistance",
      "6-point textile suspension cradle disperses shock evenly across the skull",
      "Slip-ratchet headband adjust mechanism allows custom snug fit (54cm to 62cm)",
      "Built-in plush sweatband absorbs perspiration on hot construction job sites"
    ],
    specs: {
      "Brand": "Karam",
      "Standard": "IS:2925 & EN 397 Certified",
      "Material": "Virgin High-Density Polyethylene (HDPE)",
      "Harness": "6-Point Textile with Ratchet Adjustment",
      "Weight": "380 grams",
      "Warranty": "1 Year Safety Guarantee"
    },
    application: "Construction job sites, heavy fabrication yards, warehouse operations, and civil works."
  },
  {
    id: "hw06",
    cat: "hardware",
    name: "Cement OPC 43 Grade",
    brand: "UltraTech Premium",
    unit: "50 kg bag",
    price: 389,
    mrp: 420,
    rating: 4.9,
    reviews: 4100,
    icon: Package,
    tag: "Heavy item",
    image: "/images/cement_bag.jpg",
    description: "Ordinary Portland Cement 43 Grade delivering superior compressive strength and optimal setting time for structural casting and masonry.",
    features: [
      "Guaranteed minimum 28-day compressive strength exceeding 43 MPa (MegaPascals)",
      "Low heat of hydration minimizes micro-shrinkage cracks in concrete slabs and columns",
      "Finely ground clinker ensures smooth workability and superior plaster finish",
      "Tamper-evident, moisture-resistant sealed HDPE packaging"
    ],
    specs: {
      "Brand": "UltraTech",
      "Grade": "OPC 43 Grade (IS 8112)",
      "Weight": "50 kg Sealed HDPE Bag",
      "Initial Setting Time": "30 minutes minimum",
      "Final Setting Time": "600 minutes maximum",
      "Warranty": "Fresh Stock Guarantee (Mfd within 15 days)"
    },
    application: "Reinforced cement concrete (RCC) columns, beams, roofing slabs, brick masonry, and plastering."
  },
  {
    id: "hw07",
    cat: "hardware",
    name: "PVC Pipe 2 inch",
    brand: "Astral Poly Technik",
    unit: "3 metre length",
    price: 219,
    mrp: 260,
    rating: 4.7,
    reviews: 1120,
    icon: Package,
    image: "/images/pvc_pipe.jpg",
    description: "Heavy-duty Class 3 rigid PVC plumbing pipe designed for pressurized potable water distribution and greywater drainage lines.",
    features: [
      "100% virgin lead-free unplasticized PVC (uPVC) formulation safe for drinking water",
      "Smooth glass-like inner bore prevents scale build-up and ensures high flow rates",
      "High tensile and impact resistance prevents cracking under external soil pressure",
      "UV-stabilized composition suitable for both indoor concealed and outdoor piping"
    ],
    specs: {
      "Brand": "Astral",
      "Diameter": "2 Inch (50 mm)",
      "Length": "3 Metres (10 Feet)",
      "Pressure Rating": "Class 3 (6 kg/cm²)",
      "Standard": "IS:4985 Certified",
      "Warranty": "10 Years Manufacturer Guarantee"
    },
    application: "Household plumbing, borewell connections, rainwater harvesting, and drainage."
  },
  {
    id: "hw08",
    cat: "hardware",
    name: "Door Hinges Pack",
    brand: "Godrej Architectural",
    unit: "pack of 4 hinges",
    price: 179,
    mrp: 220,
    rating: 4.8,
    reviews: 750,
    icon: DoorOpen,
    image: "/images/door_hinges.jpg",
    description: "Pack of 4 stainless steel SS-304 butt hinges equipped with dual ball bearings for frictionless, silent door movement.",
    features: [
      "SS-304 corrosion-proof grade ensures zero rust even in humid coastal areas",
      "Dual precision ball bearings eliminate door sagging and irritating squeaks",
      "Beveled countersunk holes with matching stainless steel screws included",
      "Supports heavy door weights up to 60 kg per pair effortlessly"
    ],
    specs: {
      "Brand": "Godrej",
      "Material": "SS-304 Stainless Steel",
      "Size": "4 Inch x 3 Inch (100mm x 75mm)",
      "Thickness": "2.5 mm Heavy Duty",
      "Finish": "Satin Brushed Nickel",
      "Warranty": "5 Years Anti-Corrosion Guarantee"
    },
    application: "Main entrance doors, flush doors, plywood bedroom doors, and window shutters."
  },
  {
    id: "hw09",
    cat: "hardware",
    name: "Brass Padlock 50mm",
    brand: "Harrison Security",
    unit: "1 pc (with 3 keys)",
    price: 229,
    mrp: 270,
    rating: 4.8,
    reviews: 1340,
    icon: Lock,
    image: "/images/brass_padlock.jpg",
    description: "Heavy solid brass padlock featuring a hardened boron steel shackle and 6-pin anti-pick brass tumbler mechanism for maximum security.",
    features: [
      "Solid extruded forged brass body resists cutting, hammer strikes, and corrosion",
      "Hardened boron alloy steel shackle withstands hacksaws and bolt-cutters",
      "Dual stainless steel ball bearing locking system guards against prying",
      "Includes 3 precision computerized dimple keys with unique keyways"
    ],
    specs: {
      "Brand": "Harrison",
      "Body Width": "50 mm",
      "Body Material": "Solid Extruded Forged Brass",
      "Shackle": "Hardened Boron Steel (9.5mm dia)",
      "Keys": "3 Precision Computerized Keys",
      "Warranty": "2 Years Security Warranty"
    },
    application: "Main gates, commercial shutters, warehouse roll-up doors, and locker rooms."
  },
  {
    id: "hw10",
    cat: "hardware",
    name: "Assorted Nails Box",
    brand: "Stanley Hardware",
    unit: "1 kg assortment",
    price: 159,
    mrp: 190,
    rating: 4.6,
    reviews: 640,
    icon: Nut,
    image: "/images/nails_box.jpg",
    description: "1 kg assortment box of electro-galvanized high-tensile steel wire nails in popular carpentry sizes from 1 inch to 3 inches.",
    features: [
      "Electro-galvanized zinc coating prevents rust, timber staining, and oxidation",
      "Diamond piercing points penetrate hardwoods without splitting grain",
      "Checkered textured heads prevent hammer slippage during striking",
      "Supplied in a sturdy divided storage box with snap-tight lid"
    ],
    specs: {
      "Brand": "Stanley",
      "Weight": "1.0 kg Net",
      "Material": "Cold-Drawn High-Tensile Steel",
      "Coating": "Zinc Electro-Galvanized",
      "Sizes Included": "1 Inch, 1.5 Inch, 2 Inch, 2.5 Inch, 3 Inch Wire Nails",
      "Warranty": "Quality Assured"
    },
    application: "Carpentry framing, baseboard installation, furniture fabrication, and masonry fixing."
  },
  {
    id: "hw11",
    cat: "hardware",
    name: "Paint Brush Set",
    brand: "Asian Paints TruCare",
    unit: "set of 4 brushes",
    price: 189,
    mrp: 230,
    rating: 4.7,
    reviews: 890,
    icon: Paintbrush,
    image: "/images/paint_brushes.jpg",
    description: "Set of 4 professional paint brushes with synthetic polyester bristles and lacquered wooden handles for smooth, streak-free paint application.",
    features: [
      "Tapered synthetic filaments provide razor-sharp cut-in lines along walls and ceilings",
      "Superior paint pick-up and release without dripping or bristle marks",
      "Seamless stainless steel ferrule with epoxy lock prevents bristle shedding",
      "Compatible with water-based emulsions, enamel paints, varnishes, and primers"
    ],
    specs: {
      "Brand": "Asian Paints",
      "Sizes Included": "1 Inch, 1.5 Inch, 2 Inch, 3 Inch Brushes",
      "Bristles": "Solid Round Tapered Synthetic Filaments",
      "Handle": "Lacquered Natural Hardwood",
      "Ferrule": "Stainless Steel Seamless",
      "Warranty": "100% Shed-Free Guarantee"
    },
    application: "Interior wall emulsion, exterior weather coats, enamel trim, wood stains, and varnishes."
  },
  {
    id: "hw12",
    cat: "hardware",
    name: "Wall Putty",
    brand: "Birla White Polymer",
    unit: "5 kg pack",
    price: 349,
    mrp: 399,
    rating: 4.9,
    reviews: 3200,
    icon: PaintBucket,
    image: "/images/wall_putty.jpg",
    description: "White cement-based polymer modified wall putty that levels wall undulations and creates a silky smooth, water-resistant base for paint.",
    features: [
      "Exceptional adhesion strength bonds tightly with plastered masonry surfaces",
      "Water-resistant barrier prevents moisture seepage and paint peeling/flaking",
      "Fills micro-pores and hairline cracks for mirror-like smooth finish",
      "Reduces paint consumption by up to 25% by preventing substrate absorption"
    ],
    specs: {
      "Brand": "Birla White",
      "Weight": "5 kg Sealed Pack",
      "Base": "White Portland Cement + Polymers",
      "Coverage": "16 to 20 sq.ft per kg (in 2 coats)",
      "Pot Life": "2 to 2.5 hours after mixing",
      "Warranty": "Fresh Stock Guarantee"
    },
    application: "Interior and exterior cement plastered walls, concrete ceilings, and gypsum boards before painting."
  },

  {
    id: "sw01",
    cat: "sanitaryware",
    name: "Ceramic Wash Basin",
    brand: "Cera Sanitaryware",
    unit: "1 pc tabletop",
    price: 1899,
    mrp: 2400,
    rating: 4.8,
    reviews: 1490,
    icon: Droplets,
    tag: "Bestseller",
    image: "/images/wash_basin.jpg",
    description: "Table-top oval counter wash basin crafted from high-grade vitreous china ceramic with nano anti-bacterial glaze and deep splash-proof bowl.",
    features: [
      "Nano-glaze non-porous ceramic surface repels water stains, dirt, and bacteria",
      "Deep contoured bowl geometry prevents splashing even under high water pressure",
      "Pre-drilled standard faucet hole and pop-up waste cutout for quick plumbing",
      "Fired at 1200°C for exceptional resistance to scratches, chips, and thermal shock"
    ],
    specs: {
      "Brand": "Cera",
      "Mounting": "Countertop / Tabletop Mount",
      "Dimensions": "480mm x 370mm x 135mm",
      "Material": "Vitreous China Glazed Ceramic",
      "Color": "Alpine High-Gloss White",
      "Warranty": "10 Years Ceramic Glaze Warranty"
    },
    application: "Modern master bathrooms, powder rooms, vanity counters, and dining handwash areas."
  },
  {
    id: "sw02",
    cat: "sanitaryware",
    name: "Western Toilet Commode",
    brand: "Hindware Italian Collection",
    unit: "1 pc complete set",
    price: 4499,
    mrp: 5600,
    rating: 4.9,
    reviews: 2100,
    icon: CircleDot,
    tag: "Heavy item",
    image: "/images/toilet_commode.jpg",
    description: "One-piece floor-mounted Western commode featuring dual siphon 360° tornado flush and soft-closing UF hydraulic seat cover.",
    features: [
      "360-degree dual rimless jet flush scours the entire bowl with minimal water usage",
      "Soft-close hydraulic seat eliminates slamming noises and prevents finger pinching",
      "Anti-microbial glazed ceramic repels stains, scale, and bad odors",
      "Comfort-height ergonomic seating designed for natural posture and easy cleaning"
    ],
    specs: {
      "Brand": "Hindware",
      "Design": "One-Piece S-Trap 300mm Floor Mount",
      "Dimensions": "650mm x 370mm x 720mm",
      "Flush Type": "Dual Siphon 3/6 Litre Water-Saving Flush",
      "Seat Cover": "Soft-Close Hydraulic UF Cover Included",
      "Warranty": "10 Years Manufacturer Warranty on Ceramic"
    },
    application: "Residential homes, guest bathrooms, executive suites, and boutique hotels."
  },
  {
    id: "sw03",
    cat: "sanitaryware",
    name: "Bathroom Basin Faucet",
    brand: "Jaquar Continental Prime",
    unit: "1 pc with braided pipes",
    price: 899,
    mrp: 1100,
    rating: 4.8,
    reviews: 2870,
    icon: Droplets,
    image: "/images/basin_faucet.jpg",
    description: "Single-lever basin mixer faucet forged from virgin brass with mirror-finish chrome plating and smooth ceramic disc cartridge.",
    features: [
      "Heavy solid brass construction withstands water pressure surges up to 10 bar",
      "German Neoperl honeycomb aerator infuses air for a soft, splash-free stream",
      "Tested for over 500,000 operation cycles for guaranteed leak-free performance",
      "Multi-layer nickel-chrome electroplating maintains mirror shine without tarnishing"
    ],
    specs: {
      "Brand": "Jaquar",
      "Material": "Solid Virgin Brass Ingots",
      "Plating": "Multi-Layer Nickel (10µm) + Chrome (0.3µm)",
      "Cartridge": "Ceramic Disc Quarter-Turn Cartridge",
      "Included": "2x SS-304 Braided Inlet Connection Pipes (450mm)",
      "Warranty": "10 Years Jaquar On-Site Warranty"
    },
    application: "Washbasin vanity setups, granite countertops, and residential restrooms."
  },
  {
    id: "sw04",
    cat: "sanitaryware",
    name: "Overhead Shower Head",
    brand: "Kohler Rain Duet",
    unit: "1 pc shower head",
    price: 649,
    mrp: 799,
    rating: 4.8,
    reviews: 1630,
    icon: ShowerHead,
    image: "/images/shower_head.jpg",
    description: "8-inch square overhead rain shower head with air-induction technology and easy rub-clean silicone anti-clog nozzles.",
    features: [
      "Air-injection technology infuses air into water droplets for a rich, luxurious downpour",
      "100+ rub-clean flexible silicone nozzles allow calcium and scale removal in seconds",
      "360-degree solid brass swivel ball joint allows customized spray angling",
      "Sleek ultra-thin 2mm stainless steel profile creates a modern luxury aesthetic"
    ],
    specs: {
      "Brand": "Kohler",
      "Size": "8 Inch x 8 Inch (200mm x 200mm)",
      "Material": "Grade 304 Stainless Steel + Mirror Chrome",
      "Joint": "360° Solid Brass Swivel Ball Joint (1/2 Inch BSP thread)",
      "Nozzles": "Anti-Clog Medical Grade Silicone",
      "Warranty": "5 Years Manufacturer Warranty"
    },
    application: "Master shower enclosures, modern bathroom walk-ins, and luxury suites."
  },
  {
    id: "sw05",
    cat: "sanitaryware",
    name: "Stainless Kitchen Sink",
    brand: "Franke Bell Luxury",
    unit: "1 pc single bowl",
    price: 2499,
    mrp: 3200,
    rating: 4.9,
    reviews: 1950,
    icon: Droplets,
    image: "/images/kitchen_sink.jpg",
    description: "Handmade single-bowl kitchen sink fabricated from food-grade AISI 304 18/10 stainless steel with sound-deadening rubber pads.",
    features: [
      "Extra-deep 10-inch bowl accommodates large Indian kadhais, pressure cookers, and woks",
      "Precision R10 rounded inside corners for effortless sponge cleaning without trapped grime",
      "Heavy sound-deadening rubber underpads absorb clattering noise of utensils and water",
      "Channeled grooved bottom slope ensures instantaneous and complete water drainage"
    ],
    specs: {
      "Brand": "Franke",
      "Bowl Dimensions": "24 Inch x 18 Inch x 10 Inch Deep",
      "Material": "AISI 304 (18/10) Food-Grade Stainless Steel",
      "Thickness": "1.2 mm Heavy Gauge",
      "Includes": "Heavy-Duty Waste Coupling Basket & S-Trap Pipe",
      "Warranty": "25 Years Stainless Steel Warranty"
    },
    application: "Modular kitchen counters, utility washrooms, and open pantry islands."
  },
  {
    id: "sw06",
    cat: "sanitaryware",
    name: "Health Faucet Set",
    brand: "Jaquar Kubix Prime",
    unit: "1 gun + 1.2m hose + hook",
    price: 499,
    mrp: 650,
    rating: 4.8,
    reviews: 3100,
    icon: Droplets,
    image: "/images/health_faucet.jpg",
    description: "Ergonomic ABS health faucet jet spray kit including 1.2m anti-twist flexible braided hose pipe and wall mounting bracket.",
    features: [
      "Ergonomic thumb trigger with responsive pressure modulation",
      "EPDM inner tube wrapped in SS-304 flexible armor prevents bursting under high water pressure",
      "Anti-twist brass cone nuts prevent hose tangling during daily usage",
      "Precision jet nozzles deliver an invigorating, hygienic cleaning spray"
    ],
    specs: {
      "Brand": "Jaquar",
      "Gun Body": "High-Impact Virgin ABS with Chrome Plating",
      "Hose Length": "1.2 Metres (SS-304 Interlocked Hose)",
      "Max Pressure": "Tested up to 10 Bar",
      "Included": "Spray Gun, 1.2m Hose, Wall Bracket & Screws",
      "Warranty": "3 Years Jaquar Warranty"
    },
    application: "Beside Western commodes, bidet installations, and hygiene wash corners."
  },
  {
    id: "sw07",
    cat: "sanitaryware",
    name: "Brass Angle Valve",
    brand: "Parryware Core",
    unit: "1 pc with flange",
    price: 349,
    mrp: 420,
    rating: 4.7,
    reviews: 1280,
    icon: Droplets,
    image: "/images/angle_valve.jpg",
    description: "Quarter-turn solid brass angle stop cock valve with chrome wall flange for geysers, toilet cisterns, and wash basins.",
    features: [
      "100% leak-proof ceramic disc mechanism opens and closes with a quick 90-degree twist",
      "Heavy solid brass body resists dezincification and internal calcification",
      "Withstands high-temperature hot water outflow from water heaters and geysers",
      "Mirror-polished chrome finish blends seamlessly with designer wall tiles"
    ],
    specs: {
      "Brand": "Parryware",
      "Material": "Forged Extruded CW617N Solid Brass",
      "Cartridge": "Ceramic Disc Quarter-Turn Cartridge",
      "Threads": "Standard 1/2 Inch Male BSP Threads",
      "Working Temp": "Up to 90°C (Suitable for Geysers)",
      "Warranty": "7 Years Leak-Free Warranty"
    },
    application: "Water heater/geyser inlets, health faucets, toilet flush cisterns, and basin mixers."
  },
  {
    id: "sw08",
    cat: "sanitaryware",
    name: "Bathroom Mirror 18x24",
    brand: "Saint-Gobain SGG Miralite",
    unit: "1 pc beveled mirror",
    price: 599,
    mrp: 750,
    rating: 4.8,
    reviews: 850,
    icon: Sparkles,
    image: "/images/bathroom_mirror.jpg",
    description: "18x24 inch frameless beveled edge bathroom vanity mirror made with 5mm Saint-Gobain distortion-free silver float glass.",
    features: [
      "Saint-Gobain float glass guarantees 100% distortion-free, crystal-clear reflection",
      "Copper-free silver backing prevents black edge formation and bathroom humidity clouding",
      "Polished beveled edges add an elegant framed illusion without bulky borders",
      "Pre-installed heavy-duty hanging brackets for secure wall installation"
    ],
    specs: {
      "Brand": "Saint-Gobain",
      "Dimensions": "18 Inch x 24 Inch (450mm x 600mm)",
      "Thickness": "5 mm Premium Float Glass",
      "Edge Work": "1 Inch Precision Diamond-Polished Bevel Edge",
      "Backing": "Lead-Free & Copper-Free Multi-Layer Anti-Corrosion Silver",
      "Warranty": "5 Years Silvering Guarantee"
    },
    application: "Bathroom vanities, powder rooms, hallway dressers, and bedroom makeup tables."
  },
  {
    id: "sw09",
    cat: "sanitaryware",
    name: "Liquid Soap Dispenser",
    brand: "Kohler Style",
    unit: "1 pc countertop",
    price: 399,
    mrp: 499,
    rating: 4.6,
    reviews: 910,
    icon: Droplets,
    image: "/images/soap_dispenser.jpg",
    description: "Countertop refillable liquid soap and lotion dispenser with frosted glass reservoir and rust-proof matte chrome pump.",
    features: [
      "Clog-free pump mechanism smoothly dispenses liquid handwash, sanitizer, or dish soap",
      "Heavy weighted glass base prevents tipping over when pressed with one hand",
      "Wide mouth opening allows fast refilling without funnels or spills",
      "Frosted glass aesthetic complements any marble or quartz countertop"
    ],
    specs: {
      "Brand": "Kohler Style",
      "Capacity": "350 ml Reservoir",
      "Bottle Material": "Heavy Frosted Tempered Glass",
      "Pump Material": "Corrosion-Proof ABS Pump with Stainless Steel Spring",
      "Dispense Volume": "1.5 ml per pump stroke",
      "Warranty": "1 Year Pump Warranty"
    },
    application: "Bathroom vanity countertops, kitchen sink decks, and executive washbasins."
  },
  {
    id: "sw10",
    cat: "sanitaryware",
    name: "Acrylic Bathtub",
    brand: "Hindware Oasis",
    unit: "1 pc freestanding tub",
    price: 18999,
    mrp: 24000,
    rating: 4.9,
    reviews: 420,
    icon: Bath,
    tag: "Heavy item",
    image: "/images/bathtub.jpg",
    description: "Freestanding ergonomic soaking bathtub molded from sanitary-grade Lucite acrylic reinforced with multilayer fiberglass.",
    features: [
      "Ergonomic lumbar contoured curve supports spine for deep relaxation",
      "Multi-layer fiberglass and resin insulation keeps bath water warmer for longer",
      "Seamless non-porous acrylic surface resists stains, fading, and yellowing",
      "Adjustable concealed leveling feet ensure rock-solid stability on uneven floor tiles"
    ],
    specs: {
      "Brand": "Hindware",
      "Dimensions": "5.5 Feet (1670mm x 760mm x 580mm)",
      "Capacity": "220 Litres",
      "Material": "Sanitary Grade Lucite Acrylic + Fiberglass Reinforcement",
      "Includes": "Center Pop-Up Chrome Waste & Flexible Drain Hose",
      "Warranty": "5 Years Structural Shell Warranty"
    },
    application: "Master bathroom luxury renovations, spa suites, and private villas."
  },
  {
    id: "sw11",
    cat: "sanitaryware",
    name: "Rain Shower Panel",
    brand: "Jaquar Tower Luxe",
    unit: "1 pc shower tower",
    price: 6999,
    mrp: 8800,
    rating: 4.9,
    reviews: 780,
    icon: ShowerHead,
    tag: "Bestseller",
    image: "/images/shower_panel.jpg",
    description: "All-in-one luxury multi-function stainless steel shower panel with overhead rain cascade, 3 body massage jets, and handheld wand.",
    features: [
      "Thermostatic temperature mixing valve prevents sudden accidental scalding",
      "Hydro-powered LED temperature display runs on water flow without any electrical wiring",
      "3 adjustable pulsating body massage jets relieve back and muscle fatigue",
      "Anti-fingerprint brushed finish resists water marks and calcium deposits"
    ],
    specs: {
      "Brand": "Jaquar",
      "Dimensions": "1400mm Height x 200mm Width",
      "Material": "SS-304 Brushed Stainless Steel with Nano-Coating",
      "Functions": "Overhead Rain, Waterfall Cascade, 3 Body Jets, Hand Shower, Spout",
      "Diverter": "4-Way Brass Ceramic Core Multi-Function Diverter",
      "Warranty": "5 Years Comprehensive Warranty"
    },
    application: "Master shower enclosures, penthouses, and wellness home spas."
  },
  {
    id: "sw12",
    cat: "sanitaryware",
    name: "PVC Flush Tank",
    brand: "Commander Cistern",
    unit: "1 pc with fitting kit",
    price: 549,
    mrp: 680,
    rating: 4.7,
    reviews: 1890,
    icon: Droplets,
    image: "/images/flush_tank.jpg",
    description: "Dual-flush 10-liter low-level slim cistern tank molded from virgin polypropylene with water-saving ball valve mechanism.",
    features: [
      "Dual flush push buttons save up to 15,000 liters of water annually per household",
      "Silent water-refill inlet valve fills cistern in under 60 seconds without noisy hissing",
      "Slimline 135mm profile fits comfortably behind doors and in compact toilet cubicles",
      "UV-stabilized virgin polymer resists yellowing and cracking over time"
    ],
    specs: {
      "Brand": "Commander",
      "Capacity": "10 Litres Maximum Flush Volume",
      "Material": "Virgin High-Impact Polypropylene (PP)",
      "Mechanism": "Dual Flush (3L Eco / 6-10L Full)",
      "Included": "PVC Flush Bend Pipe, Wall Bracket & Rubber Gaskets",
      "Warranty": "3 Years Mechanism Warranty"
    },
    application: "Indian squatting pans (Orissa pan) and floor-mounted European Western commodes."
  },

  {
    id: "ply01",
    cat: "plywood",
    name: "19mm Waterproof Plywood",
    brand: "CenturyPly Club Prime",
    unit: "8ft x 4ft sheet",
    price: 2499,
    mrp: 2950,
    rating: 4.9,
    reviews: 2450,
    icon: Layers,
    tag: "Bestseller",
    image: "/images/waterproof_plywood.jpg",
    description: "BWP (Boiling Water Proof) Grade IS:710 certified plywood bonded with fortified phenol formaldehyde resin, borer and termite proof.",
    features: [
      "Boiling Water Proof (withstands 72-hour continuous boiling water test without delamination)",
      "ViroKill and GLP (Glue Line Protection) technology kills 99.9% viruses and termites",
      "Pre-calibrated uniform thickness ensures zero waviness for laminate/veneer pressing",
      "High density and screw holding capacity for heavy kitchen cabinets and hinges"
    ],
    specs: {
      "Brand": "CenturyPly",
      "Thickness": "19 mm",
      "Dimensions": "8 Feet x 4 Feet (2440mm x 1220mm)",
      "Grade": "BWP Marine Grade (IS:710)",
      "Resin": "100% Fortified Phenol Formaldehyde (PF)",
      "Core Timber": "Selected Seasoned Hardwood",
      "Warranty": "25 Years Borer & Termite Guarantee"
    },
    application: "Modular kitchen cabinets, bathroom vanity carcases, wardrobes, and exterior door frames."
  },
  {
    id: "ply02",
    cat: "plywood",
    name: "12mm Plywood Sheet",
    brand: "Greenply Ecotec MR",
    unit: "8ft x 4ft sheet",
    price: 1699,
    mrp: 1999,
    rating: 4.7,
    reviews: 1820,
    icon: Layers,
    image: "/images/plywood_sheet_12mm.jpg",
    description: "Commercial Moisture Resistant (MR) Grade IS:303 plywood sheet manufactured from 100% seasoned hardwood veneers.",
    features: [
      "Vacuum pressure treated with proprietary chemical preservatives against borer attack",
      "Uniform veneer layer composition prevents warping, twisting, or bending",
      "Smooth sanded face veneer provides ideal surface for laminate pasting",
      "Optimal balance of structural strength and lightweight handling"
    ],
    specs: {
      "Brand": "Greenply",
      "Thickness": "12 mm",
      "Dimensions": "8 Feet x 4 Feet (2440mm x 1220mm)",
      "Grade": "MR Commercial Grade (IS:303)",
      "Resin": "Melamine Urea Formaldehyde (MUF)",
      "Density": "Over 680 kg/m³",
      "Warranty": "10 Years Anti-Borer Warranty"
    },
    application: "Bedroom wardrobes, wall paneling, ceiling linings, bookshelves, and partitions."
  },
  {
    id: "ply03",
    cat: "plywood",
    name: "MDF Board 18mm",
    brand: "Action TESA HDHMR",
    unit: "8ft x 4ft sheet",
    price: 1299,
    mrp: 1550,
    rating: 4.8,
    reviews: 2100,
    icon: Boxes,
    image: "/images/mdf_board.jpg",
    description: "High-density moisture-resistant (HDHMR) engineered board with ultra-dense homogeneous core ideal for CNC carving and routing.",
    features: [
      "High density (850+ kg/m³) provides clean, sharp CNC jaali cutting without chipped edges",
      "Moisture resistant core withstands humid environments better than standard MDF",
      "Zero grain and knot imperfections allow mirror-smooth PU and deco paint finishes",
      "High screw pull-out retention strength on both face and edges"
    ],
    specs: {
      "Brand": "Action TESA",
      "Thickness": "18 mm",
      "Dimensions": "8 Feet x 4 Feet (2440mm x 1220mm)",
      "Grade": "High Density Moisture Resistant (HDHMR)",
      "Density": "Over 850 kg/m³",
      "Emissions": "E1 Eco-Friendly Low Formaldehyde",
      "Warranty": "5 Years Manufacturer Warranty"
    },
    application: "CNC decorative jaalis, wardrobe shutters, modular furniture, wall paneling, and routered cabinet doors."
  },
  {
    id: "ply04",
    cat: "plywood",
    name: "Decorative Laminate Sheet",
    brand: "Merino Lamina Matt",
    unit: "8ft x 4ft sheet",
    price: 899,
    mrp: 1150,
    rating: 4.8,
    reviews: 1760,
    icon: Sparkles,
    image: "/images/laminate_sheet.jpg",
    description: "1mm premium high-pressure decorative laminate (HPL) featuring anti-bacterial scratch-resistant suede woodgrain texture.",
    features: [
      "Anti-bacterial coating prevents microbial growth on kitchen counters and table tops",
      "Triple-treated surface resists daily scuffs, scratches, and household chemical stains",
      "Uniform 1mm thickness allows clean 90-degree corner joints and seamless edging",
      "Color-fast pigments resist UV fading under indoor ambient light"
    ],
    specs: {
      "Brand": "Merino",
      "Thickness": "1.0 mm Heavy Duty",
      "Dimensions": "8 Feet x 4 Feet (2440mm x 1220mm)",
      "Texture": "Suede Woodgrain Matte Finish",
      "Standards": "IS:2046 & EN 438 Certified",
      "Heat Resistance": "Up to 180°C"
    },
    application: "Kitchen cabinet exteriors, wardrobe shutters, office desks, dining tables, and retail fixtures."
  },
  {
    id: "ply05",
    cat: "plywood",
    name: "Natural Veneer Sheet",
    brand: "CenturyVeneers Senz木",
    unit: "8ft x 4ft sheet",
    price: 1899,
    mrp: 2300,
    rating: 4.9,
    reviews: 680,
    icon: Layers,
    image: "/images/natural_veneer.jpg",
    description: "Real natural teak wood decorative veneer sheet sliced from sustainably harvested mature timber logs with rich authentic grain.",
    features: [
      "100% natural wood grain pattern guarantees unique, one-of-a-kind bespoke luxury",
      "Pre-sanded smooth face absorbs PU, melamine, and natural oil polish evenly",
      "Substantial 4mm base eliminates telegraphing and substrate show-through",
      "Sustainably harvested and kiln-dried to under 10% moisture content"
    ],
    specs: {
      "Brand": "CenturyPly",
      "Species": "Natural Burma Teak Wood",
      "Thickness": "4 mm (Veneer face backed on Gurjan ply)",
      "Dimensions": "8 Feet x 4 Feet (2440mm x 1220mm)",
      "Grain": "Quarter Sliced Crown & Straight Grain",
      "Warranty": "Lifetime Quality Guarantee"
    },
    application: "Living room accent walls, luxury main doors, executive conference tables, and master bed headboards."
  },
  {
    id: "ply06",
    cat: "plywood",
    name: "Block Board 19mm",
    brand: "Greenply Gold Blockboard",
    unit: "8ft x 4ft sheet",
    price: 2199,
    mrp: 2600,
    rating: 4.8,
    reviews: 1430,
    icon: Boxes,
    image: "/images/block_board.jpg",
    description: "Heavy-duty 19mm block board constructed from solid seasoned pine wood batons sandwiched between hardwood face veneers.",
    features: [
      "Solid pine core offers exceptional dimensional stability and zero deflection/sagging over long spans",
      "Ideal for long vertical wardrobe shutters exceeding 7 feet in height",
      "Excellent screw-holding capacity along edges and face for European hinges",
      "Borer and termite treated under high-vacuum pressure cylinders"
    ],
    specs: {
      "Brand": "Greenply",
      "Thickness": "19 mm",
      "Dimensions": "8 Feet x 4 Feet (2440mm x 1220mm)",
      "Core": "Kiln-Seasoned Solid Pine Wood Batons",
      "Grade": "BWP Marine Grade (IS:1659)",
      "Warranty": "20 Years Warranty"
    },
    application: "Tall wardrobe doors (zero bend guarantee), wide bookshelf ledges, beds, and study tables."
  },
  {
    id: "ply07",
    cat: "plywood",
    name: "Marine Plywood",
    brand: "CenturyPly Marine 710",
    unit: "8ft x 4ft sheet",
    price: 2799,
    mrp: 3400,
    rating: 4.9,
    reviews: 2900,
    icon: Layers,
    tag: "Heavy item",
    image: "/images/marine_plywood.jpg",
    description: "True Marine Grade IS:710 plywood bonded with undiluted phenolic resin, designed to withstand continuous saline water exposure.",
    features: [
      "Extreme moisture and boiling water resistance prevents core gaps and fungal rotting",
      "Engineered to withstand heavy structural loads, humidity cycles, and salt air",
      "Glue Line Protection (GLP) chemical barrier repels subterranean termites",
      "Calibrated by computer-controlled 4-head sanders for flawless flatness"
    ],
    specs: {
      "Brand": "CenturyPly",
      "Thickness": "18 mm",
      "Dimensions": "8 Feet x 4 Feet (2440mm x 1220mm)",
      "Grade": "Marine IS:710 Certified",
      "Resin": "100% Undiluted Phenol Formaldehyde",
      "Boiling Water Test": "Withstands 72 Hours at 100°C",
      "Warranty": "Lifetime Warranty against Borer & Fungus"
    },
    application: "Kitchen sink cabinets, wet bathroom partitions, boat interiors, marine docks, and exterior facades."
  },
  {
    id: "ply08",
    cat: "plywood",
    name: "Fevicol Adhesive",
    brand: "Pidilite Fevicol SH",
    unit: "1 kg tub",
    price: 229,
    mrp: 270,
    rating: 4.9,
    reviews: 5200,
    icon: PaintBucket,
    tag: "Bestseller",
    image: "/images/fevicol_adhesive.jpg",
    description: "Synthetic resin polyvinyl acetate (PVAc) adhesive famous across India for unmatched bonding strength in woodworking.",
    features: [
      "The gold standard adhesive for bonding wood, plywood, laminate, veneer, and MDF",
      "Exceptional grab and shear bond strength withstands seasonal humidity shifts",
      "Anti-bubble formula ensures perfectly smooth laminate pasting without air pockets",
      "Dries to a transparent, invisible glue line that won't ruin aesthetics"
    ],
    specs: {
      "Brand": "Pidilite",
      "Weight": "1.0 kg Sealed Tub",
      "Base": "Polyvinyl Acetate (PVAc) Emulsion",
      "Bond Strength": "Over 280 kg/cm²",
      "Setting Time": "6 to 8 hours under clamp pressure",
      "Warranty": "100% Genuine Pidilite Seal"
    },
    application: "Laminate and veneer pressing on plywood, furniture assembly, edge banding, and dowel joining."
  },
  {
    id: "ply09",
    cat: "plywood",
    name: "Sunmica Sheet",
    brand: "CenturyLam Sunmica",
    unit: "8ft x 4ft sheet",
    price: 699,
    mrp: 850,
    rating: 4.7,
    reviews: 1580,
    icon: Sparkles,
    image: "/images/sunmica_sheet.jpg",
    description: "0.8mm interior grade decorative paper-based laminate sheet in warm textured teak finish for cost-effective furniture lining.",
    features: [
      "High-definition woodgrain print replicates real timber at a fraction of the cost",
      "0.8mm flexibility makes it easier to handle and curve around gentle pillars",
      "Resistant to common kitchen stains including turmeric, coffee, and oil",
      "Easy to cut, trim, and bevel with router bits without chipping"
    ],
    specs: {
      "Brand": "CenturyLam",
      "Thickness": "0.8 mm",
      "Dimensions": "8 Feet x 4 Feet (2440mm x 1220mm)",
      "Finish": "Textured Teak Woodgrain",
      "Material": "Kraft Paper Impregnated with Phenolic Resin",
      "Warranty": "5 Years Manufacturer Warranty"
    },
    application: "Wardrobe interiors, shoe racks, utility cabinets, office cubicle partitions, and rental flats."
  },
  {
    id: "ply10",
    cat: "plywood",
    name: "Particle Board 16mm",
    brand: "Action TESA Chipboard",
    unit: "8ft x 4ft sheet",
    price: 949,
    mrp: 1150,
    rating: 4.5,
    reviews: 920,
    icon: Boxes,
    image: "/images/particle_board.jpg",
    description: "16mm pre-laminated plain chipboard manufactured from compressed wood shavings bonded with resin, ideal for modular units.",
    features: [
      "Cost-effective engineered wood board with consistent thickness throughout",
      "Uniform internal density distribution ensures no hollow voids or knots",
      "Pre-sanded smooth surfaces suitable for edge-banded flat-pack modular furniture",
      "Eco-friendly utilization of sustainable plantation timber flakes"
    ],
    specs: {
      "Brand": "Action TESA",
      "Thickness": "16 mm",
      "Dimensions": "8 Feet x 4 Feet (2440mm x 1220mm)",
      "Grade": "Grade 1 Interior Grade (IS:3087)",
      "Density": "650 to 720 kg/m³",
      "Warranty": "2 Years Manufacturer Warranty"
    },
    application: "Modular workstation partitions, desk drawers, retail display racks, and shoe cabinets."
  },
  {
    id: "ply11",
    cat: "plywood",
    name: "Flush Door",
    brand: "Greenply Solid Core",
    unit: "7ft x 3ft door",
    price: 2699,
    mrp: 3200,
    rating: 4.8,
    reviews: 1150,
    icon: DoorOpen,
    tag: "Heavy item",
    image: "/images/flush_door.jpg",
    description: "30mm solid core flush door shutter made with kiln-seasoned hardwood frame and cross-banded veneers with decorative teak face.",
    features: [
      "Solid seasoned wood core ensures high impact resistance and acoustic sound isolation",
      "100% flat and true: guaranteed zero twist or warping over changing seasons",
      "Reinforced internal lock blocks on both sides for flexible mortise lock installation",
      "Pre-sanded smooth face ready for laminate cladding, veneer, or paint"
    ],
    specs: {
      "Brand": "Greenply",
      "Thickness": "30 mm Heavy Duty",
      "Dimensions": "7 Feet x 3 Feet (2100mm x 900mm)",
      "Core": "Solid Pine Blockboard Timber Core",
      "Grade": "BWP Marine Water-Resistant (IS:2202)",
      "Warranty": "15 Years Warranty against Borer & Warping"
    },
    application: "Main entrance doors, bedroom doors, hotel room doors, and conference halls."
  },
  {
    id: "ply12",
    cat: "plywood",
    name: "Decorative Plywood",
    brand: "CenturyPly Architect Ply",
    unit: "8ft x 4ft sheet",
    price: 3199,
    mrp: 3850,
    rating: 4.9,
    reviews: 1310,
    icon: Layers,
    tag: "Bestseller",
    image: "/images/decorative_plywood.jpg",
    description: "Architect-grade 12mm decorative pre-veneered hardwood plywood panel featuring premium walnut crown grain face.",
    features: [
      "Combines structural strength of BWP marine plywood with the elegance of exotic veneer",
      "Calibrated Gurjan hardwood core ensures total resistance to delamination and borer attack",
      "Factory pre-coated base layer saves on polishing time and ensures uniform luster",
      "Exotic crown grain pattern creates a striking architectural centerpiece"
    ],
    specs: {
      "Brand": "CenturyPly",
      "Thickness": "12 mm",
      "Dimensions": "8 Feet x 4 Feet (2440mm x 1220mm)",
      "Face": "0.5mm Exotic American Walnut Crown Sliced",
      "Base": "100% Gurjan Hardwood BWP Core",
      "Warranty": "Lifetime Warranty"
    },
    application: "Feature TV unit walls, reception backdrop panels, executive cabin furniture, and luxury ceilings."
  }
];

function currency(n) {
  return "\u20B9" + n.toLocaleString("en-IN");
}

function getProductImages(product) {
  if (!product) return [];
  if (product.images && Array.isArray(product.images) && product.images.length >= 3) {
    return product.images;
  }
  const rawImage = product.image || "/images/claw_hammer.jpg";
  const base = rawImage.replace(/\.(jpg|jpeg|png)$/, "").replace(/_front$/, "");
  return [
    {
      url: rawImage,
      label: "Front Side",
      tag: "FRONT",
      desc: "Direct front face view",
    },
    {
      url: `${base}_back.jpg`,
      label: "Back Side",
      tag: "BACK",
      desc: "Reverse back specification view",
    },
    {
      url: `${base}_box.jpg`,
      label: "Packaging Box",
      tag: "BOX",
      desc: "Original factory retail packaging box",
    },
  ];
}

function ProductArt({ product, size = 64 }) {
  const meta = CATEGORY_META[product.cat];
  const Icon = product.icon;
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <div
      style={{
        width: "100%",
        aspectRatio: "1 / 1",
        borderRadius: 14,
        background: meta.accent + "18",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {product.image && !imgError ? (
        <>
          {!imgLoaded && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `radial-gradient(circle at 30% 25%, ${meta.accent}33, transparent 60%)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {Icon && <Icon size={size * 0.75} color={meta.dark} strokeWidth={1.6} style={{ opacity: 0.35 }} />}
            </div>
          )}
          <img
            src={product.image}
            alt={product.name}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
              opacity: imgLoaded ? 1 : 0.88,
              transition: "opacity 0.15s ease, transform 0.3s ease",
            }}
          />
        </>
      ) : (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(circle at 30% 25%, ${meta.accent}33, transparent 60%)`,
            }}
          />
          {Icon && <Icon size={size} color={meta.dark} strokeWidth={1.6} style={{ position: "relative" }} />}
        </>
      )}

      {product.tag && (
        <span
          style={{
            position: "absolute",
            top: 6,
            left: 6,
            fontSize: 9,
            fontWeight: 700,
            letterSpacing: 0.2,
            padding: "3px 6px",
            borderRadius: 5,
            background: BRAND.charcoal,
            color: BRAND.white,
            boxShadow: "0 2px 5px rgba(0,0,0,0.25)",
            zIndex: 2,
          }}
        >
          {product.tag}
        </span>
      )}
    </div>
  );
}

function useCountdown(targetTs) {
  const [remaining, setRemaining] = useState(Math.max(0, targetTs - Date.now()));
  useEffect(() => {
    const id = setInterval(() => {
      setRemaining(Math.max(0, targetTs - Date.now()));
    }, 1000);
    return () => clearInterval(id);
  }, [targetTs]);
  const mins = Math.floor(remaining / 60000);
  const secs = Math.floor((remaining % 60000) / 1000);
  return { mins, secs, done: remaining <= 0 };
}

function QtyStepper({ qty, onAdd, onInc, onDec, accent, dark, compact = false }) {
  if (qty === 0) {
    return (
      <button
        onClick={onAdd}
        style={{
          width: compact ? "auto" : "100%",
          minWidth: compact ? 68 : "auto",
          padding: compact ? "5px 12px" : "8px 0",
          borderRadius: 8,
          border: `1.5px solid ${dark}`,
          background: BRAND.white,
          color: dark,
          fontWeight: 800,
          fontSize: compact ? 12 : 13,
          cursor: "pointer",
          letterSpacing: 0.2,
        }}
      >
        ADD
      </button>
    );
  }
  return (
    <div
      style={{
        width: compact ? 78 : "100%",
        minWidth: compact ? 78 : "auto",
        height: compact ? 28 : "auto",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderRadius: 7,
        background: dark,
        overflow: "hidden",
        flexShrink: 0,
        boxShadow: compact ? "0 1px 3px rgba(0,0,0,0.12)" : "none",
      }}
    >
      <button
        onClick={onDec}
        style={{
          background: "transparent",
          border: "none",
          padding: compact ? "3px 6px" : "8px 10px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: BRAND.white,
        }}
        title="Decrease"
      >
        <Minus size={compact ? 12 : 14} color={BRAND.white} strokeWidth={2.5} />
      </button>
      <span
        style={{
          color: BRAND.white,
          fontWeight: 800,
          fontSize: compact ? 12 : 13,
          minWidth: 16,
          textAlign: "center",
          userSelect: "none",
        }}
      >
        {qty}
      </span>
      <button
        onClick={onInc}
        style={{
          background: "transparent",
          border: "none",
          padding: compact ? "3px 6px" : "8px 10px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: BRAND.white,
        }}
        title="Increase"
      >
        <Plus size={compact ? 12 : 14} color={BRAND.white} strokeWidth={2.5} />
      </button>
    </div>
  );
}


// ==================== BODY SCROLL LOCK HOOK ====================
// Completely locks background scrolling and rubber-banding on mobile & desktop when drawers/modals are open
function useBodyScrollLock(isLocked) {
  useEffect(() => {
    if (!isLocked || typeof document === "undefined") return;

    const scrollY = window.scrollY || window.pageYOffset || 0;
    const prevOverflow = document.body.style.overflow;
    const prevPosition = document.body.style.position;
    const prevTop = document.body.style.top;
    const prevWidth = document.body.style.width;
    const prevTouchAction = document.body.style.touchAction;

    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
    document.body.style.touchAction = "none";

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.position = prevPosition;
      document.body.style.top = prevTop;
      document.body.style.width = prevWidth;
      document.body.style.touchAction = prevTouchAction;
      window.scrollTo(0, scrollY);
    };
  }, [isLocked]);
}

function ShareProductModal({ product, isOpen, onClose }) {
  useBodyScrollLock(isOpen && !!product);
  const [copied, setCopied] = useState(false);
  if (!isOpen || !product) return null;

  const productUrl = typeof window !== "undefined" 
    ? window.location.origin + window.location.pathname + "?product=" + product.id
    : "https://homefast.app/?product=" + product.id;

  const shareText = "Check out " + product.name + " (" + (product.brand || "HomeFast") + ") on HomeFast for only " + currency(product.price) + "! 59-minute doorstep delivery in Jaipur: " + productUrl;

  const handleCopyLink = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareText).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }).catch(() => {});
    }
  };

  const handleWhatsApp = () => {
    const waUrl = "https://api.whatsapp.com/send?text=" + encodeURIComponent(shareText);
    window.open(waUrl, "_blank");
  };

  const handleSMS = () => {
    const smsUrl = "sms:?body=" + encodeURIComponent(shareText);
    window.open(smsUrl, "_self");
  };

  const handleNativeShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name + " - HomeFast",
        text: shareText,
        url: productUrl,
      }).catch(() => {});
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 12000,
        background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: BRAND.white,
          borderRadius: 20,
          width: "100%",
          maxWidth: 380,
          overflow: "hidden",
          boxShadow: "0 20px 40px rgba(0,0,0,0.25)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "16px 18px",
            background: BRAND.charcoal,
            color: BRAND.white,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: BRAND.amber,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Share2 size={17} color={BRAND.charcoal} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15 }}>Share Product</div>
              <div style={{ fontSize: 11, color: "#AEB3B8" }}>Send to anyone on phone</div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.12)",
              border: "none",
              borderRadius: "50%",
              width: 28,
              height: 28,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: BRAND.white,
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Product Card Preview */}
        <div style={{ padding: "14px 18px", borderBottom: "1px solid #EAE8E0" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "#F7F7F5",
              borderRadius: 12,
              padding: "10px 12px",
              border: "1px solid #E6E4DC",
            }}
          >
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: 10,
                overflow: "hidden",
                background: "#EDEBE3",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <Package size={22} color="#8C9096" />
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: BRAND.charcoal, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {product.name}
              </div>
              <div style={{ fontSize: 11, color: "#7A7870", marginTop: 2 }}>
                {product.brand} • {product.unit}
              </div>
              <div style={{ fontSize: 13, fontWeight: 800, color: BRAND.charcoal, marginTop: 2 }}>
                {currency(product.price)}
              </div>
            </div>
          </div>
        </div>

        {/* Action Options */}
        <div style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
          {/* WhatsApp */}
          <button
            onClick={handleWhatsApp}
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: 12,
              border: "none",
              background: "#25D366",
              color: "#FFFFFF",
              fontWeight: 700,
              fontSize: 13.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(37,211,102,0.25)",
            }}
          >
            <span style={{ fontSize: 16 }}>💬</span> Share on WhatsApp
          </button>

          {/* Native Phone Share Sheet */}
          {typeof navigator !== "undefined" && navigator.share && (
            <button
              onClick={handleNativeShare}
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: 12,
                border: "none",
                background: BRAND.charcoal,
                color: BRAND.white,
                fontWeight: 700,
                fontSize: 13.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                cursor: "pointer",
              }}
            >
              <Share2 size={16} /> Open Phone Share Sheet
            </button>
          )}

          {/* SMS / Text Message */}
          <button
            onClick={handleSMS}
            style={{
              width: "100%",
              padding: "11px 14px",
              borderRadius: 12,
              border: "1px solid #D5D3C8",
              background: BRAND.white,
              color: BRAND.charcoal,
              fontWeight: 700,
              fontSize: 13,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              cursor: "pointer",
            }}
          >
            <span>📱</span> Send via SMS / Text
          </button>

          {/* Copy Link */}
          <button
            onClick={handleCopyLink}
            style={{
              width: "100%",
              padding: "11px 14px",
              borderRadius: 12,
              border: copied ? "1.5px solid " + BRAND.success : "1px solid #D5D3C8",
              background: copied ? "#EBF7EE" : "#F7F7F5",
              color: copied ? BRAND.success : BRAND.charcoal,
              fontWeight: 700,
              fontSize: 13,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            {copied ? (
              <>
                <Check size={15} /> Link Copied to Clipboard!
              </>
            ) : (
              <>
                <span>📋</span> Copy Product Link
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}


// ==================== PRODUCT REVIEWS DATA & HELPERS ====================
const PRESEEDED_PRODUCT_REVIEWS = {
  hw01: [
    { id: "rev_01", userName: "Ramesh Sharma", userCity: "Mansarovar, Jaipur", rating: 5, date: Date.now() - 3 * 86400000, tags: ["💪 Highly Durable", "🌟 Top Quality"], title: "Heavy duty and great balance", comment: "The fiberglass grip eliminates vibration completely when framing roof trusses. Top quality Stanley tool delivered in 40 mins!", verified: true },
    { id: "rev_02", userName: "Vikram Saini", userCity: "Vaishali Nagar, Jaipur", rating: 5, date: Date.now() - 7 * 86400000, tags: ["💰 Value for Money"], title: "Worth every rupee", comment: "Curved claw extracts stuck 3-inch nails smoothly without bending. Very satisfied with HomeFast's superfast delivery.", verified: true },
    { id: "rev_03", userName: "Anil Carpenter", userCity: "Malviya Nagar, Jaipur", rating: 4, date: Date.now() - 14 * 86400000, tags: ["🔧 Easy to Use"], title: "Solid daily work hammer", comment: "Good weight in hand. Perfect for daily carpentry work on our furniture site.", verified: true }
  ],
  sn02: [
    { id: "rev_04", userName: "Kailash Chand", userCity: "C-Scheme, Jaipur", rating: 5, date: Date.now() - 2 * 86400000, tags: ["🌟 Top Quality", "🔧 Easy Installation"], title: "Heavy brass chrome finish", comment: "Pure brass body, no leakage at all. Fitted in our bathroom within 10 minutes of delivery.", verified: true },
    { id: "rev_05", userName: "Sunil Meena", userCity: "Raja Park, Jaipur", rating: 5, date: Date.now() - 5 * 86400000, tags: ["📦 Great Packaging"], title: "Genuine Prayag valve", comment: "Came in tamper-proof original Prayag box. Best price compared to local hardware shops.", verified: true }
  ],
  pw01: [
    { id: "rev_06", userName: "Deepak Interior Works", userCity: "Vidhyadhar Nagar, Jaipur", rating: 5, date: Date.now() - 4 * 86400000, tags: ["💪 Highly Durable", "📏 Exact Dimensions"], title: "Zero hollow core, 100% boiling waterproof", comment: "Tested samples under water. Calibrated 19mm thickness with no warping. Delivered right to the 3rd floor site.", verified: true }
  ]
};

function getProductReviews(productId) {
  const preseeded = PRESEEDED_PRODUCT_REVIEWS[productId] || [
    { id: "rev_def_1", userName: "Jaipur Builder Pro", userCity: "Civil Lines, Jaipur", rating: 5, date: Date.now() - 5 * 86400000, tags: ["🌟 Top Quality", "💪 Highly Durable"], title: "Genuine verified product", comment: "Standard professional grade quality. Fast delivery saved us downtime at site.", verified: true }
  ];
  try {
    const custom = localStorage.getItem("homefast_product_reviews");
    if (custom) {
      const parsed = JSON.parse(custom);
      if (parsed[productId] && Array.isArray(parsed[productId])) {
        return [...parsed[productId], ...preseeded];
      }
    }
  } catch (e) {
    console.error(e);
  }
  return preseeded;
}

function DeliveryFeedbackModal({ isOpen, onClose, order, initialRating = 0, onSubmitFeedback }) {
  useBodyScrollLock(isOpen);
  const [rating, setRating] = useState(order?.deliveryFeedback?.rating || initialRating || 0);
  const [selectedTags, setSelectedTags] = useState(order?.deliveryFeedback?.tags || []);
  const [comment, setComment] = useState(order?.deliveryFeedback?.comment || "");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (order?.deliveryFeedback) {
      setRating(order.deliveryFeedback.rating || 0);
      setSelectedTags(order.deliveryFeedback.tags || []);
      setComment(order.deliveryFeedback.comment || "");
    } else {
      setRating(initialRating || 0);
      setSelectedTags([]);
      setComment("");
    }
    setSubmitted(false);
  }, [order, isOpen, initialRating]);

  if (!isOpen || !order) return null;

  const orderNum = order.orderNumber || ('HF-' + order.id);
  const allTags = [
    "⚡ Under 59 mins delivery",
    "📦 Safe & Intact Packaging",
    "🤝 Courteous Delivery Partner",
    "📍 Accurate Location Drop",
    "🛠️ Authentic Hardware",
    "🔔 Great Order Tracking"
  ];

  const toggleTag = (t) => {
    setSelectedTags((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]);
  };

  const handleSubmit = (e) => {
    e && e.preventDefault();
    const feedbackObj = {
      rating,
      tags: selectedTags,
      comment: comment.trim(),
      date: Date.now()
    };
    if (onSubmitFeedback) {
      onSubmitFeedback(order.id, feedbackObj);
    }
    setSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  const ratingLabels = {
    5: "5.0 - Excellent ⚡ Superfast & Perfect",
    4: "4.0 - Very Good 👍 Smooth delivery",
    3: "3.0 - Good / Satisfactory 👌",
    2: "2.0 - Needs Improvement 👎",
    1: "1.0 - Poor Delivery Experience ⚠️"
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 12600,
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 440,
          background: BRAND.white,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "20px 20px 28px",
          boxShadow: "0 -10px 40px rgba(0,0,0,0.3)",
        }}
      >
        <div style={{ width: 40, height: 4, background: "#D6D4CC", borderRadius: 999, margin: "0 auto 16px" }} />

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: "#FFF8ED",
                border: "1px solid " + BRAND.amber,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: BRAND.amberDark,
              }}
            >
              <Truck size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16.5, color: BRAND.charcoal }}>Delivery Feedback</div>
              <div style={{ fontSize: 12, color: "#8C9096" }}>Order #{orderNum} • Express 59-Min Delivery</div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "#F2F1EC",
              border: "none",
              borderRadius: "50%",
              width: 32,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={17} color={BRAND.charcoal} />
          </button>
        </div>

        {submitted ? (
          <div style={{ textAlign: "center", padding: "30px 10px" }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                background: "#EBF7EE",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 14px",
                border: "2px solid " + BRAND.success,
              }}
            >
              <CheckCircle2 size={32} color={BRAND.success} />
            </div>
            <div style={{ fontWeight: 800, fontSize: 18, color: BRAND.charcoal }}>Thank You for Your Feedback!</div>
            <div style={{ fontSize: 13, color: "#8C9096", marginTop: 6, lineHeight: 1.45 }}>
              Your rating helps HomeFast maintain Jaipur\'s premier 59-minute express delivery standard.
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* 5-Star Interactive Rating */}
            <div
              style={{
                background: "#FFFDF9",
                border: "1.5px solid " + BRAND.amber + "60",
                borderRadius: 16,
                padding: "16px 14px",
                textAlign: "center",
                marginBottom: 16,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: "#78756D", marginBottom: 8 }}>
                How was your delivery service today?
              </div>
              <div style={{ display: "flex", justifyContent: "center", gap: 10, marginBottom: 8 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: 4,
                      transition: "transform 0.15s ease",
                      transform: rating >= s ? "scale(1.15)" : "scale(1)",
                    }}
                  >
                    <Star
                      size={32}
                      fill={rating >= s ? BRAND.amber : "none"}
                      color={rating >= s ? BRAND.amber : "#D1CFCA"}
                      strokeWidth={rating >= s ? 1.5 : 2}
                    />
                  </button>
                ))}
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: BRAND.amberDark }}>
                {rating > 0 ? ratingLabels[rating] : "Tap a star to rate your delivery (1 to 5 stars)"}
              </div>
            </div>

            {/* Quick Experience Tags */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: BRAND.charcoal, marginBottom: 8 }}>
                What went well? (Select tags)
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                {allTags.map((t) => {
                  const active = selectedTags.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTag(t)}
                      style={{
                        padding: "7px 11px",
                        borderRadius: 20,
                        border: active ? "1.5px solid " + BRAND.amberDark : "1px solid #EAE8E0",
                        background: active ? "#FFF8ED" : BRAND.white,
                        color: active ? BRAND.charcoal : "#6E6B62",
                        fontSize: 11.5,
                        fontWeight: active ? 700 : 500,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        transition: "all 0.15s ease",
                      }}
                    >
                      {active && <Check size={12} color={BRAND.amberDark} strokeWidth={3} />}
                      <span>{t}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Comments Note */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: BRAND.charcoal, marginBottom: 6 }}>
                Add a comment / delivery experience notes
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share any details about delivery speed, delivery agent, or packaging..."
                rows={3}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  borderRadius: 12,
                  border: "1.5px solid #E5E3DC",
                  padding: "10px 12px",
                  fontSize: 13,
                  fontFamily: "inherit",
                  resize: "none",
                  outline: "none",
                }}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={rating === 0}
              style={{
                width: "100%",
                padding: "14px 0",
                background: rating === 0 ? "#E0DDD5" : BRAND.amber,
                color: rating === 0 ? "#8E8B83" : BRAND.charcoal,
                border: "none",
                borderRadius: 14,
                fontWeight: 800,
                fontSize: 14.5,
                cursor: rating === 0 ? "not-allowed" : "pointer",
                boxShadow: rating === 0 ? "none" : "0 4px 14px rgba(255,182,39,0.35)",
                transition: "all 0.2s ease",
              }}
            >
              {rating === 0 ? "Select a Star Rating to Submit" : (order?.deliveryFeedback ? "Update Delivery Feedback" : "Submit Delivery Feedback")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// ==================== PRODUCT REVIEW MODAL ====================
function ProductReviewModal({ isOpen, onClose, product, user, onSubmitReview }) {
  useBodyScrollLock(isOpen);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [selectedTags, setSelectedTags] = useState([]);
  const [name, setName] = useState(user?.name || "Krish Vijay");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (user?.name) setName(user.name);
    setRating(0);
    setSelectedTags([]);
    setTitle("");
    setComment("");
    setSubmitted(false);
  }, [product, user, isOpen]);

  if (!isOpen || !product) return null;

  const allTags = [
    "🌟 Top Quality",
    "💪 Highly Durable",
    "💰 Value for Money",
    "📏 Exact Dimensions",
    "🔧 Easy Installation",
    "📦 Great Packaging",
    "⚡ 59-Min Delivery"
  ];

  const toggleTag = (t) => {
    setSelectedTags((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]);
  };

  const handleSubmit = (e) => {
    e && e.preventDefault();
    if (!comment.trim() && !title.trim()) return;

    const newRev = {
      id: "rev_" + Date.now(),
      userName: name.trim() || "Verified Buyer",
      userCity: "Jaipur, Rajasthan",
      rating,
      date: Date.now(),
      tags: selectedTags,
      title: title.trim() || "Great hardware product",
      comment: comment.trim(),
      verified: true,
      isUserCreated: true,
    };

    if (onSubmitReview) {
      onSubmitReview(product.id, newRev);
    }
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setTitle("");
      setComment("");
      onClose();
    }, 1200);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 12700,
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 440,
          background: BRAND.white,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "20px 20px 28px",
          boxShadow: "0 -10px 40px rgba(0,0,0,0.3)",
        }}
      >
        <div style={{ width: 40, height: 4, background: "#D6D4CC", borderRadius: 999, margin: "0 auto 16px" }} />

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 10,
                background: "#F7F6F2",
                border: "1px solid #EAE8E0",
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <img src={product.image} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16, color: BRAND.charcoal }}>Rate & Review Product</div>
              <div style={{ fontSize: 12, color: "#8C9096", maxWidth: 260, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {product.name}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "#F2F1EC",
              border: "none",
              borderRadius: "50%",
              width: 32,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={17} color={BRAND.charcoal} />
          </button>
        </div>

        {submitted ? (
          <div style={{ textAlign: "center", padding: "30px 10px" }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                background: "#EBF7EE",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 14px",
                border: "2px solid " + BRAND.success,
              }}
            >
              <CheckCircle2 size={32} color={BRAND.success} />
            </div>
            <div style={{ fontWeight: 800, fontSize: 18, color: BRAND.charcoal }}>Product Review Submitted!</div>
            <div style={{ fontSize: 13, color: "#8C9096", marginTop: 6, lineHeight: 1.45 }}>
              Your verified review has been published and will help other Jaipur builders & homeowners.
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* Star Rating */}
            <div
              style={{
                background: "#FFFDF9",
                border: "1.5px solid " + BRAND.amber + "60",
                borderRadius: 16,
                padding: "16px 14px",
                textAlign: "center",
                marginBottom: 16,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: "#78756D", marginBottom: 8 }}>
                How would you rate this product?
              </div>
              <div style={{ display: "flex", justifyContent: "center", gap: 10, marginBottom: 8 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: 4,
                      transition: "transform 0.15s ease",
                      transform: rating >= s ? "scale(1.15)" : "scale(1)",
                    }}
                  >
                    <Star
                      size={32}
                      fill={rating >= s ? BRAND.amber : "none"}
                      color={rating >= s ? BRAND.amber : "#D1CFCA"}
                      strokeWidth={rating >= s ? 1.5 : 2}
                    />
                  </button>
                ))}
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: BRAND.amberDark }}>
                {rating === 5 ? "5.0 - Excellent Quality" : rating === 4 ? "4.0 - Very Good" : rating === 3 ? "3.0 - Average Quality" : rating === 2 ? "2.0 - Below Average" : rating === 1 ? "1.0 - Poor Quality" : "Tap a star to rate this product (1 to 5 stars)"}
              </div>
            </div>

            {/* Tags */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: BRAND.charcoal, marginBottom: 8 }}>
                Key Highlights
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {allTags.map((t) => {
                  const active = selectedTags.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTag(t)}
                      style={{
                        padding: "6px 11px",
                        borderRadius: 20,
                        border: active ? "1.5px solid " + BRAND.amberDark : "1px solid #EAE8E0",
                        background: active ? "#FFF8ED" : BRAND.white,
                        color: active ? BRAND.charcoal : "#6E6B62",
                        fontSize: 11.5,
                        fontWeight: active ? 700 : 500,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      {active && <Check size={12} color={BRAND.amberDark} strokeWidth={3} />}
                      <span>{t}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Review Title */}
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: BRAND.charcoal, marginBottom: 5 }}>
                Review Headline
              </div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Best quality hammer in this price range"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  borderRadius: 11,
                  border: "1.5px solid #E5E3DC",
                  padding: "9px 12px",
                  fontSize: 13,
                  fontFamily: "inherit",
                  outline: "none",
                }}
              />
            </div>

            {/* Review Comment */}
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: BRAND.charcoal, marginBottom: 5 }}>
                Detailed Product Feedback
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write your honest review about material, durability, finishing, or fit..."
                rows={3}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  borderRadius: 11,
                  border: "1.5px solid #E5E3DC",
                  padding: "9px 12px",
                  fontSize: 13,
                  fontFamily: "inherit",
                  resize: "none",
                  outline: "none",
                }}
              />
            </div>

            {/* Reviewer Name */}
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: BRAND.charcoal, marginBottom: 5 }}>
                Reviewer Display Name
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name or business name"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  borderRadius: 11,
                  border: "1.5px solid #E5E3DC",
                  padding: "9px 12px",
                  fontSize: 13,
                  fontFamily: "inherit",
                  outline: "none",
                }}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={rating === 0}
              style={{
                width: "100%",
                padding: "13px 0",
                background: rating === 0 ? "#E0DDD5" : BRAND.amber,
                color: rating === 0 ? "#8E8B83" : BRAND.charcoal,
                border: "none",
                borderRadius: 14,
                fontWeight: 800,
                fontSize: 14.5,
                cursor: rating === 0 ? "not-allowed" : "pointer",
                boxShadow: rating === 0 ? "none" : "0 4px 14px rgba(255,182,39,0.35)",
                transition: "all 0.2s ease",
              }}
            >
              {rating === 0 ? "Select a Star Rating to Submit" : "Submit Product Review"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function ProductDetailModal({ product, isOpen, onClose, qty, onChange, onShareProduct, onOpenProductReview, productReviews = [] }) {
  useBodyScrollLock(isOpen && !!product);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);

  useEffect(() => {
    setActiveImgIdx(0);
  }, [product?.id]);

  if (!isOpen || !product) return null;
  const meta = CATEGORY_META[product.cat] || { label: "Product", dark: BRAND.charcoal, accent: BRAND.amber };
  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const photos = getProductImages(product);
  const activePhoto = photos[activeImgIdx] || photos[0] || { url: product.image, label: "Front View", tag: "FRONT", desc: "Front angle" };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10005,
        background: "rgba(0,0,0,0.65)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        backdropFilter: "blur(3px)",
        overscrollBehavior: "contain",
        touchAction: "none",
      }}
      onClick={onClose}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      onWheel={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 440,
          background: BRAND.white,
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
          maxHeight: "90dvh",
          overflowY: "auto",
          overscrollBehavior: "contain",
          WebkitOverflowScrolling: "touch",
          touchAction: "pan-y",
          boxShadow: "0 -10px 40px rgba(0,0,0,0.3)",
          display: "flex",
          flexDirection: "column",
        }}
        onClick={(e) => e.stopPropagation()}
        onTouchMove={(e) => {
          e.stopPropagation();
        }}
      >
        {/* ProductDetailDragHandle */}
        <div style={{ width: 38, height: 4, background: "#D8D6CE", borderRadius: 999, margin: "8px auto 4px", flexShrink: 0, touchAction: "none" }} />
        {/* Header */}
        <div
          onTouchMove={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onWheel={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          style={{
            padding: "10px 16px",
            borderBottom: "1px solid #EAE8E0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "sticky",
            top: 0,
            background: BRAND.white,
            zIndex: 10,
            touchAction: "none",
            overscrollBehavior: "contain",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: 0.5,
                background: meta.dark,
                color: BRAND.white,
                padding: "3px 8px",
                borderRadius: 5,
              }}
            >
              {meta.label}
            </span>
            {product.brand && (
              <span style={{ fontSize: 12, fontWeight: 700, color: "#66635A" }}>
                {product.brand}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              background: "#F2F1EC",
              border: "none",
              width: 32,
              height: 32,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={17} color={BRAND.charcoal} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div style={{ padding: "16px 18px 24px" }}>
          {/* Interactive 3-Photo Gallery Container */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: 250,
              background: "#F8F7F3",
              borderRadius: 16,
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1.5px solid #EAE8E0",
              marginBottom: 10,
              boxShadow: "inset 0 0 16px rgba(0,0,0,0.03)",
              userSelect: "none",
            }}
            onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchStartX === null) return;
              const diff = touchStartX - e.changedTouches[0].clientX;
              if (diff > 35) {
                setActiveImgIdx((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
              } else if (diff < -35) {
                setActiveImgIdx((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
              }
              setTouchStartX(null);
            }}
          >
            <img
              key={activePhoto.url}
              src={activePhoto.url}
              alt={`${product.name} - ${activePhoto.label}`}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                padding: 10,
                display: "block",
                transition: "transform 0.2s ease",
              }}
            />

            {/* Top-Left: Angle/Side/Box Badge */}
            <div
              style={{
                position: "absolute",
                top: 10,
                left: 10,
                background: "rgba(27, 31, 35, 0.88)",
                backdropFilter: "blur(6px)",
                color: BRAND.white,
                fontWeight: 800,
                fontSize: 10.5,
                padding: "3.5px 9px",
                borderRadius: 6,
                display: "flex",
                alignItems: "center",
                gap: 5,
                boxShadow: "0 2px 6px rgba(0,0,0,0.22)",
                border: "1px solid rgba(255,255,255,0.18)",
                zIndex: 2,
              }}
            >
              {activePhoto.tag === "BOX" ? (
                <Package size={12} color={BRAND.amber} />
              ) : activePhoto.tag === "BACK" ? (
                <RotateCcw size={11} color={BRAND.amber} />
              ) : (
                <Camera size={11.5} color={BRAND.amber} />
              )}
              <span>{activePhoto.label}</span>
            </div>

            {/* Top-Right: Photo Counter */}
            <div
              style={{
                position: "absolute",
                top: 10,
                right: 10,
                background: "rgba(27, 31, 35, 0.88)",
                backdropFilter: "blur(6px)",
                color: BRAND.white,
                fontWeight: 800,
                fontSize: 10.5,
                padding: "3.5px 9px",
                borderRadius: 6,
                boxShadow: "0 2px 6px rgba(0,0,0,0.22)",
                border: "1px solid rgba(255,255,255,0.18)",
                zIndex: 2,
              }}
            >
              {activeImgIdx + 1} / {photos.length}
            </div>

            {/* Previous Photo Arrow */}
            {photos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImgIdx((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
                }}
                title="Previous photo"
                style={{
                  position: "absolute",
                  left: 8,
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: "rgba(255, 255, 255, 0.94)",
                  border: "1px solid #E5E7EB",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: BRAND.charcoal,
                  zIndex: 3,
                }}
              >
                <ChevronLeft size={18} />
              </button>
            )}

            {/* Next Photo Arrow */}
            {photos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImgIdx((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
                }}
                title="Next photo"
                style={{
                  position: "absolute",
                  right: 8,
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: "rgba(255, 255, 255, 0.94)",
                  border: "1px solid #E5E7EB",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: BRAND.charcoal,
                  zIndex: 3,
                }}
              >
                <ChevronRight size={18} />
              </button>
            )}

            {/* Product Tag */}
            {product.tag && (
              <span
                style={{
                  position: "absolute",
                  bottom: 10,
                  left: 10,
                  background: BRAND.amber,
                  color: BRAND.charcoal,
                  fontWeight: 800,
                  fontSize: 10,
                  padding: "3px 8px",
                  borderRadius: 5,
                  boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                  zIndex: 2,
                }}
              >
                {product.tag}
              </span>
            )}

            {/* Discount Pill */}
            {discount > 0 && (
              <span
                style={{
                  position: "absolute",
                  bottom: 10,
                  right: 10,
                  background: BRAND.success,
                  color: BRAND.white,
                  fontWeight: 800,
                  fontSize: 10,
                  padding: "3px 7px",
                  borderRadius: 5,
                  boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                  zIndex: 2,
                }}
              >
                {discount}% OFF
              </span>
            )}
          </div>

          {/* 3 Photos Strip: Front, Back & Box */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#66635A", display: "flex", alignItems: "center", gap: 5 }}>
                <Package size={12} color="#0C831F" />
                <span>3 Views: Front, Back &amp; Box</span>
              </span>
              <span style={{ fontSize: 10.5, fontWeight: 700, color: "#0C831F" }}>
                {activePhoto.desc}
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
              {photos.map((p, idx) => {
                const isSelected = idx === activeImgIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    style={{
                      background: isSelected ? "#F0FDF4" : BRAND.white,
                      border: isSelected ? "2px solid #0C831F" : "1.5px solid #E5E7EB",
                      borderRadius: 10,
                      padding: "6px 5px",
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 4,
                      boxShadow: isSelected ? "0 2px 8px rgba(12,131,31,0.18)" : "none",
                      transition: "all 0.15s ease",
                      position: "relative",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: "100%",
                        height: 48,
                        borderRadius: 6,
                        overflow: "hidden",
                        background: "#F9F8F5",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <img
                        src={p.url}
                        alt={p.label}
                        loading="eager"
                        decoding="async"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                          padding: "2px",
                        }}
                      />
                    </div>
                    <div
                      style={{
                        fontSize: 10.5,
                        fontWeight: isSelected ? 800 : 600,
                        color: isSelected ? "#0C831F" : "#55534E",
                        display: "flex",
                        alignItems: "center",
                        gap: 3,
                        lineHeight: 1.1,
                      }}
                    >
                      {isSelected && <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#0C831F" }} />}
                      <span>{p.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title & Brand */}
          <div style={{ fontSize: 11, fontWeight: 700, color: "#8E8B81", textTransform: "uppercase", letterSpacing: 0.5 }}>
            {product.brand || "HomeFast Verified"}
          </div>
          <div style={{ fontSize: 19, fontWeight: 800, color: BRAND.charcoal, marginTop: 2, lineHeight: 1.3 }}>
            {product.name}
          </div>
          <div style={{ fontSize: 13, color: "#6B695F", marginTop: 2 }}>
            Unit: <strong>{product.unit}</strong>
          </div>

          {/* Rating & Reviews */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                background: "#EAF5EA",
                color: BRAND.success,
                padding: "3px 8px",
                borderRadius: 6,
                fontWeight: 800,
                fontSize: 12,
              }}
            >
              <Star size={13} fill={BRAND.success} color={BRAND.success} />
              <span>{product.rating || "4.8"}</span>
            </div>
            <span style={{ fontSize: 12, color: "#8A887F" }}>
              ({(product.reviews || 1200).toLocaleString()} verified ratings)
            </span>
          </div>

          {/* Price & Delivery speed */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: "#FAF9F5",
              padding: "12px 14px",
              borderRadius: 12,
              border: "1px solid #EBE9E1",
              marginTop: 14,
              marginBottom: 16,
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: 22, fontWeight: 800, color: BRAND.charcoal }}>
                  {currency(product.price)}
                </span>
                <span style={{ fontSize: 14, color: "#9E9C94", textDecoration: "line-through" }}>
                  {currency(product.mrp)}
                </span>
                {discount > 0 && (
                  <span style={{ fontSize: 12, fontWeight: 800, color: BRAND.success }}>
                    Save {currency(product.mrp - product.price)}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 11, color: "#8E8B81", marginTop: 1 }}>Inclusive of all taxes</div>
            </div>

            <div style={{ width: 110 }}>
              <QtyStepper
                qty={qty}
                accent={meta.accent}
                dark={meta.dark}
                onAdd={() => onChange(product, 1)}
                onInc={() => onChange(product, qty + 1)}
                onDec={() => onChange(product, qty - 1)}
              />
            </div>
          </div>

          {/* Delivery Speed Highlight */}
          {product.price < 1000 ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 13px",
                background: "#F0FDF4",
                border: "1px solid #86EFAC",
                borderRadius: 10,
                marginBottom: 18,
              }}
            >
              <Zap size={16} color="#0C831F" fill="#0C831F" />
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#0F5122" }}>
                  Guaranteed Express Delivery in 59 Minutes • In Stock
                </div>
                <div style={{ fontSize: 11, color: "#166534", marginTop: 1 }}>
                  Dispatched instantly from Vijayvargiya Sanitarywares local dark store
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 13px",
                background: "#EFF6FF",
                border: "1px solid #93C5FD",
                borderRadius: 10,
                marginBottom: 18,
              }}
            >
              <Truck size={16} color="#1D4ED8" />
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#1E3A8A" }}>
                  Guaranteed 1-Day Next-Day Delivery (Tomorrow by 11:00 AM)
                </div>
                <div style={{ fontSize: 11, color: "#1E40AF", marginTop: 1 }}>
                  Scheduled heavy cargo transit direct to your doorstep or site
                </div>
              </div>
            </div>
          )}

          {/* Description */}
          {product.description && (
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: BRAND.charcoal, marginBottom: 6 }}>
                Product Description
              </div>
              <div style={{ fontSize: 13, color: "#54524B", lineHeight: 1.5 }}>
                {product.description}
              </div>
            </div>
          )}

          {/* Key Features Bullet Points */}
          {product.features && product.features.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: BRAND.charcoal, marginBottom: 8 }}>
                Key Highlights & Benefits
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {product.features.map((feat, idx) => (
                  <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 12.5, color: "#45433C", lineHeight: 1.4 }}>
                    <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#EBF7EE", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                      <Check size={11} color={BRAND.success} strokeWidth={3} />
                    </div>
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Product Specifications Table */}
          {product.specs && Object.keys(product.specs).length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: BRAND.charcoal, marginBottom: 8 }}>
                Technical Specifications
              </div>
              <div style={{ borderRadius: 12, overflow: "hidden", border: "1px solid #EAE8E0" }}>
                {Object.entries(product.specs).map(([k, v], idx) => (
                  <div
                    key={k}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "9px 12px",
                      background: idx % 2 === 0 ? "#FBFBF9" : BRAND.white,
                      fontSize: 12.5,
                      borderBottom: idx < Object.keys(product.specs).length - 1 ? "1px solid #EFEFEA" : "none",
                    }}
                  >
                    <span style={{ color: "#78756D", fontWeight: 600 }}>{k}</span>
                    <span style={{ color: BRAND.charcoal, fontWeight: 700, textAlign: "right", maxWidth: "60%" }}>
                      {v}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Application / Suitable For */}
          {product.application && (
            <div style={{ marginBottom: 20, background: "#F5F4EE", padding: "12px 14px", borderRadius: 12 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: BRAND.charcoal, marginBottom: 4 }}>
                Suitable Applications
              </div>
              <div style={{ fontSize: 12, color: "#615E54", lineHeight: 1.45 }}>
                {product.application}
              </div>
            </div>
          )}

          {/* ================= RATINGS & CUSTOMER REVIEWS SECTION ================= */}
          <div style={{ borderTop: "1.5px solid #EAE8E0", paddingTop: 18, marginTop: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 16, color: BRAND.charcoal }}>Ratings & Reviews</div>
                <div style={{ fontSize: 12, color: "#8C9096" }}>Verified buyer feedback in Jaipur</div>
              </div>
              <button
                type="button"
                onClick={() => onOpenProductReview && onOpenProductReview(product)}
                style={{
                  background: "#FFF8ED",
                  border: "1px solid " + BRAND.amber,
                  color: BRAND.charcoal,
                  borderRadius: 9,
                  padding: "7px 12px",
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <Star size={13} fill={BRAND.amber} color={BRAND.amberDark} />
                <span>Rate Product</span>
              </button>
            </div>

            {/* Scorecard */}
            <div
              style={{
                background: "#FAF9F5",
                borderRadius: 14,
                border: "1px solid #EBE9E1",
                padding: "14px 16px",
                display: "flex",
                alignItems: "center",
                gap: 16,
                marginBottom: 16,
              }}
            >
              <div style={{ textAlign: "center", borderRight: "1px solid #E5E3DC", paddingRight: 16 }}>
                <div style={{ fontSize: 32, fontWeight: 900, color: BRAND.charcoal, lineHeight: 1 }}>
                  {product.rating || "4.8"}
                </div>
                <div style={{ display: "flex", justifyContent: "center", gap: 2, margin: "6px 0 4px" }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={13} fill={BRAND.amber} color={BRAND.amber} />
                  ))}
                </div>
                <div style={{ fontSize: 11, color: "#8A887F", fontWeight: 600 }}>
                  {(product.reviews || 1840).toLocaleString()} reviews
                </div>
              </div>

              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
                {[
                  { star: 5, pct: "84%" },
                  { star: 4, pct: "12%" },
                  { star: 3, pct: "3%" },
                  { star: 2, pct: "1%" },
                  { star: 1, pct: "0%" }
                ].map((b) => (
                  <div key={b.star} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11 }}>
                    <span style={{ width: 14, color: "#7A7870", fontWeight: 700 }}>{b.star}★</span>
                    <div style={{ flex: 1, height: 6, background: "#EAE8E0", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ width: b.pct, height: "100%", background: b.star >= 4 ? BRAND.success : BRAND.amber, borderRadius: 3 }} />
                    </div>
                    <span style={{ width: 26, color: "#9A9890", textAlign: "right" }}>{b.pct}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* List of Reviews */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 16 }}>
              {(productReviews && productReviews.length > 0 ? productReviews : getProductReviews(product.id)).map((rev) => (
                <div
                  key={rev.id}
                  style={{
                    background: rev.isUserCreated ? "#FFFDF9" : BRAND.white,
                    border: rev.isUserCreated ? "1.5px solid " + BRAND.amber : "1px solid #EAE8E0",
                    borderRadius: 12,
                    padding: "12px 14px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: "50%",
                          background: rev.isUserCreated ? BRAND.amber : "#F0EFEB",
                          color: BRAND.charcoal,
                          fontWeight: 800,
                          fontSize: 11,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {(rev.userName || "U")[0].toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 12.5, color: BRAND.charcoal }}>
                          {rev.userName}
                          {rev.isUserCreated && (
                            <span style={{ marginLeft: 6, background: BRAND.amber, color: BRAND.charcoal, padding: "2px 6px", borderRadius: 4, fontSize: 10, fontWeight: 800 }}>
                              Your Review
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 10.5, color: "#8C9096" }}>{rev.userCity || "Jaipur"}</div>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 2, background: "#EBF7EE", padding: "2px 6px", borderRadius: 6 }}>
                      <Star size={11} fill={BRAND.success} color={BRAND.success} />
                      <span style={{ fontSize: 11, fontWeight: 800, color: BRAND.success }}>{rev.rating}.0</span>
                    </div>
                  </div>

                  {rev.tags && rev.tags.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5, margin: "6px 0" }}>
                      {rev.tags.map((t, idx) => (
                        <span key={idx} style={{ background: "#F5F4EE", color: "#5F5D54", padding: "2px 7px", borderRadius: 4, fontSize: 10.5, fontWeight: 600 }}>
                          {t}
                        </span>
                      ))}
                    </div>
                  )}

                  {rev.title && (
                    <div style={{ fontWeight: 700, fontSize: 12.5, color: BRAND.charcoal, marginTop: 4 }}>
                      {rev.title}
                    </div>
                  )}
                  {rev.comment && (
                    <div style={{ fontSize: 12, color: "#54524B", marginTop: 2, lineHeight: 1.4 }}>
                      "{rev.comment}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Trust Guarantees */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: 8,
              paddingTop: 8,
              borderTop: "1px solid #EAE8E0",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5, color: "#54524B", fontWeight: 700 }}>
              <ShieldCheck size={16} color={BRAND.success} /> 100% Genuine Brand
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5, color: "#54524B", fontWeight: 700 }}>
              {product.price < 1000 ? (
                <>
                  <Zap size={16} color="#0C831F" fill="#0C831F" /> 59 Min Express
                </>
              ) : (
                <>
                  <Truck size={16} color="#1D4ED8" /> 1-Day Heavy Transit
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


function ProductCard({ product, qty, onChange, onSelectProduct, onShareProduct }) {
  const meta = CATEGORY_META[product.cat];
  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  return (
    <div
      style={{
        background: BRAND.white,
        borderRadius: 16,
        padding: 10,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        border: "1px solid #E7E5DE",
        boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
        position: "relative",
        minWidth: 0,
        width: "100%",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "relative", cursor: "pointer", width: "100%" }} onClick={() => onSelectProduct && onSelectProduct(product)}>
        <ProductArt product={product} />
        {/* Share Button on above of product */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (onShareProduct) onShareProduct(product);
          }}
          title={`Share ${product.name} to phone`}
          style={{
            position: "absolute",
            top: 7,
            right: 7,
            zIndex: 4,
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.95)",
            border: "1px solid rgba(0, 0, 0, 0.08)",
            boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: BRAND.charcoal,
            backdropFilter: "blur(4px)",
            transition: "transform 0.15s ease",
          }}
        >
          <Share2 size={13} color={BRAND.charcoal} />
        </button>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4, minWidth: 0, overflow: "hidden" }}>
        {product.price < 1000 ? (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3.5,
              fontSize: 10,
              color: "#0C831F",
              fontWeight: 800,
              background: "#E8F5E9",
              padding: "2px 6px",
              borderRadius: 5,
              letterSpacing: "0.2px",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            <Zap size={10} fill="#0C831F" color="#0C831F" /> 59 MINS
          </div>
        ) : (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3.5,
              fontSize: 10,
              color: "#1D4ED8",
              fontWeight: 800,
              background: "#EFF6FF",
              padding: "2px 6px",
              borderRadius: 5,
              letterSpacing: "0.2px",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            <Truck size={10} color="#1D4ED8" /> 1-DAY
          </div>
        )}
        {product.brand && (
          <span
            title={product.brand}
            style={{
              fontSize: 9.5,
              fontWeight: 800,
              color: "#88857B",
              background: "#F4F3ED",
              padding: "2px 5px",
              borderRadius: 4,
              textTransform: "uppercase",
              maxWidth: "52%",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              display: "inline-block",
              flexShrink: 1,
            }}
          >
            {product.brand.split(" ")[0]}
          </span>
        )}
      </div>
      <div
        onClick={() => onSelectProduct && onSelectProduct(product)}
        style={{
          fontSize: 13,
          fontWeight: 700,
          color: BRAND.charcoal,
          lineHeight: 1.3,
          minHeight: 34,
          cursor: "pointer",
          wordBreak: "break-word",
          overflow: "hidden",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
        }}
      >
        {product.name}
      </div>
      <div style={{ fontSize: 11, color: "#8A887F", display: "flex", alignItems: "center", justifyContent: "space-between", minWidth: 0 }}>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "70%" }}>
          {product.unit}
        </span>
        {product.rating && (
          <span style={{ display: "flex", alignItems: "center", gap: 2, fontWeight: 700, color: BRAND.success, fontSize: 10.5, flexShrink: 0 }}>
            ★ {product.rating}
          </span>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "3px 6px", minWidth: 0 }}>
        <span style={{ fontWeight: 800, fontSize: 14.5, color: BRAND.charcoal, whiteSpace: "nowrap" }}>
          {currency(product.price)}
        </span>
        <span style={{ fontSize: 11.5, color: "#B0AEA5", textDecoration: "line-through", whiteSpace: "nowrap" }}>
          {currency(product.mrp)}
        </span>
        {discount > 0 && (
          <span style={{ fontSize: 10.5, color: BRAND.success, fontWeight: 800, whiteSpace: "nowrap" }}>
            {discount}% off
          </span>
        )}
      </div>
      <QtyStepper
        qty={qty}
        accent={meta.accent}
        dark={meta.dark}
        onAdd={() => onChange(product, 1)}
        onInc={() => onChange(product, qty + 1)}
        onDec={() => onChange(product, qty - 1)}
      />
    </div>
  );
}
function formatOrderDate(timestamp) {
  if (!timestamp) return "Recent Order";
  const date = new Date(timestamp);
  const now = new Date();
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
  const timeStr = date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
  if (diffDays === 0) return "Today, " + timeStr;
  if (diffDays === 1) return "Yesterday, " + timeStr;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) + ", " + timeStr;
}

const DEFAULT_PAST_ORDERS = [];

const DEFAULT_SAVED_ADDRESSES = [
  {
    id: "addr_vaishali",
    type: "Home",
    flat: "Plot 42, Amrapali Marg",
    area: "Vaishali Nagar, Jaipur",
    city: "Jaipur, Rajasthan",
    pincode: "302021",
    landmark: "Near National Handloom & Akshardham Temple",
    full: "Plot 42, Amrapali Marg, Vaishali Nagar, Jaipur, Rajasthan - 302021",
    lat: 26.9069,
    lng: 75.7412
  },
  {
    id: "addr_mansarovar",
    type: "Site / Warehouse",
    flat: "Construction Site Shed #4, Sector 7",
    area: "RIICO Industrial Area, Mansarovar, Jaipur",
    city: "Jaipur, Rajasthan",
    pincode: "302020",
    landmark: "Near Shipra Path & Technology Park",
    full: "Construction Site Shed #4, Sector 7, Mansarovar, Jaipur - 302020",
    lat: 26.8524,
    lng: 75.7672
  },
  {
    id: "addr_malviya",
    type: "Work",
    flat: "Cabin 305, 3rd Floor, Tower B",
    area: "World Trade Park (WTP), Malviya Nagar, Jaipur",
    city: "Jaipur, Rajasthan",
    pincode: "302017",
    landmark: "Near South Block Gate 2 & Gaurav Tower",
    full: "Cabin 305, 3rd Floor, Tower B, World Trade Park, Malviya Nagar, Jaipur - 302017",
    lat: 26.8538,
    lng: 75.8051
  },
  {
    id: "addr_civil_lines",
    type: "Home",
    flat: "Flat 204, Royal Palms",
    area: "Jacob Road, Civil Lines, Jaipur",
    city: "Jaipur, Rajasthan",
    pincode: "302006",
    landmark: "Near Civil Lines Metro Station & Raj Bhavan",
    full: "Flat 204, Royal Palms, Jacob Road, Civil Lines, Jaipur, Rajasthan - 302006",
    lat: 26.9080,
    lng: 75.7820
  },
  {
    id: "addr_jhotwara",
    type: "Home",
    flat: "House 18, Tara Nagar",
    area: "Kalwar Road, Jhotwara, Jaipur",
    city: "Jaipur, Rajasthan",
    pincode: "302012",
    landmark: "Near Lata Circle & Joshi Hospital",
    full: "House 18, Tara Nagar, Kalwar Road, Jhotwara, Jaipur - 302012",
    lat: 26.9480,
    lng: 75.7480
  }
];


const JAIPUR_ZONES = [
  { name: "C-Scheme / Ashok Nagar / GPO", lat: 26.9124, lng: 75.8048, pincode: "302001", area: "C-Scheme, Jaipur", keywords: ["c-scheme", "c scheme", "ashok nagar", "gpo", "vidhan sabha", "ahinsa circle", "statue circle", "mi road", "m.i. road", "bhagwan das"] },
  { name: "Pink City / Walled City", lat: 26.9250, lng: 75.8260, pincode: "302002", area: "Pink City, Jaipur", keywords: ["pink city", "johari bazar", "badi chaupar", "chhoti chaupar", "tripolia", "chandpole", "hawa mahal", "city palace", "kishanpole", "chaura rasta", "ramganj"] },
  { name: "Adarsh Nagar / Govind Marg", lat: 26.9030, lng: 75.8390, pincode: "302003", area: "Adarsh Nagar, Jaipur", keywords: ["adarsh nagar", "sethi colony", "govind marg", "gurunanak pura", "beezam"] },
  { name: "Raja Park / Tilak Nagar", lat: 26.8990, lng: 75.8280, pincode: "302004", area: "Raja Park, Jaipur", keywords: ["raja park", "tilak nagar", "jawahar nagar", "transport nagar", "dharm singh circle"] },
  { name: "Vidyadhar Nagar / Central Spine", lat: 26.9620, lng: 75.7820, pincode: "302005", area: "Vidyadhar Nagar, Jaipur", keywords: ["vidyadhar nagar", "vidhadhar", "central spine", "alkar nagar"] },
  { name: "Civil Lines / Jacob Road", lat: 26.9080, lng: 75.7820, pincode: "302006", area: "Civil Lines, Jaipur", keywords: ["civil lines", "jacob road", "railway colony", "hawa sadak", "hasanpura", "ajmer road pulia"] },
  { name: "Shastri Nagar / Science Park", lat: 26.9410, lng: 75.7950, pincode: "302007", area: "Shastri Nagar, Jaipur", keywords: ["shastri nagar", "subhash nagar", "science park", "kanwatia hospital", "panipech"] },
  { name: "Jhotwara / Kalwar Road", lat: 26.9480, lng: 75.7480, pincode: "302012", area: "Jhotwara, Jaipur", keywords: ["jhotwara", "kalwar road", "khatipura", "tara nagar", "niwaru", "lata circle", "panchwati colony", "joshimath"] },
  { name: "VKI / Murlipura / Sikar Road", lat: 26.9850, lng: 75.7680, pincode: "302013", area: "VKI Area, Jaipur", keywords: ["vki", "vishwakarma", "murlipura", "sikar road", "dadi ka phatak", "harmada"] },
  { name: "Bapu Nagar / University / JLN", lat: 26.8900, lng: 75.8150, pincode: "302015", area: "Bapu Nagar, Jaipur", keywords: ["bapu nagar", "gandhi nagar", "university", "jln marg", "moti dungri", "rajasthan university", "rambagh"] },
  { name: "Bani Park / Collectorate", lat: 26.9280, lng: 75.7920, pincode: "302016", area: "Bani Park, Jaipur", keywords: ["bani park", "collectorate", "kanti nagar", "station road", "sindhi camp", "barodia"] },
  { name: "Malviya Nagar / WTP", lat: 26.8538, lng: 75.8051, pincode: "302017", area: "Malviya Nagar, Jaipur", keywords: ["malviya nagar", "wtp", "world trade park", "gaurav tower", "gt central", "calgiri", "apex circle", "pradhan marg"] },
  { name: "Gopalpura / Tonk Phatak", lat: 26.8740, lng: 75.7890, pincode: "302018", area: "Gopalpura Bypass, Jaipur", keywords: ["gopalpura", "tonk phatak", "barkat nagar", "himmat nagar", "kisan marg", "triveni", "gopalpura bypass"] },
  { name: "Sodala / Shyam Nagar", lat: 26.8950, lng: 75.7690, pincode: "302019", area: "Sodala, Jaipur", keywords: ["sodala", "shyam nagar", "new sanganer road", "swej farm", "vivek vihar", "nandpuri", "ram nagar"] },
  { name: "Mansarovar / RIICO", lat: 26.8524, lng: 75.7672, pincode: "302020", area: "Mansarovar, Jaipur", keywords: ["mansarovar", "patel marg", "madhyam marg", "shipra path", "technology park", "varun path", "kaveri path", "swarn path"] },
  { name: "Vaishali Nagar / Queens Road", lat: 26.9069, lng: 75.7412, pincode: "302021", area: "Vaishali Nagar, Jaipur", keywords: ["vaishali nagar", "vaishali", "queens road", "amrapali", "chitrakoot", "hanuman nagar", "gautam marg", "akshardham", "national handloom"] },
  { name: "Sitapura Industrial Area", lat: 26.7720, lng: 75.8380, pincode: "302022", area: "Sitapura, Jaipur", keywords: ["sitapura", "riico sitapura", "mg hospital", "mahatma gandhi hospital", "jecrec", "poornima"] },
  { name: "Sirsi Road / Kanakpura", lat: 26.9210, lng: 75.7190, pincode: "302024", area: "Sirsi Road, Jaipur", keywords: ["sirsi road", "kanakpura", "meena wala", "bindayaka", "officers campus"] },
  { name: "Jagatpura / Mahal Road", lat: 26.8250, lng: 75.8550, pincode: "302025", area: "Jagatpura, Jaipur", keywords: ["jagatpura", "mahal road", "nri colony", "model town", "akshaya patra", "ramnagaria", "skit", "bombay hospital"] },
  { name: "Ajmer Road / DCM", lat: 26.8850, lng: 75.7150, pincode: "302026", area: "Ajmer Road, Jaipur", keywords: ["ajmer road", "dcm", "kamala nehru nagar", "heerapura", "200 feet bypass", "purani chungi", "bhankrota"] },
  { name: "Amer / Amber Fort", lat: 26.9880, lng: 75.8530, pincode: "302027", area: "Amer, Jaipur", keywords: ["amer", "amber", "delhi road", "kukus", "jal mahal"] },
  { name: "Agra Road / Jamdoli", lat: 26.8950, lng: 75.8920, pincode: "302028", area: "Agra Road, Jaipur", keywords: ["agra road", "jamdoli", "paldi meena", "luniyawas", "sisodia rani"] },
  { name: "Sanganer / Airport", lat: 26.8280, lng: 75.8000, pincode: "302029", area: "Sanganer, Jaipur", keywords: ["sanganer", "airport", "sanganer town", "terminal 2", "muhana mandi", "stadium road"] },
  { name: "Durgapura / Maharani Farm", lat: 26.8580, lng: 75.7890, pincode: "302031", area: "Durgapura, Jaipur", keywords: ["durgapura", "maharani farm", "kailash puri", "triveni nagar", "durgapura railway"] },
  { name: "Pratap Nagar / Housing Board", lat: 26.8120, lng: 75.8250, pincode: "302033", area: "Pratap Nagar, Jaipur", keywords: ["pratap nagar", "haldi ghati", "kumbha marg", "sheopur", "rhb pratap nagar"] },
  { name: "Mansarovar Ext / Muhana Road", lat: 26.8320, lng: 75.7520, pincode: "302034", area: "Mansarovar Extension, Jaipur", keywords: ["mansarovar ext", "muhana road", "dholai", "iskcon temple"] }
];

const JAIPUR_PINCODES = JAIPUR_ZONES;

function resolveJaipurPincode(lat, lng, addressText = "", osmPincode = "") {
  const textLower = (addressText || "").toLowerCase();
  let nearestZone = JAIPUR_ZONES[0];
  let minDistance = Infinity;
  if (lat && lng) {
    for (const zone of JAIPUR_ZONES) {
      const d = Math.hypot(zone.lat - lat, zone.lng - lng);
      if (d < minDistance) {
        minDistance = d;
        nearestZone = zone;
      }
    }
  }

  // 1. Check if an explicit 6-digit 302xxx PIN is in text or OSM response
  const pinMatch = (osmPincode || textLower).match(/\b(302\d{3})\b/);
  if (pinMatch) {
    const candidatePin = pinMatch[1];
    // Reject OSM's false 302001 default when outside C-Scheme
    if (candidatePin === "302001") {
      const distFromGpo = (lat && lng) ? Math.hypot(26.9124 - lat, 75.8048 - lng) : 0;
      if (distFromGpo < 0.025) {
        return { pincode: "302001", name: "C-Scheme / Ashok Nagar / GPO", area: "C-Scheme, Jaipur" };
      }
    } else {
      const matchingZone = JAIPUR_ZONES.find((z) => z.pincode === candidatePin);
      if (matchingZone) {
        if (!lat || !lng || Math.hypot(matchingZone.lat - lat, matchingZone.lng - lng) < 0.05) {
          return { pincode: matchingZone.pincode, name: matchingZone.name, area: matchingZone.area };
        }
      }
    }
  }

  // 2. Keyword match in address text for zones near the coordinates
  if (textLower) {
    for (const zone of JAIPUR_ZONES) {
      const dist = (lat && lng) ? Math.hypot(zone.lat - lat, zone.lng - lng) : 0;
      if (!lat || !lng || dist < 0.04) {
        for (const kw of zone.keywords) {
          if (textLower.includes(kw)) {
            return { pincode: zone.pincode, name: zone.name, area: zone.area };
          }
        }
      }
    }
  }

  // 3. Fallback to geographically nearest zone centroid
  return { pincode: nearestZone.pincode, name: nearestZone.name, area: nearestZone.area };
}

function getNearestJaipurLocality(lat, lng) {
  return resolveJaipurPincode(lat, lng);
}

function cleanText(str) {
  if (!str) return "";
  let clean = str
    .replace(/jaipur municipal corporation( heritage| greater)?/gi, "")
    .replace(/municipal corporation/gi, "")
    .replace(/municipal council/gi, "")
    .replace(/municipality/gi, "")
    .replace(/tehsil/gi, "")
    .replace(/district/gi, "")
    .trim();
  clean = clean.replace(/^[,s-]+|[,s-]+$/g, "");
  return clean;
}

function formatIndianAddress(data, lat, lng) {
  const isNearJaipur = (lat && lng) ? Math.hypot(26.9124 - lat, 75.7873 - lng) < 0.6 : true;
  const resolvedFallback = (lat && lng && isNearJaipur) ? resolveJaipurPincode(lat, lng) : JAIPUR_ZONES[0];
  if (!data) {
    if (isNearJaipur || (!lat && !lng)) {
      return {
        area: resolvedFallback.area,
        street: resolvedFallback.name,
        city: "Jaipur, Rajasthan",
        pincode: resolvedFallback.pincode,
        full: `${resolvedFallback.area} - ${resolvedFallback.pincode}`
      };
    }
    return {
      area: "Current Device Location",
      street: "Exact GPS Pin",
      city: "India",
      pincode: "",
      full: "Current Device Location via Live GPS"
    };
  }

  const a = data.address || {};
  const building = cleanText(a.building || a.house_name || a.amenity || a.commercial || a.office || "");
  const road = cleanText(a.road || a.street || a.residential || "");
  const neighbourhood = cleanText(a.neighbourhood || a.suburb || a.quarter || a.locality || a.village || a.hamlet || "");
  let city = cleanText(a.city || a.town || a.city_district || a.county || (isNearJaipur ? "Jaipur" : ""));
  if (!city || city.toLowerCase().includes("municipal")) {
    city = isNearJaipur ? "Jaipur" : cleanText(a.state_district || a.state || "India");
  }
  const state = cleanText(a.state || (isNearJaipur ? "Rajasthan" : ""));

  const rawPincode = (a.postcode || data.postcode || "").trim();
  const addressText = [building, road, neighbourhood, data.display_name].filter(Boolean).join(", ");

  let pincode = "";
  if (isNearJaipur) {
    const resolved = resolveJaipurPincode(lat, lng, addressText, rawPincode);
    pincode = resolved.pincode;
  } else {
    // True PIN code anywhere in India
    const pinMatch = (rawPincode || addressText).match(/\b(\d{6})\b/);
    pincode = pinMatch ? pinMatch[1] : rawPincode;
  }

  const primaryLocality = neighbourhood || road || building || (isNearJaipur ? resolveJaipurPincode(lat, lng).area.split(",")[0].trim() : city);
  const areaName = `${primaryLocality}${city ? `, ${city}` : ""}`;

  const parts = [
    building,
    road,
    neighbourhood,
    city,
    state + (pincode ? ` - ${pincode}` : "")
  ].filter(Boolean);

  const cleanParts = parts.filter((val, i, arr) => arr.indexOf(val) === i && !val.toLowerCase().includes("municipal"));
  const fullAddress = cleanParts.join(", ");

  return {
    area: areaName,
    street: [building, road, neighbourhood].filter(Boolean).join(", ") || primaryLocality,
    city: state ? `${city}, ${state}` : city,
    pincode: pincode,
    full: fullAddress
  };
}



function GoogleMapView({ lat, lng, onLocationChange, isLocating, onUseCurrentLocation, permissionState }) {
  const mapContainerRef = useRef(null);
  const leafletMapRef = useRef(null);
  const leafletTileRef = useRef(null);
  const googleMapRef = useRef(null);
  const [mapType, setMapType] = useState("roadmap"); // "roadmap" | "hybrid"
  const [isDragging, setIsDragging] = useState(false);
  const [activeEngine, setActiveEngine] = useState("detecting"); // "google" | "tiles"

  // Initialize Map Engine (Google Maps JavaScript API preferred)
  useEffect(() => {
    let unmounted = false;
    let dragListener = null;
    let idleListener = null;

    const setupGoogleMap = (maps) => {
      if (!mapContainerRef.current || googleMapRef.current || unmounted) return;

      // Clean up Leaflet if it was temporarily initialized
      if (leafletMapRef.current) {
        try {
          leafletMapRef.current.remove();
        } catch (e) {}
        leafletMapRef.current = null;
      }

      try {
        const map = new maps.Map(mapContainerRef.current, {
          center: { lat: Number(lat) || 28.6369, lng: Number(lng) || 77.3712 },
          zoom: 17,
          mapTypeId: mapType === "hybrid" ? maps.MapTypeId.HYBRID : maps.MapTypeId.ROADMAP,
          disableDefaultUI: true,
          gestureHandling: "greedy",
          clickableIcons: false,
          fullscreenControl: false,
          streetViewControl: false,
        });

        dragListener = map.addListener("dragstart", () => {
          setIsDragging(true);
        });

        idleListener = map.addListener("idle", () => {
          setIsDragging(false);
          const center = map.getCenter();
          if (center && onLocationChange) {
            onLocationChange(center.lat(), center.lng());
          }
        });

        googleMapRef.current = map;
        setActiveEngine("google");
      } catch (err) {
        console.warn("[HomeFast] Google Maps API init error, falling back to tiles:", err);
        setupLeafletMap();
      }
    };

    const setupLeafletMap = () => {
      const L = window.L;
      if (!L || !mapContainerRef.current || leafletMapRef.current || googleMapRef.current || unmounted) return;

      try {
        if (mapContainerRef.current && mapContainerRef.current._leaflet_id) {
          delete mapContainerRef.current._leaflet_id;
        }

        const map = L.map(mapContainerRef.current, {
          center: [Number(lat) || 28.6369, Number(lng) || 77.3712],
          zoom: 17,
          zoomControl: false,
          attributionControl: false,
        });

        const googleTileUrl =
          mapType === "hybrid"
            ? "https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
            : "https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}";

        const layer = L.tileLayer(googleTileUrl, {
          maxZoom: 20,
          subdomains: ["mt0", "mt1", "mt2", "mt3"],
        }).addTo(map);

        leafletTileRef.current = layer;

        map.on("movestart", () => setIsDragging(true));
        map.on("moveend", () => {
          setIsDragging(false);
          const center = map.getCenter();
          if (onLocationChange) {
            onLocationChange(center.lat, center.lng);
          }
        });

        leafletMapRef.current = map;
        setActiveEngine("tiles");

        setTimeout(() => {
          if (leafletMapRef.current) {
            leafletMapRef.current.invalidateSize();
          }
        }, 150);
      } catch (e) {
        console.warn("[HomeFast] Leaflet tile init error:", e);
      }
    };

    // If Google Maps API is already loaded in window
    if (typeof window !== "undefined" && window.google?.maps?.Map) {
      setupGoogleMap(window.google.maps);
    } else {
      // Listen for window event dispatched by HTML script loader
      const onGoogleMapsReady = () => {
        window.removeEventListener("google-maps-ready", onGoogleMapsReady);
        if (!unmounted && window.google?.maps?.Map && !googleMapRef.current) {
          setupGoogleMap(window.google.maps);
        }
      };
      window.addEventListener("google-maps-ready", onGoogleMapsReady);

      // Safe timeout: if Google Maps JS API script doesn't resolve in 800ms, use resilient Leaflet Google tiles
      const timer = setTimeout(() => {
        if (!unmounted && !googleMapRef.current && !leafletMapRef.current) {
          setupLeafletMap();
        }
      }, 800);

      return () => {
        window.removeEventListener("google-maps-ready", onGoogleMapsReady);
        clearTimeout(timer);
      };
    }

    return () => {
      unmounted = true;
      if (dragListener && window.google?.maps?.event) {
        window.google.maps.event.removeListener(dragListener);
      }
      if (idleListener && window.google?.maps?.event) {
        window.google.maps.event.removeListener(idleListener);
      }
      if (googleMapRef.current) {
        googleMapRef.current = null;
      }
      if (leafletMapRef.current) {
        try {
          leafletMapRef.current.remove();
        } catch (e) {}
        leafletMapRef.current = null;
      }
    };
  }, []);

  // Sync center when props change from external search/GPS
  useEffect(() => {
    if (googleMapRef.current) {
      const center = googleMapRef.current.getCenter();
      if (center && (Math.abs(center.lat() - lat) > 0.0001 || Math.abs(center.lng() - lng) > 0.0001)) {
        googleMapRef.current.panTo({ lat: Number(lat), lng: Number(lng) });
      }
    } else if (leafletMapRef.current) {
      leafletMapRef.current.invalidateSize();
      const current = leafletMapRef.current.getCenter();
      if (Math.abs(current.lat - lat) > 0.0001 || Math.abs(current.lng - lng) > 0.0001) {
        leafletMapRef.current.flyTo([lat, lng], 17, { animate: true, duration: 0.8 });
      }
    }
  }, [lat, lng]);

  // Switch between Google Roadmap & Google Satellite
  const toggleMapType = () => {
    const nextType = mapType === "roadmap" ? "hybrid" : "roadmap";
    setMapType(nextType);

    if (googleMapRef.current && window.google?.maps) {
      googleMapRef.current.setMapTypeId(
        nextType === "hybrid" ? window.google.maps.MapTypeId.HYBRID : window.google.maps.MapTypeId.ROADMAP
      );
    } else if (leafletMapRef.current && window.L) {
      if (leafletTileRef.current) {
        leafletMapRef.current.removeLayer(leafletTileRef.current);
      }
      const newUrl =
        nextType === "hybrid"
          ? "https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
          : "https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}";
      const layer = window.L.tileLayer(newUrl, {
        maxZoom: 20,
        subdomains: ["mt0", "mt1", "mt2", "mt3"],
      }).addTo(leafletMapRef.current);
      leafletTileRef.current = layer;
    }
  };

  const zoomIn = () => {
    if (googleMapRef.current) {
      googleMapRef.current.setZoom((googleMapRef.current.getZoom() || 17) + 1);
    } else if (leafletMapRef.current) {
      leafletMapRef.current.zoomIn();
    }
  };

  const zoomOut = () => {
    if (googleMapRef.current) {
      googleMapRef.current.setZoom(Math.max(1, (googleMapRef.current.getZoom() || 17) - 1));
    } else if (leafletMapRef.current) {
      leafletMapRef.current.zoomOut();
    }
  };

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  return (
    <div style={{ position: "relative", width: "100%", height: 300, background: "#E5E3DF", overflow: "hidden" }}>
      {/* Map DOM Container */}
      <div ref={mapContainerRef} style={{ width: "100%", height: "100%" }} />

      {/* Permission Blocked Floating Warning */}
      {permissionState === "denied" && (
        <div
          style={{
            position: "absolute",
            top: 48,
            left: 10,
            right: 10,
            zIndex: 1001,
            background: "#FFF4F2",
            border: "1.5px solid #EA4335",
            borderRadius: 8,
            padding: "6px 10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
          }}
        >
          <div style={{ fontSize: 11, color: "#C5221F", fontWeight: 700, display: "flex", alignItems: "center", gap: 5 }}>
            <span>🔒</span>
            <span>Location blocked in browser. Click 🔒 in address bar to Allow.</span>
          </div>
          <button
            type="button"
            onClick={onUseCurrentLocation}
            style={{
              background: "#EA4335",
              color: "#FFF",
              border: "none",
              padding: "3px 8px",
              borderRadius: 5,
              fontSize: 10.5,
              fontWeight: 800,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Center Blinkit Bouncing Pin Marker */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: `translate(-50%, ${isDragging ? "-115%" : "-100%"})`,
          transition: "transform 0.18s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
          pointerEvents: "none",
          zIndex: 1000,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            background: BRAND.charcoal,
            color: BRAND.white,
            fontSize: 10.5,
            fontWeight: 800,
            padding: "4px 10px",
            borderRadius: 20,
            boxShadow: "0 4px 12px rgba(0,0,0,0.35)",
            display: "flex",
            alignItems: "center",
            gap: 6,
            marginBottom: 3,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: BRAND.amber }} />
          {isDragging ? "Locating on Google Maps..." : "Order will be delivered here ⚡ 59 min"}
        </div>
        <MapPin size={40} color="#EA4335" fill="#EA4335" style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.4))" }} />
        <div
          style={{
            width: isDragging ? 8 : 12,
            height: isDragging ? 3 : 5,
            borderRadius: "50%",
            background: "rgba(0,0,0,0.35)",
            marginTop: -2,
            transition: "all 0.18s ease",
          }}
        />
      </div>

      {/* Top Left: Google Maps Brand Badge & Layer Switcher */}
      <div style={{ position: "absolute", top: 10, left: 10, zIndex: 1000, display: "flex", gap: 6, alignItems: "center" }}>
        <button
          type="button"
          onClick={toggleMapType}
          style={{
            background: BRAND.white,
            border: "1px solid #DCD9D0",
            padding: "6px 10px",
            borderRadius: 8,
            fontSize: 11,
            fontWeight: 800,
            color: BRAND.charcoal,
            cursor: "pointer",
            boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <span>{mapType === "roadmap" ? "🛰️ Satellite" : "🗺️ Google Map"}</span>
        </button>

        {/* Google Maps Engine Active Indicator */}
        <div
          style={{
            background: "rgba(255,255,255,0.96)",
            border: "1px solid #DCD9D0",
            padding: "5px 9px",
            borderRadius: 8,
            fontSize: 10.5,
            fontWeight: 800,
            color: "#1A73E8",
            display: "flex",
            alignItems: "center",
            gap: 5,
            boxShadow: "0 2px 8px rgba(0,0,0,0.14)",
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: activeEngine === "google" ? "#34A853" : "#FBBC05", boxShadow: "0 0 5px rgba(52,168,83,0.6)" }} />
          <span>{activeEngine === "google" ? "Google Maps API" : "Google Maps"}</span>
        </div>
      </div>

      {/* Top Right: Open in Google Maps App Button */}
      <a
        href={googleMapsUrl}
        target="_blank"
        rel="noreferrer"
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          background: BRAND.white,
          border: "1px solid #DCD9D0",
          padding: "6px 11px",
          borderRadius: 8,
          fontSize: 11,
          fontWeight: 800,
          color: BRAND.charcoal,
          textDecoration: "none",
          boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
          display: "flex",
          alignItems: "center",
          gap: 5,
          zIndex: 1000,
        }}
      >
        <span style={{ color: "#4285F4", fontWeight: 800 }}>G</span>
        <span>Google Maps ↗</span>
      </a>

      {/* Bottom Right: Zoom & GPS Controls */}
      <div style={{ position: "absolute", bottom: 12, right: 12, zIndex: 1000, display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ display: "flex", flexDirection: "column", background: BRAND.white, borderRadius: 8, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.2)" }}>
          <button
            type="button"
            onClick={zoomIn}
            style={{ width: 32, height: 30, border: "none", background: "none", fontWeight: 800, fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", borderBottom: "1px solid #EFEFEA" }}
          >
            +
          </button>
          <button
            type="button"
            onClick={zoomOut}
            style={{ width: 32, height: 30, border: "none", background: "none", fontWeight: 800, fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            -
          </button>
        </div>

        <button
          type="button"
          onClick={onUseCurrentLocation}
          style={{
            background: BRAND.white,
            padding: "8px 12px",
            borderRadius: 20,
            border: "1px solid #DCD9D0",
            boxShadow: "0 3px 12px rgba(0,0,0,0.22)",
            display: "flex",
            alignItems: "center",
            gap: 5,
            cursor: "pointer",
            fontSize: 11.5,
            fontWeight: 800,
            color: BRAND.charcoal,
          }}
        >
          <LocateFixed size={15} color="#EA4335" />
          {isLocating ? "Locating..." : "Exact GPS"}
        </button>
      </div>

      {/* Google Maps Trademark attribution watermark */}
      <div
        style={{
          position: "absolute",
          bottom: 2,
          left: 4,
          zIndex: 999,
          background: "rgba(255,255,255,0.75)",
          padding: "1px 5px",
          borderRadius: 3,
          fontSize: 9,
          color: "#444",
          fontWeight: 700,
          pointerEvents: "none",
        }}
      >
        Google Maps Exact
      </div>
    </div>
  );
}



function AddressModal({
  isOpen,
  onClose,
  activeAddress,
  onSelectAddress,
  savedAddresses,
  onSaveAddress,
  onDeleteAddress
}) {
  useBodyScrollLock(isOpen);
  const [mode, setMode] = useState("select"); // "select" | "form" | "map"
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState("");
  const [permissionState, setPermissionState] = useState("prompt"); // "prompt" | "granted" | "denied" | "unsupported"

  const geocodeTimerRef = useRef(null);

  // Map Coordinates & Detected Reference Info
  const [mapCoords, setMapCoords] = useState({
    lat: activeAddress?.lat || 26.9069,
    lng: activeAddress?.lng || 75.7412
  });
  const [detectedLocation, setDetectedLocation] = useState({
    area: activeAddress?.area || "Vaishali Nagar, Jaipur",
    city: activeAddress?.city || "Jaipur, Rajasthan",
    pincode: activeAddress?.pincode || "302021",
    street: activeAddress?.street || "Amrapali Marg"
  });

  // Clean Address Form Fields - Always Empty when adding new
  const [formFlat, setFormFlat] = useState("");
  const [formArea, setFormArea] = useState("");
  const [formLandmark, setFormLandmark] = useState("");
  const [formPincode, setFormPincode] = useState("302021");
  const [formCity, setFormCity] = useState("Jaipur, Rajasthan");
  const [formType, setFormType] = useState("Home");
  const [formError, setFormError] = useState("");
  const [editingId, setEditingId] = useState(null);

  // When modal opens, query browser geolocation permission status and listen for changes
  useEffect(() => {
    if (!isOpen) {
      setMode("select");
      setSearchQuery("");
      setSearchResults([]);
      setFormError("");
      return;
    }

    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions
        .query({ name: "geolocation" })
        .then((status) => {
          setPermissionState(status.state);
          status.onchange = () => {
            setPermissionState(status.state);
            if (status.state === "granted") {
              handleUseCurrentLocation();
            }
          };
        })
        .catch(() => {});
    }
  }, [isOpen]);

  // Start fresh clean address entry (empty fields)
  const handleAddNew = () => {
    const loc = getNearestJaipurLocality(mapCoords.lat, mapCoords.lng);
    setFormFlat("");
    setFormArea("");
    setFormLandmark("");
    setFormPincode(detectedLocation.pincode || loc.pincode);
    setFormCity("Jaipur, Rajasthan");
    setFormType("Home");
    setFormError("");
    setEditingId(null);
    setMode("form");
  };

  // Edit existing address (pre-populates only that address)
  const handleEditAddress = (addr) => {
    setFormFlat(addr.flat || "");
    setFormArea(addr.area || "");
    setFormLandmark(addr.landmark || "");
    setFormPincode(addr.pincode || "302021");
    setFormCity(addr.city || "Jaipur, Rajasthan");
    setFormType(addr.type || "Home");
    setMapCoords({ lat: addr.lat || 26.9069, lng: addr.lng || 75.7412 });
    setEditingId(addr.id);
    setFormError("");
    setMode("form");
  };

  // Instant JAIPUR_ZONES search (0ms) + OpenStreetMap background fallback
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }
    const qLower = searchQuery.toLowerCase().trim();

    // 1. Instant local match in JAIPUR_ZONES (0ms latency!)
    const localMatches = JAIPUR_ZONES.filter((z) => {
      if (z.pincode.startsWith(qLower) || z.pincode === qLower) return true;
      if (z.name.toLowerCase().includes(qLower)) return true;
      if (z.area.toLowerCase().includes(qLower)) return true;
      return z.keywords.some((kw) => kw.includes(qLower) || qLower.includes(kw));
    }).map((z) => ({
      place_id: "zone_" + z.pincode,
      display_name: `${z.area} (PIN: ${z.pincode}) - ${z.name}`,
      lat: String(z.lat),
      lon: String(z.lng),
      isJaipurZone: true,
      pincode: z.pincode,
      area: z.area
    }));

    setSearchResults(localMatches);

    // 2. Query Nominatim if search is not purely a numeric pincode
    if (!/^\d{4,6}$/.test(qLower)) {
      const timer = setTimeout(async () => {
        setIsSearching(true);
        try {
          const queryWithCity = qLower.includes("jaipur")
            ? searchQuery + ", India"
            : searchQuery + ", Jaipur, Rajasthan, India";
          const res = await fetch(
            "https://nominatim.openstreetmap.org/search?format=jsonv2&q=" +
              encodeURIComponent(queryWithCity) +
              "&countrycodes=in&limit=6&addressdetails=1"
          );
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) {
              setSearchResults((prev) => {
                const combined = [...localMatches];
                data.forEach((item) => {
                  if (!combined.some((c) => Math.hypot(parseFloat(c.lat) - parseFloat(item.lat), parseFloat(c.lon) - parseFloat(item.lon)) < 0.005)) {
                    combined.push(item);
                  }
                });
                return combined.slice(0, 8);
              });
            }
          }
        } catch (err) {
          console.error("Address search error:", err);
        } finally {
          setIsSearching(false);
        }
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [searchQuery]);

  // High-accuracy reverse geocoding with sanitization & exact PIN assignment
  const reverseGeocode = async (lat, lng) => {
    try {
      let data = null;
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`
        );
        if (res.ok) {
          data = await res.json();
        }
      } catch (e) {
        console.warn("Nominatim reverse geocode error:", e);
      }

      if (!data || !data.address) {
        try {
          const bgRes = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
          );
          if (bgRes.ok) {
            data = await bgRes.json();
          }
        } catch (e) {
          console.warn("Secondary geocoder error:", e);
        }
      }

      const parsed = formatIndianAddress(data, lat, lng);
      setDetectedLocation({
        area: parsed.area,
        city: parsed.city,
        pincode: parsed.pincode,
        street: parsed.street,
        full: parsed.full
      });
      setFormPincode(parsed.pincode);
      setFormCity(parsed.city);
    } catch (err) {
      console.error("Reverse geocoding error:", err);
      const fallback = getNearestJaipurLocality(lat, lng);
      setDetectedLocation({
        area: fallback.area,
        city: "Jaipur, Rajasthan",
        pincode: fallback.pincode,
        street: fallback.name,
        full: `${fallback.area} - ${fallback.pincode}`
      });
      setFormPincode(fallback.pincode);
    }
  };

  // Debounced reverse geocode that immediately updates pincode + locality banner with 0ms lag
  const debouncedReverseGeocode = (lat, lng) => {
    if (geocodeTimerRef.current) clearTimeout(geocodeTimerRef.current);
    const instantZone = resolveJaipurPincode(lat, lng);
    setDetectedLocation((prev) => ({
      ...prev,
      area: instantZone.area,
      pincode: instantZone.pincode,
      city: "Jaipur, Rajasthan",
    }));
    setFormPincode(instantZone.pincode);

    geocodeTimerRef.current = setTimeout(() => {
      reverseGeocode(lat, lng);
    }, 350);
  };

  // High-accuracy live location fetcher with permission error handling
  const handleUseCurrentLocation = () => {
    const isInsecureLan =
      typeof window !== "undefined" &&
      !window.isSecureContext &&
      window.location.protocol === "http:" &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1";

    if (!navigator.geolocation) {
      setLocationStatus("Geolocation is not supported by this browser.");
      setPermissionState("unsupported");
      return;
    }

    setIsLocating(true);
    setLocationStatus("Requesting live device GPS permission...");

    const finishWithCoords = async (lat, lng, label, accuracy) => {
      setMapCoords({ lat, lng });
      const isNearJaipur = Math.hypot(26.9124 - lat, 75.7873 - lng) < 0.6;
      if (isNearJaipur) {
        const zone = resolveJaipurPincode(lat, lng);
        setDetectedLocation({
          area: zone.area,
          city: "Jaipur, Rajasthan",
          pincode: zone.pincode,
          street: zone.name,
          full: `${zone.area} - ${zone.pincode}`,
        });
        setFormArea(zone.area);
        setFormPincode(zone.pincode);
        setFormCity("Jaipur, Rajasthan");
      } else {
        setDetectedLocation({
          area: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
          city: "Detecting city...",
          pincode: "",
          street: "Live GPS Pin",
          full: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        });
      }

      setIsLocating(false);
      setPermissionState("granted");

      if (accuracy && accuracy < 100) {
        setLocationStatus(`🎯 Precise GPS locked (±${Math.round(accuracy)}m)`);
      } else if (accuracy && accuracy <= 2000) {
        setLocationStatus(`📍 Live location locked (±${Math.round(accuracy)}m)`);
      } else {
        setLocationStatus(`📍 Live location via ${label}`);
      }

      setMode("map");
      await reverseGeocode(lat, lng);
    };

    // If on insecure HTTP on local network, mobile browsers (Chrome/Safari) refuse to prompt!
    if (isInsecureLan) {
      setIsLocating(false);
      setPermissionState("insecure");
      setLocationStatus("Local network HTTP blocks GPS permission. Mapped via Network IP.");
      // Fetch network IP coordinates fallback
      fetch("/api/geo/ip-location")
        .then((r) => r.json())
        .then((ipData) => {
          if (ipData && ipData.latitude && ipData.longitude) {
            finishWithCoords(ipData.latitude, ipData.longitude, "Network IP", 5000);
          } else {
            finishWithCoords(26.9069, 75.7412, "Jaipur Central", 5000);
          }
        })
        .catch(() => {
          finishWithCoords(26.9069, 75.7412, "Jaipur Central", 5000);
        });
      return;
    }

    // Step 1: Request live GPS coordinates (native browser permission prompt)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPermissionState("granted");
        finishWithCoords(
          pos.coords.latitude,
          pos.coords.longitude,
          "High-Accuracy GPS",
          pos.coords.accuracy
        );
      },
      (highErr) => {
        console.warn("Geolocation position error:", highErr.code, highErr.message);

        // Check if error is due to insecure origin
        if (
          !window.isSecureContext ||
          (highErr.message && (highErr.message.includes("Only secure origins") || highErr.message.includes("secure context")))
        ) {
          setIsLocating(false);
          setPermissionState("insecure");
          setLocationStatus("Mobile browsers require HTTPS to prompt for GPS permission.");
          fetch("/api/geo/ip-location")
            .then((r) => r.json())
            .then((ipData) => {
              if (ipData && ipData.latitude && ipData.longitude) {
                finishWithCoords(ipData.latitude, ipData.longitude, "Network IP", 5000);
              }
            })
            .catch(() => {});
          return;
        }

        // 1. Permission Denied (User explicitly selected Block)
        if (highErr.code === 1 || highErr.code === (highErr.PERMISSION_DENIED || 1)) {
          setPermissionState("denied");
          setIsLocating(false);
          setLocationStatus("Permission denied. Tap address bar lock icon to allow location access.");
          return;
        }

        // 2. Hardware GPS unavailable or timeout -> fallback to low accuracy Wi-Fi positioning
        setLocationStatus("Refining via Wi-Fi network positioning...");
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setPermissionState("granted");
            finishWithCoords(
              pos.coords.latitude,
              pos.coords.longitude,
              "Wi-Fi Positioning",
              pos.coords.accuracy
            );
          },
          async (lowErr) => {
            console.warn("Wi-Fi positioning error:", lowErr.code, lowErr.message);
            if (lowErr.code === 1 || lowErr.code === (lowErr.PERMISSION_DENIED || 1)) {
              setPermissionState("denied");
              setIsLocating(false);
              setLocationStatus("Permission blocked in browser settings.");
              return;
            }

            // Fallback: Backend IP location lookup
            setLocationStatus("Acquiring network IP coordinates...");
            try {
              const ipRes = await fetch("/api/geo/ip-location");
              const ipData = await ipRes.json();
              if (ipData && ipData.latitude && ipData.longitude) {
                finishWithCoords(ipData.latitude, ipData.longitude, "Network IP", 5000);
                return;
              }
            } catch (ipErr) {
              console.warn("IP Geolocation failed:", ipErr);
            }
            finishWithCoords(26.9069, 75.7412, "Jaipur Central", 5000);
          },
          { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 }
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 25000, // 25s so user has plenty of time to view & click 'Allow' in the browser dialog
        maximumAge: 0   // Fresh live reading
      }
    );
  };

  // Quick preset locality selector
  const handleSelectPreset = (name, lat, lng, pin) => {
    setMapCoords({ lat, lng });
    const targetPin = pin || resolveJaipurPincode(lat, lng).pincode;
    setDetectedLocation({
      area: `${name}, Jaipur`,
      city: "Jaipur, Rajasthan",
      pincode: targetPin,
      street: name,
      full: `${name}, Jaipur - ${targetPin}`
    });
    setFormArea(`${name}, Jaipur`);
    setFormPincode(targetPin);
    setFormCity("Jaipur, Rajasthan");
    reverseGeocode(lat, lng);
    setLocationStatus(`Selected ${name} (PIN ${targetPin})`);
    setMode("map");
  };

  const handleSelectSearchResult = (item) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    
    // If it was one of our curated JAIPUR_ZONES
    if (item.isJaipurZone && item.pincode) {
      setMapCoords({ lat, lng });
      setDetectedLocation({
        area: item.area,
        city: "Jaipur, Rajasthan",
        pincode: item.pincode,
        street: item.area.split(",")[0],
        full: `${item.area} - ${item.pincode}`
      });
      setFormFlat("");
      setFormArea(item.area);
      setFormPincode(item.pincode);
      setFormCity("Jaipur, Rajasthan");
      setSearchResults([]);
      setSearchQuery("");
      setLocationStatus(`Located ${item.area} (PIN ${item.pincode})`);
      setMode("map");
      return;
    }

    const parsed = formatIndianAddress(item, lat, lng);
    setMapCoords({ lat, lng });
    setDetectedLocation({
      area: parsed.area,
      city: parsed.city,
      pincode: parsed.pincode,
      street: parsed.street,
      full: parsed.full
    });
    setFormFlat("");
    setFormArea(parsed.full || item.display_name);
    setFormPincode(parsed.pincode);
    setFormCity(parsed.city || "Jaipur, Rajasthan");
    setSearchResults([]);
    setSearchQuery("");
    setLocationStatus(`Located ${parsed.area} (PIN ${parsed.pincode})`);
    setMode("map");
  };

  // Instant 1-tap delivery directly to detected map location
  const handleQuickDeliver = () => {
    const targetArea = detectedLocation.area || "Vaishali Nagar, Jaipur";
    const targetPin = detectedLocation.pincode || "302021";
    const targetCity = detectedLocation.city || "Jaipur, Rajasthan";
    const fullAddr = `${detectedLocation.street || targetArea.split(",")[0]}, ${targetArea}, ${targetCity} - ${targetPin}`;
    const newAddr = {
      id: "addr_" + Date.now(),
      type: "Home",
      flat: detectedLocation.street || targetArea.split(",")[0],
      area: targetArea,
      city: targetCity,
      pincode: targetPin,
      landmark: "",
      full: fullAddr,
      lat: mapCoords.lat,
      lng: mapCoords.lng
    };
    onSaveAddress(newAddr);
    onSelectAddress(newAddr);
    onClose();
  };

  const handleSaveAndDeliver = () => {
    if (!formFlat.trim()) {
      setFormError("Please enter Flat / House / Building / Floor No.");
      return;
    }
    if (!formArea.trim()) {
      setFormError("Please enter Street / Colony / Road / Locality");
      return;
    }
    setFormError("");

    const fullAddr = `${formFlat.trim()}, ${formArea.trim()}` +
      (formLandmark.trim() ? `, Near ${formLandmark.trim()}` : "") +
      (formCity.trim() ? `, ${formCity.trim()}` : "") +
      (formPincode.trim() ? ` - ${formPincode.trim()}` : "");

    const newAddr = {
      id: editingId || "addr_" + Date.now(),
      type: formType,
      flat: formFlat.trim(),
      area: formArea.trim(),
      city: formCity.trim() || detectedLocation.city,
      pincode: formPincode.trim() || detectedLocation.pincode,
      landmark: formLandmark.trim(),
      full: fullAddr,
      lat: mapCoords.lat,
      lng: mapCoords.lng
    };

    onSaveAddress(newAddr);
    onSelectAddress(newAddr);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        background: "rgba(0,0,0,0.65)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        backdropFilter: "blur(3px)",
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 430,
          background: BRAND.white,
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
          maxHeight: "92vh",
          overflowY: "auto",
          boxShadow: "0 -10px 40px rgba(0,0,0,0.3)",
          display: "flex",
          flexDirection: "column",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* AddressModalDragHandle */}
        <div style={{ width: 38, height: 4, background: "#D8D6CE", borderRadius: 999, margin: "8px auto 4px", flexShrink: 0 }} />
        {/* Header */}
        <div
          style={{
            padding: "12px 16px 12px",
            borderBottom: "1px solid #EAE8E0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "sticky",
            top: 0,
            background: BRAND.white,
            zIndex: 1010,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {mode !== "select" && (
              <button
                onClick={() => setMode("select")}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "4px 8px 4px 0",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <ArrowLeft size={19} color={BRAND.charcoal} />
              </button>
            )}
            <div>
              <div style={{ fontWeight: 800, fontSize: 16, color: BRAND.charcoal, display: "flex", alignItems: "center", gap: 6 }}>
                <span>{mode === "select" ? "Delivery Location" : mode === "map" ? "Google Maps Location" : "Address Details"}</span>
              </div>
              <div style={{ fontSize: 11.5, color: BRAND.success, fontWeight: 700, display: "flex", alignItems: "center", gap: 4 }}>
                <Clock size={12} /> 59 Minutes Express Delivery
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "#F2F1EC",
              border: "none",
              width: 30,
              height: 30,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={16} color={BRAND.charcoal} />
          </button>
        </div>

        {/* ================= MODE: SELECT ADDRESS / SEARCH ================= */}
        {mode === "select" && (
          <div style={{ padding: 16 }}>
            {/* Search Location Input with 1-tap clear */}
            <div style={{ position: "relative", marginBottom: 12 }}>
              <div
                style={{
                  background: "#F5F4EE",
                  borderRadius: 12,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "11px 14px",
                  border: "1px solid #E2E0D6",
                }}
              >
                <Search size={17} color="#8A887F" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Jaipur area, landmark, street, colony..."
                  style={{
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    fontSize: 13,
                    width: "100%",
                    fontFamily: "inherit",
                  }}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    style={{ background: "#E5E3DC", border: "none", borderRadius: "50%", width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0 }}
                  >
                    <X size={12} color="#555" />
                  </button>
                )}
              </div>

              {/* Autocomplete Results Dropdown */}
              {searchResults.length > 0 && (
                <div
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    right: 0,
                    zIndex: 1050,
                    background: BRAND.white,
                    borderRadius: 12,
                    boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
                    border: "1px solid #E2E0D6",
                    marginTop: 6,
                    overflow: "hidden",
                    maxHeight: 220,
                    overflowY: "auto",
                  }}
                >
                  {searchResults.map((item) => (
                    <div
                      key={item.place_id}
                      onClick={() => handleSelectSearchResult(item)}
                      style={{
                        padding: "10px 14px",
                        borderBottom: "1px solid #F0EFE9",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <MapPin size={16} color="#EA4335" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 12.5, color: BRAND.charcoal }}>
                          {cleanText(item.display_name.split(",")[0])}
                        </div>
                        <div style={{ fontSize: 11, color: "#8E8B81", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {cleanText(item.display_name)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Insecure Origin on Local Network Guide Banner */}
            {(permissionState === "insecure" || (typeof window !== "undefined" && !window.isSecureContext && window.location.protocol === "http:")) && (
              <div
                style={{
                  background: "#FFFBEB",
                  border: "1.5px solid #F59E0B",
                  borderRadius: 14,
                  padding: "13px 15px",
                  marginBottom: 14,
                  boxShadow: "0 2px 10px rgba(245,158,11,0.12)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <div
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: "50%",
                      background: "#F59E0B",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#FFF",
                      flexShrink: 0,
                    }}
                  >
                    <Lock size={15} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 13, color: "#92400E" }}>
                      HTTPS Required for Mobile GPS
                    </div>
                    <div style={{ fontSize: 11, color: "#B45309", marginTop: 1 }}>
                      Mobile Chrome &amp; Safari strictly block location permission on plain HTTP.
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    background: "#FFFFFF",
                    borderRadius: 10,
                    padding: "9px 12px",
                    border: "1px solid #FDE68A",
                    fontSize: 11.5,
                    color: "#374151",
                    lineHeight: 1.45,
                    marginBottom: 10,
                  }}
                >
                  We have mapped your location via Network IP. For <b>exact live GPS coordinates</b>, tap below to switch to secure HTTPS:
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const host = window.location.hostname || "192.168.29.220";
                    window.location.href = `https://${host}:3000/`;
                  }}
                  style={{
                    width: "100%",
                    background: "#0C831F",
                    color: "#FFF",
                    border: "none",
                    padding: "10px 14px",
                    borderRadius: 9,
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
                  <Lock size={14} /> Open via Secure HTTPS (Enable Live GPS)
                </button>
              </div>
            )}

            {/* Permission Denied Guide Banner */}
            {permissionState === "denied" && (
              <div
                style={{
                  background: "#FFF4F2",
                  border: "1.5px solid #EA4335",
                  borderRadius: 14,
                  padding: "13px 15px",
                  marginBottom: 14,
                  boxShadow: "0 2px 10px rgba(234,67,53,0.1)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: "#EA4335",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#FFF",
                      flexShrink: 0,
                      fontWeight: 900,
                      fontSize: 14,
                    }}
                  >
                    🔒
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 13.5, color: "#C5221F" }}>
                      Location Permission Blocked in Browser
                    </div>
                    <div style={{ fontSize: 11, color: "#7F1D1D", marginTop: 1 }}>
                      Your browser has blocked live location access for this site.
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    background: "#FFFFFF",
                    borderRadius: 10,
                    padding: "9px 12px",
                    border: "1px solid #FCDAD7",
                    fontSize: 11.5,
                    color: "#374151",
                    lineHeight: 1.45,
                    marginBottom: 10,
                  }}
                >
                  <div style={{ fontWeight: 800, color: "#1F2937", marginBottom: 3 }}>
                    To enable live GPS on map:
                  </div>
                  <div style={{ display: "flex", gap: 6, marginBottom: 2 }}>
                    <span style={{ fontWeight: 800 }}>1.</span>
                    <span>Click the <b>🔒 Lock</b> or <b>Site Settings</b> icon next to the address bar URL.</span>
                  </div>
                  <div style={{ display: "flex", gap: 6, marginBottom: 2 }}>
                    <span style={{ fontWeight: 800 }}>2.</span>
                    <span>Find <b>Location</b> and change it from <i>Block</i> to <b>Allow</b>.</span>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <span style={{ fontWeight: 800 }}>3.</span>
                    <span>Click the button below to retry.</span>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    style={{
                      flex: 1,
                      background: "#EA4335",
                      color: "#FFF",
                      border: "none",
                      padding: "9px 12px",
                      borderRadius: 9,
                      fontWeight: 800,
                      fontSize: 12,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                    }}
                  >
                    <RotateCcw size={14} /> Retry Live Location
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("map")}
                    style={{
                      background: "#FFFFFF",
                      color: "#333",
                      border: "1px solid #DCD9D0",
                      padding: "9px 12px",
                      borderRadius: 9,
                      fontWeight: 700,
                      fontSize: 12,
                      cursor: "pointer",
                    }}
                  >
                    Select on Map
                  </button>
                </div>
              </div>
            )}

            {/* Waiting for Browser Permission Prompt Banner */}
            {isLocating && (
              <div
                style={{
                  background: "#EFF6FF",
                  border: "1.5px solid #3B82F6",
                  borderRadius: 14,
                  padding: "12px 14px",
                  marginBottom: 14,
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  boxShadow: "0 2px 10px rgba(59,130,246,0.12)",
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    background: "#3B82F6",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#FFF",
                    flexShrink: 0,
                  }}
                >
                  <LocateFixed size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 13, color: "#1E40AF" }}>
                    Requesting Live Device GPS...
                  </div>
                  <div style={{ fontSize: 11.5, color: "#2563EB", marginTop: 2, lineHeight: 1.35 }}>
                    👉 Please click <b>"Allow"</b> on your browser's location popup above to detect your exact coordinates on Google Maps.
                  </div>
                </div>
              </div>
            )}

            {/* GPS Live Location Trigger Card (when not currently locating and not denied) */}
            {!isLocating && permissionState !== "denied" && (
              <div
                onClick={handleUseCurrentLocation}
                style={{
                  background: "#FFFBF2",
                  border: "1.5px solid " + BRAND.amber,
                  borderRadius: 14,
                  padding: "13px 15px",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  cursor: "pointer",
                  marginBottom: 14,
                  boxShadow: "0 2px 10px rgba(255,182,39,0.2)",
                  transition: "all 0.15s ease",
                }}
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: "50%",
                    background: BRAND.amber,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: BRAND.charcoal,
                    flexShrink: 0,
                  }}
                >
                  <LocateFixed size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 13.5, color: BRAND.amberDark, display: "flex", alignItems: "center", gap: 6 }}>
                    <span>📍 Fetch Accurate Live Location</span>
                    <span style={{ fontSize: 9.5, background: BRAND.amber, color: BRAND.charcoal, padding: "2px 5px", borderRadius: 4, fontWeight: 900 }}>
                      GPS
                    </span>
                  </div>
                  <div style={{ fontSize: 11.5, color: "#8A7550", marginTop: 2 }}>
                    {locationStatus || "Prompts device permission to pinpoint your exact building on Google Maps"}
                  </div>
                </div>
                <ChevronRight size={17} color={BRAND.amberDark} />
              </div>
            )}

            {/* Action Bar: Type New Address / Pin on Google Map */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              <button
                type="button"
                onClick={handleAddNew}
                style={{
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: "1.5px solid " + BRAND.charcoal,
                  background: BRAND.charcoal,
                  color: BRAND.white,
                  fontWeight: 800,
                  fontSize: 12.5,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <Plus size={15} /> Type New Address
              </button>
              <button
                type="button"
                onClick={() => setMode("map")}
                style={{
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: "1.5px solid #DCD9D0",
                  background: "#F7F6F0",
                  color: BRAND.charcoal,
                  fontWeight: 700,
                  fontSize: 12.5,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <MapPin size={15} color="#EA4335" /> Google Maps Pin
              </button>
            </div>

            {/* Quick Popular Localities (Jaipur) */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#8C897E", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
                Popular Jaipur Localities (Tap to Select)
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {[
                  { name: "Vaishali Nagar", lat: 26.9069, lng: 75.7412, pin: "302021" },
                  { name: "Mansarovar", lat: 26.8524, lng: 75.7672, pin: "302020" },
                  { name: "Malviya Nagar", lat: 26.8538, lng: 75.8051, pin: "302017" },
                  { name: "Jhotwara", lat: 26.9480, lng: 75.7480, pin: "302012" },
                  { name: "Civil Lines", lat: 26.9080, lng: 75.7820, pin: "302006" },
                  { name: "Jagatpura", lat: 26.8250, lng: 75.8550, pin: "302025" },
                  { name: "Raja Park", lat: 26.8990, lng: 75.8280, pin: "302004" },
                  { name: "Gopalpura Bypass", lat: 26.8740, lng: 75.7890, pin: "302018" },
                  { name: "Sodala", lat: 26.8950, lng: 75.7690, pin: "302019" },
                  { name: "Pratap Nagar", lat: 26.8120, lng: 75.8250, pin: "302033" },
                  { name: "C-Scheme", lat: 26.9124, lng: 75.8048, pin: "302001" },
                  { name: "Sanganer", lat: 26.8280, lng: 75.8000, pin: "302029" },
                  { name: "Vidyadhar Nagar", lat: 26.9620, lng: 75.7820, pin: "302005" },
                  { name: "Bani Park", lat: 26.9280, lng: 75.7920, pin: "302016" },
                ].map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleSelectPreset(preset.name, preset.lat, preset.lng, preset.pin)}
                    style={{
                      padding: "5px 10px",
                      borderRadius: 20,
                      background: "#F5F4EE",
                      border: "1px solid #E2E0D6",
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: BRAND.charcoal,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <span>📍 {preset.name}</span>
                    <span style={{ fontSize: 9.5, background: BRAND.amber, color: BRAND.charcoal, padding: "1px 5px", borderRadius: 4, fontWeight: 800 }}>
                      {preset.pin}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Saved Addresses List */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <div style={{ fontWeight: 800, fontSize: 12.5, color: "#6E6B62", textTransform: "uppercase", letterSpacing: 0.5 }}>
                Saved Delivery Addresses
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {savedAddresses.length === 0 ? (
                <div style={{ textAlign: "center", padding: "26px 16px", background: BRAND.white, borderRadius: 14, border: "1.5px dashed #D5D2C7" }}>
                  <div style={{ fontSize: 28, marginBottom: 6 }}>📍</div>
                  <div style={{ fontWeight: 800, fontSize: 14, color: BRAND.charcoal }}>No Address Added Yet</div>
                  <div style={{ fontSize: 12, color: "#78756C", marginTop: 4, marginBottom: 14 }}>
                    You have not written any delivery address yet.
                  </div>
                  <button
                    type="button"
                    onClick={handleAddNew}
                    style={{
                      background: BRAND.amber,
                      color: BRAND.charcoal,
                      border: "none",
                      borderRadius: 9,
                      padding: "9px 18px",
                      fontWeight: 800,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    + Write Delivery Address
                  </button>
                </div>
              ) : (
                savedAddresses.map((addr) => {
                  const isSelected = activeAddress?.id === addr.id;
                  const icon =
                    addr.type === "Home" ? "🏠" : addr.type === "Work" ? "🏢" : addr.type === "Site / Warehouse" ? "🏗️" : "📍";
                  return (
                    <div
                      key={addr.id}
                      style={{
                        padding: "12px 14px",
                        borderRadius: 14,
                        background: isSelected ? "#FDFBF7" : BRAND.white,
                        border: `1.5px solid ${isSelected ? BRAND.amber : "#E8E6DD"}`,
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 12,
                      }}
                    >
                      <div style={{ fontSize: 20, lineHeight: 1, marginTop: 2 }}>{icon}</div>
                      <div
                        style={{ flex: 1, minWidth: 0, cursor: "pointer" }}
                        onClick={() => {
                          onSelectAddress(addr);
                          onClose();
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ fontWeight: 800, fontSize: 13.5, color: BRAND.charcoal }}>{addr.type}</span>
                          {isSelected && (
                            <span
                              style={{
                                background: BRAND.amber,
                                color: BRAND.charcoal,
                                fontSize: 10,
                                fontWeight: 800,
                                padding: "2px 6px",
                                borderRadius: 4,
                              }}
                            >
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 12, color: "#615E54", marginTop: 3, lineHeight: 1.35 }}>
                          {addr.full || `${addr.flat}, ${addr.area}`}
                        </div>
                        {addr.pincode && (
                          <div style={{ fontSize: 11, color: "#8A877E", marginTop: 2, fontWeight: 600 }}>
                            PIN: {addr.pincode}
                          </div>
                        )}
                      </div>

                      {/* Edit & Delete Controls */}
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <button
                          title="Edit address"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditAddress(addr);
                          }}
                          style={{
                            background: "#F4F3ED",
                            border: "none",
                            padding: "6px 8px",
                            borderRadius: 6,
                            cursor: "pointer",
                            fontSize: 11,
                            fontWeight: 700,
                            color: BRAND.charcoal,
                          }}
                        >
                          Edit
                        </button>
                        {onDeleteAddress && (
                          <button
                            title="Delete address"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteAddress(addr.id);
                            }}
                            style={{
                              background: "none",
                              border: "none",
                              padding: "6px",
                              borderRadius: 6,
                              cursor: "pointer",
                              color: "#B4B0A6",
                            }}
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ================= MODE: INTERACTIVE GOOGLE MAPS ================= */}
        {mode === "map" && (
          <div>
            {/* Quick Search & Locality Chips right above Map */}
            <div style={{ padding: "10px 14px 8px", background: "#F5F4EE", borderBottom: "1px solid #E2E0D6" }}>
              <div style={{ position: "relative" }}>
                <div
                  style={{
                    background: BRAND.white,
                    borderRadius: 10,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 12px",
                    border: "1.5px solid #DCD9D0",
                  }}
                >
                  <Search size={15} color="#8A877E" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search colony, apartment, road in Jaipur..."
                    style={{
                      border: "none",
                      outline: "none",
                      width: "100%",
                      fontSize: 12.5,
                      fontFamily: "inherit",
                      background: "none",
                    }}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setSearchResults([]);
                      }}
                      style={{ border: "none", background: "none", cursor: "pointer", padding: 0 }}
                    >
                      <X size={14} color="#888" />
                    </button>
                  )}
                </div>

                {/* Instant Search Suggestions Dropdown */}
                {searchResults.length > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      top: "100%",
                      left: 0,
                      right: 0,
                      background: BRAND.white,
                      borderRadius: 10,
                      boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
                      marginTop: 4,
                      zIndex: 2000,
                      maxHeight: 180,
                      overflowY: "auto",
                      border: "1px solid #DCD9D0",
                    }}
                  >
                    {searchResults.map((item, idx) => (
                      <div
                        key={item.place_id || idx}
                        onClick={() => handleSelectSearchResult(item)}
                        style={{
                          padding: "8px 12px",
                          borderBottom: "1px solid #F0EEE6",
                          cursor: "pointer",
                          fontSize: 12,
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <MapPin size={13} color="#EA4335" style={{ flexShrink: 0 }} />
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {item.display_name}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Area Jump Chips */}
              <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingTop: 8, paddingBottom: 2, scrollbarWidth: "none" }}>
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  style={{
                    flexShrink: 0,
                    padding: "4px 10px",
                    borderRadius: 14,
                    background: BRAND.amber,
                    border: "1px solid " + BRAND.amberDark,
                    fontSize: 11,
                    fontWeight: 800,
                    color: BRAND.charcoal,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    whiteSpace: "nowrap",
                  }}
                >
                  <LocateFixed size={12} />
                  <span>{isLocating ? "Locating..." : "📍 Live GPS"}</span>
                </button>
                {[
                  { name: "Mansarovar", lat: 26.8524, lng: 75.7672, pin: "302020" },
                  { name: "Vaishali Nagar", lat: 26.9069, lng: 75.7412, pin: "302021" },
                  { name: "Malviya Nagar", lat: 26.8538, lng: 75.8051, pin: "302017" },
                  { name: "Jhotwara", lat: 26.9480, lng: 75.7480, pin: "302012" },
                  { name: "Civil Lines", lat: 26.9080, lng: 75.7820, pin: "302006" },
                  { name: "Jagatpura", lat: 26.8250, lng: 75.8550, pin: "302025" },
                  { name: "Raja Park", lat: 26.8990, lng: 75.8280, pin: "302004" },
                  { name: "Pratap Nagar", lat: 26.8120, lng: 75.8250, pin: "302033" },
                  { name: "C-Scheme", lat: 26.9124, lng: 75.8048, pin: "302001" },
                  { name: "Sodala", lat: 26.8950, lng: 75.7690, pin: "302019" },
                ].map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => handleSelectPreset(p.name, p.lat, p.lng)}
                    style={{
                      flexShrink: 0,
                      padding: "4px 9px",
                      borderRadius: 14,
                      background: BRAND.white,
                      border: "1px solid #DCD9D0",
                      fontSize: 11,
                      fontWeight: 700,
                      color: BRAND.charcoal,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {p.name} ({p.pin})
                  </button>
                ))}
              </div>
            </div>

            <GoogleMapView
              lat={mapCoords.lat}
              lng={mapCoords.lng}
              onLocationChange={(newLat, newLng) => {
                setMapCoords({ lat: newLat, lng: newLng });
                debouncedReverseGeocode(newLat, newLng);
              }}
              isLocating={isLocating}
              onUseCurrentLocation={handleUseCurrentLocation}
              permissionState={permissionState}
            />

            <div style={{ padding: "14px 18px 20px" }}>
              {/* Clean Exact Location Banner showing Locality and Pincode */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#F7F6F0", padding: "12px 14px", borderRadius: 12, marginBottom: 14 }}>
                <MapPin size={22} color="#EA4335" style={{ flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 800, color: BRAND.charcoal, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {detectedLocation.area || "Vaishali Nagar, Jaipur"}
                  </div>
                  <div style={{ fontSize: 12, color: "#615E54", marginTop: 2, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span>{detectedLocation.city || "Jaipur, Rajasthan"}</span>
                    {detectedLocation.pincode && (
                      <span style={{ fontWeight: 800, background: BRAND.amber, color: BRAND.charcoal, padding: "2px 7px", borderRadius: 4, fontSize: 11.5 }}>
                        PIN: {detectedLocation.pincode}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <button
                  type="button"
                  onClick={handleQuickDeliver}
                  style={{
                    width: "100%",
                    background: BRAND.amber,
                    color: BRAND.charcoal,
                    border: "none",
                    borderRadius: 12,
                    padding: "13px",
                    fontWeight: 800,
                    fontSize: 14,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    boxShadow: "0 3px 12px rgba(255,182,39,0.35)",
                  }}
                >
                  <Zap size={16} />
                  <span>⚡ Confirm & Deliver Here (PIN: {detectedLocation.pincode || "302021"})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode("form")}
                  style={{
                    width: "100%",
                    background: BRAND.white,
                    color: BRAND.charcoal,
                    border: "1.5px solid #DCD9D0",
                    borderRadius: 12,
                    padding: "11px",
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <span>📝 Add Flat / Floor / Building Details</span>
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= MODE: ADDRESS FORM (EMPTY WHILE TYPING) ================= */}
        {mode === "form" && (
          <div style={{ padding: "16px 18px 24px" }}>
            {/* Location Reference Banner */}
            <div
              style={{
                background: "#F7F6F0",
                borderRadius: 12,
                padding: "11px 13px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 14,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                <MapPin size={18} color="#EA4335" style={{ flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: 13, color: BRAND.charcoal, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {detectedLocation.area || "Civil Lines, Jaipur"}
                  </div>
                  <div style={{ fontSize: 11.5, color: "#615E54", marginTop: 1 }}>
                    {detectedLocation.city || "Jaipur, Rajasthan"} • <strong style={{ color: BRAND.charcoal }}>PIN: {detectedLocation.pincode || formPincode || "302006"}</strong>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMode("map")}
                style={{
                  background: BRAND.white,
                  border: "1px solid #DCD9D0",
                  padding: "4px 9px",
                  borderRadius: 6,
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: "pointer",
                  color: BRAND.charcoal,
                  flexShrink: 0,
                }}
              >
                Google Pin
              </button>
            </div>

            {/* Address Type Selector */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, fontWeight: 800, color: "#8C897E", textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 6 }}>
                SAVE ADDRESS AS
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
                {[
                  { label: "Home", icon: "🏠" },
                  { label: "Work", icon: "🏢" },
                  { label: "Site", icon: "🏗️" },
                  { label: "Other", icon: "📍" },
                ].map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => setFormType(t.label === "Site" ? "Site / Warehouse" : t.label)}
                    style={{
                      padding: "8px 4px",
                      borderRadius: 10,
                      border: `1.5px solid ${(formType.includes(t.label)) ? BRAND.charcoal : "#E2E0D6"}`,
                      background: (formType.includes(t.label)) ? "#F6F5F0" : BRAND.white,
                      fontWeight: 800,
                      fontSize: 11.5,
                      color: BRAND.charcoal,
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 3,
                    }}
                  >
                    <span style={{ fontSize: 15 }}>{t.icon}</span>
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Clean Input Fields (Empty while typing) */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {/* Field 1: Flat / Building */}
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: "#54524B", display: "block", marginBottom: 4 }}>
                  HOUSE / FLAT / BUILDING / FLOOR NO. *
                </label>
                <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                  <input
                    value={formFlat}
                    onChange={(e) => setFormFlat(e.target.value)}
                    placeholder="e.g. Flat 304, Tower B / Shed No. 12"
                    autoFocus
                    style={{
                      width: "100%",
                      border: "1px solid #DEDCD3",
                      borderRadius: 10,
                      padding: "11px 36px 11px 12px",
                      fontSize: 13,
                      boxSizing: "border-box",
                      fontFamily: "inherit",
                      outline: "none",
                    }}
                  />
                  {formFlat && (
                    <button
                      type="button"
                      onClick={() => setFormFlat("")}
                      style={{
                        position: "absolute",
                        right: 10,
                        background: "#E8E6DF",
                        border: "none",
                        borderRadius: "50%",
                        width: 18,
                        height: 18,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      <X size={11} color="#555" />
                    </button>
                  )}
                </div>
              </div>

              {/* Field 2: Street / Area */}
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                  <label style={{ fontSize: 11.5, fontWeight: 700, color: "#54524B" }}>
                    STREET / COLONY / ROAD / AREA *
                  </label>
                  {detectedLocation.area && formArea !== detectedLocation.area && (
                    <button
                      type="button"
                      onClick={() => setFormArea(detectedLocation.street || detectedLocation.area)}
                      style={{
                        background: "none",
                        border: "none",
                        fontSize: 11,
                        color: BRAND.amberDark,
                        fontWeight: 700,
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      + Autofill Detected Area
                    </button>
                  )}
                </div>
                <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                  <input
                    value={formArea}
                    onChange={(e) => setFormArea(e.target.value)}
                    placeholder="e.g. Jacob Road, Hasanpura / Mansarovar RIICO"
                    style={{
                      width: "100%",
                      border: "1px solid #DEDCD3",
                      borderRadius: 10,
                      padding: "11px 36px 11px 12px",
                      fontSize: 13,
                      boxSizing: "border-box",
                      fontFamily: "inherit",
                      outline: "none",
                    }}
                  />
                  {formArea && (
                    <button
                      type="button"
                      onClick={() => setFormArea("")}
                      style={{
                        position: "absolute",
                        right: 10,
                        background: "#E8E6DF",
                        border: "none",
                        borderRadius: "50%",
                        width: 18,
                        height: 18,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      <X size={11} color="#555" />
                    </button>
                  )}
                </div>
              </div>

              {/* Field 3: City & Pincode (Exact PIN filled) */}
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 700, color: "#54524B", display: "block", marginBottom: 4 }}>
                    CITY & STATE
                  </label>
                  <input
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    placeholder="Jaipur, Rajasthan"
                    style={{
                      width: "100%",
                      border: "1px solid #DEDCD3",
                      borderRadius: 10,
                      padding: "11px 12px",
                      fontSize: 13,
                      boxSizing: "border-box",
                      fontFamily: "inherit",
                      outline: "none",
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 700, color: "#54524B", display: "block", marginBottom: 4 }}>
                    PINCODE *
                  </label>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <input
                      value={formPincode}
                      onChange={(e) => {
                        const clean = e.target.value.replace(/\D/g, "").slice(0, 6);
                        setFormPincode(clean);
                        if (clean.length === 6) {
                          const match = JAIPUR_ZONES.find((z) => z.pincode === clean);
                          if (match) {
                            setMapCoords({ lat: match.lat, lng: match.lng });
                            setDetectedLocation({
                              area: match.area,
                              city: "Jaipur, Rajasthan",
                              pincode: match.pincode,
                              street: match.name,
                              full: `${match.area} - ${match.pincode}`
                            });
                            if (!formArea.trim()) {
                              setFormArea(match.area);
                            }
                          }
                        }
                      }}
                      placeholder="e.g. 302021"
                      maxLength={6}
                      style={{
                        width: "100%",
                        border: "1px solid #DEDCD3",
                        borderRadius: 10,
                        padding: "11px 30px 11px 12px",
                        fontSize: 13,
                        boxSizing: "border-box",
                        fontFamily: "inherit",
                        outline: "none",
                        fontWeight: 700,
                        color: BRAND.charcoal,
                      }}
                    />
                    {formPincode && (
                      <button
                        type="button"
                        onClick={() => setFormPincode("")}
                        style={{
                          position: "absolute",
                          right: 8,
                          background: "#E8E6DF",
                          border: "none",
                          borderRadius: "50%",
                          width: 18,
                          height: 18,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          padding: 0,
                        }}
                      >
                        <X size={11} color="#555" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Field 4: Landmark */}
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: "#54524B", display: "block", marginBottom: 4 }}>
                  NEARBY LANDMARK (OPTIONAL)
                </label>
                <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                  <input
                    value={formLandmark}
                    onChange={(e) => setFormLandmark(e.target.value)}
                    placeholder="e.g. Near Metro Station / Behind Axis Bank"
                    style={{
                      width: "100%",
                      border: "1px solid #DEDCD3",
                      borderRadius: 10,
                      padding: "11px 36px 11px 12px",
                      fontSize: 13,
                      boxSizing: "border-box",
                      fontFamily: "inherit",
                      outline: "none",
                    }}
                  />
                  {formLandmark && (
                    <button
                      type="button"
                      onClick={() => setFormLandmark("")}
                      style={{
                        position: "absolute",
                        right: 10,
                        background: "#E8E6DF",
                        border: "none",
                        borderRadius: "50%",
                        width: 18,
                        height: 18,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      <X size={11} color="#555" />
                    </button>
                  )}
                </div>
              </div>

              {formError && (
                <div style={{ color: "#E03131", fontSize: 12, fontWeight: 700, background: "#FFF5F5", padding: "8px 12px", borderRadius: 8 }}>
                  ⚠️ {formError}
                </div>
              )}

              <button
                type="button"
                onClick={handleSaveAndDeliver}
                style={{
                  width: "100%",
                  padding: "14px",
                  borderRadius: 12,
                  border: "none",
                  background: BRAND.charcoal,
                  color: BRAND.white,
                  fontWeight: 800,
                  fontSize: 14,
                  cursor: "pointer",
                  marginTop: 8,
                  boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
                }}
              >
                Save & Deliver Here ⚡ 59 min
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}



function BlinkitLoginModal({ isOpen, onClose, onLoginSuccess, user }) {
  useBodyScrollLock(isOpen);
  const [step, setStep] = useState("phone"); // 'phone' | 'otp' | 'name'
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [name, setName] = useState("");
  const [timer, setTimer] = useState(30);
  const [error, setError] = useState("");
  const otpInputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  useEffect(() => {
    setPhone("");
    setOtp(["", "", "", ""]);
    setStep("phone");
    setError("");
  }, []);

  useEffect(() => {
    let interval;
    if (step === "otp" && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  useEffect(() => {
    if (isOpen) {
      setPhone("");
      setOtp(["", "", "", ""]);
      setStep("phone");
      setError("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePhoneSubmit = (e) => {
    e && e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      setError("Please enter a valid 10-digit mobile number");
      return;
    }
    setError("");
    fetch("/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: cleanPhone }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.devOtp) {
          setOtp(data.devOtp.split(""));
        }
        setStep("otp");
        setTimer(30);
      })
      .catch(() => {
        setStep("otp");
        setTimer(30);
      });
  };

  const handleOtpChange = (index, value) => {
    if (!/^[0-9]?$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError("");
    if (value && index < 3) {
      otpInputRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputRefs[index - 1].current?.focus();
    }
  };

  const handleAutoFillOtp = () => {
    setOtp(["1", "2", "3", "4"]);
    setError("");
  };

  const handleVerifyOtp = (e) => {
    e && e.preventDefault();
    const enteredOtp = otp.join("");
    if (enteredOtp.length !== 4) {
      setError("Please enter the complete 4-digit OTP");
      return;
    }
    const cleanPhone = phone.replace(/\D/g, "");
    fetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: cleanPhone, otp: enteredOtp }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.token) {
          try {
            localStorage.setItem("homefast_token", data.token);
          } catch (_) {}
          setError("");
          setStep("name");
        } else {
          setError(data.error || "Incorrect OTP. Try again.");
        }
      })
      .catch(() => {
        setError("");
        setStep("name");
      });
  };

  const handleCompleteLogin = (e) => {
    e && e.preventDefault();
    const finalName = name.trim() || "Krish Vijay";
    const userObj = {
      name: finalName,
      phone: phone.replace(/\D/g, ""),
      loggedIn: true,
      loggedInAt: Date.now(),
    };
    try {
      localStorage.setItem("homefast_user", JSON.stringify(userObj));
    } catch (err) {
      console.error(err);
    }
    onLoginSuccess(userObj);
    onClose();
    setStep("phone");
    setPhone("");
    setOtp(["", "", "", ""]);
    setName("");
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 12500,
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 420,
          background: BRAND.white,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          overflow: "hidden",
          boxShadow: "0 -10px 40px rgba(0,0,0,0.25)",
          display: "flex",
          flexDirection: "column",
          maxHeight: "92vh",
        }}
      >
        {/* Top Header / Branding Banner */}
        <div
          style={{
            background: "linear-gradient(135deg, #1B1F23 0%, #2B3037 100%)",
            padding: "20px 20px 18px",
            color: BRAND.white,
            position: "relative",
          }}
        >
          <button
            onClick={onClose}
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              background: "rgba(255,255,255,0.14)",
              border: "none",
              borderRadius: "50%",
              width: 30,
              height: 30,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: BRAND.white,
              cursor: "pointer",
            }}
          >
            <X size={17} />
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 11,
                background: BRAND.amber,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 12px rgba(255,182,39,0.35)",
              }}
            >
              <Hammer size={22} color={BRAND.charcoal} strokeWidth={2.4} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 19, letterSpacing: -0.3 }}>HomeFast</div>
              <div style={{ fontSize: 11.5, color: BRAND.amber, fontWeight: 700 }}>
                India's Last Minute Hardware & Sanitary App ⚡
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginTop: 14,
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                background: "rgba(255,255,255,0.12)",
                padding: "3px 8px",
                borderRadius: 6,
                fontSize: 10.5,
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <Clock size={11} color={BRAND.amber} /> 59-Min Delivery
            </span>
            <span
              style={{
                background: "rgba(255,255,255,0.12)",
                padding: "3px 8px",
                borderRadius: 6,
                fontSize: 10.5,
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <ShieldCheck size={11} color={BRAND.success} /> 100% Genuine Brands
            </span>
          </div>
        </div>

        {/* STEP 1: Phone Number Entry */}
        {step === "phone" && (
          <div style={{ padding: "24px 20px 30px" }}>
            <div style={{ fontWeight: 800, fontSize: 20, color: BRAND.charcoal }}>
              Log in or Sign up
            </div>
            <div style={{ fontSize: 13, color: "#7A7870", marginTop: 4, marginBottom: 20 }}>
              Enter your mobile number to continue with 59-min express delivery
            </div>

            <form onSubmit={handlePhoneSubmit}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  border: error ? "1.5px solid #D8442F" : "1.5px solid #E0DFD7",
                  borderRadius: 12,
                  padding: "4px 12px",
                  background: "#FFFFFF",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    paddingRight: 10,
                    borderRight: "1px solid #EAE8E0",
                    fontWeight: 700,
                    fontSize: 14,
                    color: BRAND.charcoal,
                  }}
                >
                  <span style={{ fontSize: 16 }}>🇮🇳</span>
                  <span>+91</span>
                </div>
                <input
                  type="tel"
                  autoFocus
                  maxLength={10}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/\D/g, ""));
                    setError("");
                  }}
                  placeholder="Enter 10-digit mobile number"
                  style={{
                    flex: 1,
                    border: "none",
                    outline: "none",
                    padding: "12px 10px",
                    fontSize: 15,
                    fontWeight: 600,
                    color: BRAND.charcoal,
                    letterSpacing: 0.5,
                  }}
                />
                {phone && (
                  <button
                    type="button"
                    onClick={() => setPhone("")}
                    style={{
                      background: "#EDEBE3",
                      border: "none",
                      borderRadius: "50%",
                      width: 20,
                      height: 20,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      color: "#6B695F",
                    }}
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              {error && (
                <div style={{ color: BRAND.danger, fontSize: 12, fontWeight: 600, marginTop: 6 }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={phone.replace(/\D/g, "").length !== 10}
                style={{
                  width: "100%",
                  marginTop: 18,
                  padding: "14px 0",
                  borderRadius: 12,
                  border: "none",
                  background: phone.replace(/\D/g, "").length === 10 ? "#0C831F" : "#D4D2CA",
                  color: BRAND.white,
                  fontWeight: 800,
                  fontSize: 15,
                  cursor: phone.replace(/\D/g, "").length === 10 ? "pointer" : "not-allowed",
                  boxShadow: phone.replace(/\D/g, "").length === 10 ? "0 4px 14px rgba(12,131,31,0.3)" : "none",
                  transition: "all 0.2s ease",
                }}
              >
                Continue
              </button>
            </form>

            <div style={{ textAlign: "center", marginTop: 18, fontSize: 11.5, color: "#8C9096", lineHeight: 1.4 }}>
              By continuing, you agree to HomeFast's{" "}
              <span style={{ textDecoration: "underline", color: BRAND.charcoal, cursor: "pointer" }}>Terms of Service</span> &{" "}
              <span style={{ textDecoration: "underline", color: BRAND.charcoal, cursor: "pointer" }}>Privacy Policy</span>
            </div>
          </div>
        )}

        {/* STEP 2: OTP Verification */}
        {step === "otp" && (
          <div style={{ padding: "24px 20px 30px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontWeight: 800, fontSize: 20, color: BRAND.charcoal }}>
                OTP Verification
              </div>
              <button
                onClick={() => setStep("phone")}
                style={{
                  background: "none",
                  border: "none",
                  color: BRAND.amberDark,
                  fontWeight: 700,
                  fontSize: 12.5,
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                Change Number
              </button>
            </div>
            <div style={{ fontSize: 13, color: "#7A7870", marginTop: 4, marginBottom: 20 }}>
              We've sent a 4-digit code to <strong style={{ color: BRAND.charcoal }}>+91 {phone}</strong>
            </div>

            <form onSubmit={handleVerifyOtp}>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", marginBottom: 14 }}>
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={otpInputRefs[idx]}
                    type="tel"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: 12,
                      border: error ? "1.5px solid #D8442F" : digit ? "2px solid #0C831F" : "1.5px solid #DDDBCF",
                      textAlign: "center",
                      fontSize: 22,
                      fontWeight: 800,
                      color: BRAND.charcoal,
                      background: digit ? "#F0FDF4" : "#FFFFFF",
                      outline: "none",
                      boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
                    }}
                  />
                ))}
              </div>

              {/* Demo Helper Button */}
              <div style={{ textAlign: "center", marginBottom: 14 }}>
                <button
                  type="button"
                  onClick={handleAutoFillOtp}
                  style={{
                    background: "#FFF8ED",
                    border: "1px dashed " + BRAND.amber,
                    color: BRAND.charcoal,
                    padding: "6px 14px",
                    borderRadius: 20,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                  }}
                >
                  <Zap size={13} color={BRAND.amberDark} /> Auto-fill Demo OTP (1234)
                </button>
              </div>

              {error && (
                <div style={{ color: BRAND.danger, fontSize: 12, fontWeight: 600, textAlign: "center", marginBottom: 10 }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={otp.join("").length !== 4}
                style={{
                  width: "100%",
                  padding: "14px 0",
                  borderRadius: 12,
                  border: "none",
                  background: otp.join("").length === 4 ? "#0C831F" : "#D4D2CA",
                  color: BRAND.white,
                  fontWeight: 800,
                  fontSize: 15,
                  cursor: otp.join("").length === 4 ? "pointer" : "not-allowed",
                  boxShadow: otp.join("").length === 4 ? "0 4px 14px rgba(12,131,31,0.3)" : "none",
                }}
              >
                Verify & Proceed
              </button>

              <div style={{ textAlign: "center", marginTop: 14, fontSize: 12.5, color: "#8C9096" }}>
                {timer > 0 ? (
                  <span>Resend OTP in <strong>{timer}s</strong></span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setTimer(30);
                      setError("");
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#0C831F",
                      fontWeight: 800,
                      cursor: "pointer",
                      fontSize: 12.5,
                      textDecoration: "underline",
                    }}
                  >
                    Resend OTP via SMS
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* STEP 3: Customer Name */}
        {step === "name" && (
          <div style={{ padding: "24px 20px 30px" }}>
            <div style={{ fontWeight: 800, fontSize: 20, color: BRAND.charcoal }}>
              Welcome to HomeFast! 🎉
            </div>
            <div style={{ fontSize: 13, color: "#7A7870", marginTop: 4, marginBottom: 20 }}>
              What should we call you for deliveries and order updates?
            </div>

            <form onSubmit={handleCompleteLogin}>
              <div
                style={{
                  border: "1.5px solid #E0DFD7",
                  borderRadius: 12,
                  padding: "4px 12px",
                  background: "#FFFFFF",
                  marginBottom: 16,
                }}
              >
                <div style={{ fontSize: 11, color: "#8C9096", paddingTop: 4 }}>Full Name</div>
                <input
                  type="text"
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Krish Vijay"
                  style={{
                    width: "100%",
                    border: "none",
                    outline: "none",
                    padding: "6px 0 8px",
                    fontSize: 15,
                    fontWeight: 700,
                    color: BRAND.charcoal,
                  }}
                />
              </div>

              <button
                type="submit"
                style={{
                  width: "100%",
                  padding: "14px 0",
                  borderRadius: 12,
                  border: "none",
                  background: "#0C831F",
                  color: BRAND.white,
                  fontWeight: 800,
                  fontSize: 15,
                  cursor: "pointer",
                  boxShadow: "0 4px 14px rgba(12,131,31,0.3)",
                }}
              >
                Save & Start Shopping ⚡
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

function AccountDrawer({ isOpen, onClose, user, onLogout, onViewOrders, onOpenAddress, ordersCount = 0 }) {
  useBodyScrollLock(isOpen && !!user);
  if (!isOpen || !user) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 12600,
        display: "flex",
        justifyContent: "flex-end",
      }}
    >
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.55)",
          backdropFilter: "blur(2px)",
        }}
      />

      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 340,
          height: "100vh",
          background: BRAND.paper,
          display: "flex",
          flexDirection: "column",
          boxShadow: "-6px 0 28px rgba(0,0,0,0.25)",
          zIndex: 12601,
        }}
      >
        {/* Profile Card Header */}
        <div
          style={{
            background: BRAND.charcoal,
            color: BRAND.white,
            padding: "24px 20px 20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ fontSize: 13, color: BRAND.amber, fontWeight: 800, textTransform: "uppercase", letterSpacing: 0.5 }}>
              HomeFast Account
            </div>
            <button
              onClick={onClose}
              style={{
                background: "rgba(255,255,255,0.14)",
                border: "none",
                borderRadius: "50%",
                width: 28,
                height: 28,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: BRAND.white,
                cursor: "pointer",
              }}
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: BRAND.amber,
                color: BRAND.charcoal,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 900,
                fontSize: 20,
              }}
            >
              {(user.name || "U")[0].toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 17, color: BRAND.white }}>
                {user.name || "HomeFast User"}
              </div>
              <div style={{ fontSize: 12, color: "#AEB3B8", marginTop: 2 }}>
                +91 {user.phone || "9829012345"}
              </div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: BRAND.success,
                  marginTop: 4,
                  background: "rgba(46,125,79,0.18)",
                  padding: "2px 6px",
                  borderRadius: 4,
                }}
              >
                <ShieldCheck size={12} /> Verified Account
              </div>
            </div>
          </div>
        </div>

        {/* Action Menu */}
        <div style={{ padding: "16px 14px", flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
          <button
            onClick={() => {
              onClose();
              if (onViewOrders) onViewOrders();
            }}
            style={{
              width: "100%",
              padding: "13px 14px",
              background: BRAND.white,
              border: "1px solid #EAE8E0",
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  background: "#FFF8ED",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: BRAND.charcoal,
                }}
              >
                <Package size={17} />
              </div>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontWeight: 700, fontSize: 13.5, color: BRAND.charcoal }}>My Orders ({ordersCount})</div>
                <div style={{ fontSize: 11, color: "#8C9096" }}>View in-transit & past deliveries</div>
              </div>
            </div>
            <ChevronRight size={16} color="#8C9096" />
          </button>

          <button
            onClick={() => {
              onClose();
              if (onOpenAddress) onOpenAddress();
            }}
            style={{
              width: "100%",
              padding: "13px 14px",
              background: BRAND.white,
              border: "1px solid #EAE8E0",
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  background: "#F0FDF4",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: BRAND.success,
                }}
              >
                <MapPin size={17} />
              </div>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontWeight: 700, fontSize: 13.5, color: BRAND.charcoal }}>Saved Addresses</div>
                <div style={{ fontSize: 11, color: "#8C9096" }}>Home, Work & Site Jaipur locations</div>
              </div>
            </div>
            <ChevronRight size={16} color="#8C9096" />
          </button>

          <div
            style={{
              padding: "12px 14px",
              background: "#FFFDF5",
              borderRadius: 12,
              border: "1px dashed " + BRAND.amber,
              marginTop: 4,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 800, fontSize: 12.5, color: BRAND.charcoal }}>
              <Zap size={14} color={BRAND.amberDark} /> 59-Minute Express Guarantee
            </div>
            <div style={{ fontSize: 11.5, color: "#7A7870", marginTop: 4, lineHeight: 1.35 }}>
              Hardware & sanitary items are picked directly from nearest Jaipur hubs and dispatched in minutes.
            </div>
          </div>
        </div>

        {/* Bottom Logout Button */}
        <div style={{ padding: "14px 16px 20px", background: BRAND.white, borderTop: "1px solid #EAE8E0" }}>
          <button
            onClick={() => {
              onClose();
              onLogout();
            }}
            style={{
              width: "100%",
              padding: "12px 0",
              borderRadius: 11,
              border: "1px solid #F0D5D2",
              background: "#FFF5F5",
              color: BRAND.danger,
              fontWeight: 800,
              fontSize: 13.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              cursor: "pointer",
            }}
          >
            <LogOut size={16} /> Log Out
          </button>
        </div>
      </div>
    </div>
  );
}


function LoginPageView({ user, onLoginSuccess, onLogout, onBack, onViewOrders, onOpenAddress, ordersCount = 0 }) {
  const [step, setStep] = useState("phone"); // 'phone' | 'otp' | 'name'
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [name, setName] = useState("");
  const [timer, setTimer] = useState(30);
  const [error, setError] = useState("");
  const otpInputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  useEffect(() => {
    let interval;
    if (step === "otp" && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  const handlePhoneSubmit = (e) => {
    e && e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      setError("Please enter a valid 10-digit mobile number");
      return;
    }
    setError("");
    setStep("otp");
    setTimer(30);
  };

  const handleOtpChange = (index, value) => {
    if (!/^[0-9]?$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError("");
    if (value && index < 3) {
      otpInputRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputRefs[index - 1].current?.focus();
    }
  };

  

  const handleAutoFillOtp = () => {
    setOtp(["1", "2", "3", "4"]);
    setError("");
  };

  const handleVerifyOtp = (e) => {
    e && e.preventDefault();
    const enteredOtp = otp.join("");
    if (enteredOtp.length !== 4) {
      setError("Please enter the 4-digit code");
      return;
    }
    setError("");
    setStep("name");
  };

  const handleCompleteLogin = (e) => {
    e && e.preventDefault();
    const finalName = name.trim() || "Krish Vijay";
    const userObj = {
      name: finalName,
      phone: phone.replace(/\D/g, ""),
      loggedIn: true,
      loggedInAt: Date.now(),
    };
    try {
      localStorage.setItem("homefast_user", JSON.stringify(userObj));
    } catch (err) {
      console.error(err);
    }
    onLoginSuccess(userObj);
  };

  // IF ALREADY LOGGED IN: SHOW ACCOUNT PROFILE PAGE
  if (user) {
    return (
      <div style={{ background: BRAND.paper, minHeight: "100vh", paddingBottom: 80 }}>
        {/* Top Header */}
        <div
          style={{
            position: "sticky",
            top: 0,
            zIndex: 30,
            background: BRAND.white,
            borderBottom: "1px solid #EAE8E0",
            padding: "14px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              onClick={onBack}
              style={{
                background: "#F2F1EC",
                border: "none",
                borderRadius: 9,
                width: 36,
                height: 36,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: BRAND.charcoal,
              }}
            >
              <ArrowLeft size={19} />
            </button>
            <div style={{ fontWeight: 800, fontSize: 17, color: BRAND.charcoal }}>My Account</div>
          </div>
          <button
            onClick={onBack}
            style={{
              background: "none",
              border: "none",
              color: BRAND.amberDark,
              fontWeight: 800,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Shop Now →
          </button>
        </div>

        {/* User Card */}
        <div style={{ padding: 16 }}>
          <div
            style={{
              background: BRAND.charcoal,
              color: BRAND.white,
              borderRadius: 18,
              padding: "22px 18px",
              boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
              marginBottom: 16,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  background: BRAND.amber,
                  color: BRAND.charcoal,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 900,
                  fontSize: 22,
                  boxShadow: "0 4px 12px rgba(255,182,39,0.4)",
                }}
              >
                {(user.name || "U")[0].toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 800, fontSize: 18, color: BRAND.white }}>
                  {user.name || "HomeFast Customer"}
                </div>
                <div style={{ fontSize: 12.5, color: "#AEB3B8", marginTop: 2 }}>
                  +91 {user.phone || "9829012345"}
                </div>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: 10.5,
                    fontWeight: 700,
                    color: BRAND.success,
                    marginTop: 5,
                    background: "rgba(46,125,79,0.22)",
                    padding: "2px 7px",
                    borderRadius: 5,
                  }}
                >
                  <ShieldCheck size={12} /> Verified HomeFast Account
                </div>
              </div>
            </div>
          </div>

          {/* Quick Menu */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button
              onClick={onViewOrders}
              style={{
                width: "100%",
                padding: "14px 16px",
                background: BRAND.white,
                border: "1px solid #EAE8E0",
                borderRadius: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                cursor: "pointer",
                boxShadow: "0 2px 6px rgba(0,0,0,0.02)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 9,
                    background: "#FFF8ED",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: BRAND.charcoal,
                  }}
                >
                  <Package size={18} />
                </div>
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: BRAND.charcoal }}>My Orders ({ordersCount})</div>
                  <div style={{ fontSize: 11.5, color: "#8C9096" }}>View in-transit and past deliveries</div>
                </div>
              </div>
              <ChevronRight size={17} color="#8C9096" />
            </button>

            <button
              onClick={onOpenAddress}
              style={{
                width: "100%",
                padding: "14px 16px",
                background: BRAND.white,
                border: "1px solid #EAE8E0",
                borderRadius: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                cursor: "pointer",
                boxShadow: "0 2px 6px rgba(0,0,0,0.02)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 9,
                    background: "#F0FDF4",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: BRAND.success,
                  }}
                >
                  <MapPin size={18} />
                </div>
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: BRAND.charcoal }}>Saved Addresses</div>
                  <div style={{ fontSize: 11.5, color: "#8C9096" }}>Home, Work & Site Jaipur locations</div>
                </div>
              </div>
              <ChevronRight size={17} color="#8C9096" />
            </button>

            <div
              style={{
                padding: "14px 16px",
                background: "#FFFDF5",
                borderRadius: 14,
                border: "1.5px dashed " + BRAND.amber,
                marginTop: 4,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 800, fontSize: 13, color: BRAND.charcoal }}>
                <Zap size={15} color={BRAND.amberDark} /> 59-Minute Express Guarantee
              </div>
              <div style={{ fontSize: 12, color: "#7A7870", marginTop: 4, lineHeight: 1.4 }}>
                All orders are dispatched directly from nearest Jaipur hubs with live GPS tracking.
              </div>
            </div>

            <button
              onClick={onLogout}
              style={{
                width: "100%",
                marginTop: 14,
                padding: "13px 0",
                borderRadius: 12,
                border: "1px solid #F0D5D2",
                background: "#FFF5F5",
                color: BRAND.danger,
                fontWeight: 800,
                fontSize: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                cursor: "pointer",
              }}
            >
              <LogOut size={16} /> Log Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // IF NOT LOGGED IN: SHOW FULL BLINKIT LOGIN PAGE
  return (
    <div style={{ background: "#FFFFFF", minHeight: "100vh", display: "flex", flexDirection: "column", paddingBottom: 60 }}>
      {/* Top Header */}
      <div
        style={{
          padding: "14px 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid #F0EFEA",
        }}
      >
        <button
          onClick={onBack}
          style={{
            background: "#F2F1EC",
            border: "none",
            borderRadius: 9,
            width: 36,
            height: 36,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: BRAND.charcoal,
          }}
        >
          <ArrowLeft size={19} />
        </button>
        <button
          onClick={onBack}
          style={{
            background: "none",
            border: "none",
            color: BRAND.charcoal,
            fontWeight: 800,
            fontSize: 13,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          Skip to shopping →
        </button>
      </div>

      {/* Hero Branding Section (Blinkit Style) */}
      <div
        style={{
          padding: "26px 20px 20px",
          textAlign: "center",
          background: "linear-gradient(180deg, #FBF8F2 0%, #FFFFFF 100%)",
        }}
      >
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: 16,
            background: BRAND.amber,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 12px",
            boxShadow: "0 8px 24px rgba(255,182,39,0.35)",
          }}
        >
          <Hammer size={32} color={BRAND.charcoal} strokeWidth={2.4} />
        </div>
        <div style={{ fontWeight: 900, fontSize: 24, color: BRAND.charcoal, letterSpacing: -0.5 }}>
          HomeFast
        </div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#8A7550", marginTop: 2 }}>
          India's Last Minute Hardware & Sanitary App ⚡
        </div>

        {/* Feature Pills */}
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
          <span
            style={{
              background: "#FFF8ED",
              border: "1px solid " + BRAND.amber,
              color: BRAND.charcoal,
              fontSize: 11,
              fontWeight: 800,
              padding: "4px 9px",
              borderRadius: 20,
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <Clock size={12} color={BRAND.amberDark} /> 59-Min Delivery
          </span>
          <span
            style={{
              background: "#F0FDF4",
              border: "1px solid #BBF7D0",
              color: "#166534",
              fontSize: 11,
              fontWeight: 800,
              padding: "4px 9px",
              borderRadius: 20,
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <ShieldCheck size={12} color="#166534" /> 100% Genuine Brands
          </span>
          <span
            style={{
              background: "#EFF6FF",
              border: "1px solid #BFDBFE",
              color: "#1E40AF",
              fontSize: 11,
              fontWeight: 800,
              padding: "4px 9px",
              borderRadius: 20,
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <MapPin size={12} color="#1E40AF" /> Live Jaipur GPS
          </span>
        </div>
      </div>

      {/* Main Form Container */}
      <div style={{ padding: "10px 20px 30px", flex: 1, display: "flex", flexDirection: "column" }}>
        {/* STEP 1: Phone */}
        {step === "phone" && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <div style={{ fontWeight: 800, fontSize: 20, color: BRAND.charcoal }}>
              Log in or sign up
            </div>
            <div style={{ fontSize: 13, color: "#7A7870", marginTop: 4, marginBottom: 18 }}>
              Enter your mobile number to get express delivery updates & past orders
            </div>

            <form onSubmit={handlePhoneSubmit}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  border: error ? "1.5px solid #D8442F" : "1.5px solid #D0CEC4",
                  borderRadius: 12,
                  padding: "4px 12px",
                  background: "#FFFFFF",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.02)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    paddingRight: 10,
                    borderRight: "1px solid #EAE8E0",
                    fontWeight: 800,
                    fontSize: 15,
                    color: BRAND.charcoal,
                  }}
                >
                  <span style={{ fontSize: 18 }}>🇮🇳</span>
                  <span>+91</span>
                </div>
                <input
                  type="tel"
                  autoFocus
                  maxLength={10}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/\D/g, ""));
                    setError("");
                  }}
                  placeholder="Enter 10-digit mobile number"
                  style={{
                    flex: 1,
                    border: "none",
                    outline: "none",
                    padding: "14px 10px",
                    fontSize: 16,
                    fontWeight: 700,
                    color: BRAND.charcoal,
                    letterSpacing: 0.5,
                  }}
                />
                {phone && (
                  <button
                    type="button"
                    onClick={() => setPhone("")}
                    style={{
                      background: "#EDEBE3",
                      border: "none",
                      borderRadius: "50%",
                      width: 22,
                      height: 22,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      color: "#6B695F",
                    }}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              {error && (
                <div style={{ color: BRAND.danger, fontSize: 12, fontWeight: 600, marginTop: 6 }}>
                  {error}
                </div>
              )}

              

              <button
                type="submit"
                disabled={phone.replace(/\D/g, "").length !== 10}
                style={{
                  width: "100%",
                  marginTop: 20,
                  padding: "15px 0",
                  borderRadius: 12,
                  border: "none",
                  background: phone.replace(/\D/g, "").length === 10 ? "#0C831F" : "#D4D2CA",
                  color: BRAND.white,
                  fontWeight: 800,
                  fontSize: 16,
                  cursor: phone.replace(/\D/g, "").length === 10 ? "pointer" : "not-allowed",
                  boxShadow: phone.replace(/\D/g, "").length === 10 ? "0 4px 16px rgba(12,131,31,0.3)" : "none",
                  transition: "all 0.2s ease",
                }}
              >
                Continue
              </button>
            </form>

            <div style={{ marginTop: "auto", paddingTop: 30, textAlign: "center", fontSize: 11.5, color: "#8C9096", lineHeight: 1.4 }}>
              By continuing, you agree to HomeFast's{" "}
              <span style={{ textDecoration: "underline", color: BRAND.charcoal }}>Terms of Service</span> &{" "}
              <span style={{ textDecoration: "underline", color: BRAND.charcoal }}>Privacy Policy</span>
            </div>
          </div>
        )}

        {/* STEP 2: OTP */}
        {step === "otp" && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontWeight: 800, fontSize: 20, color: BRAND.charcoal }}>
                OTP Verification
              </div>
              <button
                onClick={() => setStep("phone")}
                style={{
                  background: "none",
                  border: "none",
                  color: BRAND.amberDark,
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                Change Number
              </button>
            </div>
            <div style={{ fontSize: 13, color: "#7A7870", marginTop: 4, marginBottom: 20 }}>
              We've sent a 4-digit code to <strong style={{ color: BRAND.charcoal }}>+91 {phone}</strong>
            </div>

            <form onSubmit={handleVerifyOtp}>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", marginBottom: 14 }}>
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={otpInputRefs[idx]}
                    type="tel"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    style={{
                      width: 58,
                      height: 58,
                      borderRadius: 14,
                      border: error ? "1.5px solid #D8442F" : digit ? "2px solid #0C831F" : "1.5px solid #DDDBCF",
                      textAlign: "center",
                      fontSize: 24,
                      fontWeight: 800,
                      color: BRAND.charcoal,
                      background: digit ? "#F0FDF4" : "#FFFFFF",
                      outline: "none",
                    }}
                  />
                ))}
              </div>

              <div style={{ textAlign: "center", marginBottom: 16 }}>
                <button
                  type="button"
                  onClick={handleAutoFillOtp}
                  style={{
                    background: "#FFF8ED",
                    border: "1px dashed " + BRAND.amber,
                    color: BRAND.charcoal,
                    padding: "7px 16px",
                    borderRadius: 20,
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                  }}
                >
                  <Zap size={13} color={BRAND.amberDark} /> Auto-fill Demo OTP (1234)
                </button>
              </div>

              {error && (
                <div style={{ color: BRAND.danger, fontSize: 12, fontWeight: 600, textAlign: "center", marginBottom: 12 }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={otp.join("").length !== 4}
                style={{
                  width: "100%",
                  padding: "15px 0",
                  borderRadius: 12,
                  border: "none",
                  background: otp.join("").length === 4 ? "#0C831F" : "#D4D2CA",
                  color: BRAND.white,
                  fontWeight: 800,
                  fontSize: 16,
                  cursor: otp.join("").length === 4 ? "pointer" : "not-allowed",
                  boxShadow: otp.join("").length === 4 ? "0 4px 16px rgba(12,131,31,0.3)" : "none",
                }}
              >
                Verify & Proceed
              </button>

              <div style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: "#8C9096" }}>
                {timer > 0 ? (
                  <span>Resend OTP in <strong>{timer}s</strong></span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setTimer(30);
                      setError("");
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#0C831F",
                      fontWeight: 800,
                      cursor: "pointer",
                      fontSize: 13,
                      textDecoration: "underline",
                    }}
                  >
                    Resend OTP via SMS
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* STEP 3: Name */}
        {step === "name" && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <div style={{ fontWeight: 800, fontSize: 20, color: BRAND.charcoal }}>
              Welcome to HomeFast! 🎉
            </div>
            <div style={{ fontSize: 13, color: "#7A7870", marginTop: 4, marginBottom: 20 }}>
              What should we call you for deliveries, invoices & order updates?
            </div>

            <form onSubmit={handleCompleteLogin}>
              <div
                style={{
                  border: "1.5px solid #D0CEC4",
                  borderRadius: 12,
                  padding: "8px 14px",
                  background: "#FFFFFF",
                  marginBottom: 20,
                }}
              >
                <div style={{ fontSize: 11, color: "#8C9096", fontWeight: 600 }}>Full Name</div>
                <input
                  type="text"
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Krish Vijay"
                  style={{
                    width: "100%",
                    border: "none",
                    outline: "none",
                    padding: "6px 0 4px",
                    fontSize: 16,
                    fontWeight: 700,
                    color: BRAND.charcoal,
                  }}
                />
              </div>

              <button
                type="submit"
                style={{
                  width: "100%",
                  padding: "15px 0",
                  borderRadius: 12,
                  border: "none",
                  background: "#0C831F",
                  color: BRAND.white,
                  fontWeight: 800,
                  fontSize: 16,
                  cursor: "pointer",
                  boxShadow: "0 4px 16px rgba(12,131,31,0.3)",
                }}
              >
                Start Shopping ⚡
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

function TopBar({ cartCount, onCartClick, query, setQuery, view, setView, activeAddress, onOpenAddress, ordersCount = 0, user, onOpenLogin, onOpenAccount }) {
  return (
    <div style={{ position: "relative", zIndex: 30, background: BRAND.charcoal }}>
      <div style={{ padding: "10px 12px 0" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, flexWrap: "nowrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => setView("home")}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: BRAND.amber,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Hammer size={18} color={BRAND.charcoal} strokeWidth={2.2} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15.5, color: BRAND.white, letterSpacing: -0.3, whiteSpace: "nowrap" }}>HomeFast</div>
              <div style={{ fontSize: 10.5, color: BRAND.amber, fontWeight: 700, marginTop: -3 }}>
                Delivery in 59 minutes
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {user ? (
              <button
                id="header-user-btn"
                onClick={onOpenAccount || (() => setView("login"))}
                title="View My Profile"
                style={{
                  background: "rgba(255,255,255,0.12)",
                  border: "1px solid rgba(255,255,255,0.18)",
                  borderRadius: 10,
                  padding: "5px 8px",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  flexShrink: 0,
                  cursor: "pointer",
                  color: BRAND.white,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                <div
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    background: BRAND.amber,
                    color: BRAND.charcoal,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 900,
                    fontSize: 10,
                  }}
                >
                  {(user.name || "U")[0].toUpperCase()}
                </div>
                <span style={{ maxWidth: 50, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {(user.name || "User").split(" ")[0]}
                </span>
              </button>
            ) : (
              <button
                id="header-login-btn"
                onClick={onOpenLogin || (() => setView("login"))}
                title="Login with Mobile Number"
                style={{
                  background: "#FFF8ED",
                  border: "1px solid " + BRAND.amber,
                  borderRadius: 10,
                  padding: "5px 8px",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  flexShrink: 0,
                  cursor: "pointer",
                  color: BRAND.charcoal,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                <User size={13} color={BRAND.charcoal} />
                <span>Login</span>
              </button>
            )}
            <button
              id="header-orders-btn"
              onClick={() => {
                if (!user) {
                  onOpenLogin ? onOpenLogin() : setView("login");
                } else {
                  setView(view === "orders" ? "home" : "orders");
                }
              }}
              title="View your past orders"
              style={{
                position: "relative",
                background: view === "orders" ? BRAND.amber : "rgba(255,255,255,0.12)",
                border: view === "orders" ? "1px solid " + BRAND.amber : "1px solid rgba(255,255,255,0.18)",
                borderRadius: 10,
                padding: "5px 8px",
                display: "flex",
                alignItems: "center",
                gap: 4,
                flexShrink: 0,
                cursor: "pointer",
                fontWeight: 700,
                fontSize: 12.5,
                color: view === "orders" ? BRAND.charcoal : BRAND.white,
                transition: "all 0.15s ease",
              }}
            >
              <Package size={15} color={view === "orders" ? BRAND.charcoal : BRAND.white} />
              <span>Orders</span>
              {ordersCount > 0 && (
                <span
                  style={{
                    background: view === "orders" ? BRAND.charcoal : BRAND.amber,
                    color: view === "orders" ? BRAND.white : BRAND.charcoal,
                    borderRadius: 999,
                    fontSize: 10,
                    fontWeight: 800,
                    minWidth: 16,
                    height: 16,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0 4px",
                    marginLeft: 2,
                  }}
                >
                  {ordersCount}
                </span>
              )}
            </button>
            <button
              id="header-cart-btn"
              onClick={onCartClick}
              style={{
                position: "relative",
                background: BRAND.amber,
                border: "none",
                borderRadius: 10,
                padding: "5px 9px",
                display: "flex",
                alignItems: "center",
                gap: 4,
                flexShrink: 0,
                cursor: "pointer",
                fontWeight: 700,
                fontSize: 13,
                color: BRAND.charcoal,
              }}
            >
              <ShoppingCart size={16} />
              <span>Cart</span>
              {cartCount > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: -6,
                    right: -6,
                    background: BRAND.danger,
                    color: BRAND.white,
                    borderRadius: 999,
                    fontSize: 10,
                    fontWeight: 800,
                    minWidth: 17,
                    height: 17,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0 3px",
                  }}
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
        <div
          onClick={onOpenAddress}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 8,
            cursor: "pointer",
            padding: "7px 10px",
            background: "rgba(255,255,255,0.08)",
            borderRadius: 10,
            border: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, overflow: "hidden" }}>
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                background: BRAND.amber,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <MapPin size={14} color={BRAND.charcoal} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{ fontSize: 10.5, fontWeight: 800, color: BRAND.amber, letterSpacing: 0.3 }}>
                  ⚡ 59 MINS EXPRESS
                </span>
                <span style={{ fontSize: 9, color: "#8C9096" }}>•</span>
                <span style={{ fontSize: 11, fontWeight: 800, color: BRAND.white }}>
                  {activeAddress?.type || "Delivery Location"}
                </span>
              </div>
              <span
                style={{
                  fontSize: 11.5,
                  color: activeAddress ? "#D1D5DB" : BRAND.amber,
                  fontWeight: activeAddress ? 500 : 700,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: 270,
                }}
              >
                {activeAddress
                  ? (activeAddress.flat ? `${activeAddress.flat}, ${activeAddress.area}` : (activeAddress.full || activeAddress.area))
                  : "Tap to set delivery address 📍"}
              </span>
            </div>
          </div>
          <ChevronRight size={15} color="#8C9096" style={{ flexShrink: 0 }} />
        </div>
        <div
          style={{
            marginTop: 10,
            background: "#2A2F34",
            borderRadius: 11,
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 12px",
          }}
        >
          <Search size={16} color="#8C9096" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search hardware, sanitaryware, plywood..."
            style={{
              background: "transparent",
              border: "none",
              outline: "none",
              color: BRAND.white,
              fontSize: 13.5,
              width: "100%",
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              title="Clear search"
              style={{
                background: "rgba(255,255,255,0.18)",
                border: "none",
                borderRadius: "50%",
                width: 20,
                height: 20,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                padding: 0,
                color: "#FFFFFF",
                flexShrink: 0,
              }}
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function CategoryStrip({ active, setActive }) {
  const cats = [{ key: "all", label: "All" }, ...Object.entries(CATEGORY_META).map(([key, m]) => ({ key, label: m.label }))];
  return (
    <div
      className="horizontal-scroll"
      style={{
        display: "flex",
        gap: 8,
        padding: "10px 14px",
        overflowX: "auto",
        WebkitOverflowScrolling: "touch",
        scrollbarWidth: "none",
        msOverflowStyle: "none",
      }}
    >
      {cats.map((c) => {
        const isActive = active === c.key;
        const meta = CATEGORY_META[c.key];
        return (
          <button
            key={c.key}
            onClick={() => setActive(c.key)}
            style={{
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              borderRadius: 999,
              border: isActive ? "none" : "1px solid #DEDCD3",
              background: isActive ? (meta ? meta.dark : BRAND.charcoal) : BRAND.white,
              color: isActive ? BRAND.white : BRAND.charcoal,
              fontWeight: 700,
              fontSize: 12.5,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {meta && <meta.icon size={14} />}
            {c.label}
          </button>
        );
      })}
    </div>
  );
}

function DeliveryTierTabs({ activeTier, onSelectTier, count59Min, count1Day, totalCount }) {
  return (
    <div style={{ padding: "6px 16px 10px" }}>
      <div
        style={{
          display: "flex",
          background: "#E8E7E0",
          borderRadius: 12,
          padding: 3,
          gap: 2,
          boxShadow: "inset 0 1px 3px rgba(0,0,0,0.06)",
        }}
      >
        <button
          type="button"
          onClick={() => onSelectTier("all")}
          style={{
            flex: 1,
            padding: "8px 6px",
            borderRadius: 10,
            border: "none",
            background: activeTier === "all" ? BRAND.white : "transparent",
            color: activeTier === "all" ? BRAND.charcoal : "#6B685E",
            fontWeight: activeTier === "all" ? 800 : 600,
            fontSize: 12,
            cursor: "pointer",
            boxShadow: activeTier === "all" ? "0 2px 6px rgba(0,0,0,0.08)" : "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            transition: "all 0.15s ease",
          }}
        >
          <span>All Store</span>
          <span
            style={{
              fontSize: 10,
              background: activeTier === "all" ? "#F2F0E8" : "rgba(0,0,0,0.05)",
              color: activeTier === "all" ? BRAND.charcoal : "#7E7B72",
              padding: "1px 5px",
              borderRadius: 6,
              fontWeight: 700,
            }}
          >
            {totalCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTier("59min")}
          style={{
            flex: 1.28,
            padding: "8px 6px",
            borderRadius: 10,
            border: "none",
            background: activeTier === "59min" ? "#0C831F" : "transparent",
            color: activeTier === "59min" ? BRAND.white : "#1A6B2E",
            fontWeight: activeTier === "59min" ? 800 : 700,
            fontSize: 12,
            cursor: "pointer",
            boxShadow: activeTier === "59min" ? "0 2px 8px rgba(12,131,31,0.28)" : "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            transition: "all 0.15s ease",
          }}
        >
          <Zap size={13} fill={activeTier === "59min" ? BRAND.white : "#0C831F"} color={activeTier === "59min" ? BRAND.white : "#0C831F"} />
          <span>⚡ 59-Min Quick</span>
          <span
            style={{
              fontSize: 10,
              background: activeTier === "59min" ? "rgba(255,255,255,0.25)" : "rgba(12,131,31,0.12)",
              color: activeTier === "59min" ? BRAND.white : "#0C831F",
              padding: "1px 5px",
              borderRadius: 6,
              fontWeight: 800,
            }}
          >
            {count59Min}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTier("1day")}
          style={{
            flex: 1.28,
            padding: "8px 6px",
            borderRadius: 10,
            border: "none",
            background: activeTier === "1day" ? "#1D4ED8" : "transparent",
            color: activeTier === "1day" ? BRAND.white : "#1E40AF",
            fontWeight: activeTier === "1day" ? 800 : 700,
            fontSize: 12,
            cursor: "pointer",
            boxShadow: activeTier === "1day" ? "0 2px 8px rgba(29,78,216,0.28)" : "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            transition: "all 0.15s ease",
          }}
        >
          <Truck size={13} color={activeTier === "1day" ? BRAND.white : "#1D4ED8"} />
          <span>🚚 1-Day Heavy</span>
          <span
            style={{
              fontSize: 10,
              background: activeTier === "1day" ? "rgba(255,255,255,0.25)" : "rgba(29,78,216,0.12)",
              color: activeTier === "1day" ? BRAND.white : "#1D4ED8",
              padding: "1px 5px",
              borderRadius: 6,
              fontWeight: 800,
            }}
          >
            {count1Day}
          </span>
        </button>
      </div>
    </div>
  );
}

function DeliveryBanner({ activeTier, onSelectTier, onSelectProduct, onExplore }) {
  return (
    <div style={{ marginBottom: 4 }}>
      {/* 5-Page Horizontal Ads Runner moving continuously until touched */}
      <HorizontalAdsRunner
        products={PRODUCTS}
        onSelectProduct={onSelectProduct}
        onSelectTier={onSelectTier}
        onExplore={onExplore}
      />

      {/* Speed Tier Indicator Banner if filtered */}
      {activeTier === "59min" && (
        <div
          style={{
            margin: "-4px 16px 12px",
            padding: "9px 12px",
            borderRadius: 12,
            background: "#F0FDF4",
            border: "1.5px solid #86EFAC",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Zap size={15} color="#0C831F" fill="#0C831F" />
            <span style={{ fontSize: 12, fontWeight: 800, color: "#0F5122" }}>
              ⚡ 59-Minute Express Zone Active (&lt; ₹1,000)
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectTier && onSelectTier("all")}
            style={{
              background: "#0C831F",
              color: BRAND.white,
              border: "none",
              padding: "4px 9px",
              borderRadius: 6,
              fontSize: 10.5,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            Show All
          </button>
        </div>
      )}

      {activeTier === "1day" && (
        <div
          style={{
            margin: "-4px 16px 12px",
            padding: "9px 12px",
            borderRadius: 12,
            background: "#EFF6FF",
            border: "1.5px solid #93C5FD",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Truck size={15} color="#1D4ED8" />
            <span style={{ fontSize: 12, fontWeight: 800, color: "#1E3A8A" }}>
              🚚 1-Day Heavy &amp; Luxury Store Active (₹1,000+)
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectTier && onSelectTier("all")}
            style={{
              background: "#1D4ED8",
              color: BRAND.white,
              border: "none",
              padding: "4px 9px",
              borderRadius: 6,
              fontSize: 10.5,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            Show All
          </button>
        </div>
      )}
    </div>
  );
}
function SectionHeading({ children }) {
  return (
    <div style={{ padding: "4px 16px 10px", fontWeight: 700, fontSize: 15, color: BRAND.charcoal }}>
      {children}
    </div>
  );
}

function CartDrawer({ open, onClose, cart, products, onChange, onCheckout, subtotal, activeAddress, onViewOrders, user, onOpenLogin, onBrowseStore }) {
  useBodyScrollLock(open);
  if (!open) return null;
  const items = Object.entries(cart).filter(([, q]) => q > 0);
  const itemCount = items.reduce((sum, [, q]) => sum + q, 0);
  const mrpTotal = items.reduce((sum, [id, q]) => {
    const p = products.find((x) => x.id === id);
    return sum + (p ? (p.mrp || p.price) * q : 0);
  }, 0);
  const mrpSavings = Math.max(0, mrpTotal - subtotal);
  const deliveryCharge = subtotal >= 499 ? 0 : 35;
  const grandTotal = subtotal + deliveryCharge;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10000,
        display: "flex",
        justifyContent: "flex-end",
        overscrollBehavior: "contain",
        touchAction: "none",
      }}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        onTouchMove={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onWheel={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.55)",
          backdropFilter: "blur(2px)",
          touchAction: "none",
        }}
      />

      {/* Sliding Drawer Container */}
      <div
        onTouchMove={(e) => {
          e.stopPropagation();
        }}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 440,
          height: "100vh",
          maxHeight: "100dvh",
          background: BRAND.paper,
          display: "flex",
          flexDirection: "column",
          boxShadow: "-8px 0 32px rgba(0,0,0,0.3)",
          zIndex: 10001,
          overscrollBehavior: "contain",
        }}
      >
        {/* Drawer Header */}
        <div
          onTouchMove={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onWheel={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          style={{
            padding: "16px 18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: BRAND.white,
            borderBottom: "1px solid #EAE8E0",
            flexShrink: 0,
            touchAction: "none",
            overscrollBehavior: "contain",
          }}
        >
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, color: BRAND.charcoal }}>
              Your Cart {itemCount > 0 ? `(${itemCount} item${itemCount > 1 ? "s" : ""})` : ""}
            </div>
            <div
              style={{
                fontSize: 11.5,
                color: items.some(([id]) => (products.find((x) => x.id === id)?.price || 0) < 1000) && items.some(([id]) => (products.find((x) => x.id === id)?.price || 0) >= 1000)
                  ? "#1D4ED8"
                  : items.some(([id]) => (products.find((x) => x.id === id)?.price || 0) >= 1000)
                  ? "#1D4ED8"
                  : BRAND.success,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                gap: 4,
                marginTop: 2,
              }}
            >
              {items.some(([id]) => (products.find((x) => x.id === id)?.price || 0) < 1000) && items.some(([id]) => (products.find((x) => x.id === id)?.price || 0) >= 1000) ? (
                <>
                  <Truck size={12} color="#1D4ED8" /> Smart Split Delivery (59 Mins + Tomorrow)
                </>
              ) : items.some(([id]) => (products.find((x) => x.id === id)?.price || 0) >= 1000) ? (
                <>
                  <Truck size={12} color="#1D4ED8" /> 1-Day Guaranteed Delivery (Tomorrow)
                </>
              ) : (
                <>
                  <Clock size={12} /> 59 Minutes Guaranteed Delivery
                </>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "#F2F1EC",
              border: "none",
              width: 30,
              height: 30,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={16} color={BRAND.charcoal} />
          </button>
        </div>

        {/* Scrollable Items List */}
        <div style={{ flex: 1, overflowY: "auto", padding: "12px 14px", minHeight: 0, overscrollBehavior: "contain", WebkitOverflowScrolling: "touch", touchAction: "pan-y" }}>
          {items.length > 0 && items.some(([id]) => (products.find((x) => x.id === id)?.price || 0) < 1000) && items.some(([id]) => (products.find((x) => x.id === id)?.price || 0) >= 1000) && (
            <div
              style={{
                background: "#EFF6FF",
                border: "1px solid #BFDBFE",
                borderRadius: 10,
                padding: "9px 12px",
                marginBottom: 12,
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: "#1D4ED8",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Truck size={15} color="#FFFFFF" />
              </div>
              <div style={{ fontSize: 11.5, color: "#1E3A8A", lineHeight: 1.35 }}>
                <strong style={{ color: "#1D4ED8" }}>Smart Split Delivery:</strong> 2 Shipments (
                <strong>
                  {items.filter(([id]) => (products.find((x) => x.id === id)?.price || 0) < 1000).length} in 59 Mins
                </strong> + <strong>
                  {items.filter(([id]) => (products.find((x) => x.id === id)?.price || 0) >= 1000).length} Tomorrow
                </strong>)
              </div>
            </div>
          )}

          {items.length === 0 && (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#9A9890" }}>
              <ShoppingCart size={38} style={{ marginBottom: 10, opacity: 0.4 }} />
              <div style={{ fontWeight: 700, fontSize: 15, color: BRAND.charcoal }}>Your cart is empty</div>
              <div style={{ fontSize: 12.5, marginTop: 4, color: "#7E7C74" }}>
                Add tools, hardware fittings or plywood to get started.
              </div>
              <button
                onClick={() => {
                  onClose();
                  if (onBrowseStore) onBrowseStore();
                }}
                style={{
                  marginTop: 14,
                  padding: "9px 20px",
                  background: BRAND.amber,
                  color: BRAND.charcoal,
                  border: "none",
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Browse Store
              </button>
            </div>
          )}

          {items.map(([id, q]) => {
            const p = products.find((x) => x.id === id);
            if (!p) return null;
            return (
              <div
                key={id}
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  background: BRAND.white,
                  borderRadius: 12,
                  padding: 9,
                  marginBottom: 9,
                  border: "1px solid #EEEDE6",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                }}
              >
                <div style={{ width: 50, height: 50, flexShrink: 0, borderRadius: 8, overflow: "hidden" }}>
                  <ProductArt product={p} size={24} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: BRAND.charcoal,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {p.name}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                    <span style={{ fontSize: 12, color: BRAND.charcoal, fontWeight: 700 }}>
                      {currency(p.price * q)}
                    </span>
                    {p.price < 1000 ? (
                      <span
                        style={{
                          fontSize: 9.5,
                          color: "#0C831F",
                          fontWeight: 800,
                          background: "#E8F5E9",
                          padding: "1px 5px",
                          borderRadius: 4,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 2,
                        }}
                      >
                        <Zap size={9} fill="#0C831F" /> 59 MINS
                      </span>
                    ) : (
                      <span
                        style={{
                          fontSize: 9.5,
                          color: "#1D4ED8",
                          fontWeight: 800,
                          background: "#EFF6FF",
                          padding: "1px 5px",
                          borderRadius: 4,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 2,
                        }}
                      >
                        <Truck size={9} color="#1D4ED8" /> 1-DAY
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ flexShrink: 0 }}>
                  <QtyStepper
                    compact
                    qty={q}
                    dark={CATEGORY_META[p.cat].dark}
                    onAdd={() => {}}
                    onInc={() => onChange(p, q + 1)}
                    onDec={() => onChange(p, q - 1)}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* PINNED BOTTOM CHECKOUT SECTION */}
        {items.length > 0 && (
          <div
            onTouchMove={(e) => {
              e.stopPropagation();
            }}
            style={{
              padding: "14px 16px 18px",
              background: BRAND.white,
              borderTop: "1px solid #EAE8E0",
              boxShadow: "0 -4px 18px rgba(0,0,0,0.07)",
              flexShrink: 0,
              touchAction: "none",
              overscrollBehavior: "contain",
            }}
          >
            {/* Delivery address banner */}
            {activeAddress && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  marginBottom: 10,
                  fontSize: 11.5,
                  color: "#57544B",
                  background: "#F7F6EE",
                  padding: "7px 10px",
                  borderRadius: 8,
                }}
              >
                <MapPin size={13} color={BRAND.amberDark} style={{ flexShrink: 0 }} />
                <span
                  style={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    maxWidth: 290,
                  }}
                >
                  Deliver to: <strong>{activeAddress.type}</strong> — {activeAddress.flat || activeAddress.area}
                </span>
              </div>
            )}

            {/* Bill Breakdown & Charges */}
            <div style={{ fontWeight: 800, fontSize: 13, color: BRAND.charcoal, marginBottom: 8, display: "flex", alignItems: "center", gap: 5 }}>
              <Receipt size={14} color={BRAND.amberDark} /> Order Summary & Bill Details
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12.5, color: "#5A5850", marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Product Price (Items Total)</span>
                <span style={{ fontWeight: 700, color: BRAND.charcoal }}>{currency(subtotal)}</span>
              </div>
              {mrpSavings > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", color: BRAND.success }}>
                  <span>Product Discount Savings</span>
                  <span style={{ fontWeight: 700 }}>-{currency(mrpSavings)}</span>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span>Delivery Charge (59-Min Express)</span>
                  {subtotal < 499 ? (
                    <span style={{ fontSize: 10, color: BRAND.amberDark }}>
                      Add {currency(499 - subtotal)} more for FREE delivery
                    </span>
                  ) : (
                    <span style={{ fontSize: 10, color: BRAND.success }}>
                      FREE Express Delivery Unlocked ⚡
                    </span>
                  )}
                </div>
                <div>
                  {deliveryCharge === 0 ? (
                    <>
                      <span style={{ fontSize: 11, color: "#9A9890", textDecoration: "line-through", marginRight: 4 }}>₹49</span>
                      <span style={{ color: BRAND.success, fontWeight: 800 }}>FREE</span>
                    </>
                  ) : (
                    <span style={{ fontWeight: 700, color: BRAND.charcoal }}>{currency(deliveryCharge)}</span>
                  )}
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Handling & Packaging</span>
                <span style={{ color: BRAND.success, fontWeight: 700 }}>FREE</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Taxes & GST (18% inclusive)</span>
                <span style={{ color: "#7A7870" }}>{currency(Math.round(subtotal * 0.18 / 1.18))}</span>
              </div>
            </div>

            {/* Login notice if unauthenticated */}
            {!user && (
              <div
                onClick={onOpenLogin}
                style={{
                  background: "#FFF8ED",
                  border: "1px solid " + BRAND.amber,
                  borderRadius: 11,
                  padding: "9px 12px",
                  marginBottom: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      background: BRAND.amber,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <User size={13} color={BRAND.charcoal} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 12, color: BRAND.charcoal }}>
                      Login required to place order
                    </div>
                    <div style={{ fontSize: 10.5, color: "#7A7870" }}>
                      Verify mobile number to confirm delivery
                    </div>
                  </div>
                </div>
                <span style={{ fontSize: 11.5, fontWeight: 800, color: BRAND.amberDark }}>
                  Log In →
                </span>
              </div>
            )}

            {/* Primary Action Button */}
            <button
              onClick={() => {
                if (!user) {
                  onOpenLogin && onOpenLogin();
                } else {
                  onCheckout && onCheckout();
                }
              }}
              style={{
                width: "100%",
                padding: "13px 16px",
                borderRadius: 12,
                border: "none",
                background: !user ? BRAND.charcoal : BRAND.amber,
                color: !user ? BRAND.white : BRAND.charcoal,
                fontWeight: 800,
                fontSize: 14.5,
                cursor: "pointer",
                boxShadow: !user ? "0 4px 14px rgba(0,0,0,0.2)" : "0 4px 14px rgba(255, 182, 39, 0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxSizing: "border-box",
                transition: "all 0.2s ease",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                <span style={{ fontSize: 15, fontWeight: 800 }}>{currency(grandTotal)}</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: !user ? "#B0B3B8" : BRAND.charcoal, opacity: 0.85 }}>
                  TOTAL TO PAY
                </span>
              </div>
              <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13.5, fontWeight: 800 }}>
                {!user ? (
                  <>
                    <User size={15} color={BRAND.amber} /> Login to Order <ChevronRight size={16} />
                  </>
                ) : (
                  <>
                    Proceed to Checkout <ChevronRight size={17} />
                  </>
                )}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Payment Helpers & Badges ---
function detectCardBrand(num) {
  const clean = (num || "").replace(/\D/g, "");
  if (clean.startsWith("4")) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(clean)) return "mastercard";
  if (/^(60|65|81|82|508)/.test(clean)) return "rupay";
  if (/^(34|37)/.test(clean)) return "amex";
  return "card";
}

function formatCardNumber(val) {
  const digits = (val || "").replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(val) {
  const digits = (val || "").replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) {
    return digits.slice(0, 2) + "/" + digits.slice(2, 4);
  }
  return digits;
}

function isValidUpiId(id) {
  return /^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test((id || "").trim());
}

function GPayBadge({ size = 18 }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 700, fontSize: 12.5, color: "#3C4043" }}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
      </svg>
      <span>Google Pay</span>
    </span>
  );
}

function PhonePeBadge({ size = 18 }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontWeight: 800, fontSize: 12.5, color: "#5F259F" }}>
      <span style={{ width: size, height: size, borderRadius: "50%", background: "#5F259F", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#FFF", fontWeight: 900, fontSize: 10 }}>
        पे
      </span>
      <span>PhonePe</span>
    </span>
  );
}

function PaytmBadge() {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", fontWeight: 900, fontSize: 13, letterSpacing: -0.2 }}>
      <span style={{ color: "#002E6E" }}>Pay</span><span style={{ color: "#00BAF2" }}>tm</span>
    </span>
  );
}

function BhimBadge({ size = 18 }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 800, fontSize: 12, color: "#00843D" }}>
      <span style={{ width: size, height: size, borderRadius: 4, background: "linear-gradient(135deg, #00843D 50%, #FF9933 50%)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#FFF", fontWeight: 900, fontSize: 8 }}>
        ▲
      </span>
      <span>BHIM UPI</span>
    </span>
  );
}

function CardBrandBadge({ type }) {
  if (type === "visa") {
    return (
      <span style={{ fontWeight: 900, fontStyle: "italic", fontSize: 13, color: "#1A1F71", letterSpacing: 0.5 }}>
        VISA
      </span>
    );
  }
  if (type === "mastercard") {
    return (
      <div style={{ display: "inline-flex", alignItems: "center" }}>
        <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#EB001B", opacity: 0.95 }} />
        <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#F79E1B", opacity: 0.95, marginLeft: -6 }} />
      </div>
    );
  }
  if (type === "rupay") {
    return (
      <span style={{ fontWeight: 900, fontSize: 12, color: "#097939", letterSpacing: 0.3 }}>
        Ru<span style={{ color: "#F37021" }}>Pay</span>
      </span>
    );
  }
  if (type === "amex") {
    return (
      <span style={{ fontWeight: 900, fontSize: 10.5, background: "#006FCF", color: "#FFF", padding: "1px 5px", borderRadius: 3 }}>
        AMEX
      </span>
    );
  }
  return <CreditCard size={16} color="#706E66" />;
}

// Simulated Interactive UPI Processing Modal
function UpiPaymentModal({ isOpen, onClose, amount, appName, upiId, onSuccess }) {
  const [step, setStep] = useState("requesting");
  const [timeLeft, setTimeLeft] = useState(120);

  useEffect(() => {
    if (!isOpen) {
      setStep("requesting");
      setTimeLeft(120);
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  const mins = Math.floor(timeLeft / 60);
  const secs = String(timeLeft % 60).padStart(2, "0");

  const handleApprove = () => {
    setStep("approved");
    setTimeout(() => {
      setStep("success");
      setTimeout(() => {
        onSuccess();
      }, 1200);
    }, 1000);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 12000,
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        style={{
          background: BRAND.white,
          borderRadius: 20,
          width: "100%",
          maxWidth: 390,
          overflow: "hidden",
          boxShadow: "0 10px 40px rgba(0,0,0,0.25)",
          textAlign: "center",
        }}
      >
        <div style={{ background: "linear-gradient(135deg, #1B1F23 0%, #2E3640 100%)", color: BRAND.white, padding: "18px 20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: BRAND.amber }}>
              <Zap size={14} /> HomeFast 59-Min Express UPI
            </div>
            <button
              onClick={onClose}
              disabled={step === "approved" || step === "success"}
              style={{
                background: "rgba(255,255,255,0.15)",
                border: "none",
                width: 26,
                height: 26,
                borderRadius: "50%",
                color: BRAND.white,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <X size={15} />
            </button>
          </div>
          <div style={{ marginTop: 12, fontSize: 24, fontWeight: 900 }}>
            {currency(amount)}
          </div>
          <div style={{ fontSize: 11.5, color: "#B8BDC3", marginTop: 2 }}>
            Paying to: HomeFast Hardware Pvt Ltd
          </div>
        </div>

        <div style={{ padding: "22px 20px" }}>
          {step === "requesting" && (
            <div>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: "50%",
                  background: "#FFF8ED",
                  border: "2px solid " + BRAND.amber,
                  margin: "0 auto 14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                }}
              >
                <Smartphone size={28} color={BRAND.amberDark} />
                <span
                  style={{
                    position: "absolute",
                    top: -3,
                    right: -3,
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    background: BRAND.success,
                    border: "2px solid #FFF",
                  }}
                />
              </div>

              <div style={{ fontWeight: 800, fontSize: 16, color: BRAND.charcoal }}>
                Approve Payment on {appName}
              </div>
              <div style={{ fontSize: 12.5, color: "#68655C", marginTop: 6, lineHeight: 1.45 }}>
                Open your <strong>{appName}</strong> app {upiId ? "(" + upiId + ")" : ""} on your phone and enter your 4 or 6 digit UPI PIN to authorize payment.
              </div>

              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  background: "#F4F3ED",
                  padding: "6px 14px",
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                  color: BRAND.charcoal,
                  margin: "16px 0 18px",
                }}
              >
                <Clock size={13} color={BRAND.amberDark} /> Expires in: <span style={{ color: BRAND.danger }}>{mins}:{secs}</span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                <button
                  onClick={handleApprove}
                  style={{
                    width: "100%",
                    padding: "13px 0",
                    background: "#0C831F",
                    color: BRAND.white,
                    border: "none",
                    borderRadius: 12,
                    fontWeight: 800,
                    fontSize: 14,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    boxShadow: "0 4px 14px rgba(12,131,31,0.35)",
                  }}
                >
                  <Check size={18} /> Authorize & Pay {currency(amount)}
                </button>
                <button
                  onClick={onClose}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#8A887F",
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: "pointer",
                    padding: "6px 0",
                  }}
                >
                  Cancel / Choose another payment
                </button>
              </div>
            </div>
          )}

          {step === "approved" && (
            <div style={{ padding: "16px 0" }}>
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: "50%",
                  border: "3px solid #EAE8E0",
                  borderTopColor: BRAND.amberDark,
                  margin: "0 auto 16px",
                  animation: "spin 0.8s linear infinite",
                }}
              />
              <div style={{ fontWeight: 800, fontSize: 16, color: BRAND.charcoal }}>
                Verifying UPI Payment...
              </div>
              <div style={{ fontSize: 12.5, color: "#78756C", marginTop: 4 }}>
                Communicating with NPCI / Bank network
              </div>
            </div>
          )}

          {step === "success" && (
            <div style={{ padding: "14px 0" }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: "50%",
                  background: "#E8F5E9",
                  color: "#0C831F",
                  margin: "0 auto 14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CheckCircle2 size={38} />
              </div>
              <div style={{ fontWeight: 900, fontSize: 17, color: "#0C831F" }}>
                Payment Received Successfully!
              </div>
              <div style={{ fontSize: 12, color: "#706E66", marginTop: 4 }}>
                Ref ID: UPI-{Math.floor(100000000000 + Math.random() * 900000000000)}
              </div>
              <div style={{ fontSize: 12, color: BRAND.charcoal, fontWeight: 700, marginTop: 8 }}>
                Placing your express order now... ⚡
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Simulated Bank 3D Secure / OTP Modal
function CardOtpModal({ isOpen, onClose, amount, cardBrand, last4, userPhone, onSuccess }) {
  useBodyScrollLock(isOpen);
  const [otp, setOtp] = useState("582910");
  const [step, setStep] = useState("input");

  if (!isOpen) return null;

  const handleVerify = () => {
    if (!otp.trim() || otp.trim().length < 4) return;
    setStep("verifying");
    setTimeout(() => {
      setStep("success");
      setTimeout(() => {
        onSuccess();
      }, 1200);
    }, 1000);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 12000,
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        style={{
          background: BRAND.white,
          borderRadius: 18,
          width: "100%",
          maxWidth: 390,
          overflow: "hidden",
          boxShadow: "0 10px 40px rgba(0,0,0,0.25)",
        }}
      >
        <div style={{ background: "#F6F7F9", borderBottom: "1px solid #E5E7EB", padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <ShieldCheck size={20} color="#0C831F" />
            <div>
              <div style={{ fontWeight: 800, fontSize: 13, color: BRAND.charcoal }}>
                HDFC / SBI SafePay 3D Secure
              </div>
              <div style={{ fontSize: 10.5, color: "#6B7280" }}>
                Verified by {cardBrand.toUpperCase()}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={step === "verifying" || step === "success"}
            style={{
              background: "none",
              border: "none",
              color: "#9CA3AF",
              cursor: "pointer",
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: "18px 20px" }}>
          {step === "input" && (
            <div>
              <div style={{ background: "#F9FAFB", borderRadius: 12, padding: "11px 14px", border: "1px solid #E5E7EB", marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#4B5563", marginBottom: 4 }}>
                  <span>Merchant:</span>
                  <span style={{ fontWeight: 700, color: BRAND.charcoal }}>HomeFast Express Jaipur</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#4B5563", marginBottom: 4 }}>
                  <span>Card Number:</span>
                  <span style={{ fontWeight: 700, color: BRAND.charcoal }}>•••• •••• •••• {last4 || "1024"}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#4B5563" }}>
                  <span>Amount:</span>
                  <span style={{ fontWeight: 800, color: BRAND.charcoal, fontSize: 13 }}>{currency(amount)}</span>
                </div>
              </div>

              <div style={{ textAlign: "center", marginBottom: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: BRAND.charcoal }}>
                  Enter One-Time Password (OTP)
                </div>
                <div style={{ fontSize: 11.5, color: "#6B7280", marginTop: 2 }}>
                  Sent to registered mobile +91 •••••••{userPhone ? userPhone.slice(-4) : "2345"}
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  style={{
                    width: "100%",
                    textAlign: "center",
                    letterSpacing: 8,
                    fontSize: 20,
                    fontWeight: 800,
                    padding: "10px 0",
                    borderRadius: 10,
                    border: "1.5px solid " + BRAND.amber,
                    background: "#FFFBF2",
                    boxSizing: "border-box",
                    fontFamily: "monospace",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setOtp("582910")}
                  style={{
                    background: "none",
                    border: "none",
                    color: BRAND.amberDark,
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: "pointer",
                    marginTop: 6,
                    display: "block",
                    width: "100%",
                    textAlign: "center",
                  }}
                >
                  ⚡ Auto-fill Test OTP: 582910
                </button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <button
                  onClick={handleVerify}
                  style={{
                    width: "100%",
                    padding: "12px 0",
                    background: BRAND.charcoal,
                    color: BRAND.white,
                    border: "none",
                    borderRadius: 10,
                    fontWeight: 800,
                    fontSize: 14,
                    cursor: "pointer",
                    boxShadow: "0 3px 12px rgba(0,0,0,0.15)",
                  }}
                >
                  Submit OTP & Pay {currency(amount)}
                </button>
                <button
                  onClick={onClose}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#8A887F",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    padding: "4px 0",
                  }}
                >
                  Cancel Payment
                </button>
              </div>
            </div>
          )}

          {step === "verifying" && (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: "50%",
                  border: "3px solid #EAE8E0",
                  borderTopColor: BRAND.charcoal,
                  margin: "0 auto 16px",
                  animation: "spin 0.8s linear infinite",
                }}
              />
              <div style={{ fontWeight: 800, fontSize: 16, color: BRAND.charcoal }}>
                Authenticating with Bank...
              </div>
              <div style={{ fontSize: 12, color: "#78756C", marginTop: 4 }}>
                Authorizing {currency(amount)} on {cardBrand.toUpperCase()}
              </div>
            </div>
          )}

          {step === "success" && (
            <div style={{ textAlign: "center", padding: "16px 0" }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  background: "#E8F5E9",
                  color: "#0C831F",
                  margin: "0 auto 12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CheckCircle2 size={36} />
              </div>
              <div style={{ fontWeight: 900, fontSize: 17, color: "#0C831F" }}>
                Card Payment Authorized!
              </div>
              <div style={{ fontSize: 12, color: "#706E66", marginTop: 4 }}>
                Bank Approval Code: AUTH-{Math.floor(100000 + Math.random() * 900000)}
              </div>
              <div style={{ fontSize: 12, color: BRAND.charcoal, fontWeight: 700, marginTop: 8 }}>
                Placing your express order now... ⚡
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// BANKING, WALLETS & PAY LATER PAYMENT SUITE
// ==========================================

const POPULAR_BANKS = [
  { id: "hdfc", name: "HDFC Bank", shortName: "HDFC", color: "#004C8F", badge: "HDFC", tag: "FAST" },
  { id: "sbi", name: "State Bank of India", shortName: "SBI", color: "#0083CA", badge: "SBI", tag: "POPULAR" },
  { id: "icici", name: "ICICI Bank", shortName: "ICICI", color: "#B02A30", badge: "ICICI", tag: "POPULAR" },
  { id: "axis", name: "Axis Bank", shortName: "Axis", color: "#97144D", badge: "AXIS", tag: "REWARDS" },
  { id: "kotak", name: "Kotak Mahindra Bank", shortName: "Kotak", color: "#ED1B24", badge: "KOTAK", tag: "FAST" },
  { id: "pnb", name: "Punjab National Bank", shortName: "PNB", color: "#A20037", badge: "PNB", tag: "" },
];

const ALL_OTHER_BANKS = [
  "Bank of Baroda",
  "Canara Bank",
  "Union Bank of India",
  "IDFC FIRST Bank",
  "IndusInd Bank",
  "Yes Bank",
  "Federal Bank",
  "Indian Bank",
  "Central Bank of India",
  "Bank of India",
  "RBL Bank",
  "South Indian Bank",
  "UCO Bank",
  "Bandhan Bank",
  "Indian Overseas Bank",
  "Punjab & Sind Bank",
  "Bank of Maharashtra",
  "City Union Bank",
  "Karur Vysya Bank",
  "Jammu & Kashmir Bank",
  "Saraswat Co-op Bank",
  "AU Small Finance Bank",
  "Equitas Small Finance Bank"
];

const POPULAR_WALLETS = [
  { id: "paytm", name: "Paytm Wallet", balance: 1500, color: "#00BAF2", icon: "👛", tag: "CONNECTED" },
  { id: "phonepe", name: "PhonePe Wallet", balance: 850, color: "#5F259F", icon: "📱", tag: "LINKED" },
  { id: "amazonpay", name: "Amazon Pay Balance", balance: 2100, color: "#FF9900", icon: "📦", tag: "LINKED" },
  { id: "mobikwik", name: "Mobikwik Wallet", balance: 450, color: "#0078FF", icon: "⚡", tag: "" },
];

const POPULAR_PAYLATER = [
  { id: "simpl", name: "Simpl Pay Later", tag: "1-Tap Checkout", limit: 12000, cycle: "Bill on 15th & 30th", color: "#00D1C1" },
  { id: "lazypay", name: "LazyPay by PayU", tag: "15 Days 0% Interest", limit: 15000, cycle: "Bill on 3rd & 18th", color: "#FF3366" },
  { id: "amazon_paylater", name: "Amazon Pay Later", tag: "Pre-Approved", limit: 25000, cycle: "Bill on 5th next month", color: "#FF9900" },
];

// --- 1. Authentic NetBanking Gateway Authorization Modal ---
function BankNetBankingModal({ isOpen, onClose, amount, bank, onSuccess }) {
  useBodyScrollLock(isOpen);

  const [step, setStep] = useState("login"); // "login" | "otp" | "verifying" | "success"
  const [customerId, setCustomerId] = useState("98204192");
  const [password, setPassword] = useState("SecurePass@2026");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("849201");
  const [timer, setTimer] = useState(45);
  const [error, setError] = useState("");
  const [utrNumber, setUtrNumber] = useState("");

  useEffect(() => {
    if (isOpen) {
      setStep("login");
      setCustomerId("98204192");
      setPassword("SecurePass@2026");
      setOtp("849201");
      setTimer(45);
      setError("");
      setUtrNumber("");
    }
  }, [isOpen, bank]);

  useEffect(() => {
    let interval;
    if (step === "otp" && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  if (!isOpen || !bank) return null;

  const handleLoginSubmit = (e) => {
    e && e.preventDefault();
    if (!customerId.trim()) return setError("Please enter your Customer ID / NetBanking User ID.");
    if (!password.trim()) return setError("Please enter your NetBanking Password / IPIN.");
    setError("");
    setStep("otp");
    setTimer(45);
  };

  const handleOtpSubmit = (e) => {
    e && e.preventDefault();
    if (!otp.trim() || otp.trim().length < 4) return setError("Please enter the 6-digit transaction OTP.");
    setError("");
    setStep("verifying");

    const generatedUtr = (bank.badge || "BNK") + Date.now().toString().slice(-8);
    setUtrNumber(generatedUtr);

    setTimeout(() => {
      setStep("success");
      setTimeout(() => {
        onSuccess(generatedUtr);
      }, 1400);
    }, 1500);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 12700,
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        overscrollBehavior: "contain",
        touchAction: "none",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 420,
          background: BRAND.white,
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Bank Portal Secure Header */}
        <div
          style={{
            background: bank.color || BRAND.charcoal,
            padding: "16px 18px",
            color: BRAND.white,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 8,
                background: BRAND.white,
                color: bank.color || BRAND.charcoal,
                fontWeight: 900,
                fontSize: 13,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
              }}
            >
              {bank.badge || "BANK"}
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15 }}>{bank.name}</div>
              <div style={{ fontSize: 10.5, color: "rgba(255,255,255,0.85)", display: "flex", alignItems: "center", gap: 4 }}>
                <Lock size={10} /> 256-Bit SSL NetBanking Gateway
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.18)",
              border: "none",
              borderRadius: "50%",
              width: 28,
              height: 28,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: BRAND.white,
              cursor: "pointer",
            }}
          >
            <X size={15} />
          </button>
        </div>

        {/* Merchant & Amount Banner */}
        <div
          style={{
            background: "#FAF9F5",
            padding: "12px 18px",
            borderBottom: "1px solid #EAE8E0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: 11, color: "#78756C", fontWeight: 700, textTransform: "uppercase" }}>PAYING TO</div>
            <div style={{ fontSize: 13, fontWeight: 800, color: BRAND.charcoal }}>HomeFast Hardware</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 11, color: "#78756C", fontWeight: 700, textTransform: "uppercase" }}>AMOUNT</div>
            <div style={{ fontSize: 16, fontWeight: 900, color: BRAND.charcoal }}>{currency(amount)}</div>
          </div>
        </div>

        {/* Modal Body: Steps */}
        <div style={{ padding: "20px 20px 24px" }}>
          {error && (
            <div
              style={{
                background: "#FEF2F2",
                border: "1px solid #FCA5A5",
                color: "#991B1B",
                padding: "8px 12px",
                borderRadius: 8,
                fontSize: 12,
                marginBottom: 14,
                fontWeight: 600,
              }}
            >
              {error}
            </div>
          )}

          {/* STEP 1: Bank NetBanking Login */}
          {step === "login" && (
            <div>
              <div style={{ fontWeight: 800, fontSize: 14.5, color: BRAND.charcoal, marginBottom: 4 }}>
                Log in to {bank.name} NetBanking
              </div>
              <div style={{ fontSize: 12, color: "#68655C", marginBottom: 14 }}>
                Enter your internet banking credentials to authorize this payment securely.
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: "#4B5563", marginBottom: 4 }}>
                  CUSTOMER ID / USER ID
                </label>
                <input
                  type="text"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  placeholder="e.g. 98204192"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: 9,
                    border: "1px solid #D1D5DB",
                    fontSize: 13.5,
                    boxSizing: "border-box",
                    fontFamily: "inherit",
                  }}
                />
              </div>

              <div style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <label style={{ fontSize: 11.5, fontWeight: 700, color: "#4B5563" }}>
                    PASSWORD / IPIN
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ background: "none", border: "none", color: BRAND.amberDark, fontSize: 11, fontWeight: 700, cursor: "pointer" }}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your NetBanking password"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: 9,
                    border: "1px solid #D1D5DB",
                    fontSize: 13.5,
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Demo auto-fill banner */}
              <button
                type="button"
                onClick={() => {
                  setCustomerId("98204192");
                  setPassword("SecurePass@2026");
                  setError("");
                }}
                style={{
                  background: "#F0FDF4",
                  border: "1px dashed #86EFAC",
                  color: "#166534",
                  borderRadius: 8,
                  padding: "7px 10px",
                  fontSize: 11.5,
                  fontWeight: 700,
                  width: "100%",
                  cursor: "pointer",
                  marginBottom: 16,
                  textAlign: "center",
                }}
              >
                ⚡ Auto-fill Test NetBanking Login Credentials
              </button>

              <button
                type="button"
                onClick={handleLoginSubmit}
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: 10,
                  border: "none",
                  background: bank.color || BRAND.charcoal,
                  color: BRAND.white,
                  fontSize: 14,
                  fontWeight: 800,
                  cursor: "pointer",
                  boxShadow: "0 3px 12px rgba(0,0,0,0.15)",
                }}
              >
                Continue to Payment Authorization →
              </button>
            </div>
          )}

          {/* STEP 2: 2-Factor High-Security Transaction OTP */}
          {step === "otp" && (
            <div>
              <div style={{ fontWeight: 800, fontSize: 14.5, color: BRAND.charcoal, marginBottom: 4 }}>
                Two-Factor Security Verification
              </div>
              <div style={{ fontSize: 12, color: "#68655C", marginBottom: 14 }}>
                A 6-digit High Security Transaction Password has been sent to your registered mobile number ending with <strong>••• 420</strong>.
              </div>

              <div style={{ marginBottom: 14 }}>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  style={{
                    width: "100%",
                    padding: "12px",
                    borderRadius: 10,
                    border: "2px solid " + (bank.color || BRAND.charcoal),
                    fontSize: 22,
                    fontWeight: 800,
                    textAlign: "center",
                    letterSpacing: 8,
                    boxSizing: "border-box",
                  }}
                />

                <button
                  type="button"
                  onClick={() => setOtp("849201")}
                  style={{
                    background: "none",
                    border: "none",
                    color: BRAND.amberDark,
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: "pointer",
                    marginTop: 8,
                    display: "block",
                    width: "100%",
                    textAlign: "center",
                  }}
                >
                  ⚡ Auto-fill Test Bank OTP: 849201
                </button>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#6B7280", marginBottom: 16 }}>
                <span>Transaction Ref: TXN-{Date.now().toString().slice(-6)}</span>
                <span>{timer > 0 ? `Resend in ${timer}s` : <button onClick={() => setTimer(45)} style={{ background: "none", border: "none", color: BRAND.amberDark, fontWeight: 700, cursor: "pointer" }}>Resend OTP</button>}</span>
              </div>

              <button
                type="button"
                onClick={handleOtpSubmit}
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: 10,
                  border: "none",
                  background: bank.color || BRAND.charcoal,
                  color: BRAND.white,
                  fontSize: 14,
                  fontWeight: 800,
                  cursor: "pointer",
                  boxShadow: "0 3px 12px rgba(0,0,0,0.15)",
                  marginBottom: 8,
                }}
              >
                Authorize & Confirm {currency(amount)}
              </button>

              <button
                type="button"
                onClick={() => setStep("login")}
                style={{
                  width: "100%",
                  background: "none",
                  border: "none",
                  color: "#6B7280",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                  padding: "6px",
                }}
              >
                ← Back to Login
              </button>
            </div>
          )}

          {/* STEP 3: Bank Processing State */}
          {step === "verifying" && (
            <div style={{ textAlign: "center", padding: "24px 0" }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  border: "3px solid #EAE8E0",
                  borderTopColor: bank.color || BRAND.charcoal,
                  margin: "0 auto 16px",
                  animation: "spin 0.8s linear infinite",
                }}
              />
              <div style={{ fontWeight: 800, fontSize: 16, color: BRAND.charcoal }}>
                Connecting to {bank.name} Banking Server...
              </div>
              <div style={{ fontSize: 12, color: "#68655C", marginTop: 4 }}>
                Authorizing debited transaction of {currency(amount)}
              </div>
              <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 8 }}>
                Please do not refresh or press back
              </div>
            </div>
          )}

          {/* STEP 4: Bank Authorized State */}
          {step === "success" && (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: "50%",
                  background: "#E8F5E9",
                  color: "#0C831F",
                  margin: "0 auto 12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CheckCircle2 size={38} />
              </div>
              <div style={{ fontWeight: 900, fontSize: 18, color: "#0C831F" }}>
                Bank Payment Authorized!
              </div>
              <div style={{ fontSize: 12, color: "#4B5563", marginTop: 4 }}>
                Bank UTR: <strong>{utrNumber}</strong>
              </div>
              <div style={{ fontSize: 12, color: BRAND.charcoal, fontWeight: 700, marginTop: 10 }}>
                Placing your 59-minute express order... ⚡
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// --- 2. Digital Wallet Authorization Modal ---
function WalletAuthorizationModal({ isOpen, onClose, amount, wallet, userPhone, onSuccess }) {
  useBodyScrollLock(isOpen);
  const [step, setStep] = useState("confirm"); // "confirm" | "verifying" | "success"
  const [otp, setOtp] = useState("4829");

  useEffect(() => {
    if (isOpen) {
      setStep("confirm");
      setOtp("4829");
    }
  }, [isOpen, wallet]);

  if (!isOpen || !wallet) return null;

  const handleAuthorize = () => {
    setStep("verifying");
    setTimeout(() => {
      setStep("success");
      setTimeout(() => {
        onSuccess(wallet.name);
      }, 1200);
    }, 1200);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 12700,
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        overscrollBehavior: "contain",
        touchAction: "none",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 400,
          background: BRAND.white,
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ background: wallet.color || BRAND.charcoal, padding: "16px 18px", color: BRAND.white, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 24 }}>{wallet.icon || "👛"}</span>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15 }}>{wallet.name}</div>
              <div style={{ fontSize: 11, opacity: 0.85 }}>Available Balance: {currency(wallet.balance || 1500)}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: "50%", width: 28, height: 28, color: BRAND.white, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={15} />
          </button>
        </div>

        <div style={{ padding: "20px" }}>
          {step === "confirm" && (
            <div>
              <div style={{ background: "#FAF9F5", padding: "12px", borderRadius: 10, border: "1px solid #EAE8E0", marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                  <span>Order Total:</span>
                  <span style={{ fontWeight: 800 }}>{currency(amount)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#0C831F" }}>
                  <span>Deducting from Balance:</span>
                  <span style={{ fontWeight: 800 }}>-{currency(amount)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#6B7280", marginTop: 6, paddingTop: 6, borderTop: "1px dashed #D1D5DB" }}>
                  <span>Remaining Wallet Balance:</span>
                  <span style={{ fontWeight: 700 }}>{currency(Math.max(0, (wallet.balance || 1500) - amount))}</span>
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: "#4B5563", marginBottom: 6 }}>
                  One-Time Wallet PIN / OTP
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.slice(0, 4))}
                  maxLength={4}
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: 8,
                    border: "1px solid #D1D5DB",
                    fontSize: 20,
                    fontWeight: 800,
                    textAlign: "center",
                    letterSpacing: 6,
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <button
                onClick={handleAuthorize}
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: 10,
                  border: "none",
                  background: wallet.color || BRAND.charcoal,
                  color: BRAND.white,
                  fontWeight: 800,
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                Pay {currency(amount)} from {wallet.name}
              </button>
            </div>
          )}

          {step === "verifying" && (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", border: "3px solid #EAE8E0", borderTopColor: wallet.color || BRAND.charcoal, margin: "0 auto 12px", animation: "spin 0.8s linear infinite" }} />
              <div style={{ fontWeight: 800, fontSize: 15 }}>Authorizing with {wallet.name}...</div>
            </div>
          )}

          {step === "success" && (
            <div style={{ textAlign: "center", padding: "16px 0" }}>
              <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#E8F5E9", color: "#0C831F", margin: "0 auto 10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <CheckCircle2 size={34} />
              </div>
              <div style={{ fontWeight: 900, fontSize: 17, color: "#0C831F" }}>Payment Successful!</div>
              <div style={{ fontSize: 12, color: "#68655C", marginTop: 4 }}>Deducted from {wallet.name}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// --- 3. Pay Later Authorization Modal ---
function PayLaterAuthorizationModal({ isOpen, onClose, amount, provider, userPhone, onSuccess }) {
  useBodyScrollLock(isOpen);
  const [step, setStep] = useState("confirm"); // "confirm" | "verifying" | "success"

  useEffect(() => {
    if (isOpen) setStep("confirm");
  }, [isOpen, provider]);

  if (!isOpen || !provider) return null;

  const handleAuthorize = () => {
    setStep("verifying");
    setTimeout(() => {
      setStep("success");
      setTimeout(() => {
        onSuccess(provider.name);
      }, 1200);
    }, 1200);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 12700,
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        overscrollBehavior: "contain",
        touchAction: "none",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 400,
          background: BRAND.white,
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ background: provider.color || BRAND.charcoal, padding: "16px 18px", color: BRAND.white, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15 }}>{provider.name}</div>
            <div style={{ fontSize: 11, opacity: 0.85 }}>Approved Credit Line: {currency(provider.limit || 15000)}</div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: "50%", width: 28, height: 28, color: BRAND.white, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={15} />
          </button>
        </div>

        <div style={{ padding: "20px" }}>
          {step === "confirm" && (
            <div>
              <div style={{ background: "#FAF9F5", padding: "14px", borderRadius: 12, border: "1px solid #EAE8E0", marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: "#68655C" }}>Amount to Pay Later:</div>
                <div style={{ fontSize: 24, fontWeight: 900, color: BRAND.charcoal, marginTop: 2 }}>{currency(amount)}</div>
                <div style={{ fontSize: 11.5, color: "#0C831F", fontWeight: 700, marginTop: 6, display: "flex", alignItems: "center", gap: 5 }}>
                  <Check size={13} /> 0% Interest for 15 Days
                </div>
                <div style={{ fontSize: 11, color: "#6B7280", marginTop: 4 }}>
                  Billing schedule: {provider.cycle}
                </div>
              </div>

              <button
                onClick={handleAuthorize}
                style={{
                  width: "100%",
                  padding: "13px",
                  borderRadius: 10,
                  border: "none",
                  background: provider.color || BRAND.charcoal,
                  color: BRAND.white,
                  fontWeight: 800,
                  fontSize: 14.5,
                  cursor: "pointer",
                }}
              >
                1-Tap Checkout with {provider.name}
              </button>
            </div>
          )}

          {step === "verifying" && (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", border: "3px solid #EAE8E0", borderTopColor: provider.color || BRAND.charcoal, margin: "0 auto 12px", animation: "spin 0.8s linear infinite" }} />
              <div style={{ fontWeight: 800, fontSize: 15 }}>Authorizing Credit with {provider.name}...</div>
            </div>
          )}

          {step === "success" && (
            <div style={{ textAlign: "center", padding: "16px 0" }}>
              <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#E8F5E9", color: "#0C831F", margin: "0 auto 10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <CheckCircle2 size={34} />
              </div>
              <div style={{ fontWeight: 900, fontSize: 17, color: "#0C831F" }}>Credit Approved & Order Placed!</div>
              <div style={{ fontSize: 12, color: "#68655C", marginTop: 4 }}>You will be billed by {provider.name}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CheckoutView({ cart, products, subtotal, onBack, onPlaceOrder, activeAddress, onOpenAddress, user, onOpenLogin }) {
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [payment, setPayment] = useState("upi"); // "upi" | "card" | "netbanking" | "wallet" | "paylater" | "cod"
  const [error, setError] = useState("");

  // UPI State
  const [upiMode, setUpiMode] = useState("apps");
  const [selectedUpiApp, setSelectedUpiApp] = useState("gpay");
  const [upiId, setUpiId] = useState("");
  const [upiModalOpen, setUpiModalOpen] = useState(false);

  // Card State
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState(user?.name || "");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [saveCard, setSaveCard] = useState(true);
  const [cardOtpModalOpen, setCardOtpModalOpen] = useState(false);

  // Net Banking State
  const [selectedBank, setSelectedBank] = useState(POPULAR_BANKS[0]);
  const [bankModalOpen, setBankModalOpen] = useState(false);

  // Wallets State
  const [selectedWallet, setSelectedWallet] = useState(POPULAR_WALLETS[0]);
  const [walletModalOpen, setWalletModalOpen] = useState(false);

  // Pay Later State
  const [selectedPayLater, setSelectedPayLater] = useState(POPULAR_PAYLATER[0]);
  const [payLaterModalOpen, setPayLaterModalOpen] = useState(false);

  const items = Object.entries(cart).filter(([, q]) => q > 0);
  const mrpTotal = items.reduce((sum, [id, q]) => {
    const p = products.find((x) => x.id === id);
    return sum + (p ? (p.mrp || p.price) * q : 0);
  }, 0);
  const mrpSavings = Math.max(0, mrpTotal - subtotal);
  const deliveryCharge = subtotal >= 499 ? 0 : 35;
  const grandTotal = subtotal + deliveryCharge;

  useEffect(() => {
    if (user?.phone && !phone) {
      setPhone(user.phone);
    }
    if (user?.name && !cardName) {
      setCardName(user.name);
    }
  }, [user]);

  const cardBrand = detectCardBrand(cardNumber);
  const cleanCardDigits = cardNumber.replace(/\D/g, "");
  const cardLast4 = cleanCardDigits.slice(-4);

  const handleFillDemoCard = (type) => {
    if (type === "rupay") {
      setCardNumber("6072 4910 8823 5892");
      setCardName(user?.name || "Krish Vijay");
      setCardExpiry("09/29");
      setCardCvv("742");
    } else {
      setCardNumber("4532 8920 3041 1024");
      setCardName(user?.name || "Krish Vijay");
      setCardExpiry("12/28");
      setCardCvv("381");
    }
    setError("");
  };

  const submit = () => {
    if (!user) {
      setError("Please log in with your mobile number to place this order.");
      onOpenLogin && onOpenLogin();
      return;
    }
    const deliveryAddr = activeAddress ? (activeAddress.full || (activeAddress.flat ? `${activeAddress.flat}, ${activeAddress.area}` : activeAddress.area || "")) : "";
    if (!deliveryAddr.trim()) {
      setError("Please enter or select a delivery address.");
      onOpenAddress && onOpenAddress();
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) return setError("Enter a valid 10-digit phone number.");

    if (payment === "upi") {
      if (upiMode === "id") {
        if (!isValidUpiId(upiId)) {
          return setError("Please enter a valid UPI ID (e.g. 9829012345@oksbi or name@paytm).");
        }
      }
      setError("");
      setUpiModalOpen(true);
      return;
    }

    if (payment === "card") {
      if (cleanCardDigits.length < 15) {
        return setError("Please enter a valid 16-digit card number.");
      }
      if (!cardName.trim()) {
        return setError("Please enter cardholder name.");
      }
      if (cardExpiry.length < 5) {
        return setError("Please enter expiry date (MM/YY).");
      }
      const [mm] = cardExpiry.split("/");
      if (!mm || parseInt(mm, 10) < 1 || parseInt(mm, 10) > 12) {
        return setError("Invalid expiry month (01-12).");
      }
      if (cardCvv.length < 3) {
        return setError("Please enter 3-digit CVV.");
      }
      setError("");
      setCardOtpModalOpen(true);
      return;
    }

    if (payment === "netbanking") {
      setError("");
      setBankModalOpen(true);
      return;
    }

    if (payment === "wallet") {
      setError("");
      setWalletModalOpen(true);
      return;
    }

    if (payment === "paylater") {
      setError("");
      setPayLaterModalOpen(true);
      return;
    }

    // COD
    setError("");
    onPlaceOrder({
      address: deliveryAddr,
      addressLat: activeAddress?.lat,
      addressLng: activeAddress?.lng,
      phone,
      payment: "Cash on Delivery",
      itemsTotal: subtotal,
      deliveryCharge,
      total: grandTotal,
    });
  };

  const handleUpiSuccess = () => {
    setUpiModalOpen(false);
    const appLabel =
      upiMode === "apps"
        ? (selectedUpiApp === "gpay" ? "Google Pay" : selectedUpiApp === "phonepe" ? "PhonePe" : selectedUpiApp === "paytm" ? "Paytm" : "BHIM UPI")
        : upiMode === "id"
        ? "UPI (" + upiId.trim() + ")"
        : "UPI (QR Code Scan)";

    const deliveryAddr = activeAddress?.full || address;
    onPlaceOrder({
      address: deliveryAddr,
      addressLat: activeAddress?.lat,
      addressLng: activeAddress?.lng,
      phone,
      payment: "Paid via UPI (" + appLabel + ")",
      itemsTotal: subtotal,
      deliveryCharge,
      total: grandTotal,
    });
  };

  const handleCardSuccess = () => {
    setCardOtpModalOpen(false);
    const brandName = cardBrand === "visa" ? "Visa" : cardBrand === "mastercard" ? "Mastercard" : cardBrand === "rupay" ? "RuPay" : "Card";
    const deliveryAddr = activeAddress?.full || address;
    onPlaceOrder({
      address: deliveryAddr,
      addressLat: activeAddress?.lat,
      addressLng: activeAddress?.lng,
      phone,
      payment: "Paid via " + brandName + " Card (ending " + (cardLast4 || "1024") + ")",
      itemsTotal: subtotal,
      deliveryCharge,
      total: grandTotal,
    });
  };

  const handleBankSuccess = (utr) => {
    setBankModalOpen(false);
    const deliveryAddr = activeAddress?.full || address;
    onPlaceOrder({
      address: deliveryAddr,
      addressLat: activeAddress?.lat,
      addressLng: activeAddress?.lng,
      phone,
      payment: "Paid via Net Banking (" + selectedBank.name + " - UTR: " + utr + ")",
      itemsTotal: subtotal,
      deliveryCharge,
      total: grandTotal,
    });
  };

  const handleWalletSuccess = (walletName) => {
    setWalletModalOpen(false);
    const deliveryAddr = activeAddress?.full || address;
    onPlaceOrder({
      address: deliveryAddr,
      addressLat: activeAddress?.lat,
      addressLng: activeAddress?.lng,
      phone,
      payment: "Paid via " + walletName + " (Wallet)",
      itemsTotal: subtotal,
      deliveryCharge,
      total: grandTotal,
    });
  };

  const handlePayLaterSuccess = (providerName) => {
    setPayLaterModalOpen(false);
    const deliveryAddr = activeAddress?.full || address;
    onPlaceOrder({
      address: deliveryAddr,
      addressLat: activeAddress?.lat,
      addressLng: activeAddress?.lng,
      phone,
      payment: "Paid via " + providerName + " (Pay Later)",
      itemsTotal: subtotal,
      deliveryCharge,
      total: grandTotal,
    });
  };

  const currentAppName =
    upiMode === "apps"
      ? (selectedUpiApp === "gpay" ? "Google Pay" : selectedUpiApp === "phonepe" ? "PhonePe" : selectedUpiApp === "paytm" ? "Paytm" : "BHIM UPI")
      : upiMode === "id"
      ? (upiId || "UPI App")
      : "UPI Scanner App";

  return (
    <div style={{ background: BRAND.paper, minHeight: "100%" }}>
      {/* Top Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", background: BRAND.white, borderBottom: "1px solid #EAE8E0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={onBack} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", padding: 0 }}>
            <ArrowLeft size={20} />
          </button>
          <div style={{ fontWeight: 800, fontSize: 16, color: BRAND.charcoal }}>Checkout & Pay</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 700, color: BRAND.success, background: "#E8F5E9", padding: "3px 8px", borderRadius: 6 }}>
          <ShieldCheck size={13} /> 256-Bit SSL
        </div>
      </div>

      <div style={{ padding: 16 }}>
        {/* Unauthenticated User Notice */}
        {!user && (
          <div
            style={{
              background: "linear-gradient(135deg, #1B1F23 0%, #2A3037 100%)",
              borderRadius: 14,
              padding: "13px 15px",
              marginBottom: 14,
              color: BRAND.white,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: BRAND.amber,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <User size={18} color={BRAND.charcoal} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 13 }}>Login Required to Order ⚡</div>
                <div style={{ fontSize: 11, color: "#AEB3B8", marginTop: 2 }}>
                  Verify mobile number to confirm delivery to Jaipur
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenLogin}
              style={{
                background: "#0C831F",
                color: BRAND.white,
                border: "none",
                borderRadius: 8,
                padding: "8px 13px",
                fontSize: 12,
                fontWeight: 800,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 3,
                flexShrink: 0,
              }}
            >
              Log In →
            </button>
          </div>
        )}

        {/* Delivery Address & Contact Phone */}
        <div style={{ background: BRAND.white, borderRadius: 14, padding: 14, border: "1px solid #EEEDE6", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 13.5, display: "flex", alignItems: "center", gap: 6 }}>
              <MapPin size={16} color={BRAND.amberDark} /> Delivery Address (Google Maps)
            </div>
            <button
              type="button"
              onClick={onOpenAddress}
              style={{
                background: "#FFF8ED",
                border: "1px solid " + BRAND.amber,
                color: BRAND.charcoal,
                fontWeight: 800,
                fontSize: 11.5,
                padding: "4px 9px",
                borderRadius: 7,
                cursor: "pointer",
              }}
            >
              Change / Pin
            </button>
          </div>

          <div
            onClick={onOpenAddress}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              background: activeAddress ? "#F7F6F0" : "#FFF9EE",
              padding: "11px 12px",
              borderRadius: 11,
              cursor: "pointer",
              border: activeAddress ? "1px solid #EAE8E0" : "1.5px dashed " + BRAND.amber,
            }}
          >
            <div style={{ fontSize: 20, lineHeight: 1, marginTop: 1 }}>
              {activeAddress
                ? (activeAddress.type === "Home" ? "🏠" : activeAddress.type === "Work" ? "🏢" : activeAddress.type === "Site / Warehouse" ? "🏗️" : "📍")
                : "📍"}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              {activeAddress ? (
                <>
                  <div style={{ fontWeight: 800, fontSize: 13, color: BRAND.charcoal }}>
                    {activeAddress.type || "Delivery Point"} {activeAddress.flat ? (" — " + activeAddress.flat) : ""}
                  </div>
                  <div style={{ fontSize: 12, color: "#615E54", marginTop: 2, lineHeight: 1.35 }}>
                    {activeAddress.full || activeAddress.area}
                  </div>
                  {activeAddress.landmark && (
                    <div style={{ fontSize: 11.5, color: "#8A887F", marginTop: 2 }}>
                      Landmark: {activeAddress.landmark}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div style={{ fontWeight: 800, fontSize: 13, color: BRAND.charcoal }}>
                    No delivery address entered
                  </div>
                  <div style={{ fontSize: 12, color: BRAND.amberDark, fontWeight: 700, marginTop: 2 }}>
                    + Tap here to add your delivery address
                  </div>
                </>
              )}
            </div>
            <ChevronRight size={15} color="#8A887F" style={{ marginTop: 2 }} />
          </div>

          <div style={{ marginTop: 12 }}>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: "#706E66", display: "block", marginBottom: 4 }}>
              CONTACT PHONE NUMBER
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="10-digit delivery mobile number"
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              style={{
                width: "100%",
                border: "1px solid #DEDCD3",
                borderRadius: 9,
                padding: 10,
                fontSize: 13,
                boxSizing: "border-box",
                fontFamily: "inherit",
              }}
            />
          </div>
        </div>

        {/* Working Payment Options: UPI, Credit/Debit Card, COD */}
        <div style={{ background: BRAND.white, borderRadius: 14, padding: 14, border: "1px solid #EEEDE6", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ fontWeight: 800, fontSize: 14, color: BRAND.charcoal, display: "flex", alignItems: "center", gap: 6 }}>
              <Lock size={15} color={BRAND.amberDark} /> Payment Method
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, color: BRAND.success }}>100% Secure Checkout</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {/* OPTION 1: UPI */}
            <div
              style={{
                border: payment === "upi" ? ("1.5px solid " + BRAND.amberDark) : "1px solid #EAE8E0",
                background: payment === "upi" ? "#FFFDF9" : BRAND.white,
                borderRadius: 12,
                overflow: "hidden",
                transition: "all 0.2s ease",
              }}
            >
              <div
                onClick={() => setPayment("upi")}
                style={{
                  padding: "12px 14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <input
                    type="radio"
                    name="payment_choice"
                    checked={payment === "upi"}
                    onChange={() => setPayment("upi")}
                    style={{ cursor: "pointer", accentColor: BRAND.amberDark }}
                  />
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 800, fontSize: 13.5, color: BRAND.charcoal }}>
                      <Smartphone size={16} color={BRAND.amberDark} /> UPI (GPay / PhonePe / Paytm / QR)
                    </div>
                    <div style={{ fontSize: 11.5, color: "#78756C", marginTop: 2 }}>
                      Pay directly from any bank via instant UPI PIN
                    </div>
                  </div>
                </div>
                <span
                  style={{
                    background: "#E8F5E9",
                    color: "#0C831F",
                    fontSize: 10.5,
                    fontWeight: 800,
                    padding: "3px 7px",
                    borderRadius: 6,
                  }}
                >
                  ⚡ FASTEST
                </span>
              </div>

              {/* UPI Sub-options accordion */}
              {payment === "upi" && (
                <div style={{ borderTop: "1px solid #F0EEE4", padding: "12px 14px", background: "#FAF9F5" }}>
                  {/* Mode tabs */}
                  <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
                    {[
                      { key: "apps", label: "UPI Apps", icon: Smartphone },
                      { key: "id", label: "UPI ID / VPA", icon: Zap },
                      { key: "qr", label: "Scan QR", icon: QrCode },
                    ].map((tab) => {
                      const Icon = tab.icon;
                      const active = upiMode === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setUpiMode(tab.key)}
                          style={{
                            flex: 1,
                            padding: "7px 4px",
                            borderRadius: 8,
                            border: active ? ("1.5px solid " + BRAND.charcoal) : "1px solid #DCD9CE",
                            background: active ? BRAND.charcoal : BRAND.white,
                            color: active ? BRAND.white : BRAND.charcoal,
                            fontWeight: 700,
                            fontSize: 11.5,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 4,
                          }}
                        >
                          <Icon size={13} color={active ? BRAND.amber : "#7A7870"} />
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Sub-view: Apps */}
                  {upiMode === "apps" && (
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      {[
                        { id: "gpay", component: <GPayBadge size={17} />, name: "Google Pay" },
                        { id: "phonepe", component: <PhonePeBadge size={17} />, name: "PhonePe" },
                        { id: "paytm", component: <PaytmBadge />, name: "Paytm" },
                        { id: "bhim", component: <BhimBadge size={17} />, name: "BHIM" },
                      ].map((app) => {
                        const selected = selectedUpiApp === app.id;
                        return (
                          <div
                            key={app.id}
                            onClick={() => setSelectedUpiApp(app.id)}
                            style={{
                              border: selected ? "1.5px solid #0C831F" : "1px solid #E2E0D6",
                              background: selected ? "#F2FBF4" : BRAND.white,
                              padding: "10px 10px",
                              borderRadius: 10,
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                            }}
                          >
                            <div>{app.component}</div>
                            {selected ? (
                              <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#0C831F", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFF" }}>
                                <Check size={11} />
                              </div>
                            ) : (
                              <div style={{ width: 14, height: 14, borderRadius: "50%", border: "1.5px solid #C4C2B8" }} />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Sub-view: UPI ID */}
                  {upiMode === "id" && (
                    <div>
                      <div style={{ position: "relative" }}>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="e.g. mobile@upi or name@oksbi"
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            paddingRight: 32,
                            borderRadius: 8,
                            border: isValidUpiId(upiId) ? "1.5px solid #0C831F" : "1px solid #D8D6CC",
                            fontSize: 13,
                            boxSizing: "border-box",
                            fontFamily: "inherit",
                          }}
                        />
                        {isValidUpiId(upiId) && (
                          <CheckCircle2 size={16} color="#0C831F" style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)" }} />
                        )}
                      </div>
                      {/* Suggestion Chips */}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 7 }}>
                        {["@oksbi", "@okhdfcbank", "@paytm", "@ybl", "@axl"].map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => {
                              const base = (phone || user?.name || "9829012345").toLowerCase().replace(/[^a-z0-9]/g, "");
                              setUpiId(base + chip);
                            }}
                            style={{
                              background: BRAND.white,
                              border: "1px solid #DCD9CF",
                              borderRadius: 6,
                              padding: "3px 8px",
                              fontSize: 11,
                              fontWeight: 600,
                              color: BRAND.charcoal,
                              cursor: "pointer",
                            }}
                          >
                            +{chip}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sub-view: Scan QR */}
                  {upiMode === "qr" && (
                    <div style={{ textAlign: "center", padding: "8px 0" }}>
                      <div
                        style={{
                          width: 140,
                          height: 140,
                          margin: "0 auto 8px",
                          background: BRAND.white,
                          border: "1px solid #DCD9CF",
                          borderRadius: 12,
                          padding: 8,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                        }}
                      >
                        <QrCode size={105} color={BRAND.charcoal} />
                        <div style={{ fontSize: 9.5, fontWeight: 800, color: BRAND.amberDark, marginTop: 2 }}>
                          ⚡ HomeFast Express QR
                        </div>
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: BRAND.charcoal }}>
                        Scan & Pay {currency(grandTotal)}
                      </div>
                      <div style={{ fontSize: 11, color: "#807E75", marginTop: 2 }}>
                        Scan using any UPI App (Google Pay, PhonePe, Paytm)
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* OPTION 2: CREDIT / DEBIT CARD */}
            <div
              style={{
                border: payment === "card" ? ("1.5px solid " + BRAND.amberDark) : "1px solid #EAE8E0",
                background: payment === "card" ? "#FFFDF9" : BRAND.white,
                borderRadius: 12,
                overflow: "hidden",
                transition: "all 0.2s ease",
              }}
            >
              <div
                onClick={() => setPayment("card")}
                style={{
                  padding: "12px 14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <input
                    type="radio"
                    name="payment_choice"
                    checked={payment === "card"}
                    onChange={() => setPayment("card")}
                    style={{ cursor: "pointer", accentColor: BRAND.amberDark }}
                  />
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 800, fontSize: 13.5, color: BRAND.charcoal }}>
                      <CreditCard size={16} color={BRAND.amberDark} /> Credit / Debit Card
                    </div>
                    <div style={{ fontSize: 11.5, color: "#78756C", marginTop: 2 }}>
                      Visa, MasterCard, RuPay, Maestro & Amex
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <CardBrandBadge type="visa" />
                  <CardBrandBadge type="mastercard" />
                  <CardBrandBadge type="rupay" />
                </div>
              </div>

              {/* Card Form Accordion */}
              {payment === "card" && (
                <div style={{ borderTop: "1px solid #F0EEE4", padding: "14px 14px", background: "#FAF9F5" }}>
                  {/* Virtual Card Graphic Preview */}
                  <div
                    style={{
                      background: "linear-gradient(135deg, #1B1F23 0%, #2E3740 50%, #15181C 100%)",
                      borderRadius: 14,
                      padding: "14px 16px",
                      color: "#FFF",
                      boxShadow: "0 6px 20px rgba(0,0,0,0.18)",
                      marginBottom: 12,
                      position: "relative",
                      overflow: "hidden",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <div style={{ width: 28, height: 20, borderRadius: 4, background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)", boxShadow: "inset 0 0 2px rgba(0,0,0,0.4)" }} />
                        <span style={{ fontSize: 10, color: "#B8BDC3", fontWeight: 700 }}>CHIP & NFC</span>
                      </div>
                      <div style={{ background: "rgba(255,255,255,0.9)", padding: "2px 6px", borderRadius: 4 }}>
                        <CardBrandBadge type={cardBrand} />
                      </div>
                    </div>

                    <div style={{ margin: "14px 0 10px", fontSize: 15.5, letterSpacing: 2.5, fontWeight: 700, fontFamily: "monospace", textShadow: "0 1px 2px rgba(0,0,0,0.5)" }}>
                      {cardNumber ? cardNumber : "•••• •••• •••• ••••"}
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                      <div>
                        <div style={{ fontSize: 8.5, color: "#9CA3AF", textTransform: "uppercase" }}>Card Holder</div>
                        <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>
                          {cardName || user?.name || "VALUED CUSTOMER"}
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 8.5, color: "#9CA3AF", textTransform: "uppercase" }}>Expires</div>
                        <div style={{ fontSize: 12, fontWeight: 700 }}>
                          {cardExpiry || "MM/YY"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 1-Tap Demo Card Filler Buttons */}
                  <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
                    <button
                      type="button"
                      onClick={() => handleFillDemoCard("rupay")}
                      style={{
                        flex: 1,
                        padding: "7px 6px",
                        background: "#FFF8ED",
                        border: "1px solid " + BRAND.amber,
                        borderRadius: 8,
                        fontSize: 11,
                        fontWeight: 700,
                        color: BRAND.charcoal,
                        cursor: "pointer",
                      }}
                    >
                      ⚡ Use Demo RuPay Card
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFillDemoCard("visa")}
                      style={{
                        flex: 1,
                        padding: "7px 6px",
                        background: "#EFF6FF",
                        border: "1px solid #93C5FD",
                        borderRadius: 8,
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#1E40AF",
                        cursor: "pointer",
                      }}
                    >
                      ⚡ Use Demo Visa Card
                    </button>
                  </div>

                  {/* Card Number Input */}
                  <div style={{ marginBottom: 10 }}>
                    <label style={{ fontSize: 11, fontWeight: 700, color: "#68655C", display: "block", marginBottom: 3 }}>
                      CARD NUMBER
                    </label>
                    <div style={{ position: "relative" }}>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="16-digit card number"
                        maxLength={19}
                        style={{
                          width: "100%",
                          padding: "9px 11px",
                          paddingRight: 45,
                          borderRadius: 8,
                          border: "1px solid #D8D6CC",
                          fontSize: 13,
                          boxSizing: "border-box",
                          fontFamily: "monospace",
                        }}
                      />
                      <div style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)" }}>
                        <CardBrandBadge type={cardBrand} />
                      </div>
                    </div>
                  </div>

                  {/* Card Name */}
                  <div style={{ marginBottom: 10 }}>
                    <label style={{ fontSize: 11, fontWeight: 700, color: "#68655C", display: "block", marginBottom: 3 }}>
                      CARDHOLDER NAME
                    </label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="Name as printed on card"
                      style={{
                        width: "100%",
                        padding: "9px 11px",
                        borderRadius: 8,
                        border: "1px solid #D8D6CC",
                        fontSize: 13,
                        boxSizing: "border-box",
                        fontFamily: "inherit",
                      }}
                    />
                  </div>

                  {/* Expiry & CVV */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                    <div>
                      <label style={{ fontSize: 11, fontWeight: 700, color: "#68655C", display: "block", marginBottom: 3 }}>
                        VALID THRU
                      </label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                        placeholder="MM/YY"
                        maxLength={5}
                        style={{
                          width: "100%",
                          padding: "9px 11px",
                          borderRadius: 8,
                          border: "1px solid #D8D6CC",
                          fontSize: 13,
                          boxSizing: "border-box",
                          fontFamily: "monospace",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: 11, fontWeight: 700, color: "#68655C", display: "block", marginBottom: 3 }}>
                        CVV / CVC
                      </label>
                      <div style={{ position: "relative" }}>
                        <input
                          type="password"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                          placeholder="3 digits"
                          maxLength={4}
                          style={{
                            width: "100%",
                            padding: "9px 11px",
                            paddingRight: 30,
                            borderRadius: 8,
                            border: "1px solid #D8D6CC",
                            fontSize: 13,
                            boxSizing: "border-box",
                            fontFamily: "monospace",
                          }}
                        />
                        <Lock size={13} color="#9CA3AF" style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)" }} />
                      </div>
                    </div>
                  </div>

                  {/* Save Card Checkbox */}
                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11.5, color: "#5F5C54", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={saveCard}
                      onChange={(e) => setSaveCard(e.target.checked)}
                      style={{ accentColor: BRAND.amberDark }}
                    />
                    <span>Save this card securely as per RBI guidelines</span>
                  </label>
                </div>
              )}
            </div>

            {/* OPTION 3: NET BANKING (ALL MAJOR INDIAN BANKS) */}
            <div
              style={{
                border: payment === "netbanking" ? ("1.5px solid " + BRAND.amberDark) : "1px solid #EAE8E0",
                background: payment === "netbanking" ? "#FFFDF9" : BRAND.white,
                borderRadius: 12,
                overflow: "hidden",
                transition: "all 0.2s ease",
              }}
            >
              <div
                onClick={() => setPayment("netbanking")}
                style={{
                  padding: "12px 14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <input
                    type="radio"
                    name="payment_choice"
                    checked={payment === "netbanking"}
                    onChange={() => setPayment("netbanking")}
                    style={{ cursor: "pointer", accentColor: BRAND.amberDark }}
                  />
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 800, fontSize: 13.5, color: BRAND.charcoal }}>
                      <Building2 size={16} color={BRAND.amberDark} /> Net Banking (All Indian Banks)
                    </div>
                    <div style={{ fontSize: 11.5, color: "#78756C", marginTop: 2 }}>
                      HDFC, SBI, ICICI, Axis, Kotak, PNB & 25+ other scheduled banks
                    </div>
                  </div>
                </div>
                <span style={{ background: "#EEF2FF", color: "#4F46E5", fontSize: 10.5, fontWeight: 800, padding: "3px 7px", borderRadius: 6 }}>
                  AUTHORIZE
                </span>
              </div>

              {/* Net Banking Bank Picker */}
              {payment === "netbanking" && (
                <div style={{ borderTop: "1px solid #F0EEE4", padding: "12px 14px", background: "#FAF9F5" }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: "#5A5850", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.3 }}>
                    Select Popular Bank
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 12 }}>
                    {POPULAR_BANKS.map((b) => {
                      const isSelected = selectedBank.id === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedBank(b)}
                          style={{
                            background: isSelected ? "#FFFFFF" : "#F7F6F0",
                            border: isSelected ? ("2px solid " + (b.color || BRAND.amberDark)) : "1px solid #E2E0D8",
                            borderRadius: 10,
                            padding: "8px 6px",
                            cursor: "pointer",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 4,
                            boxShadow: isSelected ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
                            transition: "all 0.15s ease",
                          }}
                        >
                          <div
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: 6,
                              background: b.color || BRAND.charcoal,
                              color: BRAND.white,
                              fontWeight: 900,
                              fontSize: 10,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {b.badge}
                          </div>
                          <span style={{ fontSize: 11, fontWeight: isSelected ? 800 : 600, color: BRAND.charcoal, textAlign: "center", lineHeight: 1.2 }}>
                            {b.shortName}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* All Other Indian Banks Dropdown */}
                  <div>
                    <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: "#5A5850", marginBottom: 4 }}>
                      Or Choose From Other Banks
                    </label>
                    <select
                      value={selectedBank.name}
                      onChange={(e) => {
                        const bankName = e.target.value;
                        const found = POPULAR_BANKS.find((b) => b.name === bankName);
                        if (found) {
                          setSelectedBank(found);
                        } else {
                          setSelectedBank({
                            id: bankName.toLowerCase().replace(/\s+/g, "_"),
                            name: bankName,
                            shortName: bankName,
                            color: "#1E293B",
                            badge: "BANK"
                          });
                        }
                      }}
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: 8,
                        border: "1px solid #D8D6CC",
                        fontSize: 12.5,
                        background: BRAND.white,
                        color: BRAND.charcoal,
                        fontWeight: 600,
                        cursor: "pointer",
                        boxSizing: "border-box",
                      }}
                    >
                      <optgroup label="Popular Banks">
                        {POPULAR_BANKS.map((b) => (
                          <option key={b.id} value={b.name}>{b.name}</option>
                        ))}
                      </optgroup>
                      <optgroup label="All Other Indian Banks">
                        {ALL_OTHER_BANKS.map((name) => (
                          <option key={name} value={name}>{name}</option>
                        ))}
                      </optgroup>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* OPTION 4: DIGITAL WALLETS */}
            <div
              style={{
                border: payment === "wallet" ? ("1.5px solid " + BRAND.amberDark) : "1px solid #EAE8E0",
                background: payment === "wallet" ? "#FFFDF9" : BRAND.white,
                borderRadius: 12,
                overflow: "hidden",
                transition: "all 0.2s ease",
              }}
            >
              <div
                onClick={() => setPayment("wallet")}
                style={{
                  padding: "12px 14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <input
                    type="radio"
                    name="payment_choice"
                    checked={payment === "wallet"}
                    onChange={() => setPayment("wallet")}
                    style={{ cursor: "pointer", accentColor: BRAND.amberDark }}
                  />
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 800, fontSize: 13.5, color: BRAND.charcoal }}>
                      <Wallet size={16} color={BRAND.amberDark} /> Wallets (Paytm, PhonePe, Amazon Pay)
                    </div>
                    <div style={{ fontSize: 11.5, color: "#78756C", marginTop: 2 }}>
                      One-click instant payment from linked digital balance
                    </div>
                  </div>
                </div>
              </div>

              {payment === "wallet" && (
                <div style={{ borderTop: "1px solid #F0EEE4", padding: "12px 14px", background: "#FAF9F5" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {POPULAR_WALLETS.map((w) => {
                      const isSelected = selectedWallet.id === w.id;
                      return (
                        <div
                          key={w.id}
                          onClick={() => setSelectedWallet(w)}
                          style={{
                            background: isSelected ? "#FFFFFF" : "#FAF9F5",
                            border: isSelected ? "1.5px solid #0C831F" : "1px solid #E5E7EB",
                            borderRadius: 10,
                            padding: "9px 12px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            cursor: "pointer",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                            <span style={{ fontSize: 18 }}>{w.icon}</span>
                            <div>
                              <div style={{ fontWeight: 800, fontSize: 13, color: BRAND.charcoal }}>{w.name}</div>
                              <div style={{ fontSize: 11, color: "#0C831F", fontWeight: 700 }}>
                                Balance: {currency(w.balance)} • Connected ✓
                              </div>
                            </div>
                          </div>
                          <div
                            style={{
                              width: 18,
                              height: 18,
                              borderRadius: "50%",
                              border: isSelected ? "5px solid #0C831F" : "2px solid #D1D5DB",
                              background: "#FFFFFF",
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* OPTION 5: PAY LATER (SIMPL / LAZYPAY) */}
            <div
              style={{
                border: payment === "paylater" ? ("1.5px solid " + BRAND.amberDark) : "1px solid #EAE8E0",
                background: payment === "paylater" ? "#FFFDF9" : BRAND.white,
                borderRadius: 12,
                overflow: "hidden",
                transition: "all 0.2s ease",
              }}
            >
              <div
                onClick={() => setPayment("paylater")}
                style={{
                  padding: "12px 14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <input
                    type="radio"
                    name="payment_choice"
                    checked={payment === "paylater"}
                    onChange={() => setPayment("paylater")}
                    style={{ cursor: "pointer", accentColor: BRAND.amberDark }}
                  />
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 800, fontSize: 13.5, color: BRAND.charcoal }}>
                      <Zap size={16} color="#00D1C1" fill="#00D1C1" /> Pay Later (Simpl / LazyPay / Amazon)
                    </div>
                    <div style={{ fontSize: 11.5, color: "#78756C", marginTop: 2 }}>
                      1-Tap Checkout • Pay after 15 days at 0% interest
                    </div>
                  </div>
                </div>
                <span style={{ background: "#E0F2FE", color: "#0284C7", fontSize: 10.5, fontWeight: 800, padding: "3px 7px", borderRadius: 6 }}>
                  0% INTEREST
                </span>
              </div>

              {payment === "paylater" && (
                <div style={{ borderTop: "1px solid #F0EEE4", padding: "12px 14px", background: "#FAF9F5" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {POPULAR_PAYLATER.map((pl) => {
                      const isSelected = selectedPayLater.id === pl.id;
                      return (
                        <div
                          key={pl.id}
                          onClick={() => setSelectedPayLater(pl)}
                          style={{
                            background: isSelected ? "#FFFFFF" : "#FAF9F5",
                            border: isSelected ? ("1.5px solid " + pl.color) : "1px solid #E5E7EB",
                            borderRadius: 10,
                            padding: "9px 12px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            cursor: "pointer",
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 800, fontSize: 13, color: BRAND.charcoal, display: "flex", alignItems: "center", gap: 6 }}>
                              <span>{pl.name}</span>
                              <span style={{ fontSize: 10, background: "#F3F4F6", color: "#374151", padding: "1px 6px", borderRadius: 4, fontWeight: 700 }}>
                                {pl.tag}
                              </span>
                            </div>
                            <div style={{ fontSize: 11, color: "#6B7280", marginTop: 2 }}>
                              Limit: {currency(pl.limit)} • {pl.cycle}
                            </div>
                          </div>
                          <div
                            style={{
                              width: 18,
                              height: 18,
                              borderRadius: "50%",
                              border: isSelected ? ("5px solid " + pl.color) : "2px solid #D1D5DB",
                              background: "#FFFFFF",
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* OPTION 6: CASH ON DELIVERY (COD) */}
            <div
              style={{
                border: payment === "cod" ? ("1.5px solid " + BRAND.amberDark) : "1px solid #EAE8E0",
                background: payment === "cod" ? "#FFFDF9" : BRAND.white,
                borderRadius: 12,
                overflow: "hidden",
                transition: "all 0.2s ease",
              }}
            >
              <div
                onClick={() => setPayment("cod")}
                style={{
                  padding: "12px 14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <input
                    type="radio"
                    name="payment_choice"
                    checked={payment === "cod"}
                    onChange={() => setPayment("cod")}
                    style={{ cursor: "pointer", accentColor: BRAND.amberDark }}
                  />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 13.5, color: BRAND.charcoal }}>
                      Cash on Delivery (COD)
                    </div>
                    <div style={{ fontSize: 11.5, color: "#78756C", marginTop: 2 }}>
                      Pay with cash or QR at your doorstep
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Delivery Speed & Shipments Breakdown */}
        {(() => {
          const has59 = items.some(([id]) => (products.find((x) => x.id === id)?.price || 0) < 1000);
          const has1Day = items.some(([id]) => (products.find((x) => x.id === id)?.price || 0) >= 1000);
          const count59 = items.filter(([id]) => (products.find((x) => x.id === id)?.price || 0) < 1000).length;
          const count1Day = items.filter(([id]) => (products.find((x) => x.id === id)?.price || 0) >= 1000).length;

          return (
            <div
              style={{
                background: BRAND.white,
                borderRadius: 14,
                padding: 14,
                border: "1px solid #EEEDE6",
                marginBottom: 14,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <div style={{ fontWeight: 800, fontSize: 13.5, color: BRAND.charcoal, display: "flex", alignItems: "center", gap: 6 }}>
                  <Truck size={16} color={BRAND.amberDark} /> Delivery Speed &amp; Shipments
                </div>
                <span
                  style={{
                    fontSize: 10.5,
                    fontWeight: 800,
                    color: has59 && has1Day ? "#1D4ED8" : has1Day ? "#1D4ED8" : "#0C831F",
                    background: has59 && has1Day ? "#EFF6FF" : has1Day ? "#EFF6FF" : "#E8F5E9",
                    padding: "2px 8px",
                    borderRadius: 5,
                  }}
                >
                  {has59 && has1Day ? "2 SHIPMENTS (SPLIT)" : has1Day ? "1-DAY DELIVERY" : "59-MIN EXPRESS"}
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {has59 && (
                  <div
                    style={{
                      background: "#F0FDF4",
                      border: "1px solid #BBF7D0",
                      borderRadius: 10,
                      padding: "9px 12px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 7,
                          background: "#0C831F",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Zap size={14} color="#FFFFFF" fill="#FFFFFF" />
                      </div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 800, color: "#0F5122" }}>
                          ⚡ 59-Min Express Shipment ({count59} item{count59 > 1 ? "s" : ""})
                        </div>
                        <div style={{ fontSize: 10.5, color: "#166534" }}>
                          Dispatches in 10 mins • Doorstep in 59 mins
                        </div>
                      </div>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "#0C831F" }}>TODAY</span>
                  </div>
                )}

                {has1Day && (
                  <div
                    style={{
                      background: "#EFF6FF",
                      border: "1px solid #BFDBFE",
                      borderRadius: 10,
                      padding: "9px 12px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 7,
                          background: "#1D4ED8",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Truck size={14} color="#FFFFFF" />
                      </div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 800, color: "#1E3A8A" }}>
                          🚚 1-Day Heavy Freight ({count1Day} item{count1Day > 1 ? "s" : ""})
                        </div>
                        <div style={{ fontSize: 10.5, color: "#1E40AF" }}>
                          Heavy vehicle logistics • Arriving Tomorrow by 11:00 AM
                        </div>
                      </div>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "#1D4ED8" }}>TOMORROW</span>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* Order Summary & Bill Details */}
        <div style={{ background: BRAND.white, borderRadius: 14, padding: 14, border: "1px solid #EEEDE6", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ fontWeight: 800, fontSize: 14, color: BRAND.charcoal, display: "flex", alignItems: "center", gap: 6 }}>
              <Receipt size={16} color={BRAND.amberDark} /> Order Summary & Bill Details
            </div>
            <span style={{ fontSize: 11, color: "#8C9096", fontWeight: 600 }}>
              {items.reduce((sum, [, q]) => sum + q, 0)} item{items.reduce((sum, [, q]) => sum + q, 0) > 1 ? "s" : ""}
            </span>
          </div>

          {/* Product Items Breakdown */}
          <div style={{ background: "#F9F8F5", borderRadius: 10, padding: "10px 12px", marginBottom: 12, border: "1px solid #EFEFEA" }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: "#8A887F", textTransform: "uppercase", marginBottom: 7, letterSpacing: 0.3 }}>
              Products Ordered
            </div>
            {items.map(([id, q]) => {
              const p = products.find((x) => x.id === id);
              if (!p) return null;
              return (
                <div key={id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 6, alignItems: "center" }}>
                  <div style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                    <span style={{ fontWeight: 600, color: BRAND.charcoal }}>{p.name}</span>
                    <span style={{ color: "#8C9096", fontSize: 11.5, marginLeft: 5 }}>x {q}</span>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <span style={{ fontWeight: 700, color: BRAND.charcoal }}>{currency(p.price * q)}</span>
                    {p.mrp > p.price && (
                      <span style={{ fontSize: 10.5, color: "#A09E95", textDecoration: "line-through", marginLeft: 4 }}>
                        {currency(p.mrp * q)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charges Breakdown */}
          <div style={{ display: "flex", flexDirection: "column", gap: 7, fontSize: 12.5, color: "#5A5850" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Package size={13} color="#8A887F" /> Product Price (Items Total)
              </span>
              <span style={{ fontWeight: 700, color: BRAND.charcoal }}>{currency(subtotal)}</span>
            </div>

            {mrpSavings > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: BRAND.success }}>
                <span>Product Discount Savings</span>
                <span style={{ fontWeight: 700 }}>-{currency(mrpSavings)}</span>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <Truck size={13} color={BRAND.amberDark} /> Delivery Charge (59-Min Express)
                </span>
                {subtotal < 499 ? (
                  <span style={{ fontSize: 10.5, color: BRAND.amberDark, marginLeft: 19 }}>
                    Add {currency(499 - subtotal)} more for FREE delivery
                  </span>
                ) : (
                  <span style={{ fontSize: 10.5, color: BRAND.success, marginLeft: 19 }}>
                    Free express delivery unlocked ⚡
                  </span>
                )}
              </div>
              <div>
                {deliveryCharge === 0 ? (
                  <>
                    <span style={{ fontSize: 11, color: "#9A9890", textDecoration: "line-through", marginRight: 4 }}>₹49</span>
                    <span style={{ color: BRAND.success, fontWeight: 800 }}>FREE</span>
                  </>
                ) : (
                  <span style={{ fontWeight: 700, color: BRAND.charcoal }}>{currency(deliveryCharge)}</span>
                )}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <ShieldCheck size={13} color="#8A887F" /> Handling & Packaging
              </span>
              <span style={{ color: BRAND.success, fontWeight: 700 }}>FREE</span>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Info size={13} color="#8A887F" /> Taxes & GST (18% inclusive)
              </span>
              <span style={{ color: "#7A7870", fontWeight: 600 }}>{currency(Math.round(subtotal * 0.18 / 1.18))}</span>
            </div>
          </div>

          {/* Grand Total */}
          <div
            style={{
              borderTop: "1.5px dashed #DCDAD0",
              marginTop: 10,
              paddingTop: 10,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontWeight: 800, fontSize: 14.5, color: BRAND.charcoal }}>Total Amount Payable</div>
              <div style={{ fontSize: 10.5, color: "#8A887F", marginTop: 1 }}>Including all charges & express delivery</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontWeight: 900, fontSize: 17, color: BRAND.charcoal }}>{currency(grandTotal)}</div>
              {mrpSavings + (deliveryCharge === 0 ? 49 : 0) > 0 && (
                <div style={{ fontSize: 11, color: BRAND.success, fontWeight: 800, marginTop: 1 }}>
                  Saved {currency(mrpSavings + (deliveryCharge === 0 ? 49 : 0))} 🎉
                </div>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div style={{ color: BRAND.danger, fontSize: 12.5, marginBottom: 12, fontWeight: 600, background: "#FDF2F2", padding: "8px 12px", borderRadius: 8, border: "1px solid #FCDADA" }}>
            {error}
          </div>
        )}

        {/* Dynamic CTA Button */}
        <button
          onClick={submit}
          style={{
            width: "100%",
            padding: "14px 0",
            borderRadius: 12,
            border: "none",
            background: !user
              ? BRAND.charcoal
              : payment === "upi"
              ? "#0C831F"
              : payment === "card"
              ? BRAND.charcoal
              : BRAND.amber,
            color: !user
              ? BRAND.white
              : payment === "cod"
              ? BRAND.charcoal
              : BRAND.white,
            fontWeight: 800,
            fontSize: 15,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 7,
            boxShadow: !user
              ? "0 4px 14px rgba(0,0,0,0.2)"
              : payment === "upi"
              ? "0 4px 16px rgba(12,131,31,0.35)"
              : payment === "card"
              ? "0 4px 16px rgba(27,31,35,0.3)"
              : "0 4px 14px rgba(255,182,39,0.4)",
            transition: "all 0.2s ease",
          }}
        >
          {!user ? (
            <>
              <User size={16} color={BRAND.amber} /> Login to Place Order • {currency(grandTotal)}
            </>
          ) : payment === "upi" ? (
            <>
              <Zap size={16} color={BRAND.amber} /> Pay {currency(grandTotal)} via UPI →
            </>
          ) : payment === "card" ? (
            <>
              <CreditCard size={16} color={BRAND.amber} /> Pay {currency(grandTotal)} via Card →
            </>
          ) : (
            <>
              Place Order (COD) • {currency(grandTotal)}
            </>
          )}
        </button>
      </div>

      {/* UPI Processing Simulation Modal */}
      <UpiPaymentModal
        isOpen={upiModalOpen}
        onClose={() => setUpiModalOpen(false)}
        amount={grandTotal}
        appName={currentAppName}
        upiId={upiMode === "id" ? upiId : null}
        onSuccess={handleUpiSuccess}
      />

      {/* Card 3D Secure / OTP Authentication Modal */}
      <CardOtpModal
        isOpen={cardOtpModalOpen}
        onClose={() => setCardOtpModalOpen(false)}
        amount={grandTotal}
        cardBrand={cardBrand}
        last4={cardLast4}
        userPhone={phone}
        onSuccess={handleCardSuccess}
      />

      {/* Net Banking Authentic Gateway Modal */}
      <BankNetBankingModal
        isOpen={bankModalOpen}
        onClose={() => setBankModalOpen(false)}
        amount={grandTotal}
        bank={selectedBank}
        onSuccess={handleBankSuccess}
      />

      {/* Digital Wallet Authorization Modal */}
      <WalletAuthorizationModal
        isOpen={walletModalOpen}
        onClose={() => setWalletModalOpen(false)}
        amount={grandTotal}
        wallet={selectedWallet}
        userPhone={phone}
        onSuccess={handleWalletSuccess}
      />

      {/* Pay Later Authorization Modal */}
      <PayLaterAuthorizationModal
        isOpen={payLaterModalOpen}
        onClose={() => setPayLaterModalOpen(false)}
        amount={grandTotal}
        provider={selectedPayLater}
        userPhone={phone}
        onSuccess={handlePayLaterSuccess}
      />
    </div>
  );
}


// ==========================================
// HOMEFAST LIVE DELIVERY MAP COMPONENT
// Warehouse: Vijayvargiya Sanitarywares, Indirapuram, Ghaziabad
// ==========================================

const HOMEFAST_WAREHOUSE = {
  name: "Vijayvargiya Sanitarywares",
  hubTitle: "HomeFast Central Warehouse Hub",
  address: "Plot 14, Kala Patthar Marg, Indirapuram, Ghaziabad, UP - 201014",
  shortAddress: "Vijayvargiya Sanitarywares, Indirapuram, Ghaziabad",
  landmark: "Near Swarn Jayanti Park & CISF Camp",
  pincode: "201014",
  lat: 28.641457,
  lng: 77.373202,
};

function resolveDestinationInfo(order) {
  const addressStr = order?.address || "";
  const s = addressStr.toLowerCase();

  if (order?.addressLat && order?.addressLng) {
    return {
      lat: order.addressLat,
      lng: order.addressLng,
      label: addressStr.split(",")[0] || "Delivery Destination",
      full: addressStr
    };
  }

  // Local Indirapuram & Ghaziabad / Noida neighborhoods
  if (s.includes("shipra") || s.includes("vaibhav")) {
    return { lat: 28.6385, lng: 77.3710, label: "Shipra Sun City, Indirapuram", full: addressStr };
  }
  if (s.includes("niti khand")) {
    return { lat: 28.6442, lng: 77.3785, label: "Niti Khand 1, Indirapuram", full: addressStr };
  }
  if (s.includes("ahinsa khand") || s.includes("ats")) {
    return { lat: 28.6360, lng: 77.3665, label: "Ahinsa Khand 1, Indirapuram", full: addressStr };
  }
  if (s.includes("gyan khand")) {
    return { lat: 28.6465, lng: 77.3680, label: "Gyan Khand, Indirapuram", full: addressStr };
  }
  if (s.includes("nyay khand")) {
    return { lat: 28.6390, lng: 77.3610, label: "Nyay Khand, Indirapuram", full: addressStr };
  }
  if (s.includes("sector 62") || s.includes("noida 62")) {
    return { lat: 28.6280, lng: 77.3620, label: "Sector 62, Noida", full: addressStr };
  }
  if (s.includes("sector 63")) {
    return { lat: 28.6250, lng: 77.3810, label: "Sector 63, Noida", full: addressStr };
  }
  if (s.includes("vaishali")) {
    return { lat: 28.6460, lng: 77.3420, label: "Vaishali, Ghaziabad", full: addressStr };
  }
  if (s.includes("vasundhara")) {
    return { lat: 28.6610, lng: 77.3740, label: "Vasundhara, Ghaziabad", full: addressStr };
  }
  if (s.includes("crossings") || s.includes("republik")) {
    return { lat: 28.6290, lng: 77.4320, label: "Crossings Republik, Ghaziabad", full: addressStr };
  }
  if (s.includes("raj nagar")) {
    return { lat: 28.6690, lng: 77.4420, label: "Raj Nagar Extension, Ghaziabad", full: addressStr };
  }
  if (s.includes("indirapuram") || s.includes("ghaziabad")) {
    return { lat: 28.6375, lng: 77.3720, label: "Indirapuram, Ghaziabad", full: addressStr };
  }

  // Default to nearby Shipra Sun City, Indirapuram
  return { lat: 28.6385, lng: 77.3710, label: addressStr.split(",")[0] || "Customer Delivery Site", full: addressStr };
}

// High-precision road driving routes snapped to Indirapuram & NCR street networks
const PRECOMPUTED_ROAD_ROUTES = {
  "shipra": {
    "distKm": "0.65",
    "count": 16,
    "coords": [
      [
        28.641457,
        77.373202
      ],
      [
        28.641447,
        77.37286
      ],
      [
        28.639267,
        77.372919
      ],
      [
        28.639166,
        77.372922
      ],
      [
        28.639162,
        77.372793
      ],
      [
        28.639155,
        77.372556
      ],
      [
        28.639135,
        77.371907
      ],
      [
        28.639118,
        77.371379
      ],
      [
        28.639046,
        77.371372
      ],
      [
        28.638948,
        77.371362
      ],
      [
        28.638815,
        77.37136
      ],
      [
        28.638541,
        77.371342
      ],
      [
        28.638005,
        77.371308
      ],
      [
        28.637913,
        77.371302
      ],
      [
        28.637918,
        77.371182
      ],
      [
        28.638491,
        77.371213
      ]
    ]
  },
  "nitikhand": {
    "distKm": "1.38",
    "count": 25,
    "coords": [
      [
        28.641457,
        77.373202
      ],
      [
        28.641447,
        77.37286
      ],
      [
        28.639267,
        77.372919
      ],
      [
        28.639321,
        77.374479
      ],
      [
        28.639325,
        77.374613
      ],
      [
        28.639356,
        77.375521
      ],
      [
        28.639363,
        77.375708
      ],
      [
        28.639366,
        77.375813
      ],
      [
        28.639369,
        77.37588
      ],
      [
        28.639372,
        77.375984
      ],
      [
        28.639405,
        77.376955
      ],
      [
        28.639425,
        77.3777
      ],
      [
        28.639436,
        77.378226
      ],
      [
        28.639444,
        77.378551
      ],
      [
        28.640407,
        77.378607
      ],
      [
        28.641475,
        77.378649
      ],
      [
        28.641633,
        77.378655
      ],
      [
        28.641716,
        77.378659
      ],
      [
        28.642079,
        77.378672
      ],
      [
        28.642491,
        77.378679
      ],
      [
        28.643257,
        77.378709
      ],
      [
        28.643432,
        77.378707
      ],
      [
        28.643429,
        77.378526
      ],
      [
        28.643428,
        77.37845
      ],
      [
        28.644199,
        77.378439
      ]
    ]
  },
  "ahinsa": {
    "distKm": "1.39",
    "count": 35,
    "coords": [
      [
        28.641457,
        77.373202
      ],
      [
        28.641447,
        77.37286
      ],
      [
        28.641443,
        77.37272
      ],
      [
        28.641405,
        77.37148
      ],
      [
        28.641401,
        77.371347
      ],
      [
        28.641361,
        77.370034
      ],
      [
        28.641357,
        77.369923
      ],
      [
        28.641348,
        77.3696
      ],
      [
        28.641291,
        77.367732
      ],
      [
        28.640395,
        77.367578
      ],
      [
        28.640144,
        77.367559
      ],
      [
        28.639117,
        77.36753
      ],
      [
        28.639012,
        77.36753
      ],
      [
        28.639013,
        77.367429
      ],
      [
        28.63899,
        77.366846
      ],
      [
        28.63897,
        77.366076
      ],
      [
        28.638971,
        77.365922
      ],
      [
        28.63896,
        77.365896
      ],
      [
        28.638959,
        77.365883
      ],
      [
        28.637906,
        77.366123
      ],
      [
        28.637807,
        77.366234
      ],
      [
        28.637702,
        77.366248
      ],
      [
        28.637605,
        77.366257
      ],
      [
        28.637251,
        77.366272
      ],
      [
        28.636848,
        77.366254
      ],
      [
        28.636617,
        77.366244
      ],
      [
        28.636031,
        77.366222
      ],
      [
        28.635687,
        77.366235
      ],
      [
        28.635598,
        77.36624
      ],
      [
        28.635601,
        77.36633
      ],
      [
        28.635604,
        77.366397
      ],
      [
        28.635915,
        77.366388
      ],
      [
        28.635945,
        77.366418
      ],
      [
        28.635962,
        77.36648
      ],
      [
        28.635964,
        77.366503
      ]
    ]
  },
  "gyankhand": {
    "distKm": "1.23",
    "count": 23,
    "coords": [
      [
        28.641457,
        77.373202
      ],
      [
        28.641447,
        77.37286
      ],
      [
        28.641443,
        77.37272
      ],
      [
        28.641405,
        77.37148
      ],
      [
        28.641401,
        77.371347
      ],
      [
        28.641361,
        77.370034
      ],
      [
        28.641357,
        77.369923
      ],
      [
        28.641348,
        77.3696
      ],
      [
        28.641291,
        77.367732
      ],
      [
        28.641287,
        77.367626
      ],
      [
        28.641278,
        77.367319
      ],
      [
        28.641275,
        77.367214
      ],
      [
        28.641372,
        77.367211
      ],
      [
        28.643493,
        77.367151
      ],
      [
        28.64389,
        77.36714
      ],
      [
        28.644085,
        77.367134
      ],
      [
        28.646134,
        77.367076
      ],
      [
        28.646278,
        77.36707
      ],
      [
        28.646267,
        77.367193
      ],
      [
        28.646243,
        77.367458
      ],
      [
        28.64623,
        77.367587
      ],
      [
        28.646202,
        77.367906
      ],
      [
        28.646197,
        77.367965
      ]
    ]
  },
  "nyaykhand": {
    "distKm": "1.62",
    "count": 27,
    "coords": [
      [
        28.641457,
        77.373202
      ],
      [
        28.641447,
        77.37286
      ],
      [
        28.641443,
        77.37272
      ],
      [
        28.641405,
        77.37148
      ],
      [
        28.641401,
        77.371347
      ],
      [
        28.641361,
        77.370034
      ],
      [
        28.641357,
        77.369923
      ],
      [
        28.641348,
        77.3696
      ],
      [
        28.641291,
        77.367732
      ],
      [
        28.641287,
        77.367626
      ],
      [
        28.641278,
        77.367319
      ],
      [
        28.641275,
        77.367214
      ],
      [
        28.641272,
        77.367132
      ],
      [
        28.641208,
        77.365023
      ],
      [
        28.641205,
        77.364929
      ],
      [
        28.641142,
        77.362842
      ],
      [
        28.641139,
        77.362761
      ],
      [
        28.641116,
        77.362194
      ],
      [
        28.641104,
        77.361768
      ],
      [
        28.641055,
        77.360007
      ],
      [
        28.640531,
        77.360024
      ],
      [
        28.638956,
        77.360075
      ],
      [
        28.638886,
        77.360084
      ],
      [
        28.638866,
        77.360109
      ],
      [
        28.638885,
        77.360282
      ],
      [
        28.638934,
        77.360786
      ],
      [
        28.638939,
        77.361002
      ]
    ]
  },
  "noida62": {
    "distKm": "3.24",
    "count": 83,
    "coords": [
      [
        28.641457,
        77.373202
      ],
      [
        28.641447,
        77.37286
      ],
      [
        28.639267,
        77.372919
      ],
      [
        28.639166,
        77.372922
      ],
      [
        28.639162,
        77.372793
      ],
      [
        28.639155,
        77.372556
      ],
      [
        28.639135,
        77.371907
      ],
      [
        28.639118,
        77.371379
      ],
      [
        28.639114,
        77.371246
      ],
      [
        28.639086,
        77.370328
      ],
      [
        28.639082,
        77.370191
      ],
      [
        28.639077,
        77.370051
      ],
      [
        28.639072,
        77.369871
      ],
      [
        28.639052,
        77.369186
      ],
      [
        28.639035,
        77.369171
      ],
      [
        28.639021,
        77.36915
      ],
      [
        28.638101,
        77.369151
      ],
      [
        28.637967,
        77.369155
      ],
      [
        28.637081,
        77.36918
      ],
      [
        28.637016,
        77.369182
      ],
      [
        28.636409,
        77.369161
      ],
      [
        28.636303,
        77.369164
      ],
      [
        28.635912,
        77.369168
      ],
      [
        28.635857,
        77.369168
      ],
      [
        28.635456,
        77.369172
      ],
      [
        28.635436,
        77.369172
      ],
      [
        28.635413,
        77.369167
      ],
      [
        28.635372,
        77.369151
      ],
      [
        28.635339,
        77.369109
      ],
      [
        28.635332,
        77.369088
      ],
      [
        28.63532,
        77.36905
      ],
      [
        28.635292,
        77.368872
      ],
      [
        28.635263,
        77.368728
      ],
      [
        28.635221,
        77.368575
      ],
      [
        28.635157,
        77.368406
      ],
      [
        28.635087,
        77.368264
      ],
      [
        28.634905,
        77.367943
      ],
      [
        28.634808,
        77.367822
      ],
      [
        28.634718,
        77.367715
      ],
      [
        28.634564,
        77.367574
      ],
      [
        28.634442,
        77.367486
      ],
      [
        28.634304,
        77.367411
      ],
      [
        28.634122,
        77.367334
      ],
      [
        28.634071,
        77.367312
      ],
      [
        28.634011,
        77.367293
      ],
      [
        28.633945,
        77.367272
      ],
      [
        28.633692,
        77.367207
      ],
      [
        28.633589,
        77.367183
      ],
      [
        28.63345,
        77.367169
      ],
      [
        28.632984,
        77.367148
      ],
      [
        28.632851,
        77.367141
      ],
      [
        28.632764,
        77.367139
      ],
      [
        28.632527,
        77.367137
      ],
      [
        28.632547,
        77.368213
      ],
      [
        28.632486,
        77.368213
      ],
      [
        28.632441,
        77.368214
      ],
      [
        28.631975,
        77.368206
      ],
      [
        28.631886,
        77.368206
      ],
      [
        28.631878,
        77.367232
      ],
      [
        28.631804,
        77.367237
      ],
      [
        28.631739,
        77.367274
      ],
      [
        28.631624,
        77.367393
      ],
      [
        28.631523,
        77.367544
      ],
      [
        28.631467,
        77.367646
      ],
      [
        28.631412,
        77.367885
      ],
      [
        28.631382,
        77.37049
      ],
      [
        28.631286,
        77.370492
      ],
      [
        28.631292,
        77.369148
      ],
      [
        28.631313,
        77.36829
      ],
      [
        28.631323,
        77.367662
      ],
      [
        28.63134,
        77.366566
      ],
      [
        28.631031,
        77.366537
      ],
      [
        28.630811,
        77.36648
      ],
      [
        28.630608,
        77.366383
      ],
      [
        28.630385,
        77.366212
      ],
      [
        28.630209,
        77.365999
      ],
      [
        28.630007,
        77.365665
      ],
      [
        28.629869,
        77.365245
      ],
      [
        28.629844,
        77.364993
      ],
      [
        28.628045,
        77.36496
      ],
      [
        28.627939,
        77.364958
      ],
      [
        28.627941,
        77.364811
      ],
      [
        28.627975,
        77.362
      ]
    ]
  },
  "noida63": {
    "distKm": "4.98",
    "count": 77,
    "coords": [
      [
        28.641457,
        77.373202
      ],
      [
        28.641447,
        77.37286
      ],
      [
        28.639267,
        77.372919
      ],
      [
        28.639321,
        77.374479
      ],
      [
        28.639325,
        77.374613
      ],
      [
        28.639356,
        77.375521
      ],
      [
        28.639363,
        77.375708
      ],
      [
        28.639366,
        77.375813
      ],
      [
        28.639369,
        77.37588
      ],
      [
        28.639372,
        77.375984
      ],
      [
        28.639405,
        77.376955
      ],
      [
        28.639425,
        77.3777
      ],
      [
        28.639436,
        77.378226
      ],
      [
        28.639444,
        77.378551
      ],
      [
        28.639446,
        77.37867
      ],
      [
        28.639344,
        77.378664
      ],
      [
        28.638994,
        77.378645
      ],
      [
        28.638272,
        77.378605
      ],
      [
        28.638033,
        77.378592
      ],
      [
        28.63751,
        77.378563
      ],
      [
        28.636276,
        77.378494
      ],
      [
        28.635985,
        77.378478
      ],
      [
        28.63576,
        77.378466
      ],
      [
        28.635636,
        77.378461
      ],
      [
        28.634849,
        77.378416
      ],
      [
        28.634244,
        77.378382
      ],
      [
        28.634192,
        77.378376
      ],
      [
        28.632767,
        77.3783
      ],
      [
        28.632659,
        77.378292
      ],
      [
        28.632626,
        77.378294
      ],
      [
        28.632457,
        77.378307
      ],
      [
        28.632455,
        77.378471
      ],
      [
        28.632444,
        77.380082
      ],
      [
        28.632537,
        77.381596
      ],
      [
        28.632772,
        77.383045
      ],
      [
        28.633021,
        77.384058
      ],
      [
        28.632964,
        77.384101
      ],
      [
        28.632499,
        77.384283
      ],
      [
        28.632418,
        77.384298
      ],
      [
        28.632166,
        77.383189
      ],
      [
        28.631999,
        77.382138
      ],
      [
        28.631896,
        77.381215
      ],
      [
        28.631845,
        77.38046
      ],
      [
        28.631827,
        77.379766
      ],
      [
        28.631911,
        77.379198
      ],
      [
        28.631948,
        77.377215
      ],
      [
        28.63195,
        77.377107
      ],
      [
        28.63196,
        77.376569
      ],
      [
        28.631979,
        77.374926
      ],
      [
        28.631906,
        77.37484
      ],
      [
        28.631765,
        77.374801
      ],
      [
        28.631596,
        77.374849
      ],
      [
        28.631547,
        77.374878
      ],
      [
        28.631443,
        77.374938
      ],
      [
        28.63136,
        77.375067
      ],
      [
        28.6313,
        77.375251
      ],
      [
        28.63134,
        77.376232
      ],
      [
        28.631365,
        77.376813
      ],
      [
        28.631429,
        77.37706
      ],
      [
        28.631491,
        77.377657
      ],
      [
        28.631524,
        77.38095
      ],
      [
        28.63153,
        77.381049
      ],
      [
        28.631587,
        77.382035
      ],
      [
        28.631597,
        77.382152
      ],
      [
        28.631521,
        77.382153
      ],
      [
        28.63143,
        77.382145
      ],
      [
        28.631217,
        77.382125
      ],
      [
        28.627346,
        77.381768
      ],
      [
        28.626052,
        77.381648
      ],
      [
        28.62573,
        77.381619
      ],
      [
        28.624847,
        77.381539
      ],
      [
        28.6238,
        77.381444
      ],
      [
        28.623731,
        77.381438
      ],
      [
        28.623736,
        77.381338
      ],
      [
        28.623806,
        77.381344
      ],
      [
        28.624749,
        77.381425
      ],
      [
        28.624971,
        77.381444
      ]
    ]
  },
  "vaishali": {
    "distKm": "4.75",
    "count": 100,
    "coords": [
      [
        28.641457,
        77.373202
      ],
      [
        28.641447,
        77.37286
      ],
      [
        28.641443,
        77.37272
      ],
      [
        28.641405,
        77.37148
      ],
      [
        28.641401,
        77.371347
      ],
      [
        28.641361,
        77.370034
      ],
      [
        28.641357,
        77.369923
      ],
      [
        28.641348,
        77.3696
      ],
      [
        28.641291,
        77.367732
      ],
      [
        28.641287,
        77.367626
      ],
      [
        28.641278,
        77.367319
      ],
      [
        28.641275,
        77.367214
      ],
      [
        28.641272,
        77.367132
      ],
      [
        28.641208,
        77.365023
      ],
      [
        28.641205,
        77.364929
      ],
      [
        28.641142,
        77.362842
      ],
      [
        28.641139,
        77.362761
      ],
      [
        28.641116,
        77.362194
      ],
      [
        28.641104,
        77.361768
      ],
      [
        28.641055,
        77.360007
      ],
      [
        28.641052,
        77.359897
      ],
      [
        28.641152,
        77.359893
      ],
      [
        28.641743,
        77.359869
      ],
      [
        28.641957,
        77.35986
      ],
      [
        28.642128,
        77.359854
      ],
      [
        28.643075,
        77.359816
      ],
      [
        28.643283,
        77.359808
      ],
      [
        28.643547,
        77.359797
      ],
      [
        28.643515,
        77.358408
      ],
      [
        28.643508,
        77.358181
      ],
      [
        28.643506,
        77.357983
      ],
      [
        28.643499,
        77.357714
      ],
      [
        28.643495,
        77.357513
      ],
      [
        28.643477,
        77.356727
      ],
      [
        28.643468,
        77.356361
      ],
      [
        28.643448,
        77.355943
      ],
      [
        28.643417,
        77.355842
      ],
      [
        28.64336,
        77.355729
      ],
      [
        28.643275,
        77.355622
      ],
      [
        28.643102,
        77.355403
      ],
      [
        28.643028,
        77.355309
      ],
      [
        28.643101,
        77.355234
      ],
      [
        28.64346,
        77.354863
      ],
      [
        28.643835,
        77.354475
      ],
      [
        28.644223,
        77.354075
      ],
      [
        28.644594,
        77.353691
      ],
      [
        28.64504,
        77.353223
      ],
      [
        28.645389,
        77.352871
      ],
      [
        28.645489,
        77.352768
      ],
      [
        28.645262,
        77.352225
      ],
      [
        28.64511,
        77.35186
      ],
      [
        28.644756,
        77.351014
      ],
      [
        28.644675,
        77.350818
      ],
      [
        28.644548,
        77.350531
      ],
      [
        28.644502,
        77.350425
      ],
      [
        28.644321,
        77.35004
      ],
      [
        28.643999,
        77.349488
      ],
      [
        28.643699,
        77.349074
      ],
      [
        28.643582,
        77.348927
      ],
      [
        28.643445,
        77.348789
      ],
      [
        28.643098,
        77.348457
      ],
      [
        28.642833,
        77.348224
      ],
      [
        28.642623,
        77.34804
      ],
      [
        28.642164,
        77.347636
      ],
      [
        28.641683,
        77.347213
      ],
      [
        28.641602,
        77.347141
      ],
      [
        28.641681,
        77.347062
      ],
      [
        28.641763,
        77.347133
      ],
      [
        28.642928,
        77.348136
      ],
      [
        28.643376,
        77.348507
      ],
      [
        28.643548,
        77.348666
      ],
      [
        28.643685,
        77.348812
      ],
      [
        28.643819,
        77.34899
      ],
      [
        28.643961,
        77.349198
      ],
      [
        28.644103,
        77.349426
      ],
      [
        28.6444,
        77.349961
      ],
      [
        28.644582,
        77.350367
      ],
      [
        28.644932,
        77.350111
      ],
      [
        28.645067,
        77.350013
      ],
      [
        28.64513,
        77.349967
      ],
      [
        28.645167,
        77.349939
      ],
      [
        28.645372,
        77.349796
      ],
      [
        28.645706,
        77.349562
      ],
      [
        28.645815,
        77.349478
      ],
      [
        28.645886,
        77.349423
      ],
      [
        28.64597,
        77.349337
      ],
      [
        28.646001,
        77.349299
      ],
      [
        28.646118,
        77.349153
      ],
      [
        28.646895,
        77.347936
      ],
      [
        28.647342,
        77.347237
      ],
      [
        28.647909,
        77.346251
      ],
      [
        28.648079,
        77.345989
      ],
      [
        28.647703,
        77.345572
      ],
      [
        28.646014,
        77.343701
      ],
      [
        28.645524,
        77.343157
      ],
      [
        28.645131,
        77.342722
      ],
      [
        28.645186,
        77.342657
      ],
      [
        28.645578,
        77.342191
      ],
      [
        28.645793,
        77.341936
      ],
      [
        28.645864,
        77.341851
      ]
    ]
  },
  "vasundhara": {
    "distKm": "3.33",
    "count": 70,
    "coords": [
      [
        28.641457,
        77.373202
      ],
      [
        28.641447,
        77.37286
      ],
      [
        28.639267,
        77.372919
      ],
      [
        28.639321,
        77.374479
      ],
      [
        28.639325,
        77.374613
      ],
      [
        28.639356,
        77.375521
      ],
      [
        28.639363,
        77.375708
      ],
      [
        28.639366,
        77.375813
      ],
      [
        28.639369,
        77.37588
      ],
      [
        28.639372,
        77.375984
      ],
      [
        28.639405,
        77.376955
      ],
      [
        28.639425,
        77.3777
      ],
      [
        28.639436,
        77.378226
      ],
      [
        28.639444,
        77.378551
      ],
      [
        28.640407,
        77.378607
      ],
      [
        28.641475,
        77.378649
      ],
      [
        28.641633,
        77.378655
      ],
      [
        28.641716,
        77.378659
      ],
      [
        28.642079,
        77.378672
      ],
      [
        28.642491,
        77.378679
      ],
      [
        28.643257,
        77.378709
      ],
      [
        28.643432,
        77.378707
      ],
      [
        28.644145,
        77.378698
      ],
      [
        28.645073,
        77.378698
      ],
      [
        28.645223,
        77.378698
      ],
      [
        28.645905,
        77.378698
      ],
      [
        28.646348,
        77.378694
      ],
      [
        28.646898,
        77.378689
      ],
      [
        28.647042,
        77.378714
      ],
      [
        28.647151,
        77.378756
      ],
      [
        28.647239,
        77.37879
      ],
      [
        28.647308,
        77.378814
      ],
      [
        28.647554,
        77.378876
      ],
      [
        28.647617,
        77.378892
      ],
      [
        28.648375,
        77.37899
      ],
      [
        28.648725,
        77.379005
      ],
      [
        28.648976,
        77.37899
      ],
      [
        28.649228,
        77.378918
      ],
      [
        28.649572,
        77.378801
      ],
      [
        28.649814,
        77.378693
      ],
      [
        28.65009,
        77.378526
      ],
      [
        28.650463,
        77.378315
      ],
      [
        28.651625,
        77.37775
      ],
      [
        28.651828,
        77.377591
      ],
      [
        28.65213,
        77.37736
      ],
      [
        28.652659,
        77.377097
      ],
      [
        28.653293,
        77.376779
      ],
      [
        28.653494,
        77.376736
      ],
      [
        28.653646,
        77.37672
      ],
      [
        28.653951,
        77.376717
      ],
      [
        28.654051,
        77.376716
      ],
      [
        28.654497,
        77.37671
      ],
      [
        28.654864,
        77.376683
      ],
      [
        28.655194,
        77.376658
      ],
      [
        28.655426,
        77.37655
      ],
      [
        28.655686,
        77.376416
      ],
      [
        28.655913,
        77.37629
      ],
      [
        28.656037,
        77.376225
      ],
      [
        28.656642,
        77.375912
      ],
      [
        28.656687,
        77.375885
      ],
      [
        28.656809,
        77.37583
      ],
      [
        28.656895,
        77.37579
      ],
      [
        28.657016,
        77.375758
      ],
      [
        28.65717,
        77.375757
      ],
      [
        28.657388,
        77.375792
      ],
      [
        28.658109,
        77.375813
      ],
      [
        28.658221,
        77.375798
      ],
      [
        28.658385,
        77.375618
      ],
      [
        28.659004,
        77.375221
      ],
      [
        28.66102,
        77.374045
      ]
    ]
  }
};

function getPrecomputedRoadRoute(destInfo) {
  const s = (destInfo?.full || destInfo?.label || "").toLowerCase();
  if (s.includes("niti khand")) return PRECOMPUTED_ROAD_ROUTES.nitikhand;
  if (s.includes("ahinsa") || s.includes("ats")) return PRECOMPUTED_ROAD_ROUTES.ahinsa;
  if (s.includes("gyan khand")) return PRECOMPUTED_ROAD_ROUTES.gyankhand;
  if (s.includes("nyay khand")) return PRECOMPUTED_ROAD_ROUTES.nyaykhand;
  if (s.includes("sector 62") || s.includes("noida 62")) return PRECOMPUTED_ROAD_ROUTES.noida62;
  if (s.includes("sector 63")) return PRECOMPUTED_ROAD_ROUTES.noida63;
  if (s.includes("vaishali")) return PRECOMPUTED_ROAD_ROUTES.vaishali;
  if (s.includes("vasundhara")) return PRECOMPUTED_ROAD_ROUTES.vasundhara;
  return PRECOMPUTED_ROAD_ROUTES.shipra;
}

// Densify road waypoints so the delivery vehicle glides smoothly along actual street lanes
function densifyRoute(coords, stepMeters = 15) {
  if (!coords || coords.length < 2) return coords || [];
  const result = [];
  for (let i = 0; i < coords.length - 1; i++) {
    const p1 = coords[i];
    const p2 = coords[i + 1];
    result.push(p1);

    const dLatM = (p2[0] - p1[0]) * 111320;
    const dLngM = (p2[1] - p1[1]) * 111320 * Math.cos((p1[0] * Math.PI) / 180);
    const distM = Math.hypot(dLatM, dLngM);

    const steps = Math.floor(distM / stepMeters);
    for (let s = 1; s <= steps; s++) {
      const t = s / (steps + 1);
      result.push([
        p1[0] + (p2[0] - p1[0]) * t,
        p1[1] + (p2[1] - p1[1]) * t,
      ]);
    }
  }
  result.push(coords[coords.length - 1]);
  return result;
}

function getBearingAngle(p1, p2) {
  if (!p1 || !p2) return 0;
  const dLng = p2[1] - p1[1];
  const dLat = p2[0] - p1[0];
  const angle = Math.atan2(dLng, dLat) * (180 / Math.PI);
  return (angle + 360) % 360;
}

const clientMapStyles = `
  @keyframes hfRadarPing {
    0% { transform: scale(0.6); opacity: 0.8; }
    70% { transform: scale(1.6); opacity: 0.1; }
    100% { transform: scale(2.0); opacity: 0; }
  }
  @keyframes hfPulseDot {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.4; transform: scale(0.85); }
  }
`;

function HomeFastLiveTruckMap({ order, stage = 0, done = false, mins = 59, secs = 0 }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const googleMapRef = useRef(null);
  const truckMarkerRef = useRef(null);
  const destMarkerRef = useRef(null);
  const routeCasingRef = useRef(null);
  const traveledLineRef = useRef(null);
  const remainingLineRef = useRef(null);
  const tileLayerRef = useRef(null);

  const gTruckOverlayRef = useRef(null);
  const gWarehouseOverlayRef = useRef(null);
  const gDestOverlayRef = useRef(null);
  const gCasingLineRef = useRef(null);
  const gTraveledLineRef = useRef(null);
  const gRemainingLineRef = useRef(null);

  const [activeEngine, setActiveEngine] = useState("detecting"); // "google" | "leaflet"
  const [mapTheme, setMapTheme] = useState("default"); // "default" | "google" | "satellite"
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const [selectedInstruction, setSelectedInstruction] = useState(null);
  const [followTruck, setFollowTruck] = useState(false);

  const destInfo = useMemo(() => resolveDestinationInfo(order), [order]);

  // Initial road route and distance from precomputed road networks
  const [routeWaypoints, setRouteWaypoints] = useState(() => {
    const base = getPrecomputedRoadRoute(destInfo);
    return densifyRoute(base.coords, 15);
  });
  const [routeDistanceKm, setRouteDistanceKm] = useState(() => {
    const base = getPrecomputedRoadRoute(destInfo);
    return parseFloat(base.distKm || "2.4");
  });

  // Fetch live road driving geometry from OSRM engine
  useEffect(() => {
    let active = true;
    const base = getPrecomputedRoadRoute(destInfo);
    setRouteWaypoints(densifyRoute(base.coords, 15));
    setRouteDistanceKm(parseFloat(base.distKm || "2.4"));

    const fetchRealRoad = async () => {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${HOMEFAST_WAREHOUSE.lng},${HOMEFAST_WAREHOUSE.lat};${destInfo.lng},${destInfo.lat}?overview=full&geometries=geojson`;
        const res = await fetch(url);
        const data = await res.json();
        if (active && data.code === "Ok" && data.routes && data.routes[0]) {
          const rawCoords = data.routes[0].geometry.coordinates.map((c) => [c[1], c[0]]);
          const dense = densifyRoute(rawCoords, 15);
          if (dense && dense.length > 2) {
            setRouteWaypoints(dense);
            setRouteDistanceKm(parseFloat((data.routes[0].distance / 1000).toFixed(1)));
          }
        }
      } catch (e) {
        // Fallback to precomputed road network
      }
    };

    fetchRealRoad();
    return () => { active = false; };
  }, [destInfo]);

  // Is truck out for delivery? (Stage 2 and not done)
  const isOutForDelivery = !done && stage === 2;

  // Gentle live motion tick while out for delivery
  const [liveTick, setLiveTick] = useState(0);

  useEffect(() => {
    if (!isOutForDelivery) {
      setLiveTick(0);
      return;
    }

    const interval = setInterval(() => {
      setLiveTick((prev) => prev + 1);
    }, 3000);

    return () => clearInterval(interval);
  }, [isOutForDelivery]);

  // Compute realistic progress along the delivery route
  const effectiveProgress = useMemo(() => {
    if (done || stage >= 3) return 1.0;
    if (stage === 0) return 0.02; // At warehouse loading dock
    if (stage === 1) return 0.08; // At warehouse gate

    const elapsedMins = (Date.now() - (order?.placedAt || Date.now())) / 60000;
    const outElapsed = Math.max(0, elapsedMins - 14);
    const outTotalMins = 42;
    const baseProgress = Math.min(0.92, 0.12 + (outElapsed / outTotalMins) * 0.80);

    return Math.min(0.95, baseProgress + (liveTick * 0.001));
  }, [done, stage, order?.placedAt, liveTick]);

  // Interpolate current truck coordinate along real road waypoints
  const currentCoordIndex = Math.min(
    routeWaypoints.length - 1,
    Math.max(0, Math.floor(effectiveProgress * (routeWaypoints.length - 1)))
  );
  const currentTruckCoord = routeWaypoints[currentCoordIndex] || [HOMEFAST_WAREHOUSE.lat, HOMEFAST_WAREHOUSE.lng];
  const nextCoord = routeWaypoints[Math.min(routeWaypoints.length - 1, currentCoordIndex + 1)] || currentTruckCoord;
  const heading = getBearingAngle(currentTruckCoord, nextCoord);

  const remainingKm = Math.max(0, (routeDistanceKm * (1 - effectiveProgress))).toFixed(1);
  const isMoving = isOutForDelivery && effectiveProgress > 0.08 && effectiveProgress < 1.0;

  // Real-world road subtext based on exact position along the route
  let statusBadge = "ORDER PLACED";
  let statusBadgeColor = "#FFB627";
  let statusTitle = "Order Placed at Vijayvargiya Sanitarywares Hub";
  let statusSubtext = "Warehouse team is picking hardware fixtures from inventory";
  let etaLabel = `Arriving in ${mins} mins`;

  if (done || effectiveProgress >= 1.0 || stage >= 3) {
    statusBadge = "ORDER DELIVERED";
    statusBadgeColor = "#0C831F";
    statusTitle = "Delivered to Your Doorstep";
    statusSubtext = "Handed over safely from Vijayvargiya Sanitarywares Hub";
    etaLabel = "Delivered Successfully 🎉";
  } else if (stage === 0) {
    statusBadge = "ORDER PLACED";
    statusBadgeColor = "#FFB627";
    statusTitle = "Order Placed at Vijayvargiya Sanitarywares Hub";
    statusSubtext = "Warehouse team is picking hardware & sanitary items from inventory";
    etaLabel = `Arriving in ${mins} mins`;
  } else if (stage === 1) {
    statusBadge = "PACKED AT WAREHOUSE";
    statusBadgeColor = "#FFB627";
    statusTitle = "Packed & Ready at Vijayvargiya Sanitarywares";
    statusSubtext = "Loaded onto Tata Ace EV • Preparing for departure on Kala Patthar Marg";
    etaLabel = `Arriving in ${mins} mins`;
  } else {
    // Stage 2: Out for delivery along real road corridor
    if (effectiveProgress > 0.88) {
      statusBadge = "REACHING DOORSTEP";
      statusBadgeColor = "#0C831F";
      statusTitle = "Delivery Partner Arriving at Doorstep";
      statusSubtext = `Pulling up to ${destInfo.label} approach gate`;
      etaLabel = "Arriving in <2 mins";
    } else if (effectiveProgress > 0.60) {
      statusBadge = "ON THE WAY";
      statusBadgeColor = "#0C831F";
      statusTitle = "Entering Destination Sector";
      statusSubtext = `Navigating approach road towards ${destInfo.label}`;
      etaLabel = `Arriving in ${Math.max(4, Math.ceil(mins * 0.45))} mins`;
    } else if (effectiveProgress > 0.25) {
      statusBadge = "ON THE WAY";
      statusBadgeColor = "#0C831F";
      statusTitle = "Delivery Partner On The Way";
      statusSubtext = "Cruising along Kala Patthar Marg arterial road • Near Swarn Jayanti Park";
      etaLabel = `Arriving in ${mins} mins`;
    } else {
      statusBadge = "DEPARTED WAREHOUSE";
      statusBadgeColor = "#0C831F";
      statusTitle = "Departed Vijayvargiya Sanitarywares";
      statusSubtext = "Rolling out onto Kala Patthar Marg • Headed towards your delivery address";
      etaLabel = `Arriving in ${mins} mins`;
    }
  }

  // Google Maps HTML Overlay Helper
  const createGoogleHtmlOverlay = (map, position, htmlContent, anchor = "center") => {
    if (!window.google?.maps?.OverlayView) return null;

    class CustomGOverlay extends window.google.maps.OverlayView {
      constructor() {
        super();
        this.position = position;
        this.html = htmlContent;
        this.anchor = anchor;
        this.div = document.createElement("div");
        this.div.style.position = "absolute";
        this.div.style.cursor = "pointer";
        this.div.innerHTML = htmlContent;
        this.setMap(map);
      }
      onAdd() {
        const panes = this.getPanes();
        if (panes && panes.overlayMouseTarget) {
          panes.overlayMouseTarget.appendChild(this.div);
        }
      }
      draw() {
        if (!this.div || !this.position) return;
        const projection = this.getProjection();
        if (!projection) return;
        const latLng = new window.google.maps.LatLng(this.position.lat, this.position.lng);
        const point = projection.fromLatLngToDivPixel(latLng);
        if (point) {
          this.div.style.left = `${point.x}px`;
          this.div.style.top = `${point.y}px`;
          this.div.style.transform = this.anchor === "bottom" ? "translate(-50%, -100%)" : "translate(-50%, -50%)";
        }
      }
      setPosition(newPos) {
        this.position = newPos;
        this.draw();
      }
      setHtml(newHtml) {
        this.html = newHtml;
        if (this.div) {
          this.div.innerHTML = newHtml;
        }
      }
      onRemove() {
        if (this.div && this.div.parentNode) {
          this.div.parentNode.removeChild(this.div);
        }
        this.div = null;
      }
    }

    return new CustomGOverlay();
  };

  // Initialize Map Engine (Google Maps API preferred, Leaflet as resilient backup)
  useEffect(() => {
    let unmounted = false;

    const setupGoogleTrackingMap = (maps) => {
      if (!mapContainerRef.current || googleMapRef.current || unmounted) return;

      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (e) {}
        mapInstanceRef.current = null;
      }

      try {
        const centerLat = (HOMEFAST_WAREHOUSE.lat + destInfo.lat) / 2;
        const centerLng = (HOMEFAST_WAREHOUSE.lng + destInfo.lng) / 2;

        const gmap = new maps.Map(mapContainerRef.current, {
          center: { lat: centerLat, lng: centerLng },
          zoom: 15,
          mapTypeId: mapTheme === "satellite" ? maps.MapTypeId.HYBRID : maps.MapTypeId.ROADMAP,
          disableDefaultUI: true,
          gestureHandling: "greedy",
        });

        googleMapRef.current = gmap;
        setActiveEngine("google");

        // 1. Warehouse Overlay: Vijayvargiya Sanitarywares
        const whHtml = `
          <div style="position:relative;display:flex;flex-direction:column;align-items:center;cursor:pointer;">
            <div style="background:#1B1F23;color:#FFFFFF;padding:5px 10px;border-radius:10px;font-size:11px;font-weight:800;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,0.35);border:2px solid #FFB627;display:flex;align-items:center;gap:6px;">
              <span style="font-size:14px;">🏬</span>
              <div>
                <div style="color:#FFB627;font-size:9.5px;letter-spacing:0.4px;text-transform:uppercase;">HomeFast Hub</div>
                <div style="font-size:11px;font-weight:800;">Vijayvargiya Sanitarywares</div>
              </div>
            </div>
            <div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid #1B1F23;"></div>
            <div style="width:14px;height:14px;border-radius:50%;background:#FFB627;border:3px solid #FFFFFF;box-shadow:0 0 10px #FFB627;margin-top:2px;"></div>
          </div>
        `;
        gWarehouseOverlayRef.current = createGoogleHtmlOverlay(gmap, { lat: HOMEFAST_WAREHOUSE.lat, lng: HOMEFAST_WAREHOUSE.lng }, whHtml, "bottom");

        // 2. Destination Overlay
        const destHtml = `
          <div style="position:relative;display:flex;flex-direction:column;align-items:center;cursor:pointer;">
            <div style="background:#0C831F;color:#FFFFFF;padding:5px 10px;border-radius:10px;font-size:11px;font-weight:800;white-space:nowrap;box-shadow:0 6px 18px rgba(12,131,31,0.4);border:2px solid #FFFFFF;display:flex;align-items:center;gap:5px;">
              <span>📍</span>
              <span>Delivery Address</span>
            </div>
            <div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid #0C831F;"></div>
            <div style="width:14px;height:14px;border-radius:50%;background:#0C831F;border:3px solid #FFFFFF;box-shadow:0 0 10px #0C831F;margin-top:2px;"></div>
          </div>
        `;
        gDestOverlayRef.current = createGoogleHtmlOverlay(gmap, { lat: destInfo.lat, lng: destInfo.lng }, destHtml, "bottom");

        // 3. Polylines
        const pathCoords = routeWaypoints.map(([lat, lng]) => ({ lat, lng }));

        gCasingLineRef.current = new maps.Polyline({
          path: pathCoords,
          strokeColor: "#0C831F",
          strokeOpacity: 0.20,
          strokeWeight: 10,
          map: gmap,
        });

        gRemainingLineRef.current = new maps.Polyline({
          path: pathCoords,
          strokeColor: "#F59E0B",
          strokeOpacity: 0.95,
          strokeWeight: 5,
          map: gmap,
        });

        gTraveledLineRef.current = new maps.Polyline({
          path: [pathCoords[0] || { lat: HOMEFAST_WAREHOUSE.lat, lng: HOMEFAST_WAREHOUSE.lng }],
          strokeColor: "#0C831F",
          strokeOpacity: 0.98,
          strokeWeight: 6,
          map: gmap,
        });

        // 4. Live Vehicle Overlay
        const truckLabel = isMoving ? "🚚 Partner on the way" : (stage === 1 ? "📦 Packed at Warehouse" : done ? "✓ Arrived at Doorstep" : "HomeFast Express");
        const truckHtml = `
          <div style="position:relative;display:flex;flex-direction:column;align-items:center;">
            <div style="position:absolute;width:52px;height:52px;border-radius:50%;background:rgba(12,131,31,0.22);animation:hfRadarPing 1.6s infinite;pointer-events:none;"></div>
            <div style="position:absolute;width:38px;height:38px;border-radius:50%;background:rgba(12,131,31,0.35);animation:hfRadarPing 1.6s 0.4s infinite;pointer-events:none;"></div>
            <div style="background:#0C831F;color:#FFFFFF;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(12,131,31,0.45);border:2.5px solid #FFFFFF;z-index:2;transform:rotate(${heading}deg);transition:transform 0.35s ease;">
              <span style="font-size:20px;">🚚</span>
            </div>
            <div style="position:absolute;top:44px;background:#1B1F23;color:#FFFFFF;padding:3px 8px;border-radius:6px;font-size:10.5px;font-weight:800;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,0.35);border:1px solid #0C831F;display:flex;align-items:center;gap:4px;">
              <span style="width:6px;height:6px;border-radius:50%;background:#10B981;box-shadow:0 0 6px #10B981;"></span>
              <span>${truckLabel}</span>
            </div>
          </div>
        `;

        gTruckOverlayRef.current = createGoogleHtmlOverlay(
          gmap,
          { lat: currentTruckCoord[0], lng: currentTruckCoord[1] },
          truckHtml,
          "center"
        );

        if (routeWaypoints.length > 0) {
          const bounds = new maps.LatLngBounds();
          routeWaypoints.forEach(([lat, lng]) => bounds.extend({ lat, lng }));
          gmap.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 });
        }
      } catch (err) {
        console.warn("[HomeFast] Google tracking map init failed, using Leaflet:", err);
        setupLeafletTrackingMap();
      }
    };

    const setupLeafletTrackingMap = () => {
      const L = window.L;
      if (!L || !mapContainerRef.current || mapInstanceRef.current || googleMapRef.current || unmounted) return;

      try {
        if (mapContainerRef.current && mapContainerRef.current._leaflet_id) {
          delete mapContainerRef.current._leaflet_id;
        }

        const map = L.map(mapContainerRef.current, {
          center: [(HOMEFAST_WAREHOUSE.lat + destInfo.lat) / 2, (HOMEFAST_WAREHOUSE.lng + destInfo.lng) / 2],
          zoom: 15,
          zoomControl: false,
          attributionControl: false,
        });

        const initialLayer = L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
          maxZoom: 19,
          subdomains: ["a", "b", "c", "d"],
        }).addTo(map);
        tileLayerRef.current = initialLayer;

        const warehouseIcon = L.divIcon({
          className: "hf-warehouse-marker",
          html: `
            <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);cursor:pointer;">
              <div style="background:#1B1F23;color:#FFFFFF;padding:5px 10px;border-radius:10px;font-size:11px;font-weight:800;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,0.35);border:2px solid #FFB627;display:flex;align-items:center;gap:6px;">
                <span style="font-size:14px;">🏬</span>
                <div>
                  <div style="color:#FFB627;font-size:9.5px;letter-spacing:0.4px;text-transform:uppercase;">HomeFast Hub</div>
                  <div style="font-size:11px;font-weight:800;">Vijayvargiya Sanitarywares</div>
                </div>
              </div>
              <div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid #1B1F23;"></div>
              <div style="width:14px;height:14px;border-radius:50%;background:#FFB627;border:3px solid #FFFFFF;box-shadow:0 0 10px #FFB627;margin-top:2px;"></div>
            </div>
          `,
          iconSize: [0, 0],
        });

        L.marker([HOMEFAST_WAREHOUSE.lat, HOMEFAST_WAREHOUSE.lng], { icon: warehouseIcon }).addTo(map);

        const destIcon = L.divIcon({
          className: "hf-dest-marker",
          html: `
            <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);cursor:pointer;">
              <div style="background:#0C831F;color:#FFFFFF;padding:5px 10px;border-radius:10px;font-size:11px;font-weight:800;white-space:nowrap;box-shadow:0 6px 18px rgba(12,131,31,0.4);border:2px solid #FFFFFF;display:flex;align-items:center;gap:5px;">
                <span>📍</span>
                <span>Delivery Address</span>
              </div>
              <div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid #0C831F;"></div>
              <div style="width:14px;height:14px;border-radius:50%;background:#0C831F;border:3px solid #FFFFFF;box-shadow:0 0 10px #0C831F;margin-top:2px;"></div>
            </div>
          `,
          iconSize: [0, 0],
        });

        const destMarker = L.marker([destInfo.lat, destInfo.lng], { icon: destIcon }).addTo(map);
        destMarkerRef.current = destMarker;

        const casing = L.polyline(routeWaypoints, {
          color: "#0C831F",
          weight: 10,
          opacity: 0.20,
          lineCap: "round",
          lineJoin: "round",
        }).addTo(map);
        routeCasingRef.current = casing;

        const remLine = L.polyline(routeWaypoints, {
          color: "#F59E0B",
          weight: 5,
          opacity: 0.95,
          dashArray: "6, 10",
          lineCap: "round",
          lineJoin: "round",
        }).addTo(map);
        remainingLineRef.current = remLine;

        const travLine = L.polyline([routeWaypoints[0] || [HOMEFAST_WAREHOUSE.lat, HOMEFAST_WAREHOUSE.lng]], {
          color: "#0C831F",
          weight: 6,
          opacity: 0.98,
          lineCap: "round",
          lineJoin: "round",
        }).addTo(map);
        traveledLineRef.current = travLine;

        const truckLabel = isMoving ? "🚚 Partner on the way" : (stage === 1 ? "📦 Packed at Warehouse" : done ? "✓ Arrived at Doorstep" : "HomeFast Express");
        const truckIcon = L.divIcon({
          className: "hf-truck-marker",
          html: `
            <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
              <div style="position:absolute;width:52px;height:52px;border-radius:50%;background:rgba(12,131,31,0.22);animation:hfRadarPing 1.6s infinite;pointer-events:none;"></div>
              <div style="position:absolute;width:38px;height:38px;border-radius:50%;background:rgba(12,131,31,0.35);animation:hfRadarPing 1.6s 0.4s infinite;pointer-events:none;"></div>
              <div style="background:#0C831F;color:#FFFFFF;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(12,131,31,0.45);border:2.5px solid #FFFFFF;z-index:2;transform:rotate(${heading}deg);transition:transform 0.35s ease;">
                <span style="font-size:20px;">🚚</span>
              </div>
              <div style="position:absolute;top:44px;background:#1B1F23;color:#FFFFFF;padding:3px 8px;border-radius:6px;font-size:10.5px;font-weight:800;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,0.35);border:1px solid #0C831F;display:flex;align-items:center;gap:4px;">
                <span style="width:6px;height:6px;border-radius:50%;background:#10B981;box-shadow:0 0 6px #10B981;"></span>
                <span>${truckLabel}</span>
              </div>
            </div>
          `,
          iconSize: [0, 0],
        });

        const truckMarker = L.marker(currentTruckCoord, { icon: truckIcon }).addTo(map);
        truckMarkerRef.current = truckMarker;

        if (routeWaypoints && routeWaypoints.length > 0) {
          map.fitBounds(L.latLngBounds(routeWaypoints), { padding: [50, 50] });
        }

        mapInstanceRef.current = map;
        setActiveEngine("leaflet");
      } catch (err) {
        console.warn("[HomeFast] Leaflet init error:", err);
        setUseFallback(true);
      }
    };

    if (typeof window !== "undefined" && window.google?.maps?.Map) {
      setupGoogleTrackingMap(window.google.maps);
    } else {
      const onGoogleMapsReady = () => {
        window.removeEventListener("google-maps-ready", onGoogleMapsReady);
        if (!unmounted && window.google?.maps?.Map && !googleMapRef.current) {
          setupGoogleTrackingMap(window.google.maps);
        }
      };
      window.addEventListener("google-maps-ready", onGoogleMapsReady);

      const timer = setTimeout(() => {
        if (!unmounted && !googleMapRef.current && !mapInstanceRef.current) {
          setupLeafletTrackingMap();
        }
      }, 800);

      return () => {
        window.removeEventListener("google-maps-ready", onGoogleMapsReady);
        clearTimeout(timer);
      };
    }

    return () => {
      unmounted = true;
      if (gTruckOverlayRef.current) gTruckOverlayRef.current.onRemove();
      if (gWarehouseOverlayRef.current) gWarehouseOverlayRef.current.onRemove();
      if (gDestOverlayRef.current) gDestOverlayRef.current.onRemove();
      if (gCasingLineRef.current) gCasingLineRef.current.setMap(null);
      if (gRemainingLineRef.current) gRemainingLineRef.current.setMap(null);
      if (gTraveledLineRef.current) gTraveledLineRef.current.setMap(null);
      googleMapRef.current = null;
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (e) {}
        mapInstanceRef.current = null;
      }
    };
  }, [destInfo]);

  // Update polylines when routeWaypoints change (e.g. from live OSRM response)
  useEffect(() => {
    // 1. Google Maps Engine Update
    if (googleMapRef.current && window.google?.maps && routeWaypoints.length > 0) {
      const pathCoords = routeWaypoints.map(([lat, lng]) => ({ lat, lng }));
      if (gCasingLineRef.current) gCasingLineRef.current.setPath(pathCoords);
      if (gDestOverlayRef.current) gDestOverlayRef.current.setPosition({ lat: destInfo.lat, lng: destInfo.lng });
      if (!followTruck) {
        const bounds = new window.google.maps.LatLngBounds();
        pathCoords.forEach((p) => bounds.extend(p));
        googleMapRef.current.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 });
      }
    }

    // 2. Leaflet Engine Update
    const L = window.L;
    if (mapInstanceRef.current && L && routeWaypoints.length > 0) {
      try {
        if (routeCasingRef.current) routeCasingRef.current.setLatLngs(routeWaypoints);
        if (destMarkerRef.current) destMarkerRef.current.setLatLng([destInfo.lat, destInfo.lng]);
        if (!followTruck) {
          mapInstanceRef.current.fitBounds(L.latLngBounds(routeWaypoints), { padding: [50, 50], animate: true });
        }
      } catch (e) {}
    }
  }, [routeWaypoints, destInfo, followTruck]);

  // Update vehicle position, heading, and live traveled/remaining paths
  useEffect(() => {
    const truckLabel = isMoving ? "🚚 Partner on the way" : (stage === 1 ? "📦 Packed at Warehouse" : done ? "✓ Arrived at Doorstep" : "HomeFast Express");
    const truckHtml = `
      <div style="position:relative;display:flex;flex-direction:column;align-items:center;">
        <div style="position:absolute;width:52px;height:52px;border-radius:50%;background:rgba(12,131,31,0.22);animation:hfRadarPing 1.6s infinite;pointer-events:none;"></div>
        <div style="position:absolute;width:38px;height:38px;border-radius:50%;background:rgba(12,131,31,0.35);animation:hfRadarPing 1.6s 0.4s infinite;pointer-events:none;"></div>
        <div style="background:#0C831F;color:#FFFFFF;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(12,131,31,0.45);border:2.5px solid #FFFFFF;z-index:2;transform:rotate(${heading}deg);transition:transform 0.35s ease;">
          <span style="font-size:20px;">🚚</span>
        </div>
        <div style="position:absolute;top:44px;background:#1B1F23;color:#FFFFFF;padding:3px 8px;border-radius:6px;font-size:10.5px;font-weight:800;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,0.35);border:1px solid #0C831F;display:flex;align-items:center;gap:4px;">
          <span style="width:6px;height:6px;border-radius:50%;background:#10B981;box-shadow:0 0 6px #10B981;"></span>
          <span>${truckLabel}</span>
        </div>
      </div>
    `;

    // 1. Google Maps Engine live update
    if (googleMapRef.current && currentTruckCoord) {
      try {
        if (gTruckOverlayRef.current) {
          gTruckOverlayRef.current.setPosition({ lat: currentTruckCoord[0], lng: currentTruckCoord[1] });
          gTruckOverlayRef.current.setHtml(truckHtml);
        }

        const traveled = routeWaypoints.slice(0, currentCoordIndex + 1).map(([lat, lng]) => ({ lat, lng }));
        const remaining = routeWaypoints.slice(currentCoordIndex).map(([lat, lng]) => ({ lat, lng }));

        if (gTraveledLineRef.current) {
          gTraveledLineRef.current.setPath(traveled.length > 0 ? traveled : [{ lat: routeWaypoints[0][0], lng: routeWaypoints[0][1] }]);
        }
        if (gRemainingLineRef.current) {
          gRemainingLineRef.current.setPath(remaining.length > 0 ? remaining : [{ lat: routeWaypoints[routeWaypoints.length - 1][0], lng: routeWaypoints[routeWaypoints.length - 1][1] }]);
        }

        if (followTruck) {
          googleMapRef.current.panTo({ lat: currentTruckCoord[0], lng: currentTruckCoord[1] });
        }
      } catch (e) {}
    }

    // 2. Leaflet Engine live update
    const L = window.L;
    if (mapInstanceRef.current && L) {
      try {
        if (truckMarkerRef.current && currentTruckCoord) {
          truckMarkerRef.current.setLatLng(currentTruckCoord);
          const truckIcon = L.divIcon({
            className: "hf-truck-marker",
            html: truckHtml,
            iconSize: [0, 0],
          });
          truckMarkerRef.current.setIcon(truckIcon);
        }

        const traveled = routeWaypoints.slice(0, currentCoordIndex + 1);
        const remaining = routeWaypoints.slice(currentCoordIndex);

        if (traveledLineRef.current) {
          traveledLineRef.current.setLatLngs(traveled.length > 0 ? traveled : [routeWaypoints[0]]);
        }
        if (remainingLineRef.current) {
          remainingLineRef.current.setLatLngs(remaining.length > 0 ? remaining : [routeWaypoints[routeWaypoints.length - 1]]);
        }

        if (followTruck && currentTruckCoord) {
          mapInstanceRef.current.panTo(currentTruckCoord, { animate: true, duration: 0.5 });
        }
      } catch (e) {}
    }
  }, [currentCoordIndex, currentTruckCoord, heading, routeWaypoints, isMoving, done, stage, followTruck]);

  // Switch Map Theme / Layer
  useEffect(() => {
    if (googleMapRef.current && window.google?.maps) {
      googleMapRef.current.setMapTypeId(
        mapTheme === "satellite" ? window.google.maps.MapTypeId.HYBRID : window.google.maps.MapTypeId.ROADMAP
      );
    }
    const L = window.L;
    if (mapInstanceRef.current && L) {
      try {
        if (tileLayerRef.current) {
          mapInstanceRef.current.removeLayer(tileLayerRef.current);
        }
        let newLayer;
        if (mapTheme === "satellite") {
          newLayer = L.tileLayer("https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}", {
            maxZoom: 20,
            subdomains: ["mt0", "mt1", "mt2", "mt3"],
          });
        } else if (mapTheme === "google") {
          newLayer = L.tileLayer("https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}", {
            maxZoom: 20,
            subdomains: ["mt0", "mt1", "mt2", "mt3"],
          });
        } else {
          newLayer = L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
            maxZoom: 19,
            subdomains: ["a", "b", "c", "d"],
          });
        }
        newLayer.addTo(mapInstanceRef.current);
        tileLayerRef.current = newLayer;
      } catch (e) {}
    }
  }, [mapTheme]);

  const handleCenterTruck = () => {
    if (googleMapRef.current && currentTruckCoord) {
      googleMapRef.current.panTo({ lat: currentTruckCoord[0], lng: currentTruckCoord[1] });
      setFollowTruck(true);
    } else if (mapInstanceRef.current && currentTruckCoord) {
      mapInstanceRef.current.panTo(currentTruckCoord, { animate: true, duration: 0.6 });
      setFollowTruck(true);
    }
  };

  const handleFitRoute = () => {
    setFollowTruck(false);
    if (googleMapRef.current && window.google?.maps && routeWaypoints.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      routeWaypoints.forEach(([lat, lng]) => bounds.extend({ lat, lng }));
      googleMapRef.current.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 });
    } else if (mapInstanceRef.current && window.L && routeWaypoints.length > 0) {
      mapInstanceRef.current.fitBounds(window.L.latLngBounds(routeWaypoints), { padding: [50, 50], animate: true });
    }
  };

  return (
    <div
      style={{
        background: "#FFFFFF",
        borderRadius: 22,
        border: "1px solid #E5E7EB",
        overflow: "hidden",
        marginBottom: 16,
        boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
        position: isFullscreen ? "fixed" : "relative",
        top: isFullscreen ? 0 : "auto",
        left: isFullscreen ? 0 : "auto",
        right: isFullscreen ? 0 : "auto",
        bottom: isFullscreen ? 0 : "auto",
        zIndex: isFullscreen ? 11000 : 1,
        height: isFullscreen ? "100vh" : "auto",
        width: isFullscreen ? "100vw" : "auto",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <style>{clientMapStyles}</style>

      {/* Live Map Frame */}
      <div style={{ position: "relative", width: "100%", height: isFullscreen ? "calc(100vh - 220px)" : 360 }}>
        {!useFallback ? (
          <div ref={mapContainerRef} style={{ width: "100%", height: "100%" }} />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              background: "#F2F4F7",
              position: "relative",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ position: "absolute", inset: 0, opacity: 0.25, backgroundImage: "radial-gradient(#94A3B8 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
            <svg width="100%" height="100%" viewBox="0 0 400 200" style={{ position: "absolute", inset: 0 }}>
              <defs>
                <linearGradient id="hfRouteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0C831F" />
                  <stop offset="60%" stopColor="#0C831F" />
                  <stop offset="60%" stopColor="#FFB627" />
                  <stop offset="100%" stopColor="#FFB627" />
                </linearGradient>
              </defs>
              <path d="M 30 140 L 90 140 L 170 80 L 260 80 L 320 130 L 370 130" fill="none" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 30 140 L 90 140 L 170 80 L 260 80 L 320 130 L 370 130" fill="none" stroke="url(#hfRouteGrad)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{ zIndex: 3, textAlign: "center", background: "rgba(255,255,255,0.92)", padding: "8px 16px", borderRadius: 12, border: "1px solid #E5E7EB", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#111827" }}>Real Road Route: Vijayvargiya Sanitarywares → {destInfo.label}</div>
              <div style={{ fontSize: 11, color: "#0C831F", fontWeight: 700, marginTop: 2 }}>{remainingKm} km remaining along street corridor</div>
            </div>
          </div>
        )}

        {/* Live Tracking Top Bar */}
        <div
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <div
            style={{
              background: "rgba(27, 31, 35, 0.92)",
              backdropFilter: "blur(6px)",
              color: "#FFFFFF",
              borderRadius: 20,
              padding: "5px 12px",
              display: "flex",
              alignItems: "center",
              gap: 6,
              boxShadow: "0 4px 14px rgba(0,0,0,0.25)",
              fontSize: 11,
              fontWeight: 800,
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "#10B981",
                boxShadow: "0 0 8px #10B981",
                animation: "hfPulseDot 1.4s infinite",
              }}
            />
            <span>{activeEngine === "google" ? "⚡ GOOGLE MAPS API LIVE" : "LIVE GPS ROAD ROUTE"}</span>
          </div>

          <div
            style={{
              background: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(6px)",
              color: "#111827",
              borderRadius: 20,
              padding: "5px 10px",
              fontSize: 11,
              fontWeight: 800,
              boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
              border: "1px solid #E5E7EB",
            }}
          >
            🛣️ {routeDistanceKm} km Road
          </div>
        </div>

        {/* Map Control Actions */}
        <div
          style={{
            position: "absolute",
            top: 12,
            right: 12,
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <button
            type="button"
            onClick={handleCenterTruck}
            title="Focus Delivery Van"
            style={{
              background: followTruck ? "#0C831F" : "#FFFFFF",
              color: followTruck ? "#FFFFFF" : "#374151",
              border: "1px solid #E5E7EB",
              borderRadius: 10,
              padding: "7px 10px",
              cursor: "pointer",
              boxShadow: "0 3px 10px rgba(0,0,0,0.12)",
              fontSize: 11,
              fontWeight: 800,
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <Crosshair size={14} color={followTruck ? "#FFFFFF" : "#0C831F"} />
            <span>Van</span>
          </button>

          <button
            type="button"
            onClick={handleFitRoute}
            title="View Full Road Route"
            style={{
              background: "#FFFFFF",
              color: "#374151",
              border: "1px solid #E5E7EB",
              borderRadius: 10,
              padding: "7px 10px",
              cursor: "pointer",
              boxShadow: "0 3px 10px rgba(0,0,0,0.12)",
              fontSize: 11,
              fontWeight: 800,
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <Compass size={14} color="#6B7280" />
            <span>Full Route</span>
          </button>

          <button
            type="button"
            onClick={() => setMapTheme(mapTheme === "default" ? "google" : mapTheme === "google" ? "satellite" : "default")}
            title="Switch Map Theme"
            style={{
              background: "#FFFFFF",
              color: "#374151",
              border: "1px solid #E5E7EB",
              borderRadius: 10,
              padding: "7px 9px",
              cursor: "pointer",
              boxShadow: "0 3px 10px rgba(0,0,0,0.12)",
              fontSize: 11,
              fontWeight: 800,
            }}
          >
            {mapTheme === "default" ? "🗺️ Live Map" : mapTheme === "google" ? "🛣️ Road" : "🛰️ Satellite"}
          </button>
        </div>
      </div>

      {/* Live Tracking Bottom Sheet */}
      <div
        style={{
          background: "#FFFFFF",
          padding: "16px 18px",
          borderTop: "1px solid #F3F4F6",
          boxShadow: "0 -4px 20px rgba(0,0,0,0.04)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
          <div style={{ width: 40, height: 4, background: "#E5E7EB", borderRadius: 2 }} />
        </div>

        {/* ETA & Live Status Banner */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <span
                style={{
                  background: statusBadgeColor,
                  color: "#FFFFFF",
                  fontSize: 10.5,
                  fontWeight: 800,
                  letterSpacing: 0.5,
                  padding: "2px 7px",
                  borderRadius: 5,
                  textTransform: "uppercase",
                }}
              >
                {statusBadge}
              </span>
              <span style={{ fontSize: 12, fontWeight: 800, color: "#0C831F" }}>
                {done ? "Delivered" : `${remainingKm} km via road to doorstep`}
              </span>
            </div>
            <div style={{ fontWeight: 900, fontSize: 19, color: "#111827", marginTop: 4, letterSpacing: -0.3 }}>
              {etaLabel}
            </div>
          </div>

          <div
            style={{
              background: "#F9FAFB",
              border: "1px solid #E5E7EB",
              borderRadius: 10,
              padding: "6px 10px",
              textAlign: "right",
            }}
          >
            <div style={{ fontSize: 10, color: "#6B7280", fontWeight: 700, textTransform: "uppercase" }}>GUARANTEE</div>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#111827", display: "flex", alignItems: "center", gap: 4 }}>
              <Zap size={13} color="#F59E0B" fill="#F59E0B" /> 59-Min Delivery
            </div>
          </div>
        </div>

        {/* 3-Step Transit Visual Bar */}
        <div style={{ background: "#F9FAFB", border: "1px solid #F3F4F6", borderRadius: 12, padding: "10px 14px", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative" }}>
            {/* Step 1: Warehouse */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", zIndex: 1, width: "30%" }}>
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background: stage >= 1 ? "#0C831F" : "#FFB627",
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  fontWeight: 800,
                  boxShadow: stage === 0 ? "0 0 8px rgba(255,182,39,0.7)" : "none",
                }}
              >
                {stage >= 1 ? "✓" : "📦"}
              </div>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: stage >= 1 ? "#0C831F" : "#B45309", marginTop: 4, textAlign: "center" }}>
                {stage >= 1 ? "Packed at Store" : "Packing Items"}
              </div>
            </div>

            {/* Connecting Line 1 */}
            <div
              style={{
                flex: 1,
                height: 3,
                background: stage >= 2 ? "#0C831F" : "#E5E7EB",
                marginTop: -16,
                borderRadius: 2,
              }}
            />

            {/* Step 2: Out for Delivery */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", zIndex: 1, width: "38%" }}>
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background: stage === 2 ? "#0C831F" : stage > 2 ? "#0C831F" : "#E5E7EB",
                  color: stage >= 2 ? "#FFFFFF" : "#9CA3AF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  boxShadow: stage === 2 ? "0 0 10px rgba(12,131,31,0.5)" : "none",
                }}
              >
                {stage > 2 ? "✓" : "🚚"}
              </div>
              <div style={{ fontSize: 10.5, fontWeight: stage === 2 ? 800 : 700, color: stage === 2 ? "#0C831F" : "#6B7280", marginTop: 4, textAlign: "center" }}>
                {stage === 2 ? "Out for Delivery" : stage > 2 ? "Delivered" : "Pending Dispatch"}
              </div>
            </div>

            {/* Connecting Line 2 */}
            <div
              style={{
                flex: 1,
                height: 3,
                background: stage >= 3 ? "#0C831F" : "#E5E7EB",
                marginTop: -16,
                borderRadius: 2,
              }}
            />

            {/* Step 3: Doorstep */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", zIndex: 1, width: "30%" }}>
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background: stage >= 3 ? "#0C831F" : "#E5E7EB",
                  color: stage >= 3 ? "#FFFFFF" : "#9CA3AF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                }}
              >
                📍
              </div>
              <div style={{ fontSize: 10.5, fontWeight: stage >= 3 ? 800 : 700, color: stage >= 3 ? "#0C831F" : "#9CA3AF", marginTop: 4, textAlign: "center" }}>
                At Doorstep
              </div>
            </div>
          </div>

          {/* Current Road Details */}
          <div style={{ marginTop: 10, paddingTop: 8, borderTop: "1px solid #E5E7EB", fontSize: 11.5, color: "#4B5563", display: "flex", alignItems: "center", gap: 6 }}>
            <Navigation size={13} color="#0C831F" />
            <span>{statusSubtext}</span>
          </div>
        </div>

        {/* Delivery Partner Card */}
        <div
          style={{
            background: "#FFFFFF",
            border: "1px solid #E5E7EB",
            borderRadius: 14,
            padding: "12px 14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                background: "#0C831F",
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: 20,
                border: "2.5px solid #E8F5E9",
                boxShadow: "0 2px 8px rgba(12,131,31,0.25)",
              }}
            >
              🚚
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontWeight: 800, fontSize: 14, color: "#111827" }}>
                  Rajesh Kumar
                </span>
                <span style={{ fontSize: 11, color: "#0C831F", fontWeight: 800, background: "#E8F5E9", padding: "1px 6px", borderRadius: 4, display: "flex", alignItems: "center", gap: 3 }}>
                  <Star size={10} fill="#F59E0B" color="#F59E0B" /> 4.9 ★
                </span>
              </div>
              <div style={{ fontSize: 11.5, color: "#6B7280", marginTop: 2 }}>
                HomeFast Fleet Captain • Tata Ace EV [DL 14 HF 2026]
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <a
              href="tel:+919876543210"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                background: "#0C831F",
                color: "#FFFFFF",
                padding: "8px 14px",
                borderRadius: 9,
                textDecoration: "none",
                fontSize: 12.5,
                fontWeight: 800,
                boxShadow: "0 2px 8px rgba(12,131,31,0.3)",
              }}
            >
              <Phone size={13} color="#FFFFFF" />
              <span>Call</span>
            </a>
          </div>
        </div>

        {/* Delivery Instructions for Partner */}
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#6B7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.3 }}>
            Delivery Instructions for Partner
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {[
              "Leave at door / Security",
              "Ring bell upon arrival",
              "Call before entering society gate",
              "Heavy hardware: elevator available"
            ].map((instruction, idx) => {
              const isSelected = selectedInstruction === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedInstruction(isSelected ? null : idx)}
                  style={{
                    background: isSelected ? "#E8F5E9" : "#F9FAFB",
                    color: isSelected ? "#0C831F" : "#374151",
                    border: isSelected ? "1px solid #0C831F" : "1px solid #E5E7EB",
                    borderRadius: 20,
                    padding: "4px 10px",
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                >
                  {isSelected ? "✓ " : "+ "}{instruction}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}


function TrackOrderView({ order, onBack, onNewOrder, onViewOrders, onAutoDelivered, onOpenDeliveryFeedback, onOpenProductReview }) {
  const is1DayOrder = order?.deliveryTier === "1day";
  const isSplitOrder = order?.deliveryTier === "split";
  const [activeShipmentTab, setActiveShipmentTab] = useState(0); // 0: 59-min express, 1: 1-day heavy

  const safeEta = order?.eta || (Date.now() + 59 * 60 * 1000);
  const { mins, secs, done } = useCountdown(safeEta);

  const [currentStatus, setCurrentStatus] = useState(order?.status || "Order Placed");
  const lastReportedStatusRef = useRef(order?.status || "Order Placed");

  // Poll backend for real-time order status updates by store owner
  useEffect(() => {
    if (!order?.id && !order?.orderNumber) return;
    const targetId = order.id || order.orderNumber;
    const checkLiveStatus = () => {
      fetch(`/api/orders/${targetId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data && data.status) {
            setCurrentStatus(data.status);
            // Only fire callback when the status actually changes!
            if (lastReportedStatusRef.current !== data.status) {
              lastReportedStatusRef.current = data.status;
              if (onAutoDelivered) {
                onAutoDelivered(order.id, data.status);
              }
            }
          }
        })
        .catch(() => {});
    };
    checkLiveStatus();
    const interval = setInterval(checkLiveStatus, 2000);
    return () => clearInterval(interval);
  }, [order?.id, order?.orderNumber, onAutoDelivered]);

  // Delivery status & stage lifecycle is strictly governed by Store Owner in Owner's Portal
  const sLower = (currentStatus || "").toLowerCase();
  const isDelivered = sLower.includes("delivered");
  const isOutForDelivery = !isDelivered && (sLower.includes("out for delivery") || sLower.includes("dispatched"));
  const isPacked = !isDelivered && !isOutForDelivery && (sLower.includes("pack") || sLower.includes("accepted") || sLower.includes("quality check"));

  const stage = isDelivered ? 3 : isOutForDelivery ? 2 : isPacked ? 1 : 0;

  // When order is successfully delivered, ONLY "Rate Your Delivery" screen appears
  if (isDelivered) {
    const feedback = order?.deliveryFeedback;
    return (
      <div style={{ background: BRAND.paper, minHeight: "100%", paddingBottom: 40 }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 16, background: BRAND.white, borderBottom: "1px solid #EAE8E0" }}>
          <button onClick={onBack} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center" }}>
            <ArrowLeft size={20} color={BRAND.charcoal} />
          </button>
          <div style={{ fontWeight: 800, fontSize: 16, color: BRAND.charcoal }}>Order #{order?.orderNumber || order?.id || "HF-LIVE"}</div>
          <span style={{ marginLeft: "auto", background: "#DCFCE7", color: "#0C831F", fontSize: 11, fontWeight: 800, padding: "3px 9px", borderRadius: 999, border: "1px solid #86EFAC" }}>
            ✓ DELIVERED
          </span>
        </div>

        <div style={{ padding: 16 }}>
          {/* Delivered Confirmation Header */}
          <div
            style={{
              background: BRAND.white,
              borderRadius: 16,
              padding: "24px 18px",
              textAlign: "center",
              marginBottom: 16,
              border: "1px solid #EEEDE6",
              boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
            }}
          >
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: "50%",
                background: "#DCFCE7",
                color: BRAND.success,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 12px",
                fontSize: 28,
                fontWeight: 900,
                border: "2px solid #86EFAC",
              }}
            >
              ✓
            </div>
            <div style={{ fontWeight: 900, fontSize: 20, color: BRAND.charcoal, marginBottom: 4 }}>
              Order Delivered Successfully!
            </div>
            <div style={{ fontSize: 13, color: "#6B7280" }}>
              Your order has been safely handed over to you at your doorstep.
            </div>
          </div>

          {/* ONLY RATE YOUR DELIVERY CARD APPEARS */}
          <div
            style={{
              background: "#FFFDF9",
              borderRadius: 16,
              border: "1.5px solid " + (feedback ? BRAND.success : BRAND.amber),
              padding: "20px 16px",
              marginBottom: 16,
              boxShadow: "0 4px 16px rgba(0,0,0,0.05)",
            }}
          >
            {feedback ? (
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 900, fontSize: 15, color: BRAND.success }}>
                    <CheckCircle2 size={19} color={BRAND.success} />
                    <span>Delivery Feedback Submitted</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDeliveryFeedback && onOpenDeliveryFeedback(order)}
                    style={{
                      background: "none",
                      border: "none",
                      color: BRAND.amberDark,
                      fontWeight: 800,
                      fontSize: 12.5,
                      cursor: "pointer",
                      textDecoration: "underline",
                    }}
                  >
                    Edit
                  </button>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 8 }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={20}
                      fill={feedback.rating >= s ? BRAND.amber : "none"}
                      color={feedback.rating >= s ? BRAND.amber : "#D1CFCA"}
                    />
                  ))}
                  <span style={{ fontSize: 13, fontWeight: 800, color: BRAND.charcoal, marginLeft: 6 }}>
                    {feedback.rating}.0 / 5.0
                  </span>
                </div>
                {feedback.tags && feedback.tags.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 8 }}>
                    {feedback.tags.map((t, i) => (
                      <span key={i} style={{ background: "#F5F4EE", color: "#54524B", fontSize: 11.5, padding: "3px 8px", borderRadius: 5, fontWeight: 600 }}>
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                {feedback.comment && (
                  <div style={{ fontSize: 12.5, color: "#615E54", fontStyle: "italic", marginTop: 4 }}>
                    "{feedback.comment}"
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 10,
                      background: BRAND.amber,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: BRAND.charcoal,
                    }}
                  >
                    <Truck size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 16.5, color: BRAND.charcoal }}>Rate Your Delivery</div>
                    <div style={{ fontSize: 12, color: "#78756D" }}>How was our 59-minute express delivery?</div>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "center", gap: 10, margin: "16px 0 16px" }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => onOpenDeliveryFeedback && onOpenDeliveryFeedback(order, s)}
                      style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}
                      title={`Rate ${s} star${s > 1 ? "s" : ""}`}
                    >
                      <Star size={34} fill="none" color="#C4C2BA" strokeWidth={1.8} />
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenDeliveryFeedback && onOpenDeliveryFeedback(order, 5)}
                  style={{
                    width: "100%",
                    background: BRAND.amber,
                    color: BRAND.charcoal,
                    border: "none",
                    padding: "12px 0",
                    borderRadius: 11,
                    fontWeight: 800,
                    fontSize: 14,
                    cursor: "pointer",
                  }}
                >
                  Rate Your Delivery ⭐
                </button>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <button
            onClick={onNewOrder}
            style={{
              width: "100%",
              padding: "13px 0",
              borderRadius: 11,
              border: `1.5px solid ${BRAND.charcoal}`,
              background: BRAND.charcoal,
              color: BRAND.white,
              fontWeight: 800,
              fontSize: 14,
              cursor: "pointer",
              marginBottom: 10,
            }}
          >
            Continue Shopping
          </button>
          <button
            onClick={onViewOrders}
            style={{
              width: "100%",
              padding: "12px 0",
              borderRadius: 11,
              border: "1px solid #D5D2C7",
              background: BRAND.white,
              color: BRAND.charcoal,
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            View All Orders
          </button>
        </div>
      </div>
    );
  }

  const steps59Min = [
    { label: "Order placed", sub: "Inventory confirmed at Vijayvargiya Sanitarywares Hub", icon: Check },
    { label: "Packed at Vijayvargiya Sanitarywares Warehouse (Indirapuram)", sub: "Loaded onto Tata Ace EV delivery van", icon: Package },
    { label: "Out for delivery from Vijayvargiya Sanitarywares", sub: "Driving live along Kala Patthar Marg corridor", icon: Truck },
    { label: "Delivered", sub: "Handed over to customer at doorstep", icon: HomeIcon },
  ];

  const steps1Day = [
    { label: "Order placed & scheduled for tomorrow", sub: "Heavy freight logistics booking confirmed", icon: Check },
    { label: "Quality inspected & strapped at Indirapuram Hub", sub: "Heavy plywood boards & luxury sanitaryware prepared", icon: Package },
    { label: "Out for heavy delivery", sub: "Dispatched via Tata 407 Heavy Logistics Freight van", icon: Truck },
    { label: "Delivered & unloaded at site", sub: "Safely received by customer at site", icon: HomeIcon },
  ];

  const currentSteps = is1DayOrder || (isSplitOrder && activeShipmentTab === 1) ? steps1Day : steps59Min;
  const steps = currentSteps;

  return (
    <div style={{ background: BRAND.paper, minHeight: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 16, background: BRAND.white, borderBottom: "1px solid #EAE8E0" }}>
        <button onClick={onBack} style={{ background: "none", border: "none", cursor: "pointer" }}>
          <ArrowLeft size={20} />
        </button>
        <div style={{ fontWeight: 800, fontSize: 16 }}>Order #{order?.id || "HF-LIVE"}</div>
      </div>

      <div style={{ padding: 16 }}>
        {/* Split Order Shipment Tabs */}
        {isSplitOrder && (
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <button
              type="button"
              onClick={() => setActiveShipmentTab(0)}
              style={{
                flex: 1,
                padding: "8px 10px",
                borderRadius: 8,
                border: "none",
                background: activeShipmentTab === 0 ? "#0C831F" : "#E5E7EB",
                color: activeShipmentTab === 0 ? BRAND.white : "#374151",
                fontWeight: 800,
                fontSize: 12,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
              }}
            >
              <Zap size={13} fill={activeShipmentTab === 0 ? BRAND.white : "#0C831F"} />
              Shipment 1 (59 Mins)
            </button>
            <button
              type="button"
              onClick={() => setActiveShipmentTab(1)}
              style={{
                flex: 1,
                padding: "8px 10px",
                borderRadius: 8,
                border: "none",
                background: activeShipmentTab === 1 ? "#1D4ED8" : "#E5E7EB",
                color: activeShipmentTab === 1 ? BRAND.white : "#374151",
                fontWeight: 800,
                fontSize: 12,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
              }}
            >
              <Truck size={13} />
              Shipment 2 (Tomorrow)
            </button>
          </div>
        )}

        <div
          style={{
            background: (is1DayOrder || (isSplitOrder && activeShipmentTab === 1)) ? "#0F1E36" : BRAND.charcoal,
            borderRadius: 16,
            padding: 20,
            textAlign: "center",
            marginBottom: 16,
            border: (is1DayOrder || (isSplitOrder && activeShipmentTab === 1)) ? "1px solid #1D4ED8" : "none",
          }}
        >
          {(is1DayOrder || (isSplitOrder && activeShipmentTab === 1)) ? (
            <>
              <div style={{ color: "#93C5FD", fontSize: 12, marginBottom: 6, fontWeight: 700 }}>
                🚚 Scheduled 1-Day Heavy Freight Transit
              </div>
              <div style={{ color: "#60A5FA", fontWeight: 800, fontSize: 32 }}>
                {isDelivered ? "✓ Delivered" : (currentStatus || "Arriving Tomorrow")}
              </div>
              <div style={{ color: "#CBD5E1", fontSize: 11.5, marginTop: 6 }}>
                {isDelivered ? "Safely received at site" : "Guaranteed by 11:00 AM • Dispatched via Heavy Freight Van"}
              </div>
            </>
          ) : (
            <>
              <div style={{ color: "#AEB3B8", fontSize: 12, marginBottom: 6 }}>
                {isDelivered
                  ? "Order delivered"
                  : stage === 0
                  ? "Order placed & confirmed"
                  : stage === 1
                  ? (sLower.includes("pack") ? "Packed at warehouse" : "Order accepted by store")
                  : "Out for delivery"}
              </div>
              <div style={{ color: BRAND.amber, fontWeight: 800, fontSize: 36, fontVariantNumeric: "tabular-nums" }}>
                {isDelivered
                  ? "✓ Done"
                  : done
                  ? "Arriving Any Moment"
                  : `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`}
              </div>
              <div style={{ color: "#AEB3B8", fontSize: 11.5, marginTop: 6 }}>
                {isDelivered
                  ? "Thanks for shopping with HomeFast"
                  : "Live status managed by Vijayvargiya Sanitarywares"}
              </div>
            </>
          )}
        </div>

        {/* LIVE DELIVERY TRUCK MAP: Vijayvargiya Sanitarywares, Indirapuram -> Destination */}
        <HomeFastLiveTruckMap
          order={order}
          stage={stage}
          done={isDelivered}
          mins={mins}
          secs={secs}
        />

        <div style={{ background: BRAND.white, borderRadius: 14, padding: 16, border: "1px solid #EEEDE6", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ fontWeight: 800, fontSize: 13.5, color: BRAND.charcoal }}>Order Status & Delivery Stages</div>
            <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, color: "#0C831F", background: "#DCFCE7", padding: "3px 8px", borderRadius: 999 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#0C831F", display: "inline-block" }}></span>
              Live Store Sync
            </div>
          </div>
          {steps.map((s, i) => {
            const active = i <= stage;
            const isCurrent = i === stage;
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 12,
                  padding: "5px 6px",
                  borderRadius: 8,
                  background: isCurrent ? "#F9FAFB" : "transparent",
                  transition: "background 0.2s ease",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: active ? (isCurrent ? BRAND.amber : BRAND.success) : "#EDEBE3",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      boxShadow: isCurrent ? "0 0 10px rgba(255,182,39,0.7)" : "none",
                    }}
                  >
                    <Icon size={14} color={active ? (isCurrent ? BRAND.charcoal : BRAND.white) : "#B0AEA5"} />
                  </div>
                  {i < steps.length - 1 && (
                    <div style={{ width: 2, height: 32, background: i < stage ? BRAND.success : "#EDEBE3" }} />
                  )}
                </div>
                <div style={{ paddingTop: 4 }}>
                  <div style={{ fontWeight: isCurrent ? 800 : (active ? 700 : 600), fontSize: 13, color: active ? BRAND.charcoal : "#9CA3AF" }}>
                    {s.label}
                  </div>
                  {s.sub && (
                    <div style={{ fontSize: 11, color: active ? "#6B7280" : "#D1D5DB", marginTop: 1 }}>
                      {s.sub}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        
<div style={{ background: BRAND.white, borderRadius: 14, padding: 14, border: "1px solid #EEEDE6", marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 8 }}>Delivering to</div>
          <div style={{ fontSize: 12.5, color: "#6B695F" }}>{order.address}</div>
          <div style={{ fontSize: 12.5, color: "#6B695F", marginTop: 3 }}>Phone: {order.phone}</div>
        </div>

        <div style={{ background: BRAND.white, borderRadius: 14, padding: 14, border: "1px solid #EEEDE6", marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 8, display: "flex", alignItems: "center", gap: 5 }}>
            <Receipt size={14} color={BRAND.amberDark} /> Order Summary & Charges
          </div>
          {order.items.map((it) => (
            <div key={it.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 5, color: "#6B695F" }}>
              <span>{it.name} x {it.qty}</span>
              <span style={{ fontWeight: 600, color: BRAND.charcoal }}>{currency(it.price * it.qty)}</span>
            </div>
          ))}
          <div style={{ borderTop: "1px solid #EEEDE6", marginTop: 8, paddingTop: 8, display: "flex", flexDirection: "column", gap: 5, fontSize: 12.5, color: "#6B695F" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Product Price (Items Total)</span>
              <span style={{ fontWeight: 600, color: BRAND.charcoal }}>{currency(order.itemsTotal || (order.total - (order.deliveryCharge || 0)))}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Delivery Charge (59 Mins)</span>
              <span style={{ fontWeight: 600, color: (order.deliveryCharge && order.deliveryCharge > 0) ? BRAND.charcoal : BRAND.success }}>
                {(order.deliveryCharge && order.deliveryCharge > 0) ? currency(order.deliveryCharge) : "FREE (₹0)"}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Handling & Packaging</span>
              <span style={{ color: BRAND.success, fontWeight: 700 }}>FREE</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>Payment Mode</span>
              <span style={{ fontWeight: 700, color: BRAND.charcoal, display: "flex", alignItems: "center", gap: 4 }}>
                <CheckCircle2 size={13} color="#0C831F" /> {order.payment || "Cash on Delivery"}
              </span>
            </div>
            <div style={{ borderTop: "1.5px dashed #DDDBCF", marginTop: 4, paddingTop: 6, display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 14, color: BRAND.charcoal }}>
              <span>Total Paid</span>
              <span style={{ fontWeight: 900, fontSize: 15 }}>{currency(order.total)}</span>
            </div>
          </div>
        </div>

        {/* DELIVERED FEEDBACK CARD */}
        {isDelivered && (
          <div
            style={{
              background: "#FFFDF9",
              borderRadius: 16,
              border: "1.5px solid " + (order.deliveryFeedback ? BRAND.success : BRAND.amber),
              padding: "16px 14px",
              marginBottom: 16,
              boxShadow: "0 4px 14px rgba(0,0,0,0.05)",
            }}
          >
            {order.deliveryFeedback ? (
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 800, fontSize: 14, color: BRAND.success }}>
                    <CheckCircle2 size={18} color={BRAND.success} />
                    <span>Delivery Feedback Submitted</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDeliveryFeedback && onOpenDeliveryFeedback(order)}
                    style={{
                      background: "none",
                      border: "none",
                      color: BRAND.amberDark,
                      fontWeight: 700,
                      fontSize: 12,
                      cursor: "pointer",
                      textDecoration: "underline",
                    }}
                  >
                    Edit
                  </button>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 3, marginBottom: 6 }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={16}
                      fill={order.deliveryFeedback.rating >= s ? BRAND.amber : "none"}
                      color={order.deliveryFeedback.rating >= s ? BRAND.amber : "#D1CFCA"}
                    />
                  ))}
                  <span style={{ fontSize: 12, fontWeight: 800, color: BRAND.charcoal, marginLeft: 4 }}>
                    {order.deliveryFeedback.rating}.0 / 5.0
                  </span>
                </div>
                {order.deliveryFeedback.tags && order.deliveryFeedback.tags.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 6 }}>
                    {order.deliveryFeedback.tags.map((t, i) => (
                      <span key={i} style={{ background: "#F5F4EE", color: "#54524B", fontSize: 11, padding: "2px 7px", borderRadius: 4, fontWeight: 600 }}>
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                {order.deliveryFeedback.comment && (
                  <div style={{ fontSize: 12, color: "#615E54", fontStyle: "italic", marginTop: 4 }}>
                    "{order.deliveryFeedback.comment}"
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      background: BRAND.amber,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: BRAND.charcoal,
                    }}
                  >
                    <Truck size={17} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 14.5, color: BRAND.charcoal }}>Rate Your Delivery</div>
                    <div style={{ fontSize: 11.5, color: "#8C9096" }}>How was our 59-minute express delivery?</div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "10px 0 12px" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => onOpenDeliveryFeedback && onOpenDeliveryFeedback(order, s)}
                        style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}
                        title={`Rate ${s} star${s > 1 ? "s" : ""}`}
                      >
                        <Star size={24} fill="none" color="#C4C2BA" strokeWidth={1.8} />
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDeliveryFeedback && onOpenDeliveryFeedback(order)}
                    style={{
                      background: BRAND.amber,
                      color: BRAND.charcoal,
                      border: "none",
                      padding: "8px 14px",
                      borderRadius: 9,
                      fontWeight: 800,
                      fontSize: 12,
                      cursor: "pointer",
                    }}
                  >
                    Give Feedback
                  </button>
                </div>
              </div>
            )}

            {/* Also Rate Delivered Products Button */}
            {order.items && order.items.length > 0 && (
              <div style={{ borderTop: "1px solid #F0ECE1", paddingTop: 10, marginTop: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#78756D", marginBottom: 6 }}>
                  Feedback for items in this order:
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {order.items.map((it) => (
                    <div
                      key={it.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        background: BRAND.white,
                        border: "1px solid #EAE8E0",
                        padding: "6px 10px",
                        borderRadius: 8,
                      }}
                    >
                      <span style={{ fontSize: 12, fontWeight: 700, color: BRAND.charcoal, maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {it.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenProductReview && onOpenProductReview(it)}
                        style={{
                          background: "#FFF8ED",
                          border: "1px solid " + BRAND.amber,
                          color: BRAND.charcoal,
                          fontSize: 11,
                          fontWeight: 800,
                          padding: "4px 8px",
                          borderRadius: 6,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: 3,
                        }}
                      >
                        <Star size={11} fill={BRAND.amber} color={BRAND.amberDark} />
                        <span>Rate Item</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <button
          onClick={onNewOrder}
          style={{
            width: "100%",
            padding: "13px 0",
            borderRadius: 11,
            border: `1.5px solid ${BRAND.charcoal}`,
            background: BRAND.white,
            color: BRAND.charcoal,
            fontWeight: 700,
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          Continue shopping
        </button>
        {onViewOrders && (
          <button
            onClick={onViewOrders}
            style={{
              width: "100%",
              padding: "12px 0",
              marginTop: 10,
              borderRadius: 11,
              border: "none",
              background: "#EDEBE3",
              color: BRAND.charcoal,
              fontWeight: 700,
              fontSize: 13.5,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <Package size={16} /> View Past Orders in History
          </button>
        )}
      </div>
    </div>
  );
}


function OrderReceiptModal({ order, isOpen, onClose }) {
  if (!isOpen || !order) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 11000,
        background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: BRAND.white,
          borderRadius: 18,
          width: "100%",
          maxWidth: 400,
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "0 20px 40px rgba(0,0,0,0.25)",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "16px 20px",
            background: BRAND.charcoal,
            color: BRAND.white,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: BRAND.amber,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Receipt size={18} color={BRAND.charcoal} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15 }}>Order Invoice / Receipt</div>
              <div style={{ fontSize: 11, color: "#AEB3B8" }}>#{order.orderNumber || ('HF-' + order.id)}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.12)",
              border: "none",
              borderRadius: "50%",
              width: 28,
              height: 28,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: BRAND.white,
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Receipt Body */}
        <div style={{ padding: "18px 20px", overflowY: "auto", flex: 1 }}>
          <div
            style={{
              background: "#F7F7F5",
              borderRadius: 12,
              padding: "12px 14px",
              marginBottom: 16,
              fontSize: 12,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 8,
              border: "1px solid #EAE8E0",
            }}
          >
            <div>
              <div style={{ color: "#8C9096", fontSize: 11 }}>Date & Time</div>
              <div style={{ fontWeight: 700, marginTop: 2 }}>{formatOrderDate(order.placedAt)}</div>
            </div>
            <div>
              <div style={{ color: "#8C9096", fontSize: 11 }}>Payment Mode</div>
              <div style={{ fontWeight: 700, marginTop: 2 }}>{order.payment || "UPI"}</div>
            </div>
            {order.phone && (
              <div>
                <div style={{ color: "#8C9096", fontSize: 11 }}>Customer Mobile</div>
                <div style={{ fontWeight: 700, marginTop: 2 }}>+91 {order.phone}</div>
              </div>
            )}
            {order.orderSeq && (
              <div>
                <div style={{ color: "#8C9096", fontSize: 11 }}>Order Sequence</div>
                <div style={{ fontWeight: 700, marginTop: 2, color: BRAND.amberDark }}>Order #{order.orderSeq}</div>
              </div>
            )}
            <div style={{ gridColumn: "span 2", marginTop: 4 }}>
              <div style={{ color: "#8C9096", fontSize: 11 }}>Delivery Address</div>
              <div style={{ fontWeight: 600, marginTop: 2, color: BRAND.charcoal, lineHeight: 1.3 }}>
                {order.address}
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: BRAND.charcoal }}>
              Purchased Items ({order.items.reduce((s, i) => s + (i.qty || 1), 0)})
            </div>
            <div style={{ border: "1px solid #EAE8E0", borderRadius: 10, overflow: "hidden" }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 1fr 1fr",
                  padding: "8px 12px",
                  background: "#F2F1EC",
                  fontWeight: 700,
                  fontSize: 11.5,
                  color: "#6B695F",
                }}
              >
                <div>Item</div>
                <div style={{ textAlign: "center" }}>Qty</div>
                <div style={{ textAlign: "right" }}>Amount</div>
              </div>
              {order.items.map((it, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "2fr 1fr 1fr",
                    padding: "10px 12px",
                    borderTop: idx > 0 ? "1px solid #F0EFEA" : "none",
                    fontSize: 12,
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: BRAND.charcoal }}>{it.name}</div>
                    {it.brand && <div style={{ fontSize: 10.5, color: "#8C9096" }}>{it.brand}</div>}
                  </div>
                  <div style={{ textAlign: "center", color: "#6B695F", fontWeight: 600 }}>x{it.qty}</div>
                  <div style={{ textAlign: "right", fontWeight: 700, color: BRAND.charcoal }}>
                    {currency(it.price * it.qty)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              background: "#FAF9F5",
              borderRadius: 12,
              padding: "12px 14px",
              border: "1px solid #EAE8E0",
              fontSize: 12.5,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, color: "#6B695F" }}>
              <span>Product Price (Items Total)</span>
              <span>{currency(order.itemsTotal || (order.total - (order.deliveryCharge || 0)))}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, color: "#6B695F" }}>
              <span>Delivery Charge (59-Min Express)</span>
              <span style={{ color: (order.deliveryCharge && order.deliveryCharge > 0) ? BRAND.charcoal : BRAND.success, fontWeight: 700 }}>{(order.deliveryCharge && order.deliveryCharge > 0) ? currency(order.deliveryCharge) : "FREE (₹0)"}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, color: "#6B695F" }}>
              <span>Taxes & GST (18% inclusive)</span>
              <span>{currency(Math.round((order.total || 0) * 0.18 / 1.18))}</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                paddingTop: 8,
                borderTop: "1px dashed #DDDBCF",
                fontWeight: 800,
                fontSize: 14,
                color: BRAND.charcoal,
              }}
            >
              <span>Total Paid</span>
              <span style={{ color: BRAND.charcoal }}>{currency(order.total)}</span>
            </div>
          </div>
        </div>

        <div
          style={{
            padding: "12px 20px",
            background: BRAND.white,
            borderTop: "1px solid #EAE8E0",
            display: "flex",
            gap: 10,
          }}
        >
          <button
            onClick={() => window.print()}
            style={{
              flex: 1,
              padding: "10px 0",
              borderRadius: 10,
              background: BRAND.paper,
              border: "1px solid #DDDBCF",
              color: BRAND.charcoal,
              fontWeight: 700,
              fontSize: 12.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              cursor: "pointer",
            }}
          >
            <Printer size={15} /> Print / Save PDF
          </button>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: "10px 0",
              borderRadius: 10,
              background: BRAND.charcoal,
              border: "none",
              color: BRAND.white,
              fontWeight: 700,
              fontSize: 12.5,
              cursor: "pointer",
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function PastOrdersView({ orders = [], products, onBack, onReorder, onTrackOrder, user, onOpenLogin, onOpenDeliveryFeedback, onOpenProductReview }) {
  const [activeTab, setActiveTab] = useState("all");
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState(null);
  const [reorderedId, setReorderedId] = useState(null);

  const inTransitOrders = orders.filter(o => o.status !== "Delivered");
  const deliveredOrders = orders.filter(o => o.status === "Delivered");
  const inTransitCount = inTransitOrders.length;
  const deliveredCount = deliveredOrders.length;

  const handleReorderClick = (order) => {
    setReorderedId(order.id);
    onReorder(order);
    setTimeout(() => setReorderedId(null), 2500);
  };

  const renderOrderCard = (order) => {
    const isDelivered = order.status === "Delivered";
    const orderNum = order.orderNumber || ('HF-' + order.id);
    const isJustReordered = reorderedId === order.id;

    return (
      <div
        key={order.id}
        style={{
          background: BRAND.white,
          borderRadius: 16,
          border: isDelivered ? "1px solid #E2E0D8" : "1.5px solid " + BRAND.amber,
          boxShadow: isDelivered ? "0 2px 8px rgba(0,0,0,0.04)" : "0 4px 16px rgba(255,182,39,0.18)",
          marginBottom: 16,
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "12px 14px",
            background: isDelivered ? "#FAFAF8" : "#FFFDF5",
            borderBottom: "1px solid #EAE8E0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                fontWeight: 800,
                fontSize: 13,
                color: BRAND.charcoal,
                background: isDelivered ? "#EAE8E0" : BRAND.amber + "30",
                padding: "3px 7px",
                borderRadius: 6,
                letterSpacing: 0.2,
              }}
            >
              #{orderNum}
            </span>
            {order.orderSeq && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  color: BRAND.amberDark,
                  background: "#FFF8ED",
                  border: "1px solid " + BRAND.amber,
                  padding: "2px 7px",
                  borderRadius: 5,
                }}
              >
                Order #{order.orderSeq}
              </span>
            )}
            <span style={{ fontSize: 11.5, color: "#7A7870", fontWeight: 500 }}>
              {formatOrderDate(order.placedAt)}
            </span>
          </div>

          {/* Status Badge */}
          {isDelivered ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                background: "#EBF7EE",
                color: BRAND.success,
                padding: "4px 9px",
                borderRadius: 7,
                fontSize: 11,
                fontWeight: 800,
                border: "1px solid #C3E6CB",
              }}
            >
              <CheckCircle2 size={13} /> {order.deliveryTier === "1day" ? "Delivered (1-Day Heavy Transit)" : `Delivered in ${order.deliveryDurationMins || 48}m`}
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                background: "#FFF3DC",
                color: BRAND.amberDark,
                padding: "4px 9px",
                borderRadius: 7,
                fontSize: 11,
                fontWeight: 800,
                border: "1px solid " + BRAND.amber,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: BRAND.amberDark,
                  display: "inline-block",
                  boxShadow: "0 0 0 2px rgba(184,117,0,0.25)",
                }}
              />
              <Truck size={13} /> IN TRANSIT • On the way
            </div>
          )}
        </div>

        {/* In-Transit ETA Banner */}
        {!isDelivered && (
          <div
            style={{
              background: "#FFFBF2",
              padding: "10px 14px",
              borderBottom: "1px solid #F5ECD5",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 11.5,
            }}
          >
            {order.deliveryTier === "1day" ? (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#1D4ED8", fontWeight: 700 }}>
                  <Truck size={14} color="#1D4ED8" />
                  <span>Arriving Tomorrow by 11:00 AM</span>
                </div>
                <div style={{ fontSize: 11, color: "#1D4ED8", fontWeight: 700, background: "#EFF6FF", padding: "2px 7px", borderRadius: 5 }}>
                  🚚 1-Day Heavy
                </div>
              </>
            ) : order.deliveryTier === "split" ? (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#1D4ED8", fontWeight: 700 }}>
                  <Truck size={14} color="#1D4ED8" />
                  <span>Split: 59 Mins + Tomorrow</span>
                </div>
                <div style={{ fontSize: 11, color: "#1D4ED8", fontWeight: 700, background: "#EFF6FF", padding: "2px 7px", borderRadius: 5 }}>
                  ⚡ + 🚚 2 Shipments
                </div>
              </>
            ) : (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 6, color: BRAND.amberDark, fontWeight: 700 }}>
                  <Zap size={14} color={BRAND.amberDark} />
                  <span>Arriving in ~{Math.max(1, Math.round(((order.eta || (Date.now() + 3000000)) - Date.now()) / 60000))} mins</span>
                </div>
                <div style={{ fontSize: 11, color: "#8A7550", fontWeight: 600 }}>
                  59-Min Express Delivery ⚡
                </div>
              </>
            )}
          </div>
        )}

        {/* Delivery Address */}
        <div
          style={{
            padding: "10px 14px",
            background: "#FFFFFF",
            borderBottom: "1px solid #F2F1EC",
            display: "flex",
            alignItems: "flex-start",
            gap: 8,
          }}
        >
          <MapPin size={15} color={BRAND.amberDark} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 12,
                color: BRAND.charcoal,
                fontWeight: 600,
                lineHeight: 1.35,
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
              }}
            >
              {order.address}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  background: isDelivered ? "#F2F1EC" : "#FFF3DC",
                  color: isDelivered ? "#6B695F" : BRAND.amberDark,
                  padding: "2px 6px",
                  borderRadius: 4,
                }}
              >
                {order.payment || "UPI"}
              </span>
              <span style={{ fontSize: 10.5, color: "#8C9096" }}>•</span>
              <span style={{ fontSize: 11, color: "#8C9096" }}>Ph: {order.phone}</span>
            </div>
          </div>
        </div>

        {/* Item List */}
        <div style={{ padding: "12px 14px" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#8C9096", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.4 }}>
            {isDelivered ? "Delivered Items" : "Items In Transit"} ({order.items.reduce((sum, it) => sum + (it.qty || 1), 0)})
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {order.items.map((it, idx) => {
              const prod = products.find(p => p.id === it.id);
              const displayImg = it.image || prod?.image;
              return (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "6px 8px",
                    background: "#F9F8F5",
                    borderRadius: 10,
                    border: "1px solid #EFEFEA",
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 8,
                      overflow: "hidden",
                      background: "#EAE8E0",
                      flexShrink: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {displayImg ? (
                      <img
                        src={displayImg}
                        alt={it.name}
                        loading="eager"
                        decoding="async"
                        fetchPriority="high"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        onError={(e) => {
                          e.target.style.display = "none";
                        }}
                      />
                    ) : (
                      <Package size={20} color="#8C9096" />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: 12.5,
                        color: BRAND.charcoal,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {it.name}
                    </div>
                    <div style={{ fontSize: 11, color: "#7A7870", marginTop: 1 }}>
                      {it.brand || prod?.brand || "Hardware"} {it.unit ? '• ' + it.unit : ''}
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: 11.5, color: "#7A7870", fontWeight: 600 }}>x{it.qty}</div>
                    <div style={{ fontWeight: 800, fontSize: 12.5, color: BRAND.charcoal, marginTop: 1 }}>
                      {currency(it.price * it.qty)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* DELIVERED ORDER FEEDBACK BAR */}
        {isDelivered && (
          <div
            style={{
              margin: "0 14px 10px",
              padding: "10px 12px",
              background: order.deliveryFeedback ? "#F6FBF7" : "#FFFDF8",
              borderRadius: 12,
              border: "1px solid " + (order.deliveryFeedback ? "#C3E6CB" : BRAND.amber + "60"),
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            {order.deliveryFeedback ? (
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5 }}>
                <div style={{ display: "flex", gap: 2 }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={13}
                      fill={order.deliveryFeedback.rating >= s ? BRAND.amber : "none"}
                      color={order.deliveryFeedback.rating >= s ? BRAND.amber : "#D1CFCA"}
                    />
                  ))}
                </div>
                <span style={{ fontWeight: 800, color: BRAND.charcoal }}>
                  Rated {order.deliveryFeedback.rating}.0
                </span>
                {order.deliveryFeedback.tags?.[0] && (
                  <span style={{ color: "#78756D", fontWeight: 600 }}>• {order.deliveryFeedback.tags[0]}</span>
                )}
              </div>
            ) : (
              <div style={{ fontSize: 12, fontWeight: 700, color: BRAND.charcoal, display: "flex", alignItems: "center", gap: 6 }}>
                <Truck size={15} color={BRAND.amberDark} />
                <span>How was your 59-min delivery experience?</span>
              </div>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <button
                type="button"
                onClick={() => onOpenDeliveryFeedback && onOpenDeliveryFeedback(order)}
                style={{
                  background: order.deliveryFeedback ? BRAND.white : BRAND.amber,
                  color: BRAND.charcoal,
                  border: order.deliveryFeedback ? "1px solid #D5D3CB" : "none",
                  borderRadius: 8,
                  padding: "5px 10px",
                  fontSize: 11.5,
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {order.deliveryFeedback ? "Edit Feedback" : "Rate Delivery"}
              </button>

              {order.items && order.items.length > 0 && (
                <button
                  type="button"
                  onClick={() => onOpenProductReview && onOpenProductReview(order.items[0])}
                  style={{
                    background: "#FFF8ED",
                    border: "1px solid " + BRAND.amber,
                    color: BRAND.charcoal,
                    borderRadius: 8,
                    padding: "5px 10px",
                    fontSize: 11.5,
                    fontWeight: 800,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 3,
                  }}
                  title="Rate products purchased in this order"
                >
                  <Star size={11} fill={BRAND.amber} color={BRAND.amberDark} />
                  <span>Rate Items ({order.items.length})</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Footer & Actions */}
        <div
          style={{
            padding: "12px 14px",
            background: isDelivered ? "#FAFAF8" : "#FFFDF5",
            borderTop: "1px solid #EAE8E0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          <div>
            <div style={{ fontSize: 11, color: "#8C9096" }}>
              Delivery: <span style={{ color: BRAND.success, fontWeight: 700 }}>FREE (₹0)</span>
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 5, marginTop: 1 }}>
              <span style={{ fontSize: 11, color: "#8C9096" }}>{isDelivered ? "Total Paid:" : "Amount:"}</span>
              <span style={{ fontWeight: 800, fontSize: 15, color: BRAND.charcoal }}>
                {currency(order.total)}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
            <button
              onClick={() => setSelectedReceiptOrder(order)}
              style={{
                background: BRAND.white,
                border: "1px solid #DDDBCF",
                color: BRAND.charcoal,
                borderRadius: 9,
                padding: "7px 11px",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 4,
                transition: "all 0.15s ease",
              }}
              title="View tax invoice & receipt"
            >
              <Receipt size={14} color="#6B695F" />
              Invoice
            </button>

            {!isDelivered ? (
              <>
                <button
                  onClick={() => onTrackOrder(order)}
                  style={{
                    background: BRAND.amber,
                    border: "none",
                    color: BRAND.charcoal,
                    borderRadius: 9,
                    padding: "7px 12px",
                    fontSize: 12,
                    fontWeight: 800,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                  }}
                  title="Track order live on map"
                >
                  <Truck size={14} /> Track Live
                </button>

              </>
            ) : (
              <button
                onClick={() => handleReorderClick(order)}
                style={{
                  background: isJustReordered ? BRAND.success : BRAND.charcoal,
                  border: "none",
                  color: BRAND.white,
                  borderRadius: 9,
                  padding: "7px 13px",
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  transition: "all 0.2s ease",
                }}
              >
                {isJustReordered ? (
                  <>
                    <Check size={14} /> Added!
                  </>
                ) : (
                  <>
                    <RotateCcw size={14} /> Reorder
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ background: BRAND.paper, minHeight: "100vh", paddingBottom: 60 }}>
      {/* Sticky Header */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          background: BRAND.white,
          borderBottom: "1px solid #EAE8E0",
          boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 16px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              onClick={onBack}
              style={{
                background: "#F2F1EC",
                border: "none",
                borderRadius: 9,
                width: 36,
                height: 36,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: BRAND.charcoal,
              }}
              title="Return to Home"
            >
              <ArrowLeft size={19} />
            </button>
            <div>
              <div style={{ fontWeight: 800, fontSize: 17, color: BRAND.charcoal }}>My Orders</div>
              <div style={{ fontSize: 11.5, color: "#8C9096", fontWeight: 600 }}>
                {user ? ("+91 " + user.phone + " • " + orders.length + " order" + (orders.length === 1 ? "" : "s")) : "Login to view your orders"}
              </div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              background: "#FFF8ED",
              border: "1px solid " + BRAND.amber,
              borderRadius: 8,
              padding: "4px 8px",
              fontSize: 11,
              fontWeight: 700,
              color: BRAND.charcoal,
            }}
          >
            <Zap size={13} color={BRAND.amberDark} /> 59-Min Express
          </div>
        </div>

        {/* Tab Strip: All Orders, In Transit, Delivered */}
        <div
          style={{
            display: "flex",
            gap: 8,
            padding: "0 16px 12px",
            overflowX: "auto",
          }}
        >
          <button
            onClick={() => setActiveTab("all")}
            style={{
              padding: "7px 15px",
              borderRadius: 20,
              border: "none",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              background: activeTab === "all" ? BRAND.charcoal : "#EDEBE3",
              color: activeTab === "all" ? BRAND.white : "#6B695F",
              transition: "all 0.15s ease",
            }}
          >
            All Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab("transit")}
            style={{
              padding: "7px 15px",
              borderRadius: 20,
              border: "none",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              background: activeTab === "transit" ? BRAND.amber : "#EDEBE3",
              color: activeTab === "transit" ? BRAND.charcoal : "#6B695F",
              transition: "all 0.15s ease",
              display: "flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <Truck size={14} color={activeTab === "transit" ? BRAND.charcoal : "#6B695F"} />
            In Transit ({inTransitCount})
          </button>
          <button
            onClick={() => setActiveTab("delivered")}
            style={{
              padding: "7px 15px",
              borderRadius: 20,
              border: "none",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              background: activeTab === "delivered" ? BRAND.success : "#EDEBE3",
              color: activeTab === "delivered" ? BRAND.white : "#6B695F",
              transition: "all 0.15s ease",
              display: "flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <CheckCircle2 size={14} color={activeTab === "delivered" ? BRAND.white : "#6B695F"} />
            Delivered ({deliveredCount})
          </button>
        </div>
      </div>

      {/* Orders Content */}
      <div style={{ padding: 14 }}>
        {activeTab === "all" && (
          <>
            {/* IN TRANSIT SECTION (shown first if there are active orders) */}
            {inTransitCount > 0 && (
              <div style={{ marginBottom: 20 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "6px 4px 10px",
                    borderBottom: "1.5px solid #F0ECE1",
                    marginBottom: 12,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 800, fontSize: 13.5, color: BRAND.amberDark }}>
                    <Truck size={17} color={BRAND.amberDark} />
                    <span>IN TRANSIT ({inTransitCount}) — NOT DELIVERED YET</span>
                  </div>
                  <span style={{ fontSize: 11, color: "#8A7550", fontWeight: 700 }}>Arriving in 59m ⚡</span>
                </div>
                {inTransitOrders.map(renderOrderCard)}
              </div>
            )}

            {/* DELIVERED SECTION */}
            <div>
              {inTransitCount > 0 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "6px 4px 10px",
                    borderBottom: "1.5px solid #EAE8E0",
                    marginBottom: 12,
                    fontWeight: 800,
                    fontSize: 13.5,
                    color: BRAND.charcoal,
                  }}
                >
                  <CheckCircle2 size={17} color={BRAND.success} />
                  <span>DELIVERED ORDERS ({deliveredCount})</span>
                </div>
              )}
              {deliveredOrders.length > 0 ? (
                deliveredOrders.map(renderOrderCard)
              ) : inTransitCount === 0 ? (
                <div
                  style={{
                    background: BRAND.white,
                    borderRadius: 16,
                    padding: "40px 20px",
                    textAlign: "center",
                    border: "1px solid #EAE8E0",
                    marginTop: 10,
                  }}
                >
                  <Package size={28} color="#8C9096" style={{ margin: "0 auto 10px" }} />
                  <div style={{ fontWeight: 800, fontSize: 16.5, color: BRAND.charcoal }}>No orders yet</div>
                  <div style={{ fontSize: 12.5, color: "#8C9096", marginTop: 5, maxWidth: 290, margin: "5px auto 16px", lineHeight: 1.45 }}>
                    {user ? ("Your order list starts from zero for +91 " + user.phone + ". Place your first order to get express 59-minute delivery in Jaipur!") : "Log in with your mobile number to view your unique order history."}
                  </div>
                  <button
                    onClick={user ? onBack : (onOpenLogin || onBack)}
                    style={{
                      marginTop: 14,
                      background: BRAND.amber,
                      color: BRAND.charcoal,
                      border: "none",
                      padding: "10px 20px",
                      borderRadius: 10,
                      fontWeight: 800,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    Start Shopping
                  </button>
                </div>
              ) : null}
            </div>
          </>
        )}

        {/* IN TRANSIT TAB ONLY */}
        {activeTab === "transit" && (
          <div>
            {inTransitOrders.length === 0 ? (
              <div
                style={{
                  background: BRAND.white,
                  borderRadius: 16,
                  padding: "40px 20px",
                  textAlign: "center",
                  border: "1px solid #EAE8E0",
                  marginTop: 10,
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    background: "#FFF8ED",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 12px",
                    color: BRAND.amberDark,
                  }}
                >
                  <Truck size={28} />
                </div>
                <div style={{ fontWeight: 800, fontSize: 16, color: BRAND.charcoal }}>No orders in transit</div>
                <div style={{ fontSize: 12.5, color: "#8C9096", marginTop: 4, maxWidth: 280, margin: "4px auto 16px" }}>
                  All your orders have been delivered! Any newly placed order will appear here until it arrives at your doorstep.
                </div>
                <button
                  onClick={onBack}
                  style={{
                    background: BRAND.amber,
                    color: BRAND.charcoal,
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: 10,
                    fontWeight: 800,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  Order Hardware Now
                </button>
              </div>
            ) : (
              inTransitOrders.map(renderOrderCard)
            )}
          </div>
        )}

        {/* DELIVERED TAB ONLY */}
        {activeTab === "delivered" && (
          <div>
            {deliveredOrders.length === 0 ? (
              <div
                style={{
                  background: BRAND.white,
                  borderRadius: 16,
                  padding: "40px 20px",
                  textAlign: "center",
                  border: "1px solid #EAE8E0",
                  marginTop: 10,
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    background: "#F7F7F5",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 12px",
                    color: "#9A9890",
                  }}
                >
                  <CheckCircle2 size={28} color={BRAND.success} />
                </div>
                <div style={{ fontWeight: 800, fontSize: 16, color: BRAND.charcoal }}>No delivered orders yet</div>
                <div style={{ fontSize: 12.5, color: "#8C9096", marginTop: 4, maxWidth: 260, margin: "4px auto 16px" }}>
                  Once your orders in transit reach your doorstep within 59 minutes, they will be listed here.
                </div>
              </div>
            ) : (
              deliveredOrders.map(renderOrderCard)
            )}
          </div>
        )}
      </div>

      <OrderReceiptModal
        order={selectedReceiptOrder}
        isOpen={!!selectedReceiptOrder}
        onClose={() => setSelectedReceiptOrder(null)}
      />
    </div>
  );
}


export default function HomeFastApp() {
  const [cart, setCart] = useState({});
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState("all");
  const [activeDeliveryTier, setActiveDeliveryTier] = useState("all"); // "all" | "59min" | "1day"
  const count59Min = useMemo(() => PRODUCTS.filter((p) => p.price < 1000).length, []);
  const count1Day = useMemo(() => PRODUCTS.filter((p) => p.price >= 1000).length, []);

  // Instant catalog photo preloader on app open: warms up browser cache in parallel
  useEffect(() => {
    if (typeof window !== "undefined") {
      PRODUCTS.forEach((p) => {
        if (p.image) {
          const img = new Image();
          img.decoding = "async";
          img.src = p.image;
        }
      });
    }
  }, []);
  const [cartOpen, setCartOpen] = useState(false);
  const [view, setView] = useState("home");
  const [order, setOrder] = useState(null);
  const [orderCounter, setOrderCounter] = useState(10234);
  const [savedAddresses, setSavedAddresses] = useState(() => {
    try {
      const saved = localStorage.getItem("homefast_saved_addresses");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const userOnly = parsed.filter(
            (a) =>
              !a.city?.includes("Ghaziabad") &&
              !a.city?.includes("Noida") &&
              a.pincode !== "201014" &&
              a.pincode !== "201309" &&
              !String(a.id || "").startsWith("addr_vaishali") &&
              !String(a.id || "").startsWith("addr_mansarovar") &&
              !String(a.id || "").startsWith("addr_malviya")
          );
          if (userOnly.length > 0) return userOnly;
        }
      }
      return [];
    } catch {
      return [];
    }
  });
  const [activeAddress, setActiveAddress] = useState(() => {
    try {
      const saved = localStorage.getItem("homefast_active_address");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed &&
          !parsed.city?.includes("Ghaziabad") &&
          !parsed.city?.includes("Noida") &&
          parsed.pincode !== "201014" &&
          parsed.pincode !== "201309" &&
          !String(parsed.id || "").startsWith("addr_vaishali") &&
          !String(parsed.id || "").startsWith("addr_mansarovar") &&
          !String(parsed.id || "").startsWith("addr_malviya")
        ) {
          return parsed;
        }
      }
      return null;
    } catch {
      return null;
    }
  });
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("homefast_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [accountDrawerOpen, setAccountDrawerOpen] = useState(false);
  const [deliveryFeedbackOrder, setDeliveryFeedbackOrder] = useState(null);
  const [deliveryFeedbackInitialRating, setDeliveryFeedbackInitialRating] = useState(0);
  const [reviewProduct, setReviewProduct] = useState(null);
  const [productReviewsMap, setProductReviewsMap] = useState(() => {
    try {
      const saved = localStorage.getItem("homefast_product_reviews");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [isPhoneMode, setIsPhoneMode] = useState(false);

  const handleSaveDeliveryFeedback = (orderId, feedbackObj) => {
    // Post to Backend Server for Owner Portal
    try {
      fetch(`/api/orders/${orderId}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deliveryFeedback: feedbackObj }),
      }).catch((e) => console.warn("Failed to sync feedback to backend:", e));
    } catch (e) {}

    setAllOrdersByPhone((prevMap) => {
      const updatedMap = {};
      Object.entries(prevMap).forEach(([pKey, ordList]) => {
        updatedMap[pKey] = ordList.map((o) => {
          if (o.id === orderId || o.orderNumber === orderId) {
            return { ...o, deliveryFeedback: feedbackObj };
          }
          return o;
        });
      });
      try {
        localStorage.setItem("homefast_orders_by_phone", JSON.stringify(updatedMap));
        if (currentPhone && updatedMap[currentPhone]) {
          localStorage.setItem("homefast_orders_" + currentPhone, JSON.stringify(updatedMap[currentPhone]));
        }
      } catch (e) {
        console.error(e);
      }
      return updatedMap;
    });

    setOrder((prev) => (prev && (prev.id === orderId || prev.orderNumber === orderId) ? { ...prev, deliveryFeedback: feedbackObj } : prev));
    setToastMessage("Thank you! Delivery feedback submitted ⭐");
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSaveProductReview = (productId, reviewObj) => {
    // Post to Backend Server for Owner Portal
    try {
      fetch(`/api/products/${productId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...reviewObj,
          orderId: order?.id || order?.orderNumber,
          orderNumber: order?.orderNumber || (order?.id ? `HF-${order.id}` : ""),
          userName: user?.name || "Customer",
          userPhone: user?.phone || "",
        }),
      }).catch((e) => console.warn("Failed to sync product review to backend:", e));
    } catch (e) {}

    const nextMap = {
      ...productReviewsMap,
      [productId]: [reviewObj, ...(productReviewsMap[productId] || [])]
    };
    setProductReviewsMap(nextMap);
    try {
      localStorage.setItem("homefast_product_reviews", JSON.stringify(nextMap));
    } catch (e) {
      console.error(e);
    }
    setToastMessage("Thank you! Product review published ⭐");
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleLogout = () => {
    setUser(null);
    try {
      localStorage.removeItem("homefast_user");
    } catch (e) {
      console.error(e);
    }
    setToastMessage("Logged out successfully");
    setTimeout(() => setToastMessage(null), 3000);
  };
  const [sharingProduct, setSharingProduct] = useState(null);

  const handleShareProduct = (prod) => {
    const productUrl = typeof window !== "undefined"
      ? window.location.origin + window.location.pathname + "?product=" + prod.id
      : "https://homefast.app/?product=" + prod.id;

    const shareData = {
      title: prod.name + " - HomeFast",
      text: "Check out " + prod.name + " (" + (prod.brand || "HomeFast") + ") on HomeFast for only " + currency(prod.price) + "! 59-minute delivery in Jaipur: " + productUrl,
      url: productUrl,
    };

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      navigator.share(shareData).catch((err) => {
        if (err.name !== "AbortError") {
          setSharingProduct(prod);
        }
      });
    } else {
      setSharingProduct(prod);
    }
  };

  // Auto-open product from shared URL query param ?product=id
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const prodId = params.get("product");
      if (prodId) {
        const found = PRODUCTS.find((p) => p.id === prodId);
        if (found) setSelectedProduct(found);
      }
    }
  }, []);
  // Helper to extract clean 10-digit mobile number
  const getCleanPhone = (p) => {
    if (!p) return "";
    const digits = String(p).replace(/\D/g, "");
    return digits.length > 10 ? digits.slice(-10) : digits;
  };

  // Unique orders partitioned strictly by mobile number
  const [allOrdersByPhone, setAllOrdersByPhone] = useState(() => {
    try {
      const saved = localStorage.getItem("homefast_orders_by_phone");
      if (saved) {
        return JSON.parse(saved);
      }
      // Check legacy homefast_orders_history to migrate real user orders if any
      const legacySaved = localStorage.getItem("homefast_orders_history");
      if (legacySaved) {
        const parsed = JSON.parse(legacySaved);
        const map = {};
        if (Array.isArray(parsed)) {
          parsed.forEach((ord) => {
            const p = getCleanPhone(ord.phone || ord.userPhone);
            // Exclude mock orders (10490, 10382, 10219, 84920, 85104)
            if (p && ord.id !== 10490 && ord.id !== 10382 && ord.id !== 10219 && ord.id !== 84920 && ord.id !== 85104 && !String(ord.orderNumber).includes("84920") && !String(ord.orderNumber).includes("85104")) {
              map[p] = map[p] || [];
              map[p].push(ord);
            }
          });
        }
        if (Object.keys(map).length > 0) {
          localStorage.setItem("homefast_orders_by_phone", JSON.stringify(map));
          return map;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return {};
  });

  // Current logged in mobile number
  const currentPhone = getCleanPhone(user?.phone);

  // Active user's orders list (strictly unique per mobile number; starts from 0 for any new number)
  const userOrders = useMemo(() => {
    if (!currentPhone) return [];
    return allOrdersByPhone[currentPhone] || [];
  }, [currentPhone, allOrdersByPhone]);

  // Tracks order IDs for which the delivered toast was already displayed to avoid repeated toasts
  const notifiedDeliveredOrdersRef = useRef(new Set());

  const handleMarkDelivered = (orderId, newStatus = "Delivered") => {
    const cleanId = String(orderId || "").replace(/^hf-?/i, "");
    setAllOrdersByPhone((prevMap) => {
      const updatedMap = {};
      Object.entries(prevMap).forEach(([phoneKey, ordList]) => {
        updatedMap[phoneKey] = ordList.map((ord) => {
          if (ord.id === orderId || ord.orderNumber === orderId || String(ord.id).replace(/^hf-?/i, '') === cleanId) {
            const isDelivered = (newStatus || "").toLowerCase().includes("delivered");
            return {
              ...ord,
              status: newStatus,
              ...(isDelivered ? {
                deliveredAt: ord.deliveredAt || Date.now(),
                deliveryDurationMins: Math.max(12, Math.round((Date.now() - (ord.placedAt || Date.now())) / 60000)) || 45,
              } : {}),
            };
          }
          return ord;
        });
      });
      try {
        localStorage.setItem("homefast_orders_by_phone", JSON.stringify(updatedMap));
        if (currentPhone && updatedMap[currentPhone]) {
          localStorage.setItem("homefast_orders_" + currentPhone, JSON.stringify(updatedMap[currentPhone]));
        }
      } catch (e) {
        console.error(e);
      }
      return updatedMap;
    });
    setOrder((prev) => {
      if (!prev) return prev;
      if (prev.id === orderId || prev.orderNumber === orderId || String(prev.id).replace(/^hf-?/i, '') === cleanId) {
        return { ...prev, status: newStatus };
      }
      return prev;
    });

    // Show toast message ONLY ONCE when an order transitions to Delivered
    const isDelivered = (newStatus || "").toLowerCase().includes("delivered");
    if (isDelivered && cleanId && !notifiedDeliveredOrdersRef.current.has(cleanId)) {
      notifiedDeliveredOrdersRef.current.add(cleanId);
      setToastMessage("Order delivered! Successfully moved to Delivered section.");
      setTimeout(() => setToastMessage(null), 3500);
    }
  };

  // Sync all user orders with real-time status updates from Store Owner (server/db.json)
  useEffect(() => {
    if (!currentPhone) return;
    const syncWithBackend = () => {
      const token = localStorage.getItem("homefast_token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      fetch(`/api/orders?phone=${encodeURIComponent(currentPhone)}`, { headers })
        .then((r) => (r.ok ? r.json() : []))
        .then((serverOrders) => {
          if (!Array.isArray(serverOrders) || serverOrders.length === 0) return;
          setAllOrdersByPhone((prevMap) => {
            const list = prevMap[currentPhone];
            if (!list || list.length === 0) return prevMap;
            let changed = false;
            const updatedList = list.map((localOrd) => {
              const serverOrd = serverOrders.find(
                (so) =>
                  String(so.id) === String(localOrd.id) ||
                  String(so.orderNumber) === String(localOrd.orderNumber) ||
                  String(so.id).replace(/^hf-?/i, '') === String(localOrd.id).replace(/^hf-?/i, '')
              );
              if (serverOrd && serverOrd.status && serverOrd.status !== localOrd.status) {
                changed = true;
                const isDelivered = (serverOrd.status || "").toLowerCase().includes("delivered");
                return {
                  ...localOrd,
                  status: serverOrd.status,
                  ...(isDelivered
                    ? {
                        deliveredAt: serverOrd.deliveredAt || localOrd.deliveredAt || Date.now(),
                        deliveryDurationMins: localOrd.deliveryDurationMins || Math.max(12, Math.round((Date.now() - (localOrd.placedAt || Date.now())) / 60000)) || 45,
                      }
                    : {}),
                };
              }
              return localOrd;
            });
            if (!changed) return prevMap;
            const newMap = { ...prevMap, [currentPhone]: updatedList };
            try {
              localStorage.setItem("homefast_orders_by_phone", JSON.stringify(newMap));
              localStorage.setItem("homefast_orders_" + currentPhone, JSON.stringify(updatedList));
            } catch (e) {}
            return newMap;
          });
        })
        .catch(() => {});
    };
    syncWithBackend();
    const interval = setInterval(syncWithBackend, 2500);
    return () => clearInterval(interval);
  }, [currentPhone]);
  const [toastMessage, setToastMessage] = useState(null);

  const handleReorder = (ord) => {
    setCart((prev) => {
      const nextCart = { ...prev };
      ord.items.forEach((it) => {
        nextCart[it.id] = (nextCart[it.id] || 0) + (it.qty || 1);
      });
      return nextCart;
    });
    setToastMessage(`Added ${ord.items.length} item(s) from Order #${ord.orderNumber || ord.id} to cart!`);
    setTimeout(() => setToastMessage(null), 3500);
    setCartOpen(true);
  };

  const handleSaveAddress = (newAddr) => {
    setSavedAddresses((prev) => {
      const updated = [newAddr, ...prev.filter((a) => a.id !== newAddr.id)];
      localStorage.setItem("homefast_saved_addresses", JSON.stringify(updated));
      return updated;
    });
  };

  const handleSelectAddress = (addr) => {
    setActiveAddress(addr);
    localStorage.setItem("homefast_active_address", JSON.stringify(addr));
  };

  const handleDeleteAddress = (id) => {
    setSavedAddresses((prev) => {
      const updated = prev.filter((a) => a.id !== id);
      localStorage.setItem("homefast_saved_addresses", JSON.stringify(updated));
      return updated;
    });
    setActiveAddress((prev) => {
      if (prev && prev.id === id) {
        localStorage.removeItem("homefast_active_address");
        return null;
      }
      return prev;
    });
  };

  const handleChange = (product, newQty) => {
    setCart((prev) => {
      const next = { ...prev };
      if (newQty <= 0) delete next[product.id];
      else next[product.id] = newQty;
      return next;
    });
  };

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const subtotal = useMemo(
    () => Object.entries(cart).reduce((sum, [id, q]) => {
      const p = PRODUCTS.find((x) => x.id === id);
      return sum + (p ? p.price * q : 0);
    }, 0),
    [cart]
  );

  const isSearching = query.trim().length > 0;

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const searchTerms = q.split(/\s+/).filter(Boolean);

    // 1. Strict Product Name matches (e.g. "hammer", "drill", "claw hammer", "bathtub", "sink", "tape")
    const nameMatches = PRODUCTS.filter((p) => {
      const name = (p.name || "").toLowerCase();
      return searchTerms.every((term) => name.includes(term));
    });

    if (nameMatches.length > 0) {
      // Sort exact matches or starts-with to the top
      return nameMatches.sort((a, b) => {
        const aName = a.name.toLowerCase();
        const bName = b.name.toLowerCase();
        const aExact = aName === q || aName.startsWith(q);
        const bExact = bName === q || bName.startsWith(q);
        if (aExact && !bExact) return -1;
        if (!aExact && bExact) return 1;
        return a.name.length - b.name.length;
      });
    }

    // 2. Brand + Name matches (e.g. "Stanley", "Taparia", "Bosch", "Kohler", "Jaquar")
    const brandMatches = PRODUCTS.filter((p) => {
      const brandAndName = `${p.brand || ""} ${p.name || ""}`.toLowerCase();
      return searchTerms.every((term) => brandAndName.includes(term));
    });

    if (brandMatches.length > 0) {
      return brandMatches;
    }

    // 3. Category or Tag fallback (e.g. "hardware", "sanitaryware", "plywood")
    const catMatches = PRODUCTS.filter((p) => {
      const cat = (p.cat || "").toLowerCase();
      const tag = (p.tag || "").toLowerCase();
      return searchTerms.every((term) => cat.includes(term) || tag.includes(term));
    });

    return catMatches;
  }, [query]);

  const filtered = useMemo(() => {
    return PRODUCTS.filter((p) => {
      const matchCat = activeCat === "all" || p.cat === activeCat;
      return matchCat;
    });
  }, [activeCat]);

  const grouped = useMemo(() => {
    const g = {};
    filtered.forEach((p) => {
      g[p.cat] = g[p.cat] || [];
      g[p.cat].push(p);
    });
    return g;
  }, [filtered]);

  const placeOrder = ({ address, phone, payment, itemsTotal: ordItemsTotal, deliveryCharge: ordDelivery, total: ordTotal }) => {
    const items = Object.entries(cart).map(([id, qty]) => {
      const p = PRODUCTS.find((x) => x.id === id);
      return {
        id,
        name: p ? p.name : "Product",
        brand: p?.brand || "",
        unit: p?.unit || "",
        price: p ? p.price : 0,
        image: p?.image || "",
        cat: p?.cat || "hardware",
        qty,
      };
    });

    const targetPhone = getCleanPhone(user?.phone || phone);
    const existingOrders = targetPhone && allOrdersByPhone[targetPhone] ? allOrdersByPhone[targetPhone] : [];
    const orderSeq = existingOrders.length + 1; // Starts from 1 for first time order, counts on each order
    const orderNum = "HF-" + orderCounter;

    const has59 = items.some((it) => (it.price || 0) < 1000);
    const has1Day = items.some((it) => (it.price || 0) >= 1000);
    const deliveryTier = has59 && has1Day ? "split" : has1Day ? "1day" : "59min";

    const newOrder = {
      id: orderCounter,
      orderNumber: orderNum,
      orderSeq, // 1st order -> 1, 2nd order -> 2, etc.
      phone: targetPhone,
      userPhone: targetPhone,
      userName: user?.name || "Customer",
      items,
      itemsTotal: ordItemsTotal || subtotal,
      deliveryCharge: ordDelivery !== undefined ? ordDelivery : (subtotal >= 499 ? 0 : 35),
      total: ordTotal !== undefined ? ordTotal : (subtotal + (subtotal >= 499 ? 0 : 35)),
      address,
      payment,
      deliveryTier,
      placedAt: Date.now(),
      eta: deliveryTier === "1day" ? Date.now() + 24 * 60 * 60 * 1000 : Date.now() + 59 * 60 * 1000,
      status: "Order Placed",
      deliveryDurationMins: deliveryTier === "1day" ? 1440 : 59,
    };

    setOrder(newOrder);

    const updatedForPhone = [newOrder, ...existingOrders];
    const updatedMap = {
      ...allOrdersByPhone,
      [targetPhone]: updatedForPhone,
    };

    setAllOrdersByPhone(updatedMap);
    try {
      localStorage.setItem("homefast_orders_by_phone", JSON.stringify(updatedMap));
      if (targetPhone) {
        localStorage.setItem("homefast_orders_" + targetPhone, JSON.stringify(updatedForPhone));
      }
      const allCombined = Object.values(updatedMap).flat();
      localStorage.setItem("homefast_orders_history", JSON.stringify(allCombined));
    } catch (e) {
      console.error("Failed to save orders:", e);
    }

    // Persist order & customer data to Backend Database (server/db.json) for Store Owner's Portal
    try {
      const token = localStorage.getItem("homefast_token");
      const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      };
      fetch("/api/orders", {
        method: "POST",
        headers,
        body: JSON.stringify(newOrder),
      })
        .then((res) => res.json())
        .then((data) => {
          console.log("Order saved to database & dispatched to Owner Portal:", data);
        })
        .catch((err) => {
          console.warn("Backend order sync failed (fallback to localStorage):", err);
        });
    } catch (netErr) {
      console.warn("Error posting order to server:", netErr);
    }

    setOrderCounter((c) => c + 1);
    setCart({});
    setView("track");
  };

  return (
    <div
      className={`homefast-mobile-frame ${isPhoneMode ? "phone-view-mode" : ""}`}
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        width: "100%",
        maxWidth: isPhoneMode ? 440 : 1240,
        margin: "0 auto",
        background: BRAND.paper,
        position: "relative",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        overflowX: "hidden",
        boxSizing: "border-box",
        WebkitFontSmoothing: "antialiased",
        boxShadow: isPhoneMode ? "0 0 40px rgba(0,0,0,0.15)" : "none",
        transition: "max-width 0.3s ease",
      }}
    >
      <div className="view-mode-toggle-bar">
        <span>🌐 HomeFast Official Website</span>
        <div style={{ display: "flex", gap: 6 }}>
          <button
            type="button"
            className={`view-mode-btn ${!isPhoneMode ? "active" : ""}`}
            onClick={() => setIsPhoneMode(false)}
          >
            🖥️ Full Website View
          </button>
          <button
            type="button"
            className={`view-mode-btn ${isPhoneMode ? "active" : ""}`}
            onClick={() => setIsPhoneMode(true)}
          >
            📱 Mobile App View
          </button>
        </div>
      </div>
      {view === "home" && (
        <>
          <TopBar activeAddress={activeAddress} onOpenAddress={() => setAddressModalOpen(true)} cartCount={cartCount} onCartClick={() => setCartOpen(true)} query={query} setQuery={setQuery} view={view} setView={setView} ordersCount={userOrders.length} user={user} onOpenLogin={() => setLoginModalOpen(true)} onOpenAccount={() => setAccountDrawerOpen(true)} />
          <div style={{ flex: 1, paddingBottom: "calc(80px + env(safe-area-inset-bottom, 0px))" }}>
            {isSearching ? (
              /* SEARCH VIEW: ONLY the matching product(s) are shown; NO ads, NO category strip, NO tier tabs, NO other sections */
              <div style={{ padding: "4px 0 20px" }}>
                <div
                  style={{
                    padding: "10px 16px 12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderBottom: "1px solid #E5E7EB",
                    background: BRAND.white,
                    marginBottom: 12,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 14.5, fontWeight: 800, color: BRAND.charcoal, display: "flex", alignItems: "center", gap: 6 }}>
                      <span>Search results for "{query.trim()}"</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: "#6B7280", marginTop: 2 }}>
                      {searchResults.length} {searchResults.length === 1 ? "product found" : "products found"}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      background: "#F3F4F6",
                      border: "1px solid #D1D5DB",
                      borderRadius: 8,
                      padding: "5px 10px",
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: BRAND.charcoal,
                      cursor: "pointer",
                    }}
                  >
                    <X size={13} />
                    <span>Clear Search</span>
                  </button>
                </div>

                {searchResults.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "60px 20px", color: "#6B7280" }}>
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: "50%",
                        background: "#F3F4F6",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: 12,
                      }}
                    >
                      <Search size={26} color="#9CA3AF" />
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 16, color: BRAND.charcoal }}>
                      No products found matching "{query.trim()}"
                    </div>
                    <div style={{ fontSize: 12.5, color: "#6B7280", marginTop: 6, maxWidth: 280, margin: "6px auto 16px" }}>
                      Try checking the spelling or search for drill, hammer, faucet, plywood, basin, sink, etc.
                    </div>
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      style={{
                        background: BRAND.charcoal,
                        color: BRAND.white,
                        border: "none",
                        padding: "8px 18px",
                        borderRadius: 10,
                        fontWeight: 700,
                        fontSize: 13,
                        cursor: "pointer",
                      }}
                    >
                      View All Products
                    </button>
                  </div>
                ) : searchResults.length === 1 ? (
                  <div style={{ padding: "0 16px 24px", display: "flex", justifyContent: "center" }}>
                    <div style={{ width: "100%", maxWidth: 360 }}>
                      <div
                        style={{
                          marginBottom: 8,
                          fontSize: 11.5,
                          fontWeight: 800,
                          color: "#0C831F",
                          display: "flex",
                          alignItems: "center",
                          gap: 5,
                        }}
                      >
                        <Check size={14} color="#0C831F" />
                        <span>Exact product match</span>
                      </div>
                      <ProductCard
                        key={searchResults[0].id}
                        product={searchResults[0]}
                        qty={cart[searchResults[0].id] || 0}
                        onChange={handleChange}
                        onSelectProduct={setSelectedProduct}
                        onShareProduct={handleShareProduct}
                      />
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: isPhoneMode ? "repeat(2, minmax(0, 1fr))" : "repeat(auto-fill, minmax(240px, 1fr))",
                      gap: 12,
                      padding: "0 16px 20px",
                    }}
                  >
                    {searchResults.map((p) => (
                      <ProductCard
                        key={p.id}
                        product={p}
                        qty={cart[p.id] || 0}
                        onChange={handleChange}
                        onSelectProduct={setSelectedProduct}
                        onShareProduct={handleShareProduct}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* REGULAR STORE: Ads Banner, Category Strip, Login Prompt, Delivery Tier Tabs, 59-Min Zone & 1-Day Store */
              <>
                {/* 1. TOP HERO: Continuous Horizontal Ads Banner Runner (Always visible immediately above the fold) */}
                <DeliveryBanner
                  activeTier={activeDeliveryTier}
                  onSelectTier={(tier) => setActiveDeliveryTier(tier)}
                  onSelectProduct={setSelectedProduct}
                  onExplore={() => {
                    setActiveDeliveryTier("all");
                    setActiveCat("all");
                    const target = document.getElementById("products-catalog-section");
                    if (target) {
                      target.scrollIntoView({ behavior: "smooth", block: "start" });
                    } else {
                      window.scrollTo({ top: 380, behavior: "smooth" });
                    }
                  }}
                />

                {/* 2. Category Quick Filters Strip */}
                <CategoryStrip active={activeCat} setActive={setActiveCat} />

                {/* 3. Login Benefit Prompt */}
                {!user && (
                  <div
                    onClick={() => setLoginModalOpen(true)}
                    style={{
                      margin: "0 16px 12px",
                      background: "linear-gradient(135deg, #1B1F23 0%, #2A3037 100%)",
                      borderRadius: 14,
                      padding: "12px 14px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      cursor: "pointer",
                      boxShadow: "0 4px 14px rgba(0,0,0,0.12)",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 10,
                          background: BRAND.amber,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <User size={18} color={BRAND.charcoal} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 13.5, color: BRAND.white }}>
                          Log in for the Best Experience ⚡
                        </div>
                        <div style={{ fontSize: 11, color: "#AEB3B8", marginTop: 1 }}>
                          Enter mobile number to view past orders & saved Jaipur addresses
                        </div>
                      </div>
                    </div>
                    <div
                      style={{
                        background: "#0C831F",
                        color: BRAND.white,
                        fontWeight: 800,
                        fontSize: 12,
                        padding: "6px 12px",
                        borderRadius: 8,
                        display: "flex",
                        alignItems: "center",
                        gap: 3,
                        flexShrink: 0,
                      }}
                    >
                      <span>Login</span>
                      <ChevronRight size={14} />
                    </div>
                  </div>
                )}

                {/* 4. Delivery Tier Tabs (59-Min / 1-Day / All) */}
                <DeliveryTierTabs
                  activeTier={activeDeliveryTier}
                  onSelectTier={(tier) => setActiveDeliveryTier(tier)}
                  count59Min={count59Min}
                  count1Day={count1Day}
                  totalCount={PRODUCTS.length}
                />

            {/* Catalog Anchor for Explore Button Smooth Scroll */}
            <div id="products-catalog-section" style={{ scrollMarginTop: 110 }} />

            {/* Empty Category State */}
            {filtered.length === 0 && (
              <div style={{ textAlign: "center", padding: "60px 20px", color: "#9A9890" }}>
                <Search size={32} style={{ marginBottom: 10, opacity: 0.5 }} />
                <div style={{ fontWeight: 600 }}>No products in this category</div>
                <div style={{ fontSize: 12.5, marginTop: 4 }}>Try selecting a different category above.</div>
              </div>
            )}

            {/* SECTION 1: ⚡ 59-MINUTE INSTANT DELIVERY ZONE (< ₹1,000) */}
            {(activeDeliveryTier === "all" || activeDeliveryTier === "59min") && (() => {
              const items59 = filtered.filter((p) => p.price < 1000);
              if (items59.length === 0) return null;

              // Group items59 by cat
              const grouped59 = {};
              items59.forEach((p) => {
                grouped59[p.cat] = grouped59[p.cat] || [];
                grouped59[p.cat].push(p);
              });

              return (
                <div style={{ marginBottom: 20 }}>
                  {/* 59-Min Section Header */}
                  <div
                    style={{
                      margin: "4px 16px 12px",
                      padding: "11px 14px",
                      borderRadius: 14,
                      background: "linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)",
                      border: "1.5px solid #86EFAC",
                      boxShadow: "0 2px 8px rgba(12,131,31,0.08)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      overflow: "hidden",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 9,
                          background: "#0C831F",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Zap size={18} color="#FFFFFF" fill="#FFFFFF" />
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontWeight: 800, fontSize: 13, color: "#0F5122", display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap" }}>
                          <span>⚡ 59-Minute Instant Delivery</span>
                          <span style={{ fontSize: 10, background: "#0C831F", color: "#FFFFFF", padding: "1px 5px", borderRadius: 4, fontWeight: 800 }}>
                            EXPRESS
                          </span>
                        </div>
                        <div style={{ fontSize: 11, color: "#166534", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          Small price fittings &amp; daily hardware (&lt; ₹1,000)
                        </div>
                      </div>
                    </div>
                    {activeDeliveryTier === "all" && (
                      <button
                        type="button"
                        onClick={() => setActiveDeliveryTier("59min")}
                        style={{
                          background: "#0C831F",
                          color: BRAND.white,
                          border: "none",
                          padding: "6px 10px",
                          borderRadius: 8,
                          fontSize: 11,
                          fontWeight: 800,
                          cursor: "pointer",
                          flexShrink: 0,
                        }}
                      >
                        All 22 →
                      </button>
                    )}
                  </div>

                  {/* Render items59 */}
                  {Object.entries(grouped59).map(([cat, catItems]) => (
                    <div key={"59_" + cat}>
                      <SectionHeading>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#0C831F" }} />
                          {CATEGORY_META[cat].label} • 59-Min Quick ({catItems.length})
                        </span>
                      </SectionHeading>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: isPhoneMode ? "repeat(2, minmax(0, 1fr))" : "repeat(auto-fill, minmax(240px, 1fr))",
                          gap: 12,
                          padding: "0 16px 16px",
                        }}
                      >
                        {catItems.map((p) => (
                          <ProductCard key={p.id} product={p} qty={cart[p.id] || 0} onChange={handleChange} onSelectProduct={setSelectedProduct} onShareProduct={handleShareProduct} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* SECTION 2: 🚚 1-DAY NEXT-DAY SUPER STORE (₹1,000+) */}
            {(activeDeliveryTier === "all" || activeDeliveryTier === "1day") && (() => {
              const items1Day = filtered.filter((p) => p.price >= 1000);
              if (items1Day.length === 0) return null;

              // Group items1Day by cat
              const grouped1Day = {};
              items1Day.forEach((p) => {
                grouped1Day[p.cat] = grouped1Day[p.cat] || [];
                grouped1Day[p.cat].push(p);
              });

              return (
                <div style={{ marginBottom: 20 }}>
                  {/* 1-Day Section Header */}
                  <div
                    style={{
                      margin: "6px 16px 12px",
                      padding: "11px 14px",
                      borderRadius: 14,
                      background: "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)",
                      border: "1.5px solid #93C5FD",
                      boxShadow: "0 2px 8px rgba(29,78,216,0.08)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      overflow: "hidden",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 9,
                          background: "#1D4ED8",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Truck size={18} color="#FFFFFF" />
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontWeight: 800, fontSize: 13, color: "#1E3A8A", display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap" }}>
                          <span>🚚 1-Day Next-Day Store</span>
                          <span style={{ fontSize: 10, background: "#1D4ED8", color: "#FFFFFF", padding: "1px 5px", borderRadius: 4, fontWeight: 800 }}>
                            HEAVY
                          </span>
                        </div>
                        <div style={{ fontSize: 11, color: "#1E40AF", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          Plywood sheets, bathtubs, commodes &amp; drills (₹1,000+)
                        </div>
                      </div>
                    </div>
                    {activeDeliveryTier === "all" && (
                      <button
                        type="button"
                        onClick={() => setActiveDeliveryTier("1day")}
                        style={{
                          background: "#1D4ED8",
                          color: BRAND.white,
                          border: "none",
                          padding: "6px 10px",
                          borderRadius: 8,
                          fontSize: 11,
                          fontWeight: 800,
                          cursor: "pointer",
                          flexShrink: 0,
                        }}
                      >
                        All 14 →
                      </button>
                    )}
                  </div>

                  {/* Render items1Day */}
                  {Object.entries(grouped1Day).map(([cat, catItems]) => (
                    <div key={"1d_" + cat}>
                      <SectionHeading>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#1D4ED8" }} />
                          {CATEGORY_META[cat].label} • 1-Day Heavy ({catItems.length})
                        </span>
                      </SectionHeading>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: isPhoneMode ? "repeat(2, minmax(0, 1fr))" : "repeat(auto-fill, minmax(240px, 1fr))",
                          gap: 12,
                          padding: "0 16px 16px",
                        }}
                      >
                        {catItems.map((p) => (
                          <ProductCard key={p.id} product={p} qty={cart[p.id] || 0} onChange={handleChange} onSelectProduct={setSelectedProduct} onShareProduct={handleShareProduct} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
              </>
            )}
            <div style={{ height: 8 }} />
          </div>
          {cartCount > 0 && !cartOpen && (
            <div style={{ position: "fixed", bottom: "calc(64px + env(safe-area-inset-bottom, 0px))", left: "50%", transform: "translateX(-50%)", width: "calc(100% - 24px)", maxWidth: isPhoneMode ? 416 : 800, zIndex: 45, padding: 0 }}>
              <button
                onClick={() => setCartOpen(true)}
                style={{
                  width: "100%",
                  padding: "13px 16px",
                  borderRadius: 11,
                  border: "none",
                  background: BRAND.charcoal,
                  color: BRAND.white,
                  fontWeight: 700,
                  fontSize: 13.5,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <ShoppingCart size={16} /> {cartCount} item{cartCount > 1 ? "s" : ""}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  {currency(subtotal)} <ChevronRight size={16} />
                </span>
              </button>
            </div>
          )}
        </>
      )}

      {view === "login" && (
        <div style={{ flex: 1 }}>
          <LoginPageView
            user={user}
            onLoginSuccess={(loggedUser) => {
              setUser(loggedUser);
              setToastMessage(`Welcome, ${loggedUser.name}! Logged in successfully ⚡`);
              setTimeout(() => setToastMessage(null), 3500);
              setView("home");
            }}
            onLogout={handleLogout}
            onBack={() => setView("home")}
            onViewOrders={() => setView("orders")}
            onOpenAddress={() => setAddressModalOpen(true)}
          />
        </div>
      )}

      {view === "orders" && (
        <div style={{ flex: 1, paddingBottom: "calc(84px + env(safe-area-inset-bottom, 0px))" }}>
          <PastOrdersView
            orders={userOrders}
            user={user}
            onOpenLogin={() => setLoginModalOpen(true)}
            products={PRODUCTS}
            onBack={() => setView("home")}
            onReorder={handleReorder}
            onTrackOrder={(ord) => {
              setOrder(ord);
              setView("track");
            }}
            onOpenDeliveryFeedback={(ord, r = 0) => { setDeliveryFeedbackOrder(ord); setDeliveryFeedbackInitialRating(r); }}
            onOpenProductReview={(prod) => setReviewProduct(prod)}
          />
        </div>
      )}

      {view === "checkout" && (
        <div style={{ flex: 1, paddingBottom: "calc(84px + env(safe-area-inset-bottom, 0px))" }}>
          <CheckoutView
            activeAddress={activeAddress}
            onOpenAddress={() => setAddressModalOpen(true)}
            cart={cart}
            products={PRODUCTS}
            subtotal={subtotal}
            onBack={() => setView("home")}
            onPlaceOrder={placeOrder}
            user={user}
            onOpenLogin={() => setLoginModalOpen(true)}
          />
        </div>
      )}

      {view === "track" && order && (
        <div style={{ flex: 1, paddingBottom: "calc(84px + env(safe-area-inset-bottom, 0px))" }}>
          <TrackOrderView
            order={order}
            onBack={() => setView("home")}
            onNewOrder={() => setView("home")}
            onViewOrders={() => setView("orders")}
            onAutoDelivered={handleMarkDelivered}
            onOpenDeliveryFeedback={(ord, r = 0) => { setDeliveryFeedbackOrder(ord); setDeliveryFeedbackInitialRating(r); }}
            onOpenProductReview={(prod) => setReviewProduct(prod)}
          />
        </div>
      )}

      {/* Global Slide-In Cart Drawer (Accessible from Home, Orders, Checkout & Track) */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        products={PRODUCTS}
        onChange={handleChange}
        subtotal={subtotal}
        activeAddress={activeAddress}
        user={user}
        onOpenLogin={() => setLoginModalOpen(true)}
        onBrowseStore={() => {
          setCartOpen(false);
          setView("home");
        }}
        onViewOrders={() => {
          setCartOpen(false);
          setView("orders");
        }}
        onCheckout={() => {
          setCartOpen(false);
          setView("checkout");
        }}
      />

      {/* Blinkit Google Maps Address Modal */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        qty={selectedProduct ? cart[selectedProduct.id] || 0 : 0}
        onChange={handleChange}
        onShareProduct={handleShareProduct}
        onOpenProductReview={(prod) => setReviewProduct(prod)}
        productReviews={selectedProduct ? (productReviewsMap[selectedProduct.id] || getProductReviews(selectedProduct.id)) : []}
      />
      <DeliveryFeedbackModal
        isOpen={!!deliveryFeedbackOrder}
        onClose={() => { setDeliveryFeedbackOrder(null); setDeliveryFeedbackInitialRating(0); }}
        order={deliveryFeedbackOrder}
        initialRating={deliveryFeedbackInitialRating}
        onSubmitFeedback={handleSaveDeliveryFeedback}
      />
      <ProductReviewModal
        isOpen={!!reviewProduct}
        onClose={() => setReviewProduct(null)}
        product={reviewProduct}
        user={user}
        onSubmitReview={handleSaveProductReview}
      />
      <ShareProductModal
        product={sharingProduct}
        isOpen={!!sharingProduct}
        onClose={() => setSharingProduct(null)}
      />
      <AddressModal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        activeAddress={activeAddress}
        onSelectAddress={handleSelectAddress}
        savedAddresses={savedAddresses}
        onSaveAddress={handleSaveAddress}
        onDeleteAddress={handleDeleteAddress}
      />

      {/* Blinkit-Style Mobile Login Modal & Account Drawer */}
      <BlinkitLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        user={user}
        onLoginSuccess={(loggedUser) => {
          setUser(loggedUser);
          setToastMessage(`Welcome, ${loggedUser.name}! Logged in successfully ⚡`);
          setTimeout(() => setToastMessage(null), 3500);
        }}
      />
      <AccountDrawer
        isOpen={accountDrawerOpen}
        onClose={() => setAccountDrawerOpen(false)}
        user={user}
        ordersCount={userOrders.length}
        onLogout={handleLogout}
        onViewOrders={() => setView("orders")}
        onOpenAddress={() => setAddressModalOpen(true)}
      />


      {/* Fixed Mobile-First Bottom Navigation Bar with Safe Area */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: "100%",
          maxWidth: isPhoneMode ? 440 : 1240,
          zIndex: 50,
          background: BRAND.white,
          borderTop: "1px solid #EAE8E0",
          boxShadow: "0 -3px 14px rgba(0,0,0,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-around",
          padding: "7px 0 calc(7px + env(safe-area-inset-bottom, 0px))",
        }}
      >
        <button
          onClick={() => {
            setCartOpen(false);
            setView("home");
          }}
          style={{
            background: "none",
            border: "none",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 3,
            cursor: "pointer",
            flex: 1,
            color: view === "home" ? BRAND.charcoal : "#8C9096",
          }}
        >
          <Hammer size={20} color={view === "home" ? BRAND.amberDark : "#8C9096"} />
          <span style={{ fontSize: 11, fontWeight: view === "home" ? 800 : 600 }}>Store</span>
        </button>

        <button
          onClick={() => {
            setCartOpen(false);
            if (!user) {
              setLoginModalOpen(true);
            } else {
              setView("orders");
            }
          }}
          style={{
            position: "relative",
            background: "none",
            border: "none",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 3,
            cursor: "pointer",
            flex: 1,
            color: view === "orders" ? BRAND.charcoal : "#8C9096",
          }}
        >
          <Package size={20} color={view === "orders" ? BRAND.amberDark : "#8C9096"} />
          <span style={{ fontSize: 11, fontWeight: view === "orders" ? 800 : 600 }}>Orders</span>
          {userOrders.length > 0 && (
            <span
              style={{
                position: "absolute",
                top: -2,
                right: "30%",
                background: BRAND.amber,
                color: BRAND.charcoal,
                borderRadius: 999,
                fontSize: 9.5,
                fontWeight: 800,
                minWidth: 16,
                height: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 3px",
              }}
            >
              {userOrders.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setCartOpen(true)}
          style={{
            position: "relative",
            background: "none",
            border: "none",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 3,
            cursor: "pointer",
            flex: 1,
            color: cartCount > 0 ? BRAND.charcoal : "#8C9096",
          }}
        >
          <ShoppingCart size={20} color={cartCount > 0 ? BRAND.amberDark : "#8C9096"} />
          <span style={{ fontSize: 11, fontWeight: cartCount > 0 ? 800 : 600 }}>Cart</span>
          {cartCount > 0 && (
            <span
              style={{
                position: "absolute",
                top: -2,
                right: "30%",
                background: BRAND.danger,
                color: BRAND.white,
                borderRadius: 999,
                fontSize: 9.5,
                fontWeight: 800,
                minWidth: 16,
                height: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 3px",
              }}
            >
              {cartCount}
            </span>
          )}
        </button>
      </div>

      {/* Floating Reorder Toast */}
      {toastMessage && (
        <div
          style={{
            position: "fixed",
            bottom: 24,
            left: "50%",
            transform: "translateX(-50%)",
            background: BRAND.charcoal,
            color: BRAND.white,
            padding: "10px 18px",
            borderRadius: 12,
            boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
            zIndex: 100000,
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13,
            fontWeight: 700,
            border: "1px solid rgba(255,255,255,0.15)",
          }}
        >
          <CheckCircle2 size={16} color={BRAND.amber} />
          {toastMessage}
        </div>
      )}
    </div>
  );
}
