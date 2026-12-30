# out of one: identity (approved, lowercase; guide v7, Nov 2026; edition wording changed 27 Nov 2026; postcard redesigned 28 Nov 2026; site hero «صورة وحدة» 29 Nov 2026; accent colour powder blue added 30 Nov 2026)

**Source of truth for all future work.** Every new deliverable (posts, stories, postcards, store assets, packaging, documents) follows this spec. If anything changes, the owner (Majed) will say so. Until then, do not redesign.

## Name and wordmark
- Name is always written **out of one**: lowercase, no capitals, no punctuation.
- Wordmark: **thmanyah serif display Regular**, upright. No italics, no ball terminals, no slanting, stretching, shadows, gradients, frames or added symbols.
- Wordmark only, with no symbol. Never repeat the name inside another element. The work number is separate information.
- Exception (owner decision, 27 Nov 2026): the edition line is now written `out of one`, so the name appears in the status line and on the stamp. Set it in sans (status line) or as the stamp, never as a second wordmark beside the logo.
- Clear space: the height of the letter "o" on every side. Minimum size: 80 px wide on screen, 22 mm in print.
- Artwork files (outlined, so no font is needed): `identity/logo/out-of-one_wordmark_{burgundy,ivory,black}.svg`.
- Allowed versions: burgundy on ivory (default), ivory on burgundy, black for one-colour print. The wordmark is never set in the accent blue.

## Colour (three main colours + one small accent, accent added 30 Nov 2026)
| role | hex | share |
|---|---|---|
| background (ivory) | #F3E7D5 | 60% |
| text | #2A0F1E | 25% |
| logo (burgundy) | #3B172A | 10% |
| accent (powder blue, «السماوي») | #B6D2E7 (RGB 182, 210, 231) | 5% at most |

