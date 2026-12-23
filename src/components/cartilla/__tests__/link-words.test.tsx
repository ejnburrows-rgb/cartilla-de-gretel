/**
 * The link words above the reading: one pill per printed word, and no empty
 * frame on the pages whose lesson has none.
 *
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { FaithfulPageRenderer } from "../FaithfulPageRenderer";

afterEach(() => cleanup());

const lessonOf = (page: number) => 7 + Math.floor((page - 19) / 4);
function pillsOn(page: number) {
  const { container } = render(<FaithfulPageRenderer pageNumber={page} lessonNumber={lessonOf(page)} native />);
  expect(container.querySelector(".fp-region--reading-sentences"), `page ${page} reading`).not.toBeNull();
  return [...container.querySelectorAll(".fp-native-sight-word")].map((pill) => pill.textContent);
}

describe("link words on the letter pages", () => {
  it.each([
    [29, ["es", "de", "un", "está", "en", "la", "el"]],
    [33, ["tiene", "patio", "no"]],
    [37, ["son", "están"]],
    [45, ["esa", "a"]],
    [53, ["alto", "con", "bueno"]],
  ])("page %i shows each printed word on its own", (page, words) => {
    expect(pillsOn(page)).toEqual(words);
  });

  it.each([[21, "y"], [25, "yo"], [41, "también"], [49, "del"], [61, "bien"], [73, "hay"]])(
    "page %i keeps its single word",
    (page, word) => expect(pillsOn(page)).toEqual([word]),
  );

  it.each([57, 65, 69, 77, 81, 85, 89])("page %i has no link words and shows no empty frame", (page) => {
    expect(pillsOn(page)).toEqual([]);
  });
});
