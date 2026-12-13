# A25 Gym

A25 Gym is an independent gym on two floors in Sheikh Khalifa City, Ras Al Khaimah. The site covers strength and general fitness training.

## Mood

The steel stair between the two floors gives the site its ascending mark. Daylight on concrete and iron sets the tone. Chalk, slate and muted clay carry the colours of the photographs into the page.

## Palette

Keep full-width sections light. Use slate for the primary action and clay for small details.

| Token | Hex | Use |
|---|---|---|
| chalk | #F6F5F2 | main page background |
| raw concrete | #ECEBE7 | alternating section backgrounds |
| stone grey | #E3E2DE | image backgrounds and footer |
| deep slate | #23292E | primary buttons, floating WhatsApp icon, small details (never a full-width dark band) |
| muted clay | #B0674A | Decorative hairlines and changes of level |
| brushed steel | #9AA0A4 | Decorative accents |
| slate ink | #1C2226 | headings, body text, links |
| deep clay | #8A4630 | small labels, numerals, captions |
| graphite | #4B5257 | secondary text |

### Contrast (WCAG, calculated)

| Text | chalk #F6F5F2 | raw concrete #ECEBE7 | stone grey #E3E2DE |
|---|---:|---:|---:|
| slate ink #1C2226 | 14.75 | 13.48 | 12.40 |
| deep clay #8A4630 | 6.42 | 5.87 | 5.40 |
| graphite #4B5257 | 7.29 | 6.66 | 6.13 |

Chalk on deep slate gives 13.49:1. Pale clay (#E8C3AE) on deep slate gives 9.00:1. Deep clay on stone grey is the lowest text pair at 5.40:1. Keep muted clay and brushed steel for decoration.

## Typography

Antonio at 640 sets the name, headings and large numerals. Its narrow counters and flat terminals let A25 GYM stand on a single baseline even on the smallest cover. Set the cover in capitals with close spacing, then return to sentence case inside. Inclusive Sans at 420 gives the longer lines, captions and controls a wider, rounder shape. Keep the smallest type at 16px. Both fonts use local WOFF2 subsets. Their notices are in [fonts/licenses](fonts/licenses/). All copy is in English.

## Layout signature

Use the change of level between the two training floors as the organising idea. A small ascending mark sits beside A25 on the left of the masthead. Down at the foot of the uninterrupted cover, a tall, single-line name rises above a short sentence and a quiet link. The menu opens from the right. It groups the training pages around a recessed vertical line, with the rest of the directory below.

Chalk, raw concrete and stone meet at clean edges. A clay rule changes level at the edge of a portrait. Leave the photographs square at the corners. Offset neighbouring portraits vertically in the training index and gallery. On Home a row of four training images opens a little further on hover or focus, becoming two staggered pairs on a phone. Each stage of a session pairs a complete 4:5 image with a large clay numeral in the outer margin. They change sides across the spread, with the picture before the words on a phone.

Keep motion brief and prompted by the visitor. Let readers turn the detail notes by hand and open individual studies. Close on a small portrait, a dark rectangular WhatsApp link and a light stone footer with a fading, tightly set A25 GYM across the bottom edge. Motion falls away under reduced motion.

## Shared components

- The masthead shows the stair mark and menu over an 80-pixel fade. A separate fade sits behind the cover text. The centre of the photograph keeps its original brightness.
- The four training links use staggered portraits. The detail pages pair numbered steps with portraits and let visitors move through the notes with a swipe, buttons or arrow keys.
- The gallery opens a larger view on request. Closing either the gallery or menu returns focus to its control.
- The floating WhatsApp link appears when the cover leaves the screen. The closing section gives visitors a choice of sending a message, calling or opening the map.
- The [Footer with Big Wordmark by @vilqor](https://21st.dev/@vilqor/components/wordmark-footer) uses the site fonts and palette. Its three groups expand on phones and form columns on wider screens.

See [the section and image map](SECTIONS.md) for the page order and approved images.
