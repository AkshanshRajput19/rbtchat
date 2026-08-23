import { useState, useEffect } from "react";

const BRANDING_STORAGE_KEY = "rbtchatCustomBranding";

export const DEFAULT_BRANDING = {
  logoUrl: "/logo.png",
  appName: "RBTChat",
  tagline: "Administrator Workspace",
  isCustom: false,
};

export const PRESET_LOGOS = [
  {
    id: "default-bell",
    name: "Classic Bell",
    url: "/logo.png",
    description: "Original RBTChat yellow icon with red circular badge",
  },
  {
    id: "shield-blue",
    name: "Cyber Shield",
    url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none'><rect width='100' height='100' rx='24' fill='%233b82f6'/><path d='M50 20L75 32V52C75 68 64 80 50 85C36 80 25 68 25 52V32L50 20Z' fill='white'/><path d='M44 48L48 52L58 42' stroke='%233b82f6' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/></svg>",
    description: "Modern enterprise security shield with verified checkmark",
  },
  {
    id: "flame-purple",
    name: "Violet Spark",
    url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none'><rect width='100' height='100' rx='24' fill='%238b5cf6'/><path d='M50 20C50 20 62 38 62 52C62 66 52 76 50 76C48 76 38 66 38 52C38 38 50 20 50 20Z' fill='white'/><circle cx='50' cy='56' r='6' fill='%238b5cf6'/></svg>",
    description: "Dynamic vibrant spark with glowing core",
  },
  {
    id: "chat-emerald",
    name: "Emerald Bubble",
    url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none'><rect width='100' height='100' rx='24' fill='%2310b981'/><path d='M30 32H70C74.4 32 78 35.6 78 40V60C78 64.4 74.4 68 70 68H42L28 78V40C28 35.6 31.6 32 36 32Z' fill='white'/><circle cx='44' cy='50' r='3.5' fill='%2310b981'/><circle cx='56' cy='50' r='3.5' fill='%2310b981'/><circle cx='68' cy='50' r='3.5' fill='%2310b981'/></svg>",
    description: "Fresh emerald conversational messaging bubble",
  },
  {
    id: "tech-gold",
    name: "Golden Crown",
    url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none'><rect width='100' height='100' rx='24' fill='%23f59e0b'/><path d='M25 65L32 38L50 52L68 38L75 65H25Z' fill='white'/><circle cx='50' cy='32' r='4' fill='white'/><circle cx='32' cy='32' r='3.5' fill='white'/><circle cx='68' cy='32' r='3.5' fill='white'/></svg>",
    description: "Premium gold crown for VIP and executive workspaces",
  },
  {
    id: "neon-cube",
    name: "Quantum Prism",
    url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none'><rect width='100' height='100' rx='24' fill='%2306b6d4'/><polygon points='50,22 78,38 78,70 50,86 22,70 22,38' stroke='white' stroke-width='4' fill='none'/><polygon points='50,22 78,38 50,54 22,38' fill='white' opacity='0.3'/><polygon points='50,54 78,38 78,70 50,86' fill='white' opacity='0.6'/><polygon points='50,54 22,38 22,70 50,86' fill='white' opacity='0.9'/></svg>",
    description: "Futuristic 3D isometric prism for tech brands",
  },
];

export function getSavedBranding() {
  if (typeof window === "undefined") return DEFAULT_BRANDING;
  try {
    const raw = window.localStorage.getItem(BRANDING_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_BRANDING,
        ...parsed,
      };
    }
  } catch (e) {
    // fallback
  }
  return DEFAULT_BRANDING;
}

export function saveBranding(brandingData) {
  if (typeof window === "undefined") return;
  try {
    const next = {
      ...DEFAULT_BRANDING,
      ...brandingData,
      isCustom: brandingData.logoUrl !== DEFAULT_BRANDING.logoUrl || brandingData.appName !== DEFAULT_BRANDING.appName,
    };
    window.localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("rbtchat-logo-updated", { detail: next }));
  } catch (e) {
    console.error("Failed to save custom branding:", e);
  }
}

export function resetBranding() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(BRANDING_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent("rbtchat-logo-updated", { detail: DEFAULT_BRANDING }));
  } catch (e) {
    console.error("Failed to reset branding:", e);
  }
}

export function useAppBranding() {
  const [branding, setBranding] = useState(getSavedBranding);

  useEffect(() => {
    const handleUpdate = (e) => {
      if (e?.detail) {
        setBranding(e.detail);
      } else {
        setBranding(getSavedBranding());
      }
    };

    window.addEventListener("rbtchat-logo-updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      window.removeEventListener("rbtchat-logo-updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  return branding;
}