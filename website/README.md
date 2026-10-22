# ⚡ HomeFast — Multi-Device Responsive eCommerce Website

> Jaipur's premier 59-minute instant delivery website for Hardware, Tools, Sanitaryware, Plumbing, Plywood, and Asian Paints.

---

## 📱 Designed for Any Device
Unlike the mobile-only chassis view which was restricted to a 440px phone frame on wide monitors, this website is built from the ground up to provide a **world-class, responsive experience on every device screen**:

| Screen / Device | Layout Experience |
| :--- | :--- |
| **Desktop Monitors (1440px+)** | Expansive widescreen view (1360px container), sticky top mega header with frosted glass, 4-column product grid, sticky left category/brand/price filter sidebar, slide-over cart drawer, and interactive Leaflet map. |
| **Laptops (1024px - 1366px)** | 3-4 column grid, horizontal category navigation pills, fast search with instant dropdown suggestions. |
| **Tablets / iPads (768px - 1024px)** | Responsive touch layout, slide-out filter drawer, 3-column product grid. |
| **Smartphones / Mobile (< 768px)** | Native app-like mobile experience with sticky bottom navigation bar, floating cart total bar, 2-column touch-friendly product cards, and full-screen bottom sheets. |

---

## ✨ Key Features

1. **⚡ 59-Minute Instant Delivery Promise**
   - Active across 9 Jaipur delivery zones (Mansarovar, Vaishali Nagar, Malviya Nagar, Raja Park, C-Scheme, Tonk Road, Jagatpura, Sitapura, Bani Park).
   - Real-time live countdown timer & dispatch hub assignment.

2. **🛍️ Multi-Category Catalog & Real Product Photography**
   - **Hardware & Tools:** DeWalt Cordless Drills, Godrej Mortise Locks, Stanley Claw Hammers, Taparia Screwdrivers, Freemans Tapes, Hettich Soft-Close Slides.
   - **Sanitaryware & Plumbing:** Jaquar Matte Black Mixers, Cera Rain Showers, Hindware Vitreous China Basins, Stop Cocks, Jaquar Health Faucets, Franke Stainless Sinks.
   - **Plywood & Timber:** CenturyPly IS:710 Marine Grade BWP, Greenlam Teak Veneers, Merino High-Gloss Sunmica, Action TESA Block Boards.
   - **Paints & Waterproofing:** Asian Paints TruCare Acrylic Wall Putty, Apex Weatherproof Emulsion, Fevicol Marine Waterproof Adhesive, Master Paint Brushes.
   - **Electricals & Heavy Building:** Karam Safety Helmets, UltraTech OPC 43 Cement.

3. **🔍 Instant Search & Multi-Faceted Filters**
   - Keyword search across names, brands, categories, and technical specifications with live auto-suggestions dropdown.
   - Filter by Category, Popular Brands, Price Ranges (Under ₹500, ₹500 - ₹2,000, ₹2,000+), 59-Min Express only, In-Stock only, and 4.5★+ ratings.
   - Sorting by Most Popular, Price (Low to High / High to Low), Customer Rating, and Delivery Speed.

4. **🛒 Slide-Over Cart & Coupon Engine**
   - Slide-over cart drawer accessible on any screen.
   - Quantity increment/decrement stepper directly on product cards and in cart.
   - Automatic Free Delivery on orders above ₹499.
   - Dynamic Coupon System supporting:
     - `HOMEFAST150`: Flat ₹150 OFF on orders above ₹999.
     - `JAIPURFREE`: 100% Free Express Delivery on orders above ₹299.
     - `BUILDER10`: 10% Instant Discount for contractors on orders above ₹2,499.
   - Transparent bill breakup with 18% GST calculation and delivery partner tip selection.

5. **📦 Streamlined Checkout**
   - 1-Click Jaipur locality presets (Mansarovar, Vaishali Nagar, Malviya Nagar, Raja Park, C-Scheme, Tonk Road) that auto-fill pin codes.
   - Multiple payment methods: Pay on Delivery (Cash / UPI QR on delivery), Instant UPI QR Code, and Credit/Debit Card.
   - Instant order creation that posts directly to the Express backend database (`server/db.json`) so it syncs with the Store Owner Portal!

6. **🏍️ Real-Time Live Order Tracking with Interactive GPS Map**
   - Leaflet.js interactive map centered on Jaipur.
   - Animated motorcycle rider marker moving smoothly along the route from HomeFast Central Hub to the customer's delivery location.
   - Multi-stage visual timeline: Order Placed ➔ Packed at Hub ➔ Rider Dispatched ➔ Delivered.
   - Delivery partner details (Name: Vikram Singh, Vehicle: RJ-14-EA-4521, Verified Partner badge, Call Rider button).
   - Printable / downloadable GST Tax Invoice receipt.

7. **👑 Store Owner Portal Integration**
   - Direct header & footer links to the Store Owner Portal (`/owner-portal/`) for store managers to process orders, manage stock, and view real-time revenue analytics.

---

## 🚀 How to Run the Website

### Option 1: Standalone Server (Port 3002)
From the project root:
```powershell
node website/server.js
```
Then open:
👉 **[http://localhost:3002/](http://localhost:3002/)**

### Option 2: Via Main App Dev Server (Port 3001 / Port 3000)
Run from root:
```powershell
npm run dev
```
Then open:
- Directly via Express backend: **[http://localhost:3001/website/](http://localhost:3001/website/)**
- Or via Vite dev server: **[https://localhost:3000/website/](https://localhost:3000/website/)**
