# Shopify Online Store Theme: Canonical URL and Noindex Fix

## Problem

Google Search Console shows that Google has indexed product pages on `checkout.shirtat.co` and selected them as the canonical URL instead of the corresponding `shirtat.co` pages. This is happening because:

1. The Shopify Online Store theme is accessible on `checkout.shirtat.co`
2. The theme lacks proper canonical tags pointing to `shirtat.co`
3. The theme lacks noindex meta tags

## Solution

You need to modify the Shopify Online Store theme to either:
- **Option A (Recommended)**: Add noindex tags and canonical URLs pointing to shirtat.co
- **Option B**: Redirect all product/collection pages to shirtat.co

## Option A: Add Noindex and Canonical Tags (Recommended)

### Step 1: Access the Shopify Theme Editor

1. Log in to Shopify Admin (shirtatco.myshopify.com)
2. Go to **Online Store** → **Themes**
3. Find your current theme and click **Actions** → **Edit code**

### Step 2: Edit theme.liquid

1. In the left sidebar, navigate to **Layout** → `theme.liquid`
2. Find the `<head>` section (should be near the top of the file)
3. Add this code inside the `<head>` tag, preferably near the top after the charset/viewport tags:

```liquid
{% comment %}
Prevent indexing of checkout.shirtat.co and set canonical to shirtat.co
{% endcomment %}

{%- if request.host contains 'checkout.shirtat.co' or request.host contains 'myshopify.com' -%}
  {%- comment -%}Prevent Google from indexing the Shopify-hosted theme{%- endcomment -%}
  <meta name="robots" content="noindex,nofollow">
  
  {%- comment -%}Set canonical URL to the headless storefront{%- endcomment -%}
  {%- if template.name == 'product' -%}
    <link rel="canonical" href="https://shirtat.co/products/{{ product.handle }}">
  {%- elsif template.name == 'collection' -%}
    <link rel="canonical" href="https://shirtat.co/collections/{{ collection.handle }}">
  {%- elsif template.name == 'page' -%}
    <link rel="canonical" href="https://shirtat.co/pages/{{ page.handle }}">
  {%- elsif template.name == 'blog' -%}
    <link rel="canonical" href="https://shirtat.co/blogs/{{ blog.handle }}">
  {%- elsif template.name == 'article' -%}
    <link rel="canonical" href="https://shirtat.co/blogs/{{ blog.handle }}/{{ article.handle }}">
  {%- elsif template.name == 'index' -%}
    <link rel="canonical" href="https://shirtat.co/">
  {%- endif -%}
{%- endif -%}
```

### Step 3: Handle Arabic URLs

Since shirtat.co has Arabic pages at `/ar`, you may also want to add hreflang tags:

```liquid
{%- if request.host contains 'checkout.shirtat.co' or request.host contains 'myshopify.com' -%}
  {%- if template.name == 'product' -%}
    <link rel="alternate" hreflang="en" href="https://shirtat.co/products/{{ product.handle }}">
    <link rel="alternate" hreflang="ar" href="https://shirtat.co/ar/products/{{ product.handle }}">
    <link rel="alternate" hreflang="x-default" href="https://shirtat.co/products/{{ product.handle }}">
  {%- elsif template.name == 'collection' -%}
    <link rel="alternate" hreflang="en" href="https://shirtat.co/collections/{{ collection.handle }}">
    <link rel="alternate" hreflang="ar" href="https://shirtat.co/ar/collections/{{ collection.handle }}">
    <link rel="alternate" hreflang="x-default" href="https://shirtat.co/collections/{{ collection.handle }}">
  {%- endif -%}
{%- endif -%}
```

### Step 4: Save and Test

1. Click **Save** in the top right corner
2. Visit a product page on `checkout.shirtat.co` (e.g., `https://checkout.shirtat.co/products/tafakkar-t-shirt`)
3. View the page source (right-click → View Page Source)
4. Verify that you see:
   - `<meta name="robots" content="noindex,nofollow">`
   - `<link rel="canonical" href="https://shirtat.co/products/tafakkar-t-shirt">`

### Step 5: Request Re-indexing

After deploying the fix:

