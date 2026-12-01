export type Mode = "full" | "lite" | "still";
export type ModeResult = { mode: Mode; reason: string; forced: boolean };

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

export function isTouch(): boolean {
  return !matchMedia("(hover: hover) and (pointer: fine)").matches;
}

function hasWebGL(strict: boolean): boolean {
  try {
    const gl = document
      .createElement("canvas")
      .getContext("webgl2", { failIfMajorPerformanceCaveat: strict });
    if (!gl) return false;
    // The particle physics needs to render into float textures.
    const ok = !!(
      gl.getExtension("EXT_color_buffer_float") ||
      gl.getExtension("EXT_color_buffer_half_float")
    );
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

/**
 * Picks Full, Lite or Still.
 * Reduced motion and Calm mode always win, even over ?mode=full.
 */
export function detectMode(calm: boolean): ModeResult {
  const nav = navigator as NavigatorHints;
  const asked = new URLSearchParams(location.search).get("mode");
  const still = (reason: string): ModeResult => ({ mode: "still", reason, forced: false });

  if (calm) return still("Calm mode is on");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches)
    return still("reduced motion is on in system settings");

  if (asked === "still") return { mode: "still", reason: "set in URL", forced: true };
  if (asked === "lite") return { mode: "lite", reason: "set in URL", forced: true };
  if (asked === "full") {
    return hasWebGL(false)
      ? { mode: "full", reason: "set in URL", forced: true }
      : still("WebGL 2 is not available");
  }

  if (nav.connection?.saveData) return still("data saver is on");
  if ((nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency || 8) <= 2)
    return still("low-power device");

  if (!hasWebGL(true))
    return { mode: "lite", reason: "no capable graphics chip found", forced: false };

  // Phones also start with particles (fewer of them). A slow frame rate drops them to Lite.
  return { mode: "full", reason: isTouch() ? "capable touch device" : "capable desktop", forced: false };
}
