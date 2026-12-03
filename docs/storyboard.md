# Storyboard: Road Crash Injuries in Australia (2011–2021)

## Central Theme: Looking Past the Headlines

**Core message:** Road safety in Australia is usually judged by a single headline number—first the annual death toll, and then broad national averages. Across eleven years of hospital records (2011–2021), those headline numbers hide most of the real story. Roughly 35 Australians are admitted to hospital after a road crash for every person killed, and while the national hospitalisation rate barely budged over the decade, that calm surface masks major shifts in **who** is getting hurt, **how** crashes actually happen, and **where** the toll lands heaviest.

Every page peels back one more headline assumption and hands an unanswered question to the next chapter:

1. **Introduction (`index.html`) — Beyond the Road Toll Headline**
   - **The headline assumption:** Road deaths tell us the full scale of road trauma.
   - **What lies underneath:** In `2021`, `39,505` people were admitted to hospital after a road crash compared with `1,123` road deaths—roughly `35` hospitalisations for every death. Nearly half of hospitalised patients (`49%`) were walking, cycling, or riding a motorbike, compared with `36%` of deaths.
   - **Handoff to Chapter 1:** Hospitalisations rose `16%` between 2011 and 2021. Does that mean Australian roads are getting more dangerous?

2. **Chapter 1 (`chapter-1.html`) — 1. Is it getting worse?**
   - **The headline assumption:** Raw hospital admissions climbed `+16.1%` (`34,033` → `39,505`, peaking at `39,866` in `2019`), which makes road trauma look steadily worse.
   - **What lies underneath:** Australia’s population grew `15.0%` over the same decade. Once you put each year on an equal population footing, the crude hospitalisation rate barely moved—from `152.3` per 100,000 people in `2011` to `153.8` in `2021` (`+1.0%`).
   - **Bridge to Chapter 2:** *A flat national line can make it look like nothing changed on Australian roads for eleven years. But averages flatten out opposing trends—are the same kinds of people ending up in hospital in 2021 as in 2011?*

3. **Chapter 2 (`chapter-2.html`) — 2. Who is getting hurt?**
   - **The headline assumption:** A steady national rate means the mix of injured road users stayed much the same.
   - **What lies underneath:** Underneath the flat average, groups pulled sharply apart. Cyclist hospitalisations surged `+51.4%` and motorcyclist admissions rose `+17.4%`, while pedestrian cases fell `−15.3%`. Older Australians (aged 65+) grew from `11.4%` to `13.9%` of all patients—and more than doubled as a share of injured cyclists (`6.1%` to `12.7%`). Even during the April 2020 lockdowns, when overall injuries dropped `−32.4%` and pedestrian cases plunged `−59.8%`, cyclist admissions climbed `+15.9%` and stayed above typical ranges for most of the year.
   - **Bridge to Chapter 3:** *Two-wheel riders and older Australians are taking up a larger share of hospital admissions, while pedestrian numbers have declined. Because riders, walkers, and drivers share the road in very different ways, how do these crashes actually happen?*

4. **Chapter 3 (`chapter-3.html`) — 3. How do crashes happen?**
   - **The headline assumption:** "Road crash" usually pictures a collision between two vehicles—or a car hitting someone on foot.
   - **What lies underneath:** That picture fits pedestrians closely (`88.4%` were struck by a car, pick-up truck, or van), yet for two-wheel riders it misses almost half the story: `45.4%` of hospitalised cyclists and `42.3%` of motorcyclists were hurt with **no other vehicle, person, or object involved** (a fall, swerve, or loss of control). Outside Australia’s major cities, car crashes follow the exact same shift—single-vehicle car occupant injuries jump from `8.3%` among Major Cities residents and `24.6%` in Regional areas to `57.3%` in Remote communities.
   - **Bridge to Chapter 4:** *Leaving Australia’s major cities dramatically changes how car crashes happen. When we zoom out to states and territories, how much does where you live shape the overall injury rate—and do raw state totals hide that picture too?*

5. **Chapter 4 (`chapter-4.html`) — 4. Where does it hit hardest?**
   - **The headline assumption:** Australia’s most populous states (New South Wales, Victoria, and Queensland) record the biggest case counts, so they look like the hardest-hit places.
   - **What lies underneath:** Adjusting for population flips the map. Per 100,000 residents, smaller jurisdictions with large regional and remote communities stand out sharply: in `2021`, the Northern Territory recorded `286.1` hospitalisations per 100,000 residents—more than double New South Wales (`111.2`)—a gap that persisted across the decade.
   - **Conclusion (`Bringing the story together`):** Pulls all four "headline vs. underneath" findings back into one synthesis, then lands on a clear takeaway for everyday readers: reducing serious road trauma means looking beyond annual death counts and two-car collisions toward single-vehicle rider safety, an ageing road-user population, and the realities of regional and remote roads—before pointing readers to `About the data`.

---

## Narrative & Tone Guidelines

### Voice & Editorial Style
- **Natural, unhurried Australian English:** Write the way a thoughtful explainer journalist writes for an everyday Australian reader—clear, warm, and direct, never clipped or robotic. Give an idea an extra clause when it makes the point easier to grasp.
- **Give each text layer a distinct job (no triple-repeating stats):**
  - **Page intro (`.page-intro .takeaway`):** Frame the chapter’s *headline assumption vs. real tension* in plain, inviting prose before the reader explores the charts.
  - **Chart card takeaways:** Report the *specific finding* for that chart—including live updates whenever filters or sliders change (all 10 cards, C1–C10, state an insight rather than instructions).
  - **Key takeaways (bottom of chapter):** Synthesise *what the charts mean together*, weaving in the supporting numbers without simply re-quoting the intro word for word.
  - **Reading the numbers carefully (`.data-note`):** Keep methodological caveats (series breaks, crude rates, residence vs. crash location, exposure limits) honest, calm, and separated from the main narrative.
- **Data-honest language:** Never describe counts or crude rates as "risk" or label states "safer" or "more dangerous" (we do not have age-standardised rates or kilometres travelled).

### Visual & Chart Mapping

| Page | Chapter Title | Charts | Role in the Story |
| --- | --- | --- | --- |
| `index.html` | Introduction | 4 headline stat cards | Establish the 35:1 hidden toll, vulnerable-user gap, and the "looking past the headlines" theme |
| `chapter-1.html` | 1. Is it getting worse? | **C1** Counts line · **C2** Crude rate line | Contrast rising raw counts against population growth to reveal the flat national rate |
| `chapter-2.html` | 2. Who is getting hurt? | **C3** Road-user trends (wide) · **C4** Age heatmap · **C5** 2020 monthly band | Unpack the flat national average: diverging travel groups, ageing patients, and the 2020 lockdown split |
| `chapter-3.html` | 3. How do crashes happen? | **C6** Counterparty Sankey (wide) · **C7** Counterparty shares · **C8** Car remoteness | Challenge the "two-car crash" stereotype across travel modes and from cities to remote communities |
| `chapter-4.html` | 4. Where does it hit hardest? | **C9** State tile map · **C10** Paired count & rate dot plots | Show how population flips state rankings, echo the remoteness pattern, and bring all four chapters together |
| `about-data.html` | About the data | Sources, definitions, glossary, downloads | Full transparency, caveats, and CSV downloads for anyone quoting or analysing the data |
