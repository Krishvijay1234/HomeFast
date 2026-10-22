import React, { useState, useEffect, useRef } from "react";
import { Zap, Truck, Sparkles, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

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

export default function HorizontalAdsRunner({ products = [], onSelectProduct, onSelectTier, onExplore }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchActive, setTouchActive] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);

  const containerRef = useRef(null);
  const autoPlayTimerRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const touchStartXRef = useRef(null);
  const touchDeltaXRef = useRef(0);
  const isDraggingRef = useRef(false);

  // 5 Curated Ad Pages:
  // Slide 1: HomeFast Official Billboard Ad (BIG, FULL & LIGHT)
  // Slides 2-5: New product arrivals available on the app
  const adPages = [
    {
      id: "ad-homefast",
      type: "brand",
      title: "HomeFast Supplies",
      badge: "OFFICIAL STORE",
      image: "/images/homefast_banner_full.jpg",
      tagline: "⚡ 59-Min Quick & 🚚 1-Day Heavy Construction Supplies",
    },
    {
      id: "ad-bosch-drill",
      type: "product",
      productId: "hw03",
      fallback: {
        id: "hw03",
        name: "Cordless Drill Machine",
        brand: "Bosch Professional GSB",
        price: 3499,
        mrp: 4800,
        image: "/images/cordless_drill.jpg",
        cat: "hardware",
      },
      tag: "NEW ARRIVAL",
      tier: "59min",
      tierLabel: "⚡ 59-Min Delivery",
      tierBg: "#0C831F",
      highlight: "18V Li-ion Heavy Duty Drill & Driver Kit",
      discount: "27% OFF",
      bgGradient: "linear-gradient(135deg, #181C20 0%, #292E34 100%)",
      accentColor: "#FFB627",
    },
    {
      id: "ad-jaquar-faucet",
      type: "product",
      productId: "san03",
      fallback: {
        id: "san03",
        name: "Bathroom Basin Faucet",
        brand: "Jaquar Florentine",
        price: 1450,
        mrp: 1950,
        image: "/images/basin_faucet.jpg",
        cat: "sanitaryware",
      },
      tag: "NEW ARRIVAL",
      tier: "59min",
      tierLabel: "⚡ 59-Min Delivery",
      tierBg: "#0C831F",
      highlight: "Florentine Chrome Finish • Splash-Free Aerator",
      discount: "25% OFF",
      bgGradient: "linear-gradient(135deg, #0E1E2C 0%, #1A344A 100%)",
      accentColor: "#38BDF8",
    },
    {
      id: "ad-marine-plywood",
      type: "product",
      productId: "ply07",
      fallback: {
        id: "ply07",
        name: "Marine Plywood",
        brand: "CenturyPly Club Prime 710",
        price: 2450,
        mrp: 3100,
        image: "/images/marine_plywood.jpg",
        cat: "plywood",
      },
      tag: "NEW ARRIVAL",
      tier: "1day",
      tierLabel: "🚚 1-Day Heavy Delivery",
      tierBg: "#1D4ED8",
      highlight: "IS 710 BWP Grade • 100% Boiling Water Proof",
      discount: "21% OFF",
      bgGradient: "linear-gradient(135deg, #201710 0%, #38291A 100%)",
      accentColor: "#F59E0B",
    },
    {
      id: "ad-rain-shower",
      type: "product",
      productId: "san07",
      fallback: {
        id: "san07",
        name: "Rain Shower Panel",
        brand: "Hindware Multi-Jet",
        price: 8499,
        mrp: 11999,
        image: "/images/shower_panel.jpg",
        cat: "sanitaryware",
      },
      tag: "NEW ARRIVAL",
      tier: "1day",
      tierLabel: "🚚 1-Day Heavy Delivery",
      tierBg: "#1D4ED8",
      highlight: "Multi-Jet Body Massage Tower • Brushed Steel",
      discount: "29% OFF",
      bgGradient: "linear-gradient(135deg, #0C1A2E 0%, #1B2E4A 100%)",
      accentColor: "#818CF8",
    },
  ];

  const totalPages = adPages.length;

  const getProductData = (page) => {
    if (page.type !== "product") return null;
    const found = products.find((p) => p.id === page.productId);
    return found || page.fallback;
  };

  // Continuous auto-sliding horizontally when not touched/paused
  useEffect(() => {
    if (isPaused || touchActive) {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
      return;
    }

    autoPlayTimerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalPages);
    }, 4200);

    return () => {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    };
  }, [isPaused, touchActive, totalPages]);

  // Touch handling - moves continuously until touched
  const handleTouchStart = (e) => {
    setIsPaused(true);
    setTouchActive(true);
    isDraggingRef.current = true;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    touchStartXRef.current = clientX;
    touchDeltaXRef.current = 0;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
  };

  const handleTouchMove = (e) => {
    if (!isDraggingRef.current || touchStartXRef.current === null) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const delta = clientX - touchStartXRef.current;
    touchDeltaXRef.current = delta;
    setDragOffset(delta);
  };

  const handleTouchEnd = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    const delta = touchDeltaXRef.current;
    setDragOffset(0);

    if (delta < -45) {
      setCurrentIndex((prev) => (prev + 1) % totalPages);
    } else if (delta > 45) {
      setCurrentIndex((prev) => (prev - 1 + totalPages) % totalPages);
    }

    touchStartXRef.current = null;
    touchDeltaXRef.current = 0;
    setTouchActive(false);

    // Briefly pause after touch interaction, then smoothly resume continuous motion
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      setIsPaused(false);
    }, 4500);
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    setIsPaused(true);
    setCurrentIndex((prev) => (prev - 1 + totalPages) % totalPages);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => setIsPaused(false), 5000);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setIsPaused(true);
    setCurrentIndex((prev) => (prev + 1) % totalPages);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => setIsPaused(false), 5000);
  };

  const handleExploreClick = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsPaused(true);
    if (onExplore) {
      onExplore();
    } else {
      if (onSelectTier) onSelectTier("all");
      const target = document.getElementById("products-catalog-section");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.scrollTo({ top: 400, behavior: "smooth" });
      }
    }
  };

  const handleAdClick = (page) => {
    setIsPaused(true);
    if (page.type === "product") {
      const prod = getProductData(page);
      if (prod && onSelectProduct) {
        onSelectProduct(prod);
      }
    } else if (page.type === "brand") {
      handleExploreClick();
    }
  };

  return (
    <div
      style={{
        margin: "0 16px 14px",
        borderRadius: 16,
        overflow: "hidden",
        boxShadow: "0 4px 18px rgba(0, 0, 0, 0.08)",
        background: BRAND.white,
        border: "1px solid #E5E7EB",
        userSelect: "none",
        position: "relative",
      }}
    >
      {/* Main Continuous Horizontal Ads Stage (No Top Tabs/Buttons) */}
      <div
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleTouchStart}
        onMouseMove={handleTouchMove}
        onMouseUp={handleTouchEnd}
        onMouseLeave={handleTouchEnd}
        style={{
          position: "relative",
          width: "100%",
          overflow: "hidden",
          cursor: isDraggingRef.current ? "grabbing" : "pointer",
        }}
      >
        {/* Continuous Horizontal Strip */}
        <div
          style={{
            display: "flex",
            width: "100%",
            transform: `translateX(calc(-${currentIndex * 100}% + ${dragOffset}px))`,
            transition: isDraggingRef.current ? "none" : "transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {adPages.map((page) => {
            const isBrand = page.type === "brand";
            const product = !isBrand ? getProductData(page) : null;

            return (
              <div
                key={page.id}
                onClick={() => handleAdClick(page)}
                style={{
                  minWidth: "100%",
                  maxWidth: "100%",
                  boxSizing: "border-box",
                  background: isBrand ? "#FFFFFF" : page.bgGradient,
                  color: isBrand ? BRAND.charcoal : BRAND.white,
                  position: "relative",
                  overflow: "hidden",
                  padding: 0,
                  display: "flex",
                  flexDirection: "column",
                  minHeight: 240,
                  height: 240,
                }}
              >
                {/* SLIDE 1: HOMEFAST AD - BIG, FULL AND VISIBLE */}
                {isBrand && (
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#FFFFFF",
                      overflow: "hidden",
                      cursor: "pointer",
                    }}
                  >
                    {/* Big Crisp Full Billboard Image */}
                    <img
                      src={page.image}
                      alt="HomeFast Supplies - 59 Min Quick Delivery"
                      loading="eager"
                      decoding="async"
                      onError={(e) => {
                        if (!e.currentTarget.dataset.fallbackTried) {
                          e.currentTarget.dataset.fallbackTried = "true";
                          e.currentTarget.src = "/images/homefast_billboard.jpg";
                        }
                      }}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        display: "block",
                      }}
                    />

                    {/* Official Store Top-Left Badge */}
                    <div
                      style={{
                        position: "absolute",
                        top: 10,
                        left: 10,
                        background: "rgba(255, 255, 255, 0.94)",
                        backdropFilter: "blur(6px)",
                        border: "1px solid rgba(0, 0, 0, 0.08)",
                        padding: "4px 10px",
                        borderRadius: 20,
                        fontSize: 10.5,
                        fontWeight: 800,
                        color: BRAND.charcoal,
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
                        zIndex: 4,
                        pointerEvents: "none",
                      }}
                    >
                      <Zap size={12} color="#0C831F" fill="#0C831F" />
                      <span>OFFICIAL STORE</span>
                    </div>

                    {/* Working Explore Button (Down-Side Floating Pill) */}
                    <button
                      type="button"
                      id="homefast-ad-explore-btn"
                      onClick={handleExploreClick}
                      aria-label="Explore HomeFast Products"
                      style={{
                        position: "absolute",
                        bottom: 12,
                        right: 14,
                        zIndex: 5,
                        background: "#0C831F",
                        color: "#FFFFFF",
                        fontWeight: 800,
                        fontSize: 12.5,
                        padding: "7px 16px",
                        borderRadius: 22,
                        border: "2px solid #FFFFFF",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        cursor: "pointer",
                        boxShadow: "0 4px 14px rgba(0, 0, 0, 0.4)",
                        transition: "all 0.15s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "#0A6D19";
                        e.currentTarget.style.transform = "scale(1.05)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "#0C831F";
                        e.currentTarget.style.transform = "scale(1)";
                      }}
                    >
                      <span>Explore</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                )}

                {/* SLIDES 2-5: NEW PRODUCTS ARRIVED ON OUR APP */}
                {!isBrand && product && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 14,
                      height: "100%",
                      padding: "16px 16px",
                      boxSizing: "border-box",
                    }}
                  >
                    {/* Left: Product Info, Badges, Price, CTA */}
                    <div
                      style={{
                        flex: 1,
                        minWidth: 0,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        height: "100%",
                      }}
                    >
                      <div>
                        {/* Header Badges */}
                        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                          <span
                            style={{
                              background: page.accentColor,
                              color: "#111827",
                              fontSize: 9.5,
                              fontWeight: 900,
                              padding: "2px 7px",
                              borderRadius: 5,
                              letterSpacing: "0.3px",
                            }}
                          >
                            {page.tag}
                          </span>
                          <span
                            style={{
                              background: page.tierBg,
                              color: "#FFFFFF",
                              fontSize: 9.5,
                              fontWeight: 800,
                              padding: "2px 7px",
                              borderRadius: 5,
                            }}
                          >
                            {page.tierLabel}
                          </span>
                        </div>

                        {/* Product Title & Brand */}
                        <div
                          style={{
                            fontWeight: 800,
                            fontSize: 15,
                            color: BRAND.white,
                            lineHeight: 1.25,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {product.name}
                        </div>
                        <div
                          style={{
                            fontSize: 11.5,
                            color: "#9CA3AF",
                            marginTop: 2,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {product.brand}
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            color: "#D1D5DB",
                            marginTop: 3,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            opacity: 0.9,
                          }}
                        >
                          {page.highlight}
                        </div>
                      </div>

                      {/* Price & Action Row */}
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
                        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                          <span style={{ fontSize: 17, fontWeight: 900, color: page.accentColor }}>
                            ₹{product.price.toLocaleString("en-IN")}
                          </span>
                          {product.mrp && (
                            <span style={{ fontSize: 11.5, color: "#9CA3AF", textDecoration: "line-through" }}>
                              ₹{product.mrp.toLocaleString("en-IN")}
                            </span>
                          )}
                          <span style={{ fontSize: 10.5, fontWeight: 800, color: "#34D399" }}>
                            {page.discount}
                          </span>
                        </div>

                        <div
                          style={{
                            background: page.accentColor,
                            color: "#111827",
                            padding: "5px 11px",
                            borderRadius: 8,
                            fontSize: 11.5,
                            fontWeight: 800,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
                          }}
                        >
                          <span>View</span>
                          <ArrowRight size={13} />
                        </div>
                      </div>
                    </div>

                    {/* Right: Big Crisp Product Thumbnail */}
                    <div
                      style={{
                        width: 106,
                        height: 106,
                        borderRadius: 14,
                        background: "#FFFFFF",
                        padding: 7,
                        flexShrink: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 4px 14px rgba(0,0,0,0.3)",
                        border: "2px solid rgba(255,255,255,0.18)",
                        position: "relative",
                      }}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                          display: "block",
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Left / Right Chevron Controls */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous ad"
          style={{
            position: "absolute",
            left: 6,
            top: "50%",
            transform: "translateY(-50%)",
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: "rgba(0, 0, 0, 0.45)",
            backdropFilter: "blur(4px)",
            border: "1px solid rgba(255, 255, 255, 0.25)",
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            padding: 0,
            zIndex: 2,
          }}
        >
          <ChevronLeft size={16} />
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next ad"
          style={{
            position: "absolute",
            right: 6,
            top: "50%",
            transform: "translateY(-50%)",
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: "rgba(0, 0, 0, 0.45)",
            backdropFilter: "blur(4px)",
            border: "1px solid rgba(255, 255, 255, 0.25)",
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            padding: 0,
            zIndex: 2,
          }}
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Bottom Pagination Dots */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          padding: "7px 12px",
          background: "#FAFAFA",
          borderTop: "1px solid #F3F4F6",
        }}
      >
        {adPages.map((_, dotIdx) => {
          const isActive = dotIdx === currentIndex;
          return (
            <button
              key={dotIdx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsPaused(true);
                setCurrentIndex(dotIdx);
                if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
                resumeTimerRef.current = setTimeout(() => setIsPaused(false), 5000);
              }}
              aria-label={`Go to ad page ${dotIdx + 1}`}
              style={{
                border: "none",
                padding: 0,
                width: isActive ? 22 : 6,
                height: 6,
                borderRadius: 4,
                background: isActive ? BRAND.amberDark : "#D1D5DB",
                cursor: "pointer",
                transition: "all 0.25s ease",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
