import assert from "node:assert/strict";
import { test } from "node:test";
import { draw } from "./odds";
import { rateFor } from "./odds";
import { parseOptions } from "./options";
import { parseRate } from "./options";

test("a text keeps its rate and another text gets another", () => {
  const first = rateFor("shop", "add", "Better coffee", 0.25);
  assert.equal(rateFor("shop", "add", "Better coffee", 0.25), first);
  assert.notEqual(rateFor("shop", "add", "Slow mornings", 0.25), first);
  assert.notEqual(rateFor("other", "add", "Better coffee", 0.25), first);
  assert.notEqual(rateFor("shop", "order", "Better coffee", 0.25), first);
});

test("rates stay around the base and never pass 1", () => {
  for (let i = 0; i < 1000; i++) {
    const rate = rateFor("shop", "order", `label ${i}`, 0.4);
    assert.ok(rate >= 0.2 && rate < 0.6);
    assert.ok(rateFor("shop", "order", `label ${i}`, 0.9) <= 1);
  }
});

test("draws spread over the unit interval", () => {
  const mean = Array.from({ length: 10_000 }, (_, i) => draw("shop", i)).reduce((a, b) => a + b) / 10_000;
  assert.ok(Math.abs(mean - 0.5) < 0.02);
});

test("rates read per second and per minute", () => {
  assert.equal(parseRate("1/s"), 1);
  assert.equal(parseRate("30/m"), 0.5);
  for (const bad of ["1", "0/s", "-1/s", "1/h"]) assert.throws(() => parseRate(bad));
});

test("flags are read, and bad ones refused", () => {
  const options = parseOptions(["--", "--visitors", "3000", "--rate", "2/s", "--add-rate", "0.1"]);
  assert.equal(options?.visitors, 3000);
  assert.equal(options?.perSecond, 2);
  assert.equal(options?.addRate, 0.1);
  assert.equal(parseOptions(["--help"]), null);
  for (const bad of [["--visitors", "0"], ["--add-rate", "2"], ["--order-rate", ""], ["--nope"]]) {
    assert.throws(() => parseOptions(bad));
  }
});
