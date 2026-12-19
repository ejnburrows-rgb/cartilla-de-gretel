import { describe, it, expect } from "vitest";
import { isLiveClassesEnabled, isTeacherSignupEnabled } from "@/lib/pilot-gate";

describe("device-only pilot safety gate (Issue #387)", () => {
  it("disables live classes and teacher signup by default in production and development builds", () => {
    expect(isLiveClassesEnabled({ MODE: "production" })).toBe(false);
    expect(isTeacherSignupEnabled({ MODE: "production" })).toBe(false);
    expect(isLiveClassesEnabled({ MODE: "development" })).toBe(false);
    expect(isTeacherSignupEnabled({ MODE: "development" })).toBe(false);
  });

  it("disables live classes when VITE_CRM_REVIEW is true even in test mode", () => {
    expect(isLiveClassesEnabled({ MODE: "test", VITE_CRM_REVIEW: "true" })).toBe(false);
  });

  it("allows live classes only when explicitly opted in via VITE_ENABLE_LIVE_CLASSES=true", () => {
    expect(
      isLiveClassesEnabled({ MODE: "production", VITE_ENABLE_LIVE_CLASSES: "true" }),
    ).toBe(true);
    expect(
      isTeacherSignupEnabled({ MODE: "production", VITE_ENABLE_LIVE_CLASSES: "true" }),
    ).toBe(true);
  });

  it("respects explicit opt-out VITE_ENABLE_LIVE_CLASSES=false in test mode", () => {
    expect(
      isLiveClassesEnabled({ MODE: "test", VITE_ENABLE_LIVE_CLASSES: "false" }),
    ).toBe(false);
  });
});
