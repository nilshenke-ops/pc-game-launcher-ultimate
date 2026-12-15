import { describe, expect, it } from "vitest";
import { fitSize, frameTimes, isImage, isVideo, visionPrompt } from "./jarvis-vision";

describe("jarvis vision", () => {
  it("spaces video frames evenly", () => {
    const t = frameTimes(60);
    expect(t).toHaveLength(6);
    expect(t[0]).toBeGreaterThan(0); expect(t[5]).toBeLessThan(60);
    expect(frameTimes(1)).toHaveLength(2);
    expect(frameTimes(0)).toEqual([0]);
  });
  it("fits sizes", () => {
    expect(fitSize(4000, 2000, 1000)).toEqual({ w: 1000, h: 500 });
    expect(fitSize(100, 50, 1000)).toEqual({ w: 100, h: 50 });
  });
  it("recognises file types", () => {
    expect(isImage({ type: "image/png" })).toBe(true);
    expect(isImage({ type: "image/svg+xml" })).toBe(false);
    expect(isVideo({ type: "video/mp4" })).toBe(true);
  });
  it("tells the AI that video frames are frames", () => {
    expect(visionPrompt("Was passiert?", { kind: "video", frames: ["a", "b"] })).toContain("2 Einzelbilder");
    expect(visionPrompt("", { kind: "image", frames: ["a"] })).toContain("Frage:");
  });
});
