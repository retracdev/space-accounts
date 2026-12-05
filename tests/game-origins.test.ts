import { expect, it } from "vitest";
import { isRetracOrigin } from "../src/server/games";

it("trusts retrac.space and every HTTPS subdomain of it", () => {
  for (const origin of [
    "https://retrac.space", "https://chess.retrac.space", "https://toptext.retrac.space",
    "https://brand-new-game.retrac.space", "https://a.b.retrac.space",
  ]) expect(isRetracOrigin(origin)).toBe(true);
});

it("rejects anything that is not exactly an HTTPS retrac.space origin", () => {
  for (const origin of [
    null, "", "null", "not a url", "retrac.space", "toptext.retrac.space",
    "http://retrac.space", "http://chess.retrac.space", "wss://chess.retrac.space",
    "https://evil.test", "https://retrac.space.evil.test", "https://evilretrac.space",
    "https://x.retrac.space@evil.test", "https://chess.retrac.space:8443",
    "https://chess.retrac.space/", "https://chess.retrac.space/path", "https://chess.retrac.space?x",
    "https://Chess.retrac.space", '"https://chess.retrac.space"',
  ]) expect(isRetracOrigin(origin)).toBe(false);
});
