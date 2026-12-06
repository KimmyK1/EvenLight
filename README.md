# Evenlight

An online test that adjusts product images to each participant's screen, built as a prototype for remote testing of oven lighting concepts.

## Background

This started as a design challenge from Electrolux in the course DM2630 (UX design and evaluation) at KTH. Electrolux tests new oven lighting concepts by sending staff to several countries to run in-person sessions. That costs a lot of time, money and travel. Moving the tests online is cheaper, but every participant sees the images on a different screen in a different room. A dim phone in a bright kitchen can make one lighting concept look worse than it is, so you can't tell whether people are judging the oven or their own screen.

As a group we designed a concept for a screen setup check, a quick first-impression pick, ratings and a check for spotting differences between identical images. This repository is my individual continuation of that work where I actually created what our pdf just had as a concept. The group version could detect screen differences but did nothing about them. This version measures each participant's screen and corrects the images before they see them.

The oven images are AI-generated images made for the course. This project is not made by or affiliated with Electrolux.

## How the study works

1. **Consent and a short survey** (country, age range, device, room lighting and screen settings that the browser can't detect, like Night Shift).
2. **Three screen checks:**
   - **Dark:** a dark circle on black. The participant adjusts it until it is only just visible.
   - **Light:** a light circle on white, adjusted the same way.
   - **Tint:** a grey square. The participant adjusts it until it looks neutral, with no blue or yellow cast.

   Each check runs twice, once starting from each end of the slider, and the two answers are averaged. This cancels out the tendency to stop a little late in the direction you are moving. The slider track is randomized every round, so the right answer never sits in the same place and can't be found by thumb position.
3. **Two blocks** with the same three ovens. In one block the images are corrected for the participant's screen, in the other they are not. The participant is not told which is which. Each block has:
   - a **first impression**: each oven is shown for 3 seconds, then the participant picks a favourite,
   - **ratings**: modern, premium, innovative and cozy, on a 7-point scale,
   - **spot the difference**: two identical pairs and one pair where the oven light is about 10% warmer.
4. **A ranking** of the three ovens with a short written reason.

### Counterbalancing

Participants are assigned to one of four groups in turn, so that the order of the blocks and the kitchen (day or evening) is balanced:

| Group | Block 1 | Block 2 |
|---|---|---|
| 1 | Corrected, day | Uncorrected, evening |
| 2 | Corrected, evening | Uncorrected, day |
| 3 | Uncorrected, day | Corrected, evening |
| 4 | Uncorrected, evening | Corrected, day |

The two kitchens exist so that people don't simply repeat their answers from block 1. The ovens are identical in both sets. Only the room around them changes.

## How the correction works

The screen checks are compared with values measured on a fixed reference setup, which stands in for how Electrolux's designers see the images. Three adjustments are then applied to every pixel:

```
Shadows:     x  →  x^γs              γs = ln(participant dark) / ln(reference dark)
Highlights:  x  →  1 − (1 − x)^γh    γh = ln(participant light) / ln(reference light)
Colour:      R and B gains from the tint difference, with overall brightness kept the same
```

A detail that is only just visible on the reference screen becomes only just visible on the participant's screen too. The adjustments are combined into a lookup table and applied in one pass on a canvas. All values are clamped, so an unusual answer can't distort the image.

Images in the uncorrected block also go through the canvas, with a correction that changes nothing. This means the correction is the only difference between the blocks, not the way the browser decodes the images.

This is a perceptual adjustment, not a hardware colour calibration. It can redistribute what a screen shows, but it can't make a dim screen brighter.

### Reference setup

Acer laptop, brightness 80%, auto-brightness off, Night Shift off, indoor lamp light. Mean of three runs:

| Check | Reference value |
|---|---|
| Dark threshold | 0.018 (about 4.7 of 255 levels) |
| Light gap | 0.018 (about 4.5 of 255 levels) |
| Tint | −0.02 |

## What has been tested

- **The correction responds to a real screen setting.** On an iPad, turning Night Shift on moved the tint result from −0.010 to −0.115, and the corrected image looked clearly less orange than the original. Night Shift also made dark and light details harder to see (about 4 more levels each), which the correction compensates for as well.
- **The stimulus set is controlled.** A build script checks the images: the oven is pixel-identical between the day and evening sets (mean difference under 0.6 of 255), the evening kitchen is identical for all three ovens, and the catch image only differs inside the oven window.
- **The study runs on phones, tablets and desktops.** Checked on iPhone, iPad and desktop, at several screen sizes, with the main button always visible without scrolling.

## Planned evaluation

The study is built to answer one question: does the correction make online results more reliable? Comparing each participant's corrected and uncorrected blocks:

1. Do people report differences between identical images less often?
2. Do people on different devices rate the same oven more alike?
3. Do people agree more on their first-impression pick?

The spot-the-difference task also works as a quality check. It shows whether a participant is guessing, or can't see small differences on their screen at all.

## Limitations

- An image of a light is still not a light. The method is meant to screen concepts and decide where in-person testing is still needed, not to replace it.
- The reference values were measured by one practised person. First-time participants are likely to be a little less precise.
- The evening room is taken from one image, so the faint glow from the oven light on the surrounding cabinets comes from the same concept in all three evening images.
- Most screens show 256 grey levels, which limits how finely the checks can measure.
- Colour vision was not screened.

## Tech stack

- Next.js 16 (App Router) with TypeScript
- Tailwind CSS v4
- Zustand for study state, kept in sessionStorage for the current tab
- Supabase (Postgres) for sessions and answers, only accessed from server routes
- sharp for building the stimulus images

## Run it locally

1. Install the dependencies:
   ```
   npm install
   ```
2. Create `.env.local` in the project root:
   ```
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SECRET_KEY=your-secret-key
   ```
   The secret key is only used on the server and must never reach the browser.
3. Set up the database by running `supabase/schema.sql` once in the Supabase SQL Editor. It creates the `sessions` table with row level security on and no policies, so only the server can read or write it.
4. Start the development server and open http://localhost:3000:
   ```
   npm run dev
   ```

## Stimulus images

The source images are in `stimuli-src/`. To build the study images in `public/stimuli/`, run:

```
npm run stimuli
```

The script resizes everything to the same size in sRGB, builds the evening set by placing each day oven into one shared evening room, creates the catch images, and prints the checks described above. The oven and window regions are set at the top of `scripts/stimuli.mjs`.

## Data and privacy

Participants are anonymous. No names, emails or IP addresses are stored. A session is only created after consent, and answers are only saved when the study is finished. Each participant gets a code they can use to have their answers deleted.

## Project layout

- `app/`: the start page, the study at `/test`, and the API routes `/api/session` and `/api/responses`
- `components/steps/`: one component per study step
- `components/ui/`: shared layout and controls
- `lib/`: study flow, state, calibration, image correction and helpers
- `config/study.config.ts`: all study settings (timings, scales, calibration ranges and reference values)
- `scripts/stimuli.mjs`: the stimulus build and check script
- `supabase/schema.sql`: the database setup

## Credits

The original remote test concept (setup check, first impression, method check and rating scale) was developed in group with Emma, Elín and Camile in DM2630 at KTH. The screen correction, the prototype, the stimulus pipeline and this repository are my individual work.