/* ═════════════════════════════════════════════════════════════════════════════
   RBTChat Home Wallpaper Theme Collection & Customization Registry
   ═════════════════════════════════════════════════════════════════════════════ */

export const STORAGE_KEY_HOME_WALLPAPER = "rbtchat_home_wallpaper";
export const STORAGE_KEY_CUSTOM_WALLPAPER = "rbtchat_home_wallpaper_custom";
export const EVENT_HOME_WALLPAPER_CHANGED = "rbtchat-home-wallpaper-changed";

export const HOME_WALLPAPERS = [
  {
    id: "alpine-twilight",
    name: "Alpine Twilight",
    category: "Nature & Mountains",
    description: "16K Ultra-HD Alpine mountain peaks at dramatic twilight",
    image: "/home-bg.jpg",
    preview: "/home-bg.jpg",
    isDefault: true,
  },
  {
    id: "cosmic-nebula",
    name: "Cosmic Nebula",
    category: "Deep Space",
    description: "Vibrant interstellar nebula and starry cosmos",
    image: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=2560&q=85",
    preview: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "cyber-city",
    name: "Cyberpunk Midnight",
    category: "Sci-Fi & Urban",
    description: "Neon illuminated futuristic cityscape at night",
    image: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=2560&q=85",
    preview: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "ocean-drift",
    name: "Ocean Drift",
    category: "Waterscapes",
    description: "Deep turquoise ocean waves and gentle foam",
    image: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=2560&q=85",
    preview: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "sunset-peaks",
    name: "Sunset Peak Glow",
    category: "Nature & Mountains",
    description: "Golden hour sunlight crowning rugged alpine summits",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2560&q=85",
    preview: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "mystic-aurora",
    name: "Northern Aurora Forest",
    category: "Atmosphere",
    description: "Emerald aurora borealis over misty pine forests",
    image: "https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?auto=format&fit=crop&w=2560&q=85",
    preview: "https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "dark-obsidian",
    name: "Obsidian Liquid Wave",
    category: "Abstract & 3D",
    description: "Sleek flowing 3D dark glass ribbons with chromatic sheen",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=2560&q=85",
    preview: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "minimal-midnight",
    name: "Minimalist Midnight",
    category: "Minimalist",
    description: "Smooth dark royal cobalt and indigo gradient mesh",
    image: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=2560&q=85",
    preview: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=600&q=80",
  },
];

export const DEFAULT_WALLPAPER_CONFIG = {
  id: "alpine-twilight",
  type: "preset", // "preset" | "custom_upload" | "custom_url"
  customUrl: "",
  blur: 0, // in px
  dim: 15, // in percent (0 - 80)
  vignette: true,
};

export function getActiveHomeWallpaper() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HOME_WALLPAPER);
    if (!raw) return DEFAULT_WALLPAPER_CONFIG;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_WALLPAPER_CONFIG, ...parsed };
  } catch (e) {
    return DEFAULT_WALLPAPER_CONFIG;
  }
}

export function saveActiveHomeWallpaper(config) {
  try {
    const merged = { ...DEFAULT_WALLPAPER_CONFIG, ...config };
    localStorage.setItem(STORAGE_KEY_HOME_WALLPAPER, JSON.stringify(merged));
    window.dispatchEvent(
      new CustomEvent(EVENT_HOME_WALLPAPER_CHANGED, { detail: merged })
    );
    return true;
  } catch (e) {
    console.error("Failed to save home wallpaper:", e);
    return false;
  }
}

export function getWallpaperImageSrc(config) {
  if (!config) return "/home-bg.jpg";
  if (config.type === "custom_upload" || config.type === "custom_url") {
    return config.customUrl || "/home-bg.jpg";
  }
  const found = HOME_WALLPAPERS.find((w) => w.id === config.id);
  return found ? found.image : "/home-bg.jpg";
}
