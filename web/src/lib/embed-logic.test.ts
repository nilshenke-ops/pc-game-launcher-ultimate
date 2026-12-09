import { describe, expect, it } from "vitest";
import { embedUrl, parseSpotify, parseTwitch, parseYouTube, twitchChatUrl } from "./embed-logic";

const ID = "37i9dQZF1DXcBWIGoYBM5M";
describe("Spotify", () => {
  it("liest Link, internationalen Link und URI", () => {
    expect(parseSpotify(`https://open.spotify.com/playlist/${ID}?si=abc`)).toEqual({ service: "spotify", kind: "playlist", id: ID });
    expect(parseSpotify(`https://open.spotify.com/intl-de/track/${ID}`)?.kind).toBe("track");
    expect(parseSpotify(`spotify:album:${ID}`)?.kind).toBe("album");
  });
  it("lehnt fremde Hosts und falsche IDs ab", () => {
    expect(parseSpotify(`https://evil.example/playlist/${ID}`)).toBeNull();
    expect(parseSpotify(`http://open.spotify.com/playlist/${ID}`)).toBeNull();
    expect(parseSpotify("https://open.spotify.com/playlist/kurz")).toBeNull();
    expect(parseSpotify(`https://open.spotify.com.evil.example/track/${ID}`)).toBeNull();
  });
  it("baut nur die feste Embed-Adresse", () => { expect(embedUrl({ service: "spotify", kind: "track", id: ID }, "x")).toBe(`https://open.spotify.com/embed/track/${ID}`); });
});
describe("YouTube", () => {
  it("liest alle üblichen Formen", () => {
    expect(parseYouTube("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=5")?.id).toBe("dQw4w9WgXcQ");
    expect(parseYouTube("https://youtu.be/dQw4w9WgXcQ")?.id).toBe("dQw4w9WgXcQ");
    expect(parseYouTube("https://www.youtube.com/shorts/dQw4w9WgXcQ")?.id).toBe("dQw4w9WgXcQ");
    expect(parseYouTube("https://www.youtube.com/playlist?list=PLabcdefghijk123")).toEqual({ service: "youtube", kind: "playlist", id: "PLabcdefghijk123" });
  });
  it("lehnt andere Seiten ab", () => { expect(parseYouTube("https://evil.example/watch?v=dQw4w9WgXcQ")).toBeNull(); expect(parseYouTube("kein link")).toBeNull(); });
  it("nutzt youtube-nocookie", () => { expect(embedUrl({ service: "youtube", kind: "video", id: "dQw4w9WgXcQ" }, "x")).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"); });
});
describe("Twitch", () => {
  it("nimmt Kanalnamen und Links", () => {
    expect(parseTwitch("Shroud")?.id).toBe("shroud");
    expect(parseTwitch("https://www.twitch.tv/shroud")?.id).toBe("shroud");
    expect(parseTwitch("https://evil.example/shroud")).toBeNull();
    expect(parseTwitch("a b")).toBeNull();
  });
  it("setzt parent", () => {
    expect(embedUrl({ service: "twitch", kind: "channel", id: "shroud" }, "localhost")).toContain("parent=localhost");
    expect(twitchChatUrl("shroud", "a.b")).toContain("/embed/shroud/chat?parent=a.b");
  });
});
