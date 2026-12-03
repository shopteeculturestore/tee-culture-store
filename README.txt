TEE CULTURE WEBSITE

This package includes the static storefront plus a Netlify Function for a secure Printful connection check.

IMPORTANT:
- Keep PRINTFUL_API_TOKEN stored only in Netlify Environment Variables, with Functions scope.
- Never put the token in index.html, browser JavaScript, a public repository, or a screenshot.
- The function endpoint is /.netlify/functions/printful-status.
- This endpoint only checks the Printful connection and returns store names/IDs. It does not create products or submit orders.
- The site must be deployed with Netlify's build/deploy workflow (for example, a Git-connected deploy or Netlify CLI) so the function is built. A simple static drag-and-drop deploy may publish only the HTML/assets and not build functions.

After deployment, visit:
https://YOUR-SITE.netlify.app/.netlify/functions/printful-status

A successful response contains {"ok":true,"connected":true,"stores":[...]}. Do not share any secret values.
