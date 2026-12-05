import tm from "../../components/title.module.css";

/** Pixel sliders, the SETTINGS button's icon. */
export function SlidersIcon() {
  return (
    <svg
      className={tm.settingsIcon}
      viewBox="0 0 9 9"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M0 1h9v1h-9zM0 4h9v1h-9zM0 7h9v1h-9zM2 0h2v3h-2zM5 3h2v3h-2zM3 6h2v3h-2z"
      />
    </svg>
  );
}
