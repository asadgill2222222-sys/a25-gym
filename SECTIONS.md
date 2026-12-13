# A25 Gym in Ras Al Khaimah

## Art direction

### Typography

Antonio at 640 sets the name, headings and large numerals. Its narrow counters and flat terminals let A25 GYM stand on a single baseline even on the smallest cover. Set the cover in capitals with close spacing, then return to sentence case inside. Inclusive Sans at 420 gives the longer lines, captions and controls a wider, rounder shape. Keep the smallest type at 16px. Both fonts use local WOFF2 subsets. Their notices are in [fonts/licenses](fonts/licenses/). All copy is in English.

### Layout signature

Use the change of level between the two training floors as the organising idea. A small ascending mark sits beside A25 on the left of the masthead. Down at the foot of the uninterrupted cover, a tall, single-line name rises above a short sentence and a quiet link. The menu opens from the right. It groups the training pages around a recessed vertical line, with the rest of the directory below.

Chalk, raw concrete and stone meet at clean edges. A clay rule changes level at the edge of a portrait. Leave the photographs square at the corners. Offset neighbouring portraits vertically in the training index and gallery. On Home a row of four training images opens a little further on hover or focus, becoming two staggered pairs on a phone. Each stage of a session pairs a complete 4:5 image with a large clay numeral in the outer margin. They change sides across the spread, with the picture before the words on a phone.

Keep motion brief and prompted by the visitor. Let readers turn the detail notes by hand and open individual studies. Close on a small portrait, a dark rectangular WhatsApp link and a light stone footer with a fading, tightly set A25 GYM across the bottom edge. Motion falls away under reduced motion.

## Palette and contrast

[BRAND.md](BRAND.md) lists the colour values used in [site.css](site.css). Slate ink carries the main text. Deep clay marks secondary actions and captions. Chalk, raw concrete and stone grey alternate across the page.

The [palette check](qa/contrast.py) measures the solid text and background pairs. The [cover contrast check](qa/hero-contrast.mjs) samples the 95th percentile and brightest pixel behind each heading, sentence, link and menu control. The [brightness check](qa/hero-brightness.mjs) compares the clear band between the two fades with the same image in isolation.

## Gym details

- A25 Gym is an independent, two-floor gym for strength and general fitness training. The movement sequences are examples. Avoid unverified facility claims and floor assignments.
- Calls and prefilled WhatsApp links use 056 112 2376. The owner still needs to confirm WhatsApp on that number. Each message identifies the relevant page or asks about joining.
- The closing section contains the Google rating without a review count. The map and review links use the same place ID. Instagram appears on Contact and in the footer.
- Visitors can ask the gym about opening times directly. All page copy is in English.

## Sections by page

Each page starts with the masthead and a full-bleed cover. The sections below lead to “Visit A25 Gym” and the Big Wordmark footer. The [error page](404.html) opens with a directory linking back to Home and the other pages.

| Page | Sections in reading order |
| --- | --- |
| [Home](index.html) | One gym, two floors / Training / Your first visit / What to write down / Style inspiration |
| [Training](training.html) | What would you like to try? / Putting a session together |
| [Strength training](training/strength-training.html) | Before the first plate / What’s included / Working with a bar / Reading a training log / Who it’s for / Barbell questions |
| [Free weights](training/free-weights.html) | Off the rack / What’s included / A press and a row / At the rack / Who it’s for / Choosing free weights |
| [Cardio & conditioning](training/cardio-and-conditioning.html) | One stroke at a time / What’s included / Three ways to find a rhythm / What changes the effort? / Who it’s for / Picking a pace |
| [General fitness](training/general-fitness.html) | A little room to move / What’s included / From mat to cable / Making a small change / Who it’s for / Mixing exercises |
| [How to join](how-to-join.html) | Your first visit in eight steps / Before you join |
| [Training guide](training-guide.html) | Your first session / When you come back / A record you’ll use |
| [Style inspiration](style-inspiration.html) | Iron and chalk / Plates and pairs |
| [About](about.html) | An independent gym / Between two floors / A place to return to |
| [FAQ & joining](faq.html) | How it works / Visiting A25 Gym |
| [Contact](contact.html) | Find A25 Gym / Before you set out |

## Image map

The 32 approved images illustrate training movements and spaces. The four training detail covers show people. The other covers focus on the gym and its equipment. The people in the images are illustrative.

Home switches to the wide cover at 768 pixels. The [1200 × 630 sharing preview](images/whatsapp-preview.jpg) pairs the name on chalk with the portrait Home image. The second Home gallery image has a small square WebP for compact screens.

The rowing handle opens Cardio & conditioning. The wider rowing view belongs to the first step. Keep the approved body crops for `svc-cardio`, `step-st-squat`, `step-message`, `step-fw-row` and `step-gf-cable`. Their framing keeps distracting details out of view. Keep the individual cover positions for the standing and seated lifts so the hands and grips stay visible.

