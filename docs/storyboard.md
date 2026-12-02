# Storyboard: Road Crash Injuries in Australia (2011–2021)

## Overarching Theme & Narrative Spine

**Core message:** Road safety headlines focus on deaths, which misses tens of thousands of Australians hospitalised after road crashes every year. Between 2011 and 2021, the national hospitalisation rate barely changed—but that flat headline masks major shifts in **who** is being hurt, **how** crashes happen, and **where** the burden falls.

The site follows a four-act investigative arc where each chapter answers one central question and hands a clear unanswered question to the next chapter:

1. **Introduction (`index.html`) — The Hook:** Establish the hidden scale (`39,505` hospitalisations vs `1,123` road deaths in `2021` — roughly `35` hospitalisations for every death) and introduce the uneven burden on people outside cars (`49%` of hospitalisations vs `36%` of deaths).
2. **Chapter 1 (`chapter-1.html`) — The Hidden Toll:** *Is the problem getting worse?*
   - **Finding:** Counts rose `16.1%` (`34,033` → `39,505`), but Australia's population grew `15.0%` at the same time—so the crude rate held almost flat (`152.3` → `153.8` per 100,000, `+1.0%`).
   - **Bridge to Chapter 2:** *If the national rate barely moved over 11 years, does that mean nothing changed underneath?*
3. **Chapter 2 (`chapter-2.html`) — Who Is Getting Hurt?:** *Who sits behind that flat national line?*
   - **Finding:** Behind the flat average, groups pulled apart. Cyclist hospitalisations jumped `+51.4%` and motorcyclists rose `+17.4%`, while pedestrian hospitalisations fell `−15.3%`. Cases among Australians aged 65+ climbed from `11.4%` to `13.9%` overall (and doubled in share among cyclists from `6.1%` to `12.7%`). Even during the April 2020 lockdowns, overall injuries fell `−32.4%` and pedestrians plunged `−59.8%`, yet cyclists increased `+15.9%`.
   - **Bridge to Chapter 3:** *With more riders and fewer pedestrians being hospitalised, does that change how road crashes actually happen?*
4. **Chapter 3 (`chapter-3.html`) — How Do People Get Hurt?:** *What are people colliding with—and how does place change crash patterns?*
   - **Finding:** Crash patterns split sharply by mode. Nearly nine in ten injured pedestrians (`88.4%`) were struck by a car, pick-up truck, or van. By contrast, almost half of hospitalised cyclists (`45.4%`) and motorcyclists (`42.3%`) were hurt with **no other vehicle, person, or object** (a fall or loss of control). For car occupants, that same single-vehicle pattern jumps from `8.3%` in Major Cities to `57.3%` in Remote communities.
   - **Bridge to Chapter 4:** *If remoteness changes how car crashes happen, how much does where you live in Australia shape the overall injury rate?*
5. **Chapter 4 (`chapter-4.html`) — Where You Live + Conclusion:** *Do hospitalisation rates differ across states and territories, and what does it all add up to?*
   - **Finding:** Raw case counts mirror population size (NSW, VIC, QLD), hiding the per-person toll in smaller jurisdictions. In `2021`, the Northern Territory had the highest crude rate (`286.1` per 100,000)—more than double New South Wales (`111.2`).
   - **Conclusion (`Bringing it all together`):** Four synthesis takeaways tie the whole story back to the opening hook with supporting statistics before pointing readers to `About the data`.

---

## Page-by-Page Structure & Tone Guidelines

### Tone principles
- **Plain, natural Australian English:** Write for an engaged general reader first; keep methodology and disclaimers clear without sounding defensive or repetitive.
- **Separate findings from caveats:** Every chapter's **"Key takeaways"** section states *what the data actually shows* (with supporting numbers). Caveats (series breaks, crude rates, residence vs. crash location) sit cleanly in a brief **"Reading the numbers carefully"** note and inside chart card footnotes.
- **Compact dashboard grid + click-to-zoom:** Chapters present their charts together in a responsive 2-column grid with a sticky left filter sidebar (Chapters 2–4) and an **Expand** dialog on every chart card for closer inspection.

### Visual & Chart Mapping

| Page | Charts | Role in Story |
| --- | --- | --- |
| `index.html` | 4 headline stat cards | Establish the 35:1 hidden toll and vulnerable-user gap |
| `chapter-1.html` | **C1** Counts line · **C2** Crude rate line | Contrast rising raw counts against population growth |
| `chapter-2.html` | **C3** Road-user trends (wide) · **C4** Age heatmap · **C5** 2020 monthly band | Reveal diverging road-user trends, ageing shifts, and the 2020 shock |
| `chapter-3.html` | **C6** Counterparty Sankey (wide) · **C7** Counterparty shares · **C8** Car remoteness | Contrast vehicle collisions vs. single-vehicle crashes by mode and remoteness |
| `chapter-4.html` | **C9** State tile map · **C10** Paired count & rate dot plots | Show how population flips state rankings, then synthesize all 4 chapters |
| `about-data.html` | Sources, definitions, glossary, downloads | Full transparency and CSV downloads for researchers and journalists |
