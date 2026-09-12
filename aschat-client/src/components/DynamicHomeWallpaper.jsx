import React, { useState, useEffect } from "react";
import "./DynamicHomeWallpaper.css";
import {
  getActiveHomeWallpaper,
  getWallpaperImageSrc,
  EVENT_HOME_WALLPAPER_CHANGED,
} from "./homeWallpapers";

export default function DynamicHomeWallpaper() {
  const [config, setConfig] = useState(getActiveHomeWallpaper);

  useEffect(() => {
    const handleUpdate = (e) => {
      if (e?.detail) {
        setConfig(e.detail);
      } else {
        setConfig(getActiveHomeWallpaper());
      }
    };

    window.addEventListener(EVENT_HOME_WALLPAPER_CHANGED, handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      window.removeEventListener(EVENT_HOME_WALLPAPER_CHANGED, handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const imageSrc = getWallpaperImageSrc(config);
  const blurPx = Number(config?.blur || 0);
  const dimPercent = Number(config?.dim || 0);
  const showVignette = config?.vignette !== false;

  return (
    <div className="dynamic-home-wallpaper-container" aria-hidden="true">
      {/* Dynamic Background Image */}
      <div
        className="dynamic-home-bg-image"
        style={{
          backgroundImage: `url("${imageSrc}")`,
          filter: blurPx > 0 ? `blur(${blurPx}px) contrast(1.04) saturate(1.08)` : undefined,
          transform: blurPx > 0 ? "scale(1.04)" : "scale(1.0)",
        }}
      />

      {/* Dim Overlay */}
      {dimPercent > 0 && (
        <div
          className="dynamic-home-dim-overlay"
          style={{ opacity: dimPercent / 100 }}
        />
      )}

      {/* Ambient Vignette */}
      {showVignette && <div className="dynamic-home-frost-vignette" />}
    </div>
  );
}
