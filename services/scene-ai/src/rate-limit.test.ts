import { describe, expect, it } from "vitest";
import { HOUR_MS, createRateLimiter } from "./rate-limit";

function setup(limit = 10) {
  let time = 1_000_000;
  const limiter = createRateLimiter({ limit, now: () => time });
  return { limiter, advance: (ms: number) => (time += ms) };
}

describe("rate limiter (Req 3.4)", () => {
  it("allows 10 requests from one IP", () => {
    const { limiter } = setup();
    for (let i = 0; i < 10; i++) {
      expect(limiter.check("1.1.1.1").allowed, `request ${i + 1}`).toBe(true);
    }
  });

  it("blocks the 11th request within the hour and says when to retry", () => {
    const { limiter, advance } = setup();
    for (let i = 0; i < 10; i++) limiter.check("1.1.1.1");
    advance(60_000);
    const decision = limiter.check("1.1.1.1");
    expect(decision.allowed).toBe(false);
    expect(decision.allowed === false && decision.retryAfterSeconds).toBe(3540);
  });

  it("counts each IP separately", () => {
    const { limiter } = setup();
    for (let i = 0; i < 10; i++) limiter.check("1.1.1.1");
    expect(limiter.check("1.1.1.1").allowed).toBe(false);
    expect(limiter.check("2.2.2.2").allowed).toBe(true);
  });

  it("resets after an hour", () => {
    const { limiter, advance } = setup();
    for (let i = 0; i < 10; i++) limiter.check("1.1.1.1");
    expect(limiter.check("1.1.1.1").allowed).toBe(false);
    advance(HOUR_MS);
    expect(limiter.check("1.1.1.1").allowed).toBe(true);
  });

  it("is a sliding window: old requests expire one by one", () => {
    const { limiter, advance } = setup(2);
    limiter.check("a");
    advance(40 * 60_000);
    limiter.check("a");
    expect(limiter.check("a").allowed).toBe(false);
    advance(21 * 60_000); // the first request is now 61 minutes old
    expect(limiter.check("a").allowed).toBe(true);
    expect(limiter.check("a").allowed).toBe(false);
  });

  it("does not count blocked requests against the window", () => {
    const { limiter, advance } = setup(1);
    limiter.check("a");
    for (let i = 0; i < 5; i++) limiter.check("a");
    advance(HOUR_MS);
    expect(limiter.check("a").allowed).toBe(true);
  });

  it("honours a custom limit", () => {
    const { limiter } = setup(3);
    for (let i = 0; i < 3; i++) limiter.check("a");
    expect(limiter.check("a").allowed).toBe(false);
  });
});
