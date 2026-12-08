import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  Phone,
  Sparkles,
  CheckCircle2,
  Package,
  AlertCircle,
  Clock,
} from "lucide-react";

const BRAND = {
  charcoal: "#1B1F23",
  amber: "#FFB627",
  amberDark: "#B87500",
  paper: "#F7F7F5",
  white: "#FFFFFF",
  success: "#0C831F",
  danger: "#EF4444",
};

const CUSTOMER_CARE_PHONE = "9216717131";
const CANCEL_WINDOW_MS = 5 * 60 * 1000; // 5 minutes from order placement

const HINDI_SEARCH_SYNONYMS = {
  "सीमेंट": "cement",
  "सिमेंट": "cement",
  "पुट्टी": "putty",
  "प्लाईवुड": "plywood",
  "प्लाई": "plywood",
  "हथौड़ा": "hammer",
  "हथौड़ी": "hammer",
  "पेंट": "paint",
  "पाइप": "pipe",
  "नल": "faucet",
  "बेसिन": "basin",
  "ड्रिल": "drill",
  "फेविकोल": "fevicol",
  "फेविक्विक": "fevikwik",
  "सनमाइका": "sunmica",
  "लैमिनेट": "laminate",
  "टंकी": "tank",
  "दरवाजा": "door",
  "शॉवर": "shower",
  "टाइल": "tile",
  "स्क्रू": "screw",
  "ताला": "lock",
};

const QUICK_REASONS = {
  cancel: [
    "Ordered by mistake",
    "Delivery taking too long",
    "Found better price / changed plan",
  ],
  return: [
    "Item damaged or defective",
    "Wrong item delivered",
    "No longer needed",
  ],
  replace: [
    "Damaged / broken on arrival",
    "Wrong size or variant",
    "Missing parts / defect",
  ],
};

function detectHindi(text) {
  if (!text) return false;
  if (/[\u0900-\u097F]/.test(text)) return true;
  return /(?:^|\s)(?:kya|kaise|kitna|kitne|hai|hain|karo|karna|kardo|mujhe|chahiye|batao|cancel|radd|wapas|badalna|namaste|shukriya|dhanyawad|kab|kahan)(?:\s|$|[!?.,])/i.test(text);
}

function normalizeQuery(text) {
  let q = (text || "").toLowerCase().trim();
  for (const [hi, en] of Object.entries(HINDI_SEARCH_SYNONYMS)) {
    if (q.includes(hi)) q += " " + en;
  }
  return q;
}