| Page | Hero | Body images in reading order | Closing |
|---|---|---|---|
| [Home](index.html) | hero-mobile / hero-wide | staircase, svc-strength, svc-freeweights, step-ca-row, svc-general, guide-kit, gallery-1, detail-1 | closing |
| [Training](training.html) | weights-rack | svc-strength, svc-freeweights, step-ca-row, svc-general | closing |
| [Strength training](training/strength-training.html) | svc-strength | step-st-warmup, step-st-squat, step-st-deadlift, lower-floor | closing |
| [Free weights](training/free-weights.html) | svc-freeweights | step-fw-select, step-fw-press, step-fw-row, weights-rack | closing |
| [Cardio & conditioning](training/cardio-and-conditioning.html) | step-ca-row | svc-cardio, step-ca-bike, step-ca-treadmill, upper-floor | closing |
| [General fitness](training/general-fitness.html) | svc-general | step-gf-mobility, step-gf-cable, step-gf-stretch, gallery-2 | closing |
| [How to join](how-to-join.html) | lower-floor | step-message, step-tour, staircase, step-first, step-st-warmup, step-fw-select, step-gf-stretch, guide-kit | closing |
| [Training guide](training-guide.html) | guide-kit | detail-1, detail-2 | closing |
| [Style inspiration](style-inspiration.html) | gallery-1 | gallery-2, detail-1, detail-2, weights-rack | closing |
| [About](about.html) | staircase | about-gym | closing |
| [FAQ & joining](faq.html) | upper-floor | Text only | closing |
| [Contact](contact.html) | closing | step-message | about-gym |

## Image inventory

The largest WebP dimensions match the intrinsic dimensions in the markup. Each image also has smaller candidates for responsive loading.

| Slot | Ratio | Source dimensions | Largest WebP | Image description |
|---|---|---|---|---|
| hero-mobile | 9:16 | 720 × 1280 | 720 × 1280 | A steel stair rises past plate racks towards a glass balustrade in a bright, two-storey gym. |
| hero-wide | 16:9 | 1280 × 720 | 1280 × 720 | Daylight falls across steel racks, dumbbells and a staircase between two training floors. |
| svc-strength | 4:5 | 864 × 1152 | 864 × 1080 | A man in a charcoal shirt performs a back squat with a barbell in a steel rack. |
| svc-freeweights | 4:5 | 864 × 1152 | 864 × 1080 | A seated lifter holds two hex dumbbells above his shoulders for a press. |
| svc-cardio | 4:5 | 864 × 1152 | 560 × 700 | A man in a grey shirt pulls the handle of an indoor rower beside a glass railing. |
| svc-general | 4:5 | 864 × 1152 | 864 × 1080 | A seated man draws a cable handle towards his torso. |
| step-st-warmup | 4:5 | 864 × 1152 | 591 × 739 | A lifter stands in a rack with a barbell across his upper back. |
| step-st-squat | 4:5 | 864 × 1152 | 509 × 636 | Chalked hands grip a textured steel bar in a squat rack. |
| step-st-deadlift | 4:5 | 864 × 1152 | 692 × 865 | A man lifts a barbell past his shins on a clay-coloured rubber platform. |
| step-fw-select | 4:5 | 864 × 1152 | 864 × 1080 | A hand takes a hex dumbbell from a steel rack. |
| step-fw-press | 4:5 | 864 × 1152 | 864 × 1080 | A man lies on a flat bench pressing two dumbbells. |
| step-fw-row | 4:5 | 864 × 1152 | 864 × 1080 | A lifter rests one knee on a bench for a single-arm dumbbell row. |
| step-ca-row | 4:5 | 864 × 1152 | 864 × 1080 | Hands draw back the handle of a rowing machine. |
| step-ca-bike | 4:5 | 864 × 1152 | 864 × 1080 | A cyclist pedals a stationary bike beside a glass balustrade. |
| step-ca-treadmill | 4:5 | 864 × 1152 | 864 × 1080 | A man in joggers walks briskly on a treadmill. |
| step-gf-mobility | 4:5 | 864 × 1152 | 864 × 1080 | A man in a long-sleeved top stretches his hips on a dark mat. |
| step-gf-cable | 4:5 | 864 × 1152 | 864 × 1080 | Hands hold cable handles in front of steel pulleys. |
| step-gf-stretch | 4:5 | 864 × 1152 | 864 × 1080 | A man holds one foot behind him for a standing quad stretch beside a mat and foam roller. |
| step-message | 4:5 | 864 × 1152 | 705 × 881 | A hand holds a phone beside folded towels on a concrete counter. |
| step-tour | 4:5 | 864 × 1152 | 864 × 1080 | A visitor in a white kandura looks towards the weights with a man in a slate polo shirt. |
| step-first | 4:5 | 864 × 1152 | 864 × 1080 | A lifter dusts his hands with chalk beside a barbell. |
| weights-rack | 4:5 | 864 × 1152 | 864 × 1080 | Hex dumbbells run from small to large along a rack against pale concrete. |
| upper-floor | 4:5 | 864 × 1152 | 686 × 858 | Light falls across treadmills and rowing machines beside a glass railing. |
| lower-floor | 4:5 | 864 × 1152 | 864 × 1080 | Steel squat racks and bars face rubber lifting platforms on an empty gym floor. |
| staircase | 4:5 | 864 × 1152 | 864 × 1080 | A steel staircase and glass railing rise against a concrete wall. |
| guide-kit | 4:5 | 864 × 1152 | 864 × 1080 | A folded towel, steel water bottle, straps, chalk and shoes rest on a bench. |
| about-gym | 4:5 | 864 × 1152 | 864 × 1080 | Morning light reaches across benches and racks towards the stairs. |
| detail-1 | 1:1 | 1024 × 1024 | 1024 × 1024 | Chalk rests in the fine grooves of a steel barbell. |
| detail-2 | 1:1 | 1024 × 1024 | 1024 × 1024 | Smooth black rubber plates sit in a stack. |
| gallery-1 | 4:5 | 864 × 1152 | 864 × 1080 | A loaded barbell rests on stands above a bench on a clay-coloured platform. |
| gallery-2 | 4:5 | 864 × 1152 | 864 × 1080 | Matte kettlebells stand in line on a low steel shelf. |
| closing | 4:5 | 864 × 1152 | 711 × 889 | Evening light follows a row of racks towards the steel stair. |
