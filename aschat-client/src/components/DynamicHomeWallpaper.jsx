import "./DynamicHomeWallpaper.css";

export default function DynamicHomeWallpaper() {
  return (
    <div className="dynamic-home-wallpaper-container" aria-hidden="true">
      {/* High-Resolution Static Mountain Landscape Wallpaper */}
      <div className="dynamic-home-bg-image" />

      {/* Subtle Depth Edge Vignette */}
      <div className="dynamic-home-frost-vignette" />
    </div>
  );
}
