import assert from "node:assert/strict";
import test from "node:test";

import { checkoutUrlForLocale } from "./index";

const CART = "https://checkout.shirtat.co/cart/c/hWN3abc";

test("english checkout urls are unchanged", () => {
  const decorated = `${CART}?attributes%5B_ga_cid%5D=1.2&gclid=g#pay`;
  assert.equal(checkoutUrlForLocale(decorated, "en"), decorated);
  assert.equal(
    checkoutUrlForLocale("/cart/555:1?payment=shop_pay", "en"),
    "/cart/555:1?payment=shop_pay",
  );
  assert.equal(checkoutUrlForLocale("", "ar"), "");
});

test("arabic shoppers get a locale on the checkout permalink", () => {
  assert.equal(checkoutUrlForLocale(CART, "ar"), `${CART}?locale=ar`);
  assert.equal(
    checkoutUrlForLocale(`${CART}?attributes%5B_ga_cid%5D=1.2&gclid=g#pay`, "ar"),
    `${CART}?attributes%5B_ga_cid%5D=1.2&gclid=g&locale=ar#pay`,
  );
  assert.equal(checkoutUrlForLocale(`${CART}?locale=en`, "ar"), `${CART}?locale=ar`);
  assert.equal(checkoutUrlForLocale(`${CART}?locale=ar`, "ar"), `${CART}?locale=ar`);
  assert.equal(
    checkoutUrlForLocale(
      "https://checkout.shirtat.co/checkouts/cn/hWN3abc/en-us/information",
      "ar",
    ),
    "https://checkout.shirtat.co/checkouts/cn/hWN3abc/ar/information?locale=ar",
  );
  assert.equal(
    checkoutUrlForLocale("https://shirtatco.myshopify.com/cart/c/hWN3abc", "ar"),
    "https://shirtatco.myshopify.com/cart/c/hWN3abc?locale=ar",
  );
  assert.equal(
    checkoutUrlForLocale("/cart/555:1?payment=shop_pay", "ar"),
    "/cart/555:1?payment=shop_pay&locale=ar",
  );
  assert.equal(
    checkoutUrlForLocale("/checkout?payment=shop_pay", "ar"),
    "/checkout?payment=shop_pay&locale=ar",
  );
});

test("arabic locale is not added to storefront pages or other hosts", () => {
  assert.equal(
    checkoutUrlForLocale("https://shirtat.co/ar/products/tafakkar-t-shirt", "ar"),
    "https://shirtat.co/ar/products/tafakkar-t-shirt",
  );
  assert.equal(
    checkoutUrlForLocale("/products/tafakkar-t-shirt", "ar"),
    "/products/tafakkar-t-shirt",
  );
  assert.equal(checkoutUrlForLocale("/cart", "ar"), "/cart");
  assert.equal(
    checkoutUrlForLocale("https://shop.app/checkout/cn/hWN3abc/en-us/shoppay", "ar"),
    "https://shop.app/checkout/cn/hWN3abc/en-us/shoppay",
  );
  assert.equal(
    checkoutUrlForLocale("https://evil.example/cart/c/hWN3abc", "ar"),
    "https://evil.example/cart/c/hWN3abc",
  );
  assert.equal(checkoutUrlForLocale("not a url", "ar"), "not a url");
});
