import React, { useState, useEffect, useRef } from "react";
import "./HomeWallpaperCustomizer.css";
import {
  HOME_WALLPAPERS,
  DEFAULT_WALLPAPER_CONFIG,
  getActiveHomeWallpaper,
  saveActiveHomeWallpaper,
  getWallpaperImageSrc,
} from "./homeWallpapers";

export default function HomeWallpaperCustomizer({ onNotice }) {
  const [config, setConfig] = useState(getActiveHomeWallpaper);
  const [customUrlInput, setCustomUrlInput] = useState("");
  const [activeTab, setActiveTab] = useState("presets"); // "presets" | "custom"
  const fileInputRef = useRef(null);

  useEffect(() => {
    setConfig(getActiveHomeWallpaper());
  }, []);

  const handleSelectPreset = (preset) => {
    const updated = {
      ...config,
      id: preset.id,
      type: "preset",
      customUrl: "",
    };
    setConfig(updated);
    saveActiveHomeWallpaper(updated);
    if (onNotice) onNotice(`Applied "${preset.name}" home wallpaper.`);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      if (onNotice) onNotice("Please select a valid image file (JPG, PNG, WebP).");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      if (onNotice) onNotice("Image is too large. Please select an image under 8MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      const updated = {
        ...config,
        id: "custom",
        type: "custom_upload",
        customUrl: dataUrl,
      };
      setConfig(updated);
      saveActiveHomeWallpaper(updated);
      if (onNotice) onNotice("Custom wallpaper uploaded and applied successfully!");
    };
    reader.readAsDataURL(file);
  };

  const handleApplyCustomUrl = (e) => {
    e.preventDefault();
    if (!customUrlInput.trim()) return;

    const trimmed = customUrlInput.trim();
    const updated = {
      ...config,
      id: "custom",
      type: "custom_url",
      customUrl: trimmed,
    };
    setConfig(updated);
    saveActiveHomeWallpaper(updated);
    setCustomUrlInput("");
    if (onNotice) onNotice("Custom wallpaper URL applied!");
  };

  const handleUpdateSetting = (key, value) => {
    const updated = {
      ...config,
      [key]: value,
    };
    setConfig(updated);
    saveActiveHomeWallpaper(updated);
  };

  const handleResetToDefault = () => {
    setConfig(DEFAULT_WALLPAPER_CONFIG);
    saveActiveHomeWallpaper(DEFAULT_WALLPAPER_CONFIG);
    if (onNotice) onNotice("Reset to default Alpine Twilight wallpaper.");
  };

  const currentImageSrc = getWallpaperImageSrc(config);
  const activePreset = HOME_WALLPAPERS.find((w) => w.id === config.id);

  return (
    <section className="settings-card home-wallpaper-card">
      <div className="hw-header">
        <div className="hw-title-box">
          <h3>Home Screen Wallpaper &amp; Theme</h3>
          <p>
            Personalize your desktop background with ultra-HD curated landscapes, cyberpunk art, or your own custom image.
          </p>
        </div>
        <button
          type="button"
          className="hw-btn-reset"
          onClick={handleResetToDefault}
          title="Reset to default Alpine Twilight"
        >
          Reset Default
        </button>
      </div>

      {/* Active Wallpaper Preview Banner */}
      <div className="hw-active-preview-card">
        <div
          className="hw-preview-bg"
          style={{
            backgroundImage: `url("${currentImageSrc}")`,
            filter: config.blur > 0 ? `blur(${config.blur}px)` : undefined,
          }}
        />
        {config.dim > 0 && (
          <div
            className="hw-preview-dim"
            style={{ opacity: config.dim / 100 }}
          />
        )}
        <div className="hw-preview-content">
          <div className="hw-preview-badge">
            <span className="hw-badge-dot" />
            Active Home Wallpaper
          </div>
          <h4 className="hw-preview-name">
            {config.type === "preset"
              ? activePreset?.name || "Alpine Twilight"
              : "Custom Wallpaper"}
          </h4>
          <p className="hw-preview-desc">
            {config.type === "preset"
              ? activePreset?.description
              : "Custom personalized background applied to your Home desktop."}
          </p>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="hw-tab-bar">
        <button
          type="button"
          className={`hw-tab-btn ${activeTab === "presets" ? "active" : ""}`}
          onClick={() => setActiveTab("presets")}
        >
          🖼️ Curated HD Wallpapers
        </button>
        <button
          type="button"
          className={`hw-tab-btn ${activeTab === "custom" ? "active" : ""}`}
          onClick={() => setActiveTab("custom")}
        >
          ✨ Custom Wallpaper (Upload / URL)
        </button>
      </div>

      {/* ── TAB 1: Curated Presets ── */}
      {activeTab === "presets" && (
        <div className="hw-presets-grid">
          {HOME_WALLPAPERS.map((wp) => {
            const isSelected = config.type === "preset" && config.id === wp.id;
            return (
              <button
                key={wp.id}
                type="button"
                className={`hw-preset-card ${isSelected ? "is-active" : ""}`}
                onClick={() => handleSelectPreset(wp)}
              >
                <div
                  className="hw-preset-thumb"
                  style={{ backgroundImage: `url("${wp.preview}")` }}
                >
                  {isSelected && (
                    <div className="hw-selected-indicator">✓ Active</div>
                  )}
                </div>
                <div className="hw-preset-meta">
                  <strong className="hw-preset-title">{wp.name}</strong>
                  <span className="hw-preset-cat">{wp.category}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* ── TAB 2: Custom Wallpaper ── */}
      {activeTab === "custom" && (
        <div className="hw-custom-section">
          {/* File Upload Box */}
          <div className="hw-upload-box">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/png, image/jpeg, image/webp"
              onChange={handleFileUpload}
              style={{ display: "none" }}
            />
            <div className="hw-upload-icon">📁</div>
            <h4>Upload Image from Device</h4>
            <p>Select any high-resolution JPG, PNG, or WebP wallpaper (Up to 8MB)</p>
            <button
              type="button"
              className="hw-btn-upload"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose Image File
            </button>
          </div>

          {/* Direct URL Form */}
          <form className="hw-url-box" onSubmit={handleApplyCustomUrl}>
            <h4>Or Paste Direct Image Link</h4>
            <div className="hw-url-row">
              <input
                type="url"
                className="hw-url-input"
                placeholder="https://images.unsplash.com/... or your image link"
                value={customUrlInput}
                onChange={(e) => setCustomUrlInput(e.target.value)}
              />
              <button type="submit" className="hw-btn-url-apply">
                Apply URL
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Visual Tuning Controls ── */}
      <div className="hw-tuning-controls">
        <h4 className="hw-tuning-title">Visual Tuning &amp; Atmosphere</h4>
        <div className="hw-sliders-grid">
          {/* Dim Overlay */}
          <div className="hw-slider-item">
            <div className="hw-slider-label-row">
              <label>Background Dim</label>
              <span>{config.dim || 0}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="80"
              step="5"
              value={config.dim || 0}
              onChange={(e) => handleUpdateSetting("dim", Number(e.target.value))}
              className="hw-range-slider"
            />
            <span className="hw-slider-hint">
              Darkens the background to make app icons and labels pop with maximum contrast.
            </span>
          </div>

          {/* Frosted Blur */}
          <div className="hw-slider-item">
            <div className="hw-slider-label-row">
              <label>Frosted Glass Blur</label>
              <span>{config.blur || 0}px</span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              step="1"
              value={config.blur || 0}
              onChange={(e) => handleUpdateSetting("blur", Number(e.target.value))}
              className="hw-range-slider"
            />
            <span className="hw-slider-hint">
              Applies a soft optical blur for an elegant minimalist desktop feel.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
