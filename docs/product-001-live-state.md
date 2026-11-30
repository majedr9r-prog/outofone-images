# work no. 001: what is in Salla now (checked 29 Nov 2026, 21:59; updated 30 Nov 2026, 17:35)

## Update 30 Nov 2026
- **Renamed** to «بين النخيل، مملكة · work no. 001» (owner, 16:49; comma added 17:00). The slug `بين-النخيل-مملكة` and the ALT texts have no comma (Salla ALT rejects punctuation). Changed: product name, description first line, SEO title, URL slug (`/بين-النخيل-مملكة/p201813095`), the ALT text of the four photos that had the name, the home-page wall entry (theme JS `WORKS`), the posts/story/TikTok files and the thank-you card. Old links still open, because Salla finds the product by its number.
- **Published 30 Nov 2026, 17:29** (owner: «ننزل الصورة»): status sale + web channel; home wall entry back to `'001'` (title «بين النخيل، مملكة», link `/بين-النخيل-مملكة/p201813095`). Checked live: home wall card → product page, configurator, price 807 → 1,078 for 50×70 burgundy satin + sand mat, cart shows the artwork with its add-ons as sub-lines; the test cart was emptied.
- Add-ons now have **max 1 per order** each. Salla shows this as «أقصى كمية لكل عميل», but it is the per-order limit. There are no lifetime limits (no «قيود المنتج»), so a returning customer can buy another frame with another work.
- Category «لوحات فوتوغرافية» (33270643) and tags were added for Salla's quality score (83%); the tag links and the header category link are hidden by `code/ooo-hide.js`.
- SKU is OOO-001 (the SKU row is hidden on the page by `ooo-nosku`).

## Products
| id | name | price | notes |
|---|---|---|---|
| 201813095 | بين النخيل، مملكة · work no. 001 | 807 | qty 1, max 1 per order; weight 5 kg (placeholder, real weight unknown); ordinary glass included at no cost; description has no story |
| 1865887862 | إضافة · المقاس والبرواز | 0 + variant price | option 1986806784; 15 values (40×50 thin is in the base, no line) |
| 587206932 | إضافة · المات | 87 | option 283417305; 6 colours, all 87 (mat is always 5 cm, so the price is fixed) |
| 136241476 | إضافة · ورق Edition المطفي | 0 + variant price | option 1487872864: 40×50 +71, 50×70 +124, 70×90 +225 |
| 1441101747 | إضافة · القزاز المطفي | 150 | optional |

## Prices (Majed, 29 Nov 2026)
- Base: 807 = cost + 28 shipping + 500. It covers 40×50, a thin frame, Luster paper and ordinary glass.
- The ordinary glass is free and has no cost, so the profit stays 500.
- Mat: +87, fixed.
- Anti-reflective glass: +150, optional. Not 180.
- Size/frame and paper: the existing table.

## Configurator (installed 29 Nov 2026, 21:54, approved by Majed)
- Code and mockups live in the public repo **github.com/majedr9r-prog/outofone-images**:
  - `code/ooo-cfg.js` and `code/ooo-cfg.css`
  - `w001/` holds the 126 mockups for 001 (1400 px, JPEG q84)
- They are served by jsDelivr:
  - code: `@95907aedbab05c1b7e91f7881fa528f1388d75af` (pinned commit)
  - mockups: `@main`
- Theme JS (تخصيص متقدم → JavaScript): a small loader block at the end loads the CSS and JS from jsDelivr, on product pages only (URL has `/p<digits>`).
  - **To update the code:** push to the repo, then change the SHA in the loader.
- The other chat's configurator draft (JS from line 81, CSS from line 95) is kept but switched off:
  - JS: wrapped in `if (window.OOO_LEGACY_CFG) { … }`
  - CSS: wrapped in `@media not all { … }`
  - Both used the same `ooo-cfg` class names, which is why the old CSS had to be switched off.

## Configurator ids (in ooo-cfg.js v4, `ADDONS`)
- Frame values:
  - 40×50: F3 1186930010, F4 277101659, F5 1650547364
  - 50×70: F1 1011775909, F2 236230822, F6 1542563751, F3 903792288, F4 129754529, F5 1367344290
  - 70×90: F1 594355107, F2 2102018732, F6 1326932397, F3 419266734, F4 1792716719, F5 1151848104
- Mat values: HW6401 2121365787, HW6501 1946273382, HW6302 332072032, HW6102 1838162785, HW6100 1528856684, HW6500 890089325.
- Paper values: 1294680577 / 519069954 / 1759412227.
- Glass: product 1441101747, no options.

## Visibility test, 21:56–21:58 (29 Nov)
- Status `sale` alone did not publish the product. It also needed `show_in_web: true`, which adds the «web» channel. Setting it hidden again removes the channel.
- **For a launch:** publish it (status sale + show_in_web), rename the home wall entry back to `'001'`, wait a few minutes, open the page, test the configurator and a cart run, then announce.

## Other notes
- Salla created the glass add-on as «sale» even though the request said hidden; it was set back to hidden within a minute. Check the status after creating any product.
- Salla's cart page moves to the home page in-page (history.pushState). The home block remounts itself on address changes, and `code/ooo-softnav.js` reloads any other page reached that way or restored from the back/forward cache.