- Secondary/muted text: text colour at reduced strength (#6E5560 was used; on burgundy #C9B4AE).
- Hairline rules: text colour at 30–35% opacity.
- No coral, no gradients, no shadows. The coral #ED8267 was dropped.

### Accent: powder blue #B6D2E7
- Owner's palette (30 Nov 2026): ivory · powder blue · burgundy, described as «راقي، هادئ، فني، كلاسيكي بلمسة عصرية». The hex was measured from the owner's palette image (flat swatch; the ivory and dark swatches in the same image read within a few RGB levels of #F3E7D5 and #2A0F1E, so the reading is reliable).
- Not the CSS/web «powderblue» (#B0E0E6); that one is greener. Use #B6D2E7.
- Small amounts only: one element per design, e.g. the link pill/button fill, a thin accent rule, a small status or detail line on burgundy.
- Contrast: on burgundy #3B172A 9.96:1 and with ink #2A0F1E 11.27:1 (both fine for text). On ivory only 1.29:1, so **never blue text or thin blue lines on ivory**; on ivory use it only as a filled shape with ink text on it.
- Never on or around the photograph: not as a mat, frame, tint, overlay or background directly behind the work. Not for the wordmark or the artwork title.

## Type
- Arabic and English headings (artwork title): **thmanyah serif display Regular**.
- Body, place, story, thank-you, and all data (status, work no.): **thmanyah sans Regular**.
- Font licence: commercial use in designs and logos is allowed. Do **not** modify the font files, redistribute or upload them, or ship them in any kit. Download only from font.thmanyah.com. Do not imply endorsement by Thmanyah. Kits ship outlined artwork plus a note to install the font.

## Voice
- Owner wants plain Gulf wording that sounds like the two of them, not polished/"AI" Arabic (28 Nov 2026).
- «وحدة», not «واحدة»: «طبعة وحدة», «صورة وحدة», «مرة وحدة» (owner, 29 Nov 2026). Site hero «صورة وحدة. طبعة وحدة.»; the hero paragraph now reads «تُطبع كل صورة مرة وحدة فقط…». Masculine «واحد» (مقتنٍ واحد، عمل واحد) stays. The Salla store description and the Instagram bio still say «مرة واحدة» (not changed yet).
- Who we are: «احنا اثنين نحب التصوير ومشاركة اللحظة» / «نحب التصوير، ونحب نشاركه معكم». Not "a studio".
- Promise: we print it once, and after the sale we don't use the photo, not even ourselves. Copyright is NOT transferred to the buyer (don't write «وحق الصورة يصير له»).

## Edition language (changed 27 Nov 2026)
- Every work is **out of one**. This replaces `out of 1` everywhere. Never use "1/1" or "out of 1".
- Status line: `available · out of one`, or `sold · out of one` after the sale.
- Work number: `work no. 004` (three digits).

## Instagram profile picture (updated, guide v7)
- Burgundy square 1080×1080 with the ivory wordmark large in the centre (1000 px wide). It fits inside Instagram's circle crop.
- This replaces the earlier version, which had the ivory circle on burgundy.
- Display name: out of one. Handle in use: @outofone.sa (Instagram and TikTok).
- When sending files by WhatsApp, send them as a Document, not as a photo, so they aren't compressed.

## Logo and Instagram files
- Logo HD set: SVG in burgundy, ivory and black; transparent PNG at 8000 px; PNG on ivory or burgundy background at 4000 px.
- Instagram set, each size on a burgundy or ivory background:
  - profile 1080×1080
  - portrait post 1080×1350
  - square post 1080×1080
  - story 1080×1920
  - highlight cover 1080×1920
- Carousels: 4:5. TikTok 9:16 versions keep all content inside x 200–900 and y 230–1600 (at 1080×1920) because TikTok's buttons sit on the left in the Arabic app and on the right in English, and the caption/username covers the bottom.

## Salla store
- Store description (146 characters): «متجر للأعمال الفوتوغرافية الأصلية، تُطبع كل صورة مرة واحدة فقط وتُباع لمقتنٍ واحد. كل طبعة مختومة ومرقّمة يدويًا، ومعها قصة الصورة ومكان التقاطها.»
- Colours:
  - primary and buttons: #3B172A
  - background: #F3E7D5 (RGB 243, 231, 213)
  - text: #2A0F1E
- Home page: custom code without photos, see `store/live-theme-code.md` (hero «صورة وحدة. طبعة وحدة.», changed 29 Nov 2026).
- Product:
  - name: «<title> · work no. 004».
  - quantity: always 1.
  - description: story, place, size, paper and frame, and that it is a one-of-one stamped and numbered print.
  - keep products hidden until the price is set from the print shop's written quote.

## Post (1080×1350) and story (1080×1920): the layout the owner likes
- Ivory background. Small wordmark top-left.
- **Wordmark position is fixed (owner, 30 Nov 2026), always 190 px wide:**
  - every 4:5 post (Instagram feed, 1080×1350): x72, y64.
  - every 9:16 design (Instagram story **and** TikTok, 1080×1920): x200, y250. The story uses the TikTok spot so both look the same; the old story spot (x72 y250, 210 px) is retired.
  - In 2× files (2160 wide) the same numbers doubled.
- Photo shown **whole, with original colours and proportions, no text on it**. It sits in a 936 px wide column (x72–1008). Max height is 760 (post) or 980 (story).
- **Under the photo**, 64 px gap, then a hairline rule across x72–1008. Under the rule:
  - right (RTL): **artwork title** in serif display, about 62 px; under it the **place taken** in sans, about 30 px, muted.
  - left: `available · out of one` in sans, 28 px, muted; under it `work no. 004` in sans, 30 px.
- The photo + rule + text block is centred vertically: post between y130 and y1290, story between y330 and y1640, scale 1.2. Story keeps the top and bottom clear for the Instagram UI.
- After the sale, only the status changes, to sold.
- The tool for this is `editor/post-studio.html`, built from `identity/source/studio6_template.html` with `gen6.py`.
- **Background by status (owner, 30 Nov 2026):** works on sale now (available) are posted on a **burgundy** background; sold works are posted on **ivory**, with the stamp.
- Launch post variant (30 Nov 2026, work 001, not yet approved): wordmark in the standard post spot (x72, y64, 190 px), same as all earlier posts; under the title only «تصوير @filmbymjd» (owner removed the place line); the status line and the photographer line are set in **thmanyah sans Bold** (owner, 30 Nov 2026), work no. stays Regular; so the right column (title + one line) balances the left (status + work no.). the photo shown inside a thin black frame with an off-white mat, two-line serif headline «أول عمل / ينتظركم بالموقع.», and a «الرابط بالبايو» pill under the text block (the pill is where the accent blue goes). The draft has a soft shadow under the frame, which the «no shadows» rule does not allow; the owner has to approve it or it comes out. Script: `/home/claude/w001/make_001_post_v2.py`.

## Stamp
- Approved design used in the posts: the square framed stamp (double frame with cut corners, «work no.» / diagonal slash / «out of one»), as in the post «مختومة، ومرقّمة باليد».
- Earlier 40 × 20.43 mm rubber-stamp artwork: `identity/stamp/out-of-one_stamp_40mm.svg` (`out of one` / `work no.` / pen line). Confirm with the owner which one goes to the stamp maker.
- Use: stamp the back of the print. Write the work no. by hand.

## Thank-you postcard (one per artwork) — chosen 28 Nov 2026
- Design «A · البرواز», **dark**: burgundy #3B172A card, ivory text. One side only.
- A6 portrait 105 × 148 mm + 3 mm bleed.
- No photo, no stamp, no date, no printed work number.
- Content, centred: double hairline frame with cut corners (echoes the stamp) · ivory wordmark at top (26 mm) · artwork title (serif display 24pt) · place (sans 8.5pt, muted) · short rule · the story (sans 10.2pt) · at the bottom «شكرًا لأنك اخترتها.» (serif 11.5pt) and «طبعناها مرة وحدة بس، وما راح نطبعها مرة ثانية.» (sans 7.8pt, muted).
- Print on heavy matte card (350 gsm+) and ask for a proof first so the burgundy doesn't print brown/black. Anything handwritten on it needs an opaque white or gold pen.
- Build script: `/home/claude/pc8/build2.py` (function A, theme dark). Ivory and «B · الرسالة» variants exist but were not chosen.

## Current works
- **Live work no. 001 in the store (product 201813095): «بين النخيل، مملكة»** (with the comma; owner, 17:00), الرياض، السعودية, photo by @filmbymjd. Renamed on 30 Nov 2026 from «المملكة وسط النخيل». The URL slug and the photo ALT texts stay without the comma (Salla ALT rejects punctuation); the old name must not appear anywhere (store, site, posts, card). The table below is the older numbering from the first kit and is out of date.
| no. | title | place | story (Gulf wording, 28 Nov 2026; owner may rewrite in his own words) |
|---|---|---|---|
| 004 | البرج يعتم (the tower goes dark) | باريس، فرنسا | كنت أنتظر آخر لون في سما باريس. الأنوار طفت شوي شوي، وبقى البرج ظل قدام الوردي. |
| 001 | ذهب تحت الرمادي (gold under grey) | لندن، المملكة المتحدة | يوم غيم في لندن والسما كلها رمادي. الشي الوحيد اللي كان فيه لون، ذهب الساعة. |

## Bio
صور فوتوغرافية أصلية تُطبع مرة واحدة فقط.
كل عمل out of one: طبعة وحيدة مختومة ومرقّمة بخط اليد، ولن تُطبع ثانية.
للاقتناء من المتجر ↓

## Deliverables (kit v6, given to the owner as out-of-one_kit_v6.zip)
- `logo/`: wordmark SVGs and Salla logos (1200×400 transparent, 800×800 ivory)
- `social/`: the profile picture, plus available and sold versions of the post and story for 004 and 001 (these still say `out of 1` and must be regenerated)
- `editor/post-studio.html` and `templates/` (SVG; the font must be installed)
- `stamp/`: the stamp SVG and the A4 100% PDF (replaced on 27 Nov 2026 by the `out of one` version)
- `postcard/`: superseded by the 28 Nov dark frame postcard
- `out-of-one_identity-guide_v7.pdf`: the 9-page guide (its edition pages still say `out of 1`; it does not have the accent blue yet)
- The Thmanyah font is **not** included. Install it from font.thmanyah.com.

## Rebuilding in a new session
- The scripts are stored in `identity/source/`. They expect the Thmanyah OTFs, which the owner re-attaches as a zip, and the artwork photos, which the owner re-attaches.
- Re-attaching is needed because neither the fonts nor the photos are kept in the project.
- Install the fonts into ~/.local/share/fonts so Chrome and fontconfig can use them by family name.
- `identity/source/stamp6.py` builds the stamp; for the current wording, replace the text "out of 1" with "out of one" before running.