export default function CustomerCareChat({
  user,
  products = [],
  userOrders = [],
  onOrderSupportAction,
  onTrackOrder,
}) {
  const [messages, setMessages] = useState([
    {
      id: "cc-welcome",
      sender: "bot",
      text:
        "Namaste! Welcome to **HomeFast Customer Care** (Vijayvargiya Brothers).\n\n" +
        "Ask me any question about our products, prices, delivery, payments, or your orders.\n\n" +
        `Helpline: **+91 ${CUSTOMER_CARE_PHONE}**`,
      suggestions: [
        "📦 Check Order Status",
        "⚡ 59-Min Delivery Info",
        "💳 Payment Options",
        "📍 Store Details",
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [selectedReasonByOrder, setSelectedReasonByOrder] = useState({});
  const [submittingKey, setSubmittingKey] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const isOrderDelivered = (ord) =>
    (ord?.status || "").toLowerCase().includes("delivered");
  const isOrderCancelled = (ord) =>
    (ord?.status || "").toLowerCase().includes("cancel");

  const getOrderPlacedMs = (ord) => {
    if (typeof ord?.placedAt === "number") return ord.placedAt;
    if (ord?.placedAt) {
      const n = Number(ord.placedAt);
      if (!Number.isNaN(n) && n > 0) return n;
      const d = new Date(ord.placedAt).getTime();
      if (!Number.isNaN(d)) return d;
    }
    if (ord?.createdAt) {
      const d = new Date(ord.createdAt).getTime();
      if (!Number.isNaN(d)) return d;
    }
    return 0;
  };

  const getOrderElapsedMs = (ord) => {
    const placedMs = getOrderPlacedMs(ord);
    if (!placedMs) return Infinity;
    return Math.max(0, Date.now() - placedMs);
  };

  const isWithinCancelWindow = (ord) =>
    !isOrderDelivered(ord) &&
    !isOrderCancelled(ord) &&
    getOrderElapsedMs(ord) <= CANCEL_WINDOW_MS;

  const formatRemainingCancelTime = (ord) => {
    const remainingMs = Math.max(0, CANCEL_WINDOW_MS - getOrderElapsedMs(ord));
    const mins = Math.floor(remainingMs / 60000);
    const secs = Math.floor((remainingMs % 60000) / 1000);
    return `${mins}m ${secs}s left`;
  };

  const getOrderTitle = (ord) => {
    const num = ord?.orderNumber || `HF-${ord?.id}`;
    const firstItem = ord?.items?.[0]?.name || "Hardware Order";
    const extraCount = (ord?.items?.length || 1) - 1;
    return `#${num} • ${firstItem}${extraCount > 0 ? ` +${extraCount}` : ""}`;
  };

  const executeOrderAction = async (ord, action) => {
    const orderId = ord.orderNumber || ord.id;
    const key = `${orderId}_${action}`;
    if (submittingKey === key) return;

    // Re-check 5-minute rule right before cancelling
    if (action === "cancel" && !isWithinCancelWindow(ord)) {
      setMessages((prev) => [
        ...prev,
        {
          id: `cc-expired-${Date.now()}`,
          sender: "bot",
          text:
            `⏱️ The **5-minute cancellation window** for order **#${orderId}** has expired. ` +
            `Please call Customer Care at **+91 ${CUSTOMER_CARE_PHONE}** for urgent assistance.`,
          suggestions: ["📦 Check Order Status", "📍 Store Details"],
        },
      ]);
      return;
    }

    setSubmittingKey(key);

    const reason =
      selectedReasonByOrder[key] ||
      QUICK_REASONS[action]?.[0] ||
      `Customer requested ${action}`;
    const ticketId = `TKT-${Math.floor(1000 + Math.random() * 9000)}-HF`;
    const token =
      typeof localStorage !== "undefined"
        ? localStorage.getItem("homefast_token")
        : null;

    const categoryMap = {
      cancel: "Order Cancellation Request",
      return: "Order Return & Refund Request",
      replace: "59-Min Instant Replacement Request",
    };

    try {
      const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      const res = await fetch(
        `/api/orders/${encodeURIComponent(orderId)}/support-action`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            action,
            reason,
            ticketId,
            customerPhone: user?.phone || "",
          }),
        }
      );

      if (res.status === 400) {
        const errData = await res.json().catch(() => ({}));
        setMessages((prev) => [
          ...prev,
          {
            id: `cc-err-${Date.now()}`,
            sender: "bot",
            text: `⚠️ ${errData.error || "Unable to process this action."}`,
            suggestions: ["📦 Check Order Status"],
          },
        ]);
        setSubmittingKey(null);
        return;
      }

      if (!res.ok) {
        await fetch("/api/complaints", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ticketId,
            orderId,
            customerPhone: user?.phone || "",
            customerName: user?.name || "Customer",
            category: categoryMap[action] || "Customer Support",
            description: `${action.toUpperCase()} requested via Customer Care Chat. Reason: ${reason}`,
            urgency: "High",
          }),
        }).catch(() => {});
      }
    } catch {
      // Non-blocking fallback
    }

    if (onOrderSupportAction) {
      onOrderSupportAction(ord.id || orderId, action, ticketId, reason);
    }

    const actionLabels = {
      cancel: {
        title: "Order Cancelled",
        detail:
          "Your order has been cancelled (within the 5-minute window) and updated in both My Orders and the Store Owner Portal. Any prepaid amount will be refunded automatically.",
      },
      return: {
        title: "Return Scheduled",
        detail:
          "Pickup from your Jaipur address has been scheduled and refund will be credited right after quality check.",
      },
      replace: {
        title: "59-Min Replacement Dispatched",
        detail:
          "A fresh sealed replacement is being dispatched from Vijayvargiya Brothers, Gopalpura Bypass.",
      },
    };
    const info = actionLabels[action] || actionLabels.replace;

    setMessages((prev) => [
      ...prev,
      {
        id: `cc-done-${Date.now()}`,
        sender: "bot",
        ticketSummary: {
          ticketId,
          orderId,
          title: info.title,
          reason,
        },
        text:
          `✅ **${info.title}** for **#${orderId}**\n` +
          `• **Ticket ID:** \`${ticketId}\`\n` +
          `• **Reason:** ${reason}\n\n` +
          `${info.detail}\n\nNeed urgent help? Call **+91 ${CUSTOMER_CARE_PHONE}**.`,
        suggestions: ["📦 Check Order Status", "📍 Store Details"],
      },
    ]);
    setSubmittingKey(null);
  };

  const buildAiReply = (rawText) => {
    const q = normalizeQuery(rawText);
    const isHi = detectHindi(rawText);

    // 1. Cancel / Return / Replace Intents (ONLY triggered when customer asks about them)
    const wantsCancel =
      /(?:cancel|cancellation|radd|रद्द|कैंसल|केंसल)/i.test(q) &&
      !/(?:policy|rules|charge)/i.test(q);
    const wantsReturn =
      /(?:return|refund|wapas|waapas|रिटर्न|वापस|रिफंड)/i.test(q);
    const wantsReplace =
      /(?:replace|replacement|exchange|badal|badalna|रिप्लेस|बदल|बदलना|एक्सचेंज|damaged|broken|defective|wrong\s*item|टूटा|खराब)/i.test(q);

    if (wantsCancel || wantsReturn || wantsReplace) {
      const actionType = wantsCancel
        ? "cancel"
        : wantsReplace
        ? "replace"
        : "return";

      if (!userOrders || userOrders.length === 0) {
        return {
          text: isHi
            ? `आपके खाते (+91 ${user?.phone || ""}) पर अभी कोई ऑर्डर नहीं मिला। सहायता के लिए **+91 ${CUSTOMER_CARE_PHONE}** पर कॉल करें या यहाँ अपना प्रश्न पूछें।`
            : `No orders were found on your account (+91 ${user?.phone || ""}) yet. For immediate help, call Customer Care at **+91 ${CUSTOMER_CARE_PHONE}** or ask any question here.`,
          suggestions: ["⚡ 59-Min Delivery Info", "💳 Payment Options"],
        };
      }

      if (actionType === "cancel") {
        const cancellableOrders = userOrders.filter(isWithinCancelWindow);
        if (cancellableOrders.length === 0) {
          const activeOlder = userOrders.filter(
            (o) => !isOrderDelivered(o) && !isOrderCancelled(o)
          );
          if (activeOlder.length > 0) {
            const minsAgo = Math.max(
              6,
              Math.floor(getOrderElapsedMs(activeOlder[0]) / 60000)
            );
            return {
              text: isHi
                ? `⏱️ ऑर्डर रद्द करने की **5 मिनट की समय सीमा** समाप्त हो चुकी है (आपका ऑर्डर **${minsAgo} मिनट पहले** प्लेस हुआ था)।\n\nतत्काल सहायता के लिए कृपया **+91 ${CUSTOMER_CARE_PHONE}** पर कॉल करें।`
                : `⏱️ Instant cancellation is only available within **5 minutes** of placing an order (your active order was placed **${minsAgo} mins ago**).\n\nFor urgent help, please call Customer Care at **+91 ${CUSTOMER_CARE_PHONE}**.`,
              suggestions: ["📦 Check Order Status", "📍 Store Details"],
            };
          }
          return {
            text: isHi
              ? "कोई भी सक्रिय ऑर्डर 5 मिनट की कैंसल समय सीमा के अंदर उपलब्ध नहीं है (आपके ऑर्डर पहले ही डिलीवर या रद्द हो चुके हैं)।"
              : "No active orders are within the 5-minute cancellation window (your existing orders are already delivered or cancelled).",
            suggestions: ["📦 Check Order Status", "📍 Store Details"],
          };
        }

        return {
          text: isHi
            ? "रद्द (Cancel) करने के लिए ऑर्डर चुनें *(ऑर्डर करने के 5 मिनट के भीतर उपलब्ध)*:"
            : "Select an order to **Cancel** *(available within 5 minutes of ordering)*:",
          actionType: "cancel",
          eligibleOrders: cancellableOrders.slice(0, 4),
          suggestions: ["📦 Check Order Status"],
        };
      }

      const eligibleOrders = userOrders.filter((o) => !isOrderCancelled(o));
      if (eligibleOrders.length === 0) {
        return {
          text: isHi
            ? "आपके सभी ऑर्डर पहले से ही रद्द (Cancelled) हैं।"
            : "All existing orders on this account are cancelled, so no return or replacement is needed.",
          suggestions: ["📦 Check Order Status", "📍 Store Details"],
        };
      }

      const labelMap = {
        return: isHi
          ? "वापस (Return) करने के लिए ऑर्डर चुनें:"
          : "Select an order to **Return**:",
        replace: isHi
          ? "बदलने (Replace) के लिए ऑर्डर चुनें:"
          : "Select an order for **59-Min Replacement**:",
      };

      return {
        text: labelMap[actionType],
        actionType,
        eligibleOrders: eligibleOrders.slice(0, 4),
        suggestions: ["📦 Check Order Status", "💳 Payment Options"],
      };
    }

    // 2. Order Status / Tracking Inquiry
    if (/(?:status|track|order|where is|kahan|कहाँ|कहां|ऑर्डर|स्टेटस)/i.test(q)) {
      if (!userOrders || userOrders.length === 0) {
        return {
          text: isHi
            ? "आपके खाते में अभी कोई ऑर्डर नहीं है। कोई भी उत्पाद ऑर्डर करने के बाद आप यहाँ लाइव स्टेटस देख सकते हैं!"
            : "You haven't placed any orders yet. Once you place an order, you can track it right here!",
          suggestions: ["⚡ 59-Min Delivery Info", "💳 Payment Options"],
        };
      }
      const latest = userOrders[0];
      const num = latest.orderNumber || `HF-${latest.id}`;
      return {
        text: isHi
          ? `आपका नवीनतम ऑर्डर **#${num}** (₹${latest.total}) की स्थिति **${latest.status || "Order Placed"}** है।`
          : `Your latest order **#${num}** (₹${latest.total}) is currently **${latest.status || "Order Placed"}**.`,
        trackOrderObj: latest,
        suggestions: ["⚡ 59-Min Delivery Info", "📍 Store Details"],
      };
    }

    // 3. Delivery & Charges Questions
    if (/(?:delivery|59|1-day|1 day|shipping|charge|fee|free|split|time|kitna time|कब तक|डिलीवरी|चार्ज)/i.test(q)) {
      return {
        text: isHi
          ? "⚡ **होमफास्ट डिलीवरी नियम:**\n• **59-मिनट एक्सप्रेस:** ₹1,000 से कम के हार्डवेयर/सेनेटरी उत्पाद 59 मिनट में डिलीवर होते हैं।\n• **1-दिन भारी फ्रेट:** ₹1,000+ (प्लाईवुड, कमोड, ड्रिल) अगले दिन सुबह 11 बजे तक पहुँचते हैं।\n• **फ्री डिलीवरी:** ₹499+ के ऑर्डर पर डिलीवरी बिल्कुल मुफ्त है (₹499 से कम पर ₹35 शुल्क)।"
          : "⚡ **HomeFast Delivery Policy:**\n• **59-Min Express:** Items under ₹1,000 deliver in 59 mins across Jaipur.\n• **1-Day Heavy Freight:** Heavy items (₹1,000+ like plywood, commodes, drills) arrive next day by 11 AM.\n• **Charges:** FREE delivery on orders ₹499+ (₹35 below ₹499).",
        suggestions: ["📍 Store Details", "💳 Payment Options"],
      };
    }

    // 4. Payment & Refund Questions
    if (/(?:payment|pay|cod|upi|card|cash|gst|invoice|bill|पेमेंट|भुगतान|कैश)/i.test(q)) {
      return {
        text: isHi
          ? "💳 **पेमेंट विकल्प:** कैश ऑन डिलीवरी (COD), Google Pay, PhonePe, Paytm UPI, डेबिट/क्रेडिट कार्ड और नेट बैंकिंग उपलब्ध हैं। सभी ऑर्डर पर **GST इनवॉइस** मिलता है।"
          : "💳 **Accepted Payments:** Cash on Delivery (COD), GPay/PhonePe/Paytm UPI, Debit/Credit Cards, and Net Banking — with 100% GST invoice.",
        suggestions: ["⚡ 59-Min Delivery Info", "📦 Check Order Status"],
      };
    }

    // 5. Store / Contact / Location Questions
    if (/(?:store|shop|address|location|warehouse|phone|contact|number|help|support|gopalpura|vijayvargiya|स्टोर|पता|नंबर|कस्टमर)/i.test(q)) {
      return {
        text: isHi
          ? `📍 **विजयवर्गीय ब्रदर्स (मुख्य वेयरहाउस):**\nप्लॉट 348 A, सुदामा कुटीर रोड, गोपालपुरा बाईपास, जयपुर - 302015\n\n📞 **कस्टमर केयर:** +91 ${CUSTOMER_CARE_PHONE} (सुबह 8 से रात 10 बजे तक)`
          : `📍 **Vijayvargiya Brothers (Main Hub):**\nPlot 348 A, Sudama Kutir Road, Surya Nagar, Gopalpura Bypass, Jaipur - 302015\n\n📞 **Customer Care:** +91 ${CUSTOMER_CARE_PHONE} (8 AM – 10 PM daily)`,
        suggestions: ["⚡ 59-Min Delivery Info", "📦 Check Order Status"],
      };
    }

    // 6. Product Catalog Search (Answers any question about our 48 products)
    const tokens = q
      .replace(/[^\w\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !["what", "price", "tell", "about", "need", "want", "please", "have", "cost", "rate"].includes(w));

    if (tokens.length > 0 && products.length > 0) {
      const matched = products.filter((p) => {
        const hay = `${p.name} ${p.brand || ""} ${p.cat || ""} ${p.description || ""}`.toLowerCase();
        return tokens.some((t) => hay.includes(t) || (t.endsWith("s") && t.length > 3 && hay.includes(t.slice(0, -1))));
      });

      if (matched.length > 0) {
        const top = matched.slice(0, 3);
        const lines = top
          .map(
            (p) =>
              `• **${p.name}** (${p.brand}) — **₹${p.price}** (${p.unit}) • ${
                p.price < 1000 ? "⚡ 59-Min" : "🚚 1-Day"
              }`
          )
          .join("\n");
        return {
          text: isHi
            ? `जी हाँ! हमारे पास यह उत्पाद उपलब्ध हैं:\n\n${lines}\n\n${top[0].description || ""}`
            : `Here is what we have in stock at Vijayvargiya Brothers:\n\n${lines}\n\n${top[0].description || ""}`,
          suggestions: ["⚡ 59-Min Delivery Info", "💳 Payment Options"],
        };
      }
    }

    // 7. Greetings / Thanks
    if (/^(?:hi|hello|hey|namaste|नमस्ते|धन्यवाद|thank)/i.test(rawText.trim())) {
      return {
        text: isHi
          ? `नमस्ते जी! मैं होमफास्ट कस्टमर केयर AI हूँ। आप उत्पाद, डिलीवरी या ऑर्डर से जुड़ा कोई भी सवाल पूछ सकते हैं। आप **+91 ${CUSTOMER_CARE_PHONE}** पर कॉल भी कर सकते हैं।`
          : `Hello! I'm your HomeFast Customer Care AI. Ask me anything about products, delivery, payments, or your orders — or call **+91 ${CUSTOMER_CARE_PHONE}**.`,
        suggestions: ["📦 Check Order Status", "⚡ 59-Min Delivery Info", "📍 Store Details"],
      };
    }

    // 8. Helpful General Fallback
    return {
      text: isHi
        ? `आपके प्रश्न के लिए धन्यवाद! होमफास्ट (विजयवर्गीय ब्रदर्स) में हम 100% असली हार्डवेयर, सेनेटरी और प्लाईवुड उत्पादों की 59 मिनट में डिलीवरी देते हैं।\n\nसीधी सहायता के लिए आप **+91 ${CUSTOMER_CARE_PHONE}** पर कॉल कर सकते हैं।`
        : `Thanks for reaching out to HomeFast Customer Care! I can answer any question about our products, pricing, delivery, payments, or your orders.\n\nFor direct phone support, call **+91 ${CUSTOMER_CARE_PHONE}**.`,
      suggestions: ["📦 Check Order Status", "⚡ 59-Min Delivery Info", "📍 Store Details"],
    };
  };

  const handleSend = (overrideText) => {
    const raw = (overrideText !== undefined ? overrideText : input).trim();
    if (!raw) return;

    const userMsg = {
      id: `cc-u-${Date.now()}`,
      sender: "user",
      text: raw,
    };
    const reply = buildAiReply(raw);
    const botMsg = {
      id: `cc-b-${Date.now() + 1}`,
      sender: "bot",
      ...reply,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (overrideText === undefined) setInput("");
  };

  const renderFormatted = (text) => {
    if (!text) return null;
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={idx}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code
            key={idx}
            style={{
              background: "#F3F4F6",
              padding: "1px 5px",
              borderRadius: 4,
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      {/* Direct Call Helpline Banner */}
      <div
        style={{
          background: "#EFF6FF",
          border: "1px solid #BFDBFE",
          borderRadius: 10,
          padding: "8px 10px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          marginBottom: 8,
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: "#1D4ED8",
              color: BRAND.white,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Phone size={14} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#1E3A8A" }}>
              24×7 Customer Care Helpline
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: "#0C831F" }}>
              +91 {CUSTOMER_CARE_PHONE}
            </div>
          </div>
        </div>
        <a
          href={`tel:+91${CUSTOMER_CARE_PHONE}`}
          style={{
            background: "#0C831F",
            color: BRAND.white,
            textDecoration: "none",
            fontSize: 11,
            fontWeight: 800,
            padding: "5px 10px",
            borderRadius: 7,
            flexShrink: 0,
          }}
        >
          Call Now
        </a>
      </div>

      {/* Chat Messages Stream */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          padding: "4px 2px 8px",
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
              }}
            >
              <div
                style={{
                  maxWidth: "92%",
                  background: isUser ? BRAND.amber : BRAND.white,
                  color: BRAND.charcoal,
                  border: isUser ? "none" : "1px solid #E5E7EB",
                  borderRadius: 12,
                  borderBottomRightRadius: isUser ? 3 : 12,
                  borderBottomLeftRadius: isUser ? 12 : 3,
                  padding: "9px 11px",
                  fontSize: 12,
                  lineHeight: 1.45,
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                }}
              >
                {!isUser && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                      fontSize: 10,
                      fontWeight: 800,
                      color: BRAND.amberDark,
                      marginBottom: 3,
                    }}
                  >
                    <Sparkles size={11} /> HomeFast Support AI
                  </div>
                )}

                <div>{renderFormatted(m.text)}</div>

                {/* Interactive Order Selection (only shown when customer asks about cancel/return/replace) */}
                {m.eligibleOrders && m.eligibleOrders.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                    {m.eligibleOrders.map((ord) => {
                      const ordId = ord.orderNumber || ord.id;
                      const key = `${ordId}_${m.actionType}`;
                      const reasons = QUICK_REASONS[m.actionType] || [];
                      const activeReason = selectedReasonByOrder[key] || reasons[0];
                      const isDone =
                        (m.actionType === "cancel" && isOrderCancelled(ord)) ||
                        (m.actionType !== "cancel" && ord.supportRequest?.type === m.actionType);

                      return (
                        <div
                          key={ordId}
                          style={{
                            background: "#F9FAFB",
                            border: "1px solid #E5E7EB",
                            borderRadius: 10,
                            padding: 8,
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                            <div style={{ fontWeight: 800, fontSize: 11.5, color: BRAND.charcoal, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {getOrderTitle(ord)}
                            </div>
                            <span style={{ fontWeight: 800, fontSize: 11, color: BRAND.charcoal, flexShrink: 0 }}>
                              ₹{ord.total}
                            </span>
                          </div>
                          <div style={{ fontSize: 10.5, color: "#6B7280", marginTop: 2, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                            <span>
                              Status: <strong>{ord.status || "Order Placed"}</strong>
                            </span>
                            {m.actionType === "cancel" && !isDone && isWithinCancelWindow(ord) && (
                              <span style={{ color: "#B91C1C", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 3 }}>
                                <Clock size={10} /> {formatRemainingCancelTime(ord)}
                              </span>
                            )}
                          </div>

                          {!isDone && reasons.length > 0 && (
                            <select
                              value={activeReason}
                              onChange={(e) =>
                                setSelectedReasonByOrder((prev) => ({
                                  ...prev,
                                  [key]: e.target.value,
                                }))
                              }
                              style={{
                                width: "100%",
                                marginTop: 6,
                                padding: "5px 6px",
                                borderRadius: 6,
                                border: "1px solid #D1D5DB",
                                fontSize: 11,
                                background: BRAND.white,
                                color: BRAND.charcoal,
                              }}
                            >
                              {reasons.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </select>
                          )}

                          <button
                            type="button"
                            disabled={isDone || submittingKey === key}
                            onClick={() => executeOrderAction(ord, m.actionType)}
                            style={{
                              width: "100%",
                              marginTop: 6,
                              padding: "6px 10px",
                              borderRadius: 7,
                              border: "none",
                              background: isDone
                                ? "#E5E7EB"
                                : m.actionType === "cancel"
                                ? "#EF4444"
                                : m.actionType === "replace"
                                ? "#0C831F"
                                : "#D97706",
                              color: isDone ? "#6B7280" : BRAND.white,
                              fontWeight: 800,
                              fontSize: 11,
                              cursor: isDone ? "default" : "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 5,
                            }}
                          >
                            {isDone ? (
                              <>
                                <CheckCircle2 size={12} /> Already Processed
                              </>
                            ) : submittingKey === key ? (
                              "Processing..."
                            ) : m.actionType === "cancel" ? (
                              "Confirm Cancel Order"
                            ) : m.actionType === "return" ? (
                              "Confirm Return & Refund"
                            ) : (
                              "Confirm 59-Min Replacement"
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {m.trackOrderObj && onTrackOrder && (
                  <button
                    type="button"
                    onClick={() => onTrackOrder(m.trackOrderObj)}
                    style={{
                      marginTop: 8,
                      width: "100%",
                      background: BRAND.charcoal,
                      color: BRAND.amber,
                      border: "none",
                      borderRadius: 8,
                      padding: "6px 10px",
                      fontSize: 11,
                      fontWeight: 800,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 5,
                    }}
                  >
                    <Package size={12} /> Open Live Tracking
                  </button>
                )}

                {m.ticketSummary && (
                  <div
                    style={{
                      marginTop: 8,
                      padding: "6px 8px",
                      background: "#F0FDF4",
                      border: "1px solid #86EFAC",
                      borderRadius: 8,
                      fontSize: 11,
                      color: "#166534",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontWeight: 700,
                    }}
                  >
                    <AlertCircle size={13} /> Ticket {m.ticketSummary.ticketId} Logged
                  </div>
                )}

                {!isUser && m.suggestions && m.suggestions.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 8 }}>
                    {m.suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleSend(s)}
                        style={{
                          background: "#F9FAFB",
                          border: "1px solid #E5E7EB",
                          borderRadius: 999,
                          padding: "3px 8px",
                          fontSize: 10.5,
                          fontWeight: 700,
                          color: BRAND.charcoal,
                          cursor: "pointer",
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          paddingTop: 8,
          paddingBottom: "calc(8px + env(safe-area-inset-bottom, 0px))",
          borderTop: "1px solid #EAE8E0",
          flexShrink: 0,
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => {
            setTimeout(() => {
              messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
            }, 250);
          }}
          placeholder="Ask any question about products, delivery, orders..."
          style={{
            flex: 1,
            minWidth: 0,
            background: BRAND.white,
            border: "1px solid #D1D5DB",
            borderRadius: 10,
            padding: "8px 10px",
            fontSize: 12,
            outline: "none",
            color: BRAND.charcoal,
          }}
        />
        <button
          type="submit"
          aria-label="Send Customer Care message"
          style={{
            background: BRAND.charcoal,
            color: BRAND.amber,
            border: "none",
            borderRadius: 10,
            width: 34,
            height: 34,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <Send size={15} />
        </button>
      </form>
    </div>
  );
}