1. Go to [Google Search Console](https://search.google.com/search-console)
2. Use the **URL Inspection** tool
3. For each affected product page on `checkout.shirtat.co`:
   - Inspect the URL
   - Wait for the check to complete
   - If it still shows the old version, click **Request Indexing**
4. For the shirtat.co versions:
   - Inspect each `https://shirtat.co/products/...` URL
   - Click **Request Indexing** to tell Google about the canonical

## Option B: Redirect to shirtat.co (Alternative)

If you prefer to redirect instead of using noindex:

### Step 1: Edit theme.liquid

Add this JavaScript at the end of the `<head>` section:

```liquid
{% comment %}
Redirect checkout.shirtat.co pages to shirtat.co
{% endcomment %}

{%- if request.host contains 'checkout.shirtat.co' -%}
<script>
(function() {
  var path = window.location.pathname;
  
  // Don't redirect checkout, cart, or account pages
  if (path.indexOf('/checkouts/') === 0 || 
      path.indexOf('/cart') === 0 || 
      path.indexOf('/account') === 0) {
    return;
  }
  
  // Redirect to shirtat.co
  var newUrl = 'https://shirtat.co' + path + window.location.search + window.location.hash;
  window.location.replace(newUrl);
})();
</script>
{%- endif -%}
```

**Note**: This approach uses JavaScript, so it's not ideal for SEO. Option A (noindex + canonical) is better.

## Verification Checklist

After implementing the fix:

- [ ] Product pages on checkout.shirtat.co have `<meta name="robots" content="noindex,nofollow">`
- [ ] Product pages on checkout.shirtat.co have canonical tags pointing to `shirtat.co/products/...`
- [ ] Collection pages on checkout.shirtat.co have the same treatment
- [ ] The Next.js app at shirtat.co continues to work normally
- [ ] Checkout still works at checkout.shirtat.co/checkouts/...
- [ ] Request re-indexing in Google Search Console for affected URLs

## Additional Notes

- **Checkout pages** (`/checkouts/...`, `/cart`, `/account`) should NOT be redirected - they need to stay on checkout.shirtat.co
- The noindex/canonical approach (Option A) is safer because it doesn't interfere with the checkout flow
- It may take 1-2 weeks for Google to re-index and recognize the canonical URLs
- Monitor Google Search Console for improvements in canonical URL selection

## Related Files in This Repo

This Next.js app already correctly sets:
- Canonical URLs via `lib/seo/index.ts` → `buildAlternates()`
- Sitemap at `/sitemap.xml` (only includes shirtat.co URLs)
- Robots.txt at `/robots.ts` (doesn't reference checkout.shirtat.co)
- All metadata points to shirtat.co (configured in `lib/config/index.ts`)

The issue is purely on the Shopify Online Store theme side.

## Verification: Check Next.js App Configuration

Before implementing the Shopify theme fix, verify that the Next.js app is correctly configured:

### 1. Check Production Environment Variable

On Vercel, ensure that `VERCEL_PROJECT_PRODUCTION_URL` is set to `shirtat.co` (Vercel sets this automatically for production deployments).

You can verify by checking:
```bash
# In Vercel dashboard
Project Settings → Environment Variables → Check that the production domain is shirtat.co
```

### 2. Test Canonical URLs on shirtat.co

Visit a few product pages on shirtat.co and check the HTML source:

```html
<!-- Should see this for English product pages: -->
<link rel="canonical" href="https://shirtat.co/products/tafakkar-t-shirt" />

<!-- And hreflang tags like: -->
<link rel="alternate" hreflang="en" href="https://shirtat.co/products/tafakkar-t-shirt" />
<link rel="alternate" hreflang="ar" href="https://shirtat.co/ar/products/tafakkar-t-shirt" />
<link rel="alternate" hreflang="x-default" href="https://shirtat.co/products/tafakkar-t-shirt" />
```

### 3. Check Sitemap

Visit `https://shirtat.co/sitemap.xml` and verify:
- All URLs point to `shirtat.co` (not checkout.shirtat.co)
- Both English and Arabic product URLs are included
- No duplicate entries

### 4. Test a Product Page

1. Visit `https://shirtat.co/products/tafakkar-t-shirt`
2. Check that the page loads correctly
3. Verify the canonical URL in the HTML source
4. Add to cart and verify checkout redirects to `checkout.shirtat.co` (this is correct behavior)

If all of these check out, the Next.js app is configured correctly and the issue is entirely on the Shopify theme side.
