import React from 'react';

export const SvgIcons = ({ name, className = "w-full h-full", color = "currentColor" }) => {
  switch (name) {
    case 'drill':
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#drill-grad)" />
          <path d="M25 45H75C75 45 75 35 65 35H35C25 35 25 45 25 45Z" fill="#334155" />
          <path d="M40 45L42 75C42 78 45 80 48 80H58C61 80 64 78 64 75L66 45" fill="#f59e0b" />
          <rect x="42" y="75" width="22" height="8" rx="2" fill="#1e293b" />
          <path d="M65 37H73C74.6569 37 76 38.3431 76 40V43C76 44.6569 74.6569 46 73 46H65" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
          <rect x="76" y="39" width="8" height="3" rx="1" fill="#64748b" />
          <line x1="84" y1="40.5" x2="90" y2="40.5" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
          <circle cx="50" cy="55" r="5" fill="#1e293b" />
          <rect x="35" y="45" width="30" height="8" fill="#1e293b" />
          <rect x="52" y="60" width="8" height="6" rx="1" fill="#f97316" />
          <defs>
            <linearGradient id="drill-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fef3c7" />
              <stop offset="1" stopColor="#fde68a" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'lock':
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#lock-grad)" />
          <rect x="35" y="45" width="30" height="35" rx="6" fill="#b45309" stroke="#78350f" strokeWidth="2" />
          <path d="M40 45V34C40 28.4772 44.4772 24 50 24C55.5228 24 60 28.4772 60 34V45" stroke="#d97706" strokeWidth="6" strokeLinecap="round" />
          <circle cx="50" cy="58" r="5" fill="#fef3c7" />
          <path d="M50 63V72" stroke="#fef3c7" strokeWidth="3" strokeLinecap="round" />
          <rect x="25" y="15" width="8" height="70" rx="4" fill="#fbbf24" opacity="0.3" />
          <defs>
            <linearGradient id="lock-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fef3c7" />
              <stop offset="1" stopColor="#fde047" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'anchor':
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#anchor-grad)" />
          <rect x="44" y="20" width="12" height="60" rx="4" fill="#94a3b8" />
          <path d="M40 30H60M38 45H62M35 60H65" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <path d="M44 20L50 14L56 20" stroke="#475569" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M44 80L38 74M56 80L62 74" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <circle cx="50" cy="50" r="3" fill="#f1f5f9" />
          <defs>
            <linearGradient id="anchor-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#e2e8f0" />
              <stop offset="1" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'drawer':
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#drawer-grad)" />
          <rect x="15" y="47" width="70" height="6" rx="2" fill="#94a3b8" stroke="#475569" strokeWidth="1" />
          <rect x="25" y="41" width="50" height="6" rx="1" fill="#cbd5e1" />
          <circle cx="35" cy="50" r="1.5" fill="#334155" />
          <circle cx="50" cy="50" r="1.5" fill="#334155" />
          <circle cx="65" cy="50" r="1.5" fill="#334155" />
          <path d="M20 53H80" stroke="#f8fafc" strokeWidth="1" strokeLinecap="round" />
          <defs>
            <linearGradient id="drawer-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#f1f5f9" />
              <stop offset="1" stopColor="#e2e8f0" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'glue':
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#glue-grad)" />
          <rect x="30" y="30" width="40" height="50" rx="6" fill="#1e3a8a" stroke="#1d4ed8" strokeWidth="2" />
          <rect x="42" y="15" width="16" height="15" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="40" y="38" width="20" height="25" rx="3" fill="#ffffff" />
          <text x="50" y="52" fill="#b91c1c" fontSize="10" fontWeight="bold" textAnchor="middle">X</text>
          <text x="50" y="60" fill="#1e3a8a" fontSize="6" fontWeight="bold" textAnchor="middle">HEAT-X</text>
          <path d="M30 45H70" stroke="#fbbf24" strokeWidth="4" />
          <defs>
            <linearGradient id="glue-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#dbeafe" />
              <stop offset="1" stopColor="#bfdbfe" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'faucet':
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#faucet-grad)" />
          <path d="M35 80V45C35 31.1929 46.1929 20 60 20C63 20 65 22 65 25C65 28 63 30 60 30C51.7157 30 45 36.7157 45 45V80" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
          <rect x="30" y="75" width="24" height="8" rx="2" fill="#0f172a" />
          <rect x="58" y="25" width="10" height="8" rx="2" fill="#475569" transform="rotate(25 58 25)" />
          <path d="M58 50H68" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
          <circle cx="35" cy="55" r="4" fill="#ef4444" />
          <defs>
            <linearGradient id="faucet-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#cbd5e1" />
              <stop offset="1" stopColor="#94a3b8" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'shower':
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#shower-grad)" />
          <path d="M50 15V35" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
          <path d="M25 35H75L65 50H35L25 35Z" fill="#334155" stroke="#1e293b" strokeWidth="2" />
          {/* Water droplets */}
          <line x1="30" y1="58" x2="30" y2="78" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4,4" />
          <line x1="40" y1="62" x2="40" y2="82" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4,4" />
          <line x1="50" y1="58" x2="50" y2="78" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4,4" />
          <line x1="60" y1="62" x2="60" y2="82" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4,4" />
          <line x1="70" y1="58" x2="70" y2="78" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4,4" />
          <defs>
            <linearGradient id="shower-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#e0f2fe" />
              <stop offset="1" stopColor="#bae6fd" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'basin':
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#basin-grad)" />
          <rect x="20" y="30" width="60" height="15" rx="5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M20 40C20 56.5685 33.4315 70 50 70C66.5685 70 80 56.5685 80 40H20Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="50" cy="35" r="3" fill="#64748b" />
          <circle cx="50" cy="50" r="5" fill="#94a3b8" />
          <defs>
            <linearGradient id="basin-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#f8fafc" />
              <stop offset="1" stopColor="#e2e8f0" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'valve':
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#valve-grad)" />
          <rect x="20" y="42" width="60" height="16" rx="2" fill="#b45309" />
          <rect x="42" y="25" width="16" height="50" rx="2" fill="#d97706" />
          <circle cx="50" cy="50" r="12" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
          <rect x="46" y="15" width="8" height="12" fill="#94a3b8" />
          <rect x="35" y="12" width="30" height="6" rx="1" fill="#475569" />
          <defs>
            <linearGradient id="valve-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fef3c7" />
              <stop offset="1" stopColor="#fde68a" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'pipe':
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#pipe-grad)" />
          <path d="M25 35H60C68.2843 35 75 41.7157 75 50C75 58.2843 68.2843 65 60 65H40C31.7157 65 25 71.7157 25 80V85" stroke="#64748b" strokeWidth="12" strokeLinecap="round" fill="none" />
          <rect x="18" y="26" width="14" height="18" fill="#475569" transform="rotate(90 18 26)" />
          <circle cx="60" cy="50" r="3" fill="#f1f5f9" />
          <defs>
            <linearGradient id="pipe-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#f1f5f9" />
              <stop offset="1" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'plywood':
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#ply-grad)" />
          <rect x="20" y="25" width="60" height="40" rx="2" fill="#d97706" stroke="#b45309" strokeWidth="2" />
          <path d="M22 30C35 30 40 27 50 32C60 37 68 33 78 35" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M22 45C35 45 40 42 50 47C60 52 68 48 78 50" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M22 60C35 60 40 57 50 62C60 67 68 63 78 65" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" fill="none" />
          {/* Plywood layers */}
          <rect x="20" y="65" width="60" height="4" fill="#78350f" />
          <rect x="20" y="69" width="60" height="4" fill="#b45309" />
          <rect x="20" y="73" width="60" height="4" fill="#d97706" />
          <defs>
            <linearGradient id="ply-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffedd5" />
              <stop offset="1" stopColor="#fed7aa" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'mdf':
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#mdf-grad)" />
          <rect x="20" y="25" width="60" height="45" rx="1" fill="#ca8a04" stroke="#a16207" strokeWidth="2" />
          <rect x="20" y="70" width="60" height="8" fill="#854d0e" />
          <rect x="23" y="28" width="54" height="39" rx="1" fill="#eab308" opacity="0.3" />
          <defs>
            <linearGradient id="mdf-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fef9c3" />
              <stop offset="1" stopColor="#fef08a" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'veneer':
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#veneer-grad)" />
          <path d="M20 20C30 35 30 65 20 80" stroke="#7c2d12" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M35 20C45 35 42 65 35 80" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M50 20C65 40 65 60 50 80" stroke="#7c2d12" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M65 20C55 35 58 65 65 80" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M80 20C70 35 70 65 80 80" stroke="#7c2d12" strokeWidth="3" strokeLinecap="round" fill="none" />
          <defs>
            <linearGradient id="veneer-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffedd5" />
              <stop offset="1" stopColor="#fed7aa" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'edgeband':
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#edge-grad)" />
          <circle cx="50" cy="50" r="35" fill="none" stroke="#7c2d12" strokeWidth="10" />
          <circle cx="50" cy="50" r="27" fill="none" stroke="#b45309" strokeWidth="8" />
          <circle cx="50" cy="50" r="21" fill="none" stroke="#ea580c" strokeWidth="6" />
          <circle cx="50" cy="50" r="10" fill="#ffedd5" />
          <path d="M78 50L90 55" stroke="#ea580c" strokeWidth="6" strokeLinecap="round" />
          <defs>
            <linearGradient id="edge-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffedd5" />
              <stop offset="1" stopColor="#fddfbc" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'planks':
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#planks-grad)" />
          <rect x="15" y="20" width="70" height="12" rx="1" fill="#b45309" stroke="#78350f" strokeWidth="1" />
          <rect x="15" y="38" width="70" height="12" rx="1" fill="#d97706" stroke="#b45309" strokeWidth="1" />
          <rect x="15" y="56" width="70" height="12" rx="1" fill="#b45309" stroke="#78350f" strokeWidth="1" />
          <rect x="15" y="74" width="70" height="12" rx="1" fill="#f59e0b" stroke="#d97706" strokeWidth="1" />
          <line x1="20" y1="26" x2="60" y2="26" stroke="#78350f" strokeWidth="1" />
          <line x1="30" y1="44" x2="75" y2="44" stroke="#78350f" strokeWidth="1" />
          <line x1="25" y1="62" x2="65" y2="62" stroke="#78350f" strokeWidth="1" />
          <line x1="40" y1="80" x2="80" y2="80" stroke="#78350f" strokeWidth="1" />
          <defs>
            <linearGradient id="planks-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffedd5" />
              <stop offset="1" stopColor="#fed7aa" />
            </linearGradient>
          </defs>
        </svg>
      );
    default:
      // A default placeholder SVG for custom products
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="16" fill="url(#def-grad)" />
          <rect x="35" y="35" width="30" height="30" rx="4" stroke="#f97316" strokeWidth="4" />
          <path d="M50 25V35M50 65V75M25 50H35M65 50H75" stroke="#f97316" strokeWidth="4" strokeLinecap="round" />
          <defs>
            <linearGradient id="def-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffedd5" />
              <stop offset="1" stopColor="#fed7aa" />
            </linearGradient>
          </defs>
        </svg>
      );
  }
};
