import type { CSSProperties } from "react";

/**
 * Support chat launcher — same markup/classes as the original's (3rd-party) chat widget
 * but self-contained: just the pill button with the headset mask icon from site.css.
 */
export function ChatLauncher() {
  return (
    <div className="chat-launcher">
      <button type="button" className="chat-launcher-btn" aria-label="پشتیبانی سواپ‌ولت" style={{ "--x": "0" } as CSSProperties}>
        <span className="chat-launcher-icon" aria-hidden="true" />
        پشتیبانی سواپ‌ولت
      </button>
    </div>
  );
}
