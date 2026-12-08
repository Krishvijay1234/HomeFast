# HomeFast — Vijayvargiya Brothers Express Delivery App

A full-stack quick-commerce web application built for **Vijayvargiya Brothers** (Gopalpura Bypass, Jaipur), enabling 59-minute express delivery and 1-day scheduled heavy freight for hardware, sanitaryware, and plywood supplies.

## Key Features
- **72+ Product Catalog & Smart Search:** Browse Hardware, Sanitaryware, and Plywood with instant text search and direct voice search.
- **Zomato / Swiggy-Style Location Picker:** Live device GPS detection, interactive map pin-drop with building-level zoom, street/colony reverse geocoding, and required exact flat/house/floor address confirmation.
- **Live Post-Order Delivery Tracking:** Interactive route map from Vijayvargiya Brothers (`Plot 348 A, Sudama Kutir Rd, Gopalpura Bypass, Jaipur`) to the customer's doorstep with real road routing (OSRM), live status stages (`Order Placed` → `Packing` → `Out for Delivery` → `Delivered`), and movement triggered upon Store Owner Portal dispatch.
- **Bilingual AI Shopping Assistant ("Priya"):** Supports English and Hindi text & voice call mode for product discovery, cart additions, store info, and platform help.
- **Account, Wishlist & Customer Care:** Mobile OTP login (JWT), saved addresses, persistent wishlist, order history, and an integrated Customer Care chatbox (9216717131) with automated cancel (within 5 minutes), return, and replacement ticket handling.
- **Checkout & Payments:** Supports UPI, Credit/Debit Cards, Net Banking, Digital Wallets, Pay Later, and Cash on Delivery (COD).
- **Real-Time Store Owner Portal (`/owner-portal/`):** Live order dashboard with audio alerts, order approval/packing/dispatch/delivery controls, inventory tracking, sales analytics, and customer ratings/support request visibility.

## Tech Stack
- **Frontend:** React 18, Vite, Lucide Icons, Leaflet + Google Maps tiles
- **Backend:** Node.js, Express, JWT Authentication, Helmet, Express Rate Limit, CORS
- **Routing & Geocoding:** OSRM, OpenStreetMap Nominatim, BigDataCloud
