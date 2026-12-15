import assert from "node:assert/strict";
import test from "node:test";

import { textCarries } from "./select";

const YALLA = ["yalla", "yallah", "يلا", "ياللا"] as const;
const KHALAS = ["khalas", "khalaas", "خلاص"] as const;

const sincerity = {
  description:
    "قليلاً من العمل إذا برز من قلب زاهد خير من كثير بلا إخلاص. A little work with sincerity.",
  handle: "ma-qalla-amalun-sweatshirt",
  title: "ما قلّ عملٌ برز من قلب زاهد Sweatshirt",
};

test("يلا and خلاص do not match inside قليلاً or إخلاص", () => {
  assert.equal(textCarries(sincerity, YALLA), false);
  assert.equal(textCarries(sincerity, KHALAS), false);
  assert.equal(
    textCarries({ description: "جميلاً وطويلاً", handle: "long", title: "Line" }, YALLA),
    false,
  );
});

test("whole words match, including Arabic clitics and diacritics", () => {
  assert.equal(
    textCarries({ description: "", handle: "yalla-hoodie", title: "Yalla hoodie" }, YALLA),
    true,
  );
  assert.equal(
    textCarries({ description: "ويلا يا صديقي", handle: "note", title: "Note" }, ["يلا"]),
    true,
  );
  assert.equal(
    textCarries({ description: "والخلاص ثم ننام", handle: "note", title: "Note" }, ["خلاص"]),
    true,
  );
  assert.equal(textCarries({ description: "", handle: "word", title: "يَلَاّ" }, ["يلا"]), true);
  assert.equal(
    textCarries({ description: "say in sha allah today", handle: "note", title: "Note" }, [
      "in sha allah",
    ]),
    true,
  );
});

test("a needle does not match inside a longer Latin word", () => {
  assert.equal(
    textCarries({ description: "", handle: "notyalla", title: "notyalla" }, ["yalla"]),
    false,
  );
  assert.equal(
    textCarries({ description: "", handle: "yallah-only", title: "Yallah" }, ["yalla"]),
    false,
  );
  assert.equal(
    textCarries({ description: "The word is yallah.", handle: "page", title: "Page" }, ["yalla"]),
    false,
  );
});
