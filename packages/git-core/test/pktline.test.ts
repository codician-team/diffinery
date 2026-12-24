import { describe, expect, it } from "vitest";
import {
  concat,
  DELIM,
  FLUSH,
  pkt,
  readPkts,
  RESPONSE_END,
  utf8,
} from "../src/index.js";

describe("readPkts", () => {
  it("decodes data, flush, delim, and end packets", () => {
    const buf = concat([pkt("hello\n"), FLUSH, DELIM, RESPONSE_END]);
    const { pkts, offset } = readPkts(buf);
    expect(offset).toBe(buf.length);
    expect(pkts).toEqual([
      { type: "data", data: utf8("hello\n") },
      { type: "flush" },
      { type: "delim" },
      { type: "end" },
    ]);
  });

  it.each(["000x", "001x", "002x", "+001", "00 0", "zzzz"])(
    "rejects length %s that is not four hex digits",
    (length) => {
      expect(() => readPkts(utf8(length))).toThrow("bad pkt-line length");
    },
  );

  it("rejects a length below the header size", () => {
    expect(() => readPkts(utf8("0003"))).toThrow("truncated pkt-line");
  });

  it("rejects a truncated packet", () => {
    expect(() => readPkts(utf8("0009abc"))).toThrow("truncated pkt-line");
  });
});
