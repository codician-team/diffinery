import { describe, expect, it } from "vitest";
import {
  decodePktLines,
  encodePktLine,
  flushPkt,
  utf8,
} from "../src/index.js";

describe("decodePktLines", () => {
  it("decodes data, flush, delim, and end packets", () => {
    const buf = new Uint8Array([
      ...encodePktLine(utf8("hello\n")),
      ...flushPkt(),
      ...utf8("00010002"),
    ]);
    const packets = decodePktLines(buf);
    expect(packets).toHaveLength(4);
    expect(packets[0]).toEqual({ type: "data", data: utf8("hello\n") });
    expect(packets[1]).toEqual({ type: "flush" });
    expect(packets[2]).toEqual({ type: "delim" });
    expect(packets[3]).toEqual({ type: "end" });
  });

  it.each(["000x", "001x", "002x", "+001", "00 0", "zzzz"])(
    "rejects length %s that is not four hex digits",
    (length) => {
      expect(() => decodePktLines(utf8(length))).toThrow(
        "bad pkt-line length",
      );
    },
  );

  it("rejects a length below the header size", () => {
    expect(() => decodePktLines(utf8("0003"))).toThrow(
      "pkt-line length below header size",
    );
  });

  it("rejects a truncated packet", () => {
    expect(() => decodePktLines(utf8("0009abc"))).toThrow(
      "truncated pkt-line",
    );
  });
});
