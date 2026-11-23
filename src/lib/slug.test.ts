import { describe, expect, it } from "vitest";
import { extractSlug, slugify } from "./slug";

describe("slug", () => {
  it("turns an alliance tag into a link code", () => {
    expect(slugify("AmGD #2099")).toBe("amgd-2099");
  });
  it("reads the code from a pasted room link", () => {
    expect(extractSlug("https://x.app/alianca/amgd-2099")).toBe("amgd-2099");
  });
});
