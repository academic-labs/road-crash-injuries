# Looking Past the Headlines: Hospitalised Road Crash Injuries in Australia (2011–2021)

**COS30045 Data Visualisation — Design Book**

> **Draft Status & Markers (remove this box before PDF export):**
> Built from scratch around the **"Looking Past the Headlines"** narrative (`docs/storyboard.md`) and audited directly against the live site implementation (`index.html`, `chapter-1.html`–`chapter-4.html`, `about-data.html`, `stats-check.html`, `assets/css/`, and `assets/js/`), the finalised KNIME workflow (`knime/gicungdc_Hospitalised_Injuries.knwf`, 247 executed nodes), the verified domain literature in `docs/papers/`, and the Lighthouse/WAVE/readability audit reports in `docs/web-check/`.
>
> - `[FILL]` — Remaining title page metadata and TOC page numbers to insert when converting to `.docx` / PDF.
> - `[INSERT FIGURE]` — Screenshots, wireframes, storyboard visuals, and sketches to embed (`assets/img/workflow.svg` is already exported for Figure 2.1).

---

## Title Page

- **Project Title:** Looking Past the Headlines: Hospitalised Road Crash Injuries in Australia (2011–2021)
- **Team Name:** gicungdc
- **Student Names and IDs:** `[FILL: Student 1 Name (ID), Student 2 Name (ID)]`
- **Unit:** COS30045 Data Visualisation — Swinburne University of Technology
- **Tutorial Day and Time:** `[FILL: e.g., Thursday 2:30 PM]`
- **Year and Semester:** `[FILL: e.g., 2026, Semester 2]`
- **Word Count:** `[FILL: update final body word count before PDF export]`
- **Interactive Website:** <https://academic-labs.github.io/road-crash-injuries/>
- **GitHub Repository:** <https://github.com/academic-labs/road-crash-injuries>
- **Data Processing File:** `gicungdc_Hospitalised_Injuries.knwf` *(to be attached with embedded datasets)*

---

## Table of Contents

`[FILL: auto-generate page numbers when exporting to PDF]`

1. **Introduction**
   - 1.1 Background and Motivation
   - 1.2 Visualisation Purpose
2. **Data**
   - 2.1 Data Source and Governance
   - 2.2 Data Processing and Analysis
   - 2.3 Data Exploration
3. **Visualisation Design**
   - 3.1 Website Design
   - 3.2 Visualisation Design
   - 3.3 Interaction Design
4. **Iteration and Validation**
   - 4.1 Testing and Refinements
   - 4.2 Usability Evaluation
5. **Conclusion and Future Improvements**
6. **References**
7. **Appendices**
   - Appendix A — Generative AI Declaration
   - Appendix B — Usability Evaluation Protocol and Heuristic Audit Summary
   - Appendix C — Plain-Language Glossary
   - Appendix D — Pre-Submission Checklist *(working section — remove before PDF export)*

---

## 1 Introduction

### 1.1 Background and Motivation

Road traffic crashes remain one of Australia's most persistent public health burdens. According to the Australian Institute of Health and Welfare's *Injury in Australia* reporting, transport accidents consistently rank as the third leading cause of injury-related hospitalisation nationally—behind only falls and contact with objects—accounting for **66,890 hospitalisations** (`11.4%` of all injury hospitalisations; `244.1` per 100,000 population) in 2024–25 and an estimated **\$1.5 billion** in Australian health-system expenditure in 2023–24 (Australian Institute of Health and Welfare, 2026a, 2026b). Transport injury hospitalisations also carry disproportionately high acute clinical severity, with nearly double the proportion of cases requiring intensive care (`3.7%` vs. `2.0%` across all injuries) or continuous ventilatory support (`2.2%` vs. `1.1%`) (Australian Institute of Health and Welfare, 2026b). Note that the "transport" category is broader than road traffic crashes alone, so it is cited strictly for national public-health context.

Yet public conversation about road safety in Australia is overwhelmingly shaped by a single headline figure: the annual road death toll. In 2021, **1,123** people died on Australian roads (Bureau of Infrastructure and Transport Research Economics, 2022). In that same year, **39,505** people were admitted to hospital following a road traffic crash (Bureau of Infrastructure and Transport Research Economics, 2023)—roughly **35 hospitalisations for every death**. Because hospitalisations and road deaths are drawn from separate national collections with different scope rules, this 35-to-1 ratio serves as a broad guide rather than an exact multiplier; nonetheless, it exposes a massive, ongoing burden on individuals, families, and hospital systems that fatality headlines leave invisible.

The gap between deaths and serious non-fatal trauma is not just a matter of scale—it also changes *who* appears most affected. In 2021, vulnerable road users (defined in this project as pedestrians, motorcyclists, and cyclists) accounted for **36.2%** of road deaths (407 of 1,123), but nearly half—**49.1%** (19,380 of 39,505)—of all road-crash hospitalisations. Reducing serious non-fatal trauma is therefore an explicit national policy priority: Australia's *National Road Safety Strategy 2021–30* adopts a Safe System approach toward Vision Zero by 2050, targeting at least a 50% reduction in fatalities and a **30% reduction in serious injuries** by 2030 against a 2018–2020 baseline (Infrastructure and Transport Ministers, 2021).

Recent Australian trauma and epidemiological research underscores why disaggregating hospitalisation data by travel mode, age, timing, crash mechanism, and remoteness is essential:

- **Rising cycling trauma and surgical burden:** A retrospective study in the Australian Capital Territory region (2012–2019) found that serious cycling-related fracture hospitalisations increased **32%**, with **62%** of fracture admissions requiring surgery and on-road crashes producing the longest hospital stays and highest multi-fracture counts (Fancourt et al., 2022). This confirms that rising cyclist admission totals represent substantial clinical and economic burden rather than minor incidents.
- **Ageing road users and single-vehicle loss-of-control crashes:** With Australians aged 85 and over projected to double by 2042, a South Australian trauma-centre study of 1,934 hospitalised road users found that **9.2%** of admissions were directly caused by a medical condition or acute medical event—disproportionately affecting older drivers (`42.4%` aged 60+) and overwhelmingly manifesting as **single-vehicle crashes** (`59.9%`) or fixed-object collisions rather than multi-vehicle collisions (Baldock & Raftery, 2025).
- **Pandemic lockdown shifts and enduring modal divergence:** Interrupted time-series analysis of 46,450 Victorian Transport Accident Commission hospitalisation claims (2016–2023) confirmed a sharp drop in total monthly claims during 2020 lockdowns (`−255` claims/month, `p < 0.01`) followed by a post-lockdown plateau at `76%` of pre-pandemic levels across nearly all subgroups—**except bicyclist injuries, which showed no statistically significant reduction** (`p = 0.05`)—alongside a rising fatality-to-claim ratio (Lim, 2024).
- **Remoteness and structural road-environment gaps:** Nationally, residents of *Very Remote* areas were **2.3 times** as likely as *Major Cities* residents to be hospitalised for transport accidents in 2024–25 (Australian Institute of Health and Welfare, 2026b). Detailed South Australian coronial research further illustrates how remoteness compounds single-vehicle trauma: among Aboriginal road fatalities investigated between 2008 and 2018, **75%** occurred in rural areas (**59%** remote) and **52%** were single-vehicle crashes, predominantly on roads lacking sealed shoulders (`87.5%`), edge-line delineation (`58.3%`), or roadside barriers (`100%`) (Raftery & Wundersitz, 2026).

#### The Problem Addressed: Looking Past the Headlines

Even when hospitalisation statistics are published, headline numbers can mislead everyday readers in four distinct ways:

1. **The fatality headline** hides the ~35:1 scale of non-fatal hospitalisations and understates the share borne by people walking, cycling, and riding motorbikes.
2. **The rising raw count headline (+16.1%)** makes Australian roads appear steadily more dangerous over 2011–2021, until population growth (+15.0%) reveals a nearly flat national crude rate (+1.0%).
3. **The flat national average** conceals sharply opposing trends underneath—surging cyclist (+51.4%) and motorcyclist (+17.4%) admissions, rising older-adult shares (aged 65+: 11.4% to 13.9%), falling pedestrian admissions (−15.3%), and an April 2020 lockdown split where pedestrian admissions plunged (−59.8%) while cyclist admissions climbed (+15.9%).
4. **The stereotype of a "two-car crash" and raw state totals** obscures how crashes actually occur (45.4% of cyclists, 42.3% of motorcyclists, and 57.3% of Remote car occupants were hospitalised with no other vehicle, person, or object involved) and hides the geographic divide where the Northern Territory's crude rate (286.1 per 100,000 in 2021) is more than double New South Wales's (111.2).

The Bureau of Infrastructure and Transport Research Economics publishes a Power BI dashboard (*Hospitalised injuries from road crashes*) covering this dataset, which the project brief treats as contextual reference only. Rather than replicating an unconstrained exploratory dashboard designed for specialist analysts—where counts and rates are separated across views, dense filter panels can produce tiny unlabelled counts, and series breaks are easy to overlook—this project builds a **guided, four-chapter interactive data story** centred on the theme **"Looking Past the Headlines"**.

#### Target Audience: What They Want to Know vs. What We Want Them to Know

Following Munzner's (2014) domain-situation analysis, we designed the site for two complementary audience groups and explicitly separated *what readers come looking for* from *what the evidence needs them to take away*:

| Audience Group | Who They Are | What the Audience Wants to Know | What We Want the Audience to Know | Key Design Consequences |
| --- | --- | --- | --- | --- |
| **Primary: Everyday Australian road users** | Adults who drive, ride motorbikes, cycle, or walk on Australian roads | "Are Australian roads getting more dangerous? How does road trauma affect people who travel the way I do, or who live in my state?" | Far more people are hospitalised than killed (~35:1); a steady national rate hides surging two-wheel and older-adult injuries; nearly half of rider crashes and most remote car injuries involve no other vehicle; and raw totals cannot be read as "risk". | Plain Australian English (target reading level ≤ Grade 9); progressive 4-chapter narrative with clear chapter bridges; a personal *"How do you travel?"* selector in Chapters 2 and 3; *"How to read this chart"* disclosures on every card. |
| **Secondary: Journalists, researchers, students, and road-safety planners** | Media writers, policy analysts, transport planners, and students seeking verifiable Australian road-trauma data | "What are the exact verified counts, shares, and population rates? Where do the series breaks sit? Can I download clean tables and quote the numbers accurately?" | Counts are hospital separations (not crashes or unique people); rates are crude (not age-standardised or exposure-adjusted); location reflects usual residence rather than crash site; and Victoria (2012) and New South Wales (June 2017) admission rule changes limit cross-year comparisons. | Dedicated `About the data` page with sources, licences, caveats, citation guidance (*"Quoting these numbers fairly"*), glossary, and CSV downloads; *"View as table"* and *"Expand"* full-width inspection on every chart; an internal QA page (`stats-check.html`) verifying every published number. |

#### Key Tasks Users Will Perform

1. **Gauge the true scale and trend (Introduction & Chapter 1):** Compare annual hospitalisations with road deaths, trace national admissions across 2011–2021, and contrast raw counts against population-adjusted crude rates while noting admission-rule series breaks.
2. **Explore who is affected by travel mode, age, and timing (Chapter 2):** Select a travel mode (*"How do you travel?"*), switch between indexed growth (`2011 = 100`) and raw counts, inspect shifting age shares across the decade, and examine how 2020 monthly admissions departed from the 2017–2019 pre-pandemic range.
3. **Investigate how crashes happen and how geography changes them (Chapter 3):** Trace flows between road user groups and crash partners (counterparties), read exact group shares against the all-user average, and compare single-vehicle car occupant shares across Major Cities, Regional, and Remote residences.
4. **Compare jurisdictions fairly and verify evidence (Chapter 4 & About the Data):** Scrub across 2011–2021 on a tile-grid map with a locked colour scale, toggle state rankings between crude rates and raw counts to see population flip the order, and inspect or download underlying tables and methodological caveats.

---

### 1.2 Visualisation Purpose

#### Specific Questions Users Can Answer

Each chapter peels back one headline assumption and hands an unanswered question to the next chapter:

| ID | Headline Assumption Challenged | Specific Question Answered | Chapter & Charts |
| --- | --- | --- | --- |
| **Q0** | Road deaths represent the full scale of road trauma. | How large is the hospitalised injury toll compared with annual road deaths, and how does the vulnerable-user share differ? | **Introduction** (`index.html`): 4 live data-driven headline stat cards |
| **Q1** | Rising admission totals (+16.1%) mean Australian roads are getting steadily worse. | How did annual hospitalisations change from 2011 to 2021, and what changes once Australia's population growth (+15.0%) is taken into account? | **Chapter 1: Is it getting worse?** (`chapter-1.html`): **C1** Counts line · **C2** Crude rate line |
| **Q2** | A flat national rate means the mix of injured road users stayed the same. | Behind the steady national rate, which road-user groups and age groups are growing or shrinking—and how did the 2020 pandemic restrictions split them? | **Chapter 2: Who is getting hurt?** (`chapter-2.html`): **C3** Road-user trends (Index/Counts) · **C4** Age-by-year heatmap · **C5** 2020 monthly range band |
| **Q3** | "Road crash" mainly means two cars colliding or a car hitting a pedestrian. | Who or what are different road users actually hurt with, and how does the share of single-vehicle car crashes shift from major cities to remote communities? | **Chapter 3: How do crashes happen?** (`chapter-3.html`): **C6** Counterparty Sankey · **C7** Counterparty shares dot plot · **C8** Car remoteness gradient dot plot |
| **Q4** | Australia's most populous states carry the heaviest road-injury burden. | How do states and territories compare once adjusted for population, how does that ranking differ from raw counts, and how consistent is the gap across 2011–2021? | **Chapter 4: Where does it hit hardest?** (`chapter-4.html`): **C9** State tile-grid map · **C10** Paired counts & rates dot plots |

#### Benefits and Impact on Decision-Making

Chapter 4 closes by synthesising the four chapters into a data-grounded **"What this means in practice"** framework tailored to three real-world decision contexts:

- **For everyday road users:** Builds realistic awareness that serious road trauma looks very different depending on how and where people travel—highlighting non-collision loss-of-control injuries for cyclists and motorcyclists, vehicle-collision vulnerability for pedestrians, and single-vehicle hazards for regional and remote car occupants.
- **For journalists, researchers, and students:** Provides an auditable, plain-language starting point that pairs hospitalisations with deaths, separates raw volume from per-100,000 burden, and puts series breaks and residence-based geography front and centre so public reporting stays faithful to what the data support.
- **For transport planners and road-safety practitioners:** Demonstrates empirically that framing road safety solely around vehicle-to-vehicle collisions overlooks major drivers of hospital admissions—pointing toward physical separation and lower speeds for pedestrians, road and path surfaces/designs that reduce single-vehicle rider crashes, environments that accommodate an ageing road-user population, and sustained focus on regional and remote communities.

**Analytical boundary stated across every page:** The site strictly avoids labelling any travel mode or state as "safer" or "more dangerous", or calling counts or crude rates "risk". Without kilometres travelled (exposure) or age-standardised denominators, the visualisations communicate *observed hospitalisation volume and per-capita burden* honestly rather than overclaiming causation.

---

## 2 Data

### 2.1 Data Source and Governance

#### Original Data Sources

All visualisations are built from three official Australian Government statistical sources (plus the accompanying data dictionary), combined into 16 clean, schema-validated CSVs served from `assets/data/processed/`:

| Source | Role in Project | Release / Access Details | Licence & Attribution |
| --- | --- | --- | --- |
| **Bureau of Infrastructure and Transport Research Economics (BITRE)**, *Hospitalised Injury* (National, State & Territory, and First Nations Excel workbooks, 2011–2021) — <https://www.bitre.gov.au/resource/road-safety/hospitalised-injury> | Primary dataset: road-crash hospitalisations and bed days by year, month, road user, age, sex, counterparty, remoteness, and state/territory. *(First Nations workbook was explored but ethically excluded from the public site; see Governance below.)* | Released 22 September 2023; accessed 8 October 2026 | No explicit Creative Commons licence on the resource page; the departmental disclaimer applies (<https://www.infrastructure.gov.au/disclaimers>). Credited to the Bureau and used strictly for this educational project. |
| **Department of Infrastructure, Transport, Regional Development, Communications and the Arts**, *Data dictionary: Hospitalised injuries from road crashes* (September 2023) — <https://www.bitre.gov.au/sites/default/files/documents/hospitalised-injury-data-dictionary-september-2023.pdf> | Authoritative definitions of hospital separations, ICD-10-AM editions, cause categories (a)–(f), road-user and counterparty categories, residence-based remoteness, bed-day coding changes, and series breaks. | Published September 2023 *(verified directly against local PDF in `assets/data/raw/`)* | Departmental disclaimer applies (<https://www.infrastructure.gov.au/disclaimers>). |
| **Australian Institute of Health and Welfare (AIHW)**, *National Hospital Morbidity Database (NHMD)* — <https://www.aihw.gov.au/about-our-data/our-data-collections/national-hospitals-data-collection> | Upstream hospital separation database from which the Bureau's custom extract was compiled. Not queried directly by our team. | Ongoing national collection | Governed by AIHW statutory privacy, ethics, and Five Safes release controls. |
| **Australian Bureau of Statistics (ABS)**, *National, state and territory population*, Table 4 (`310104.xlsx`: "Population – states and territories") — <https://www.abs.gov.au/statistics/people/population/national-state-and-territory-population/mar-2026> | 30 June Estimated Resident Population (ERP) denominators (2011–2021) used to compute national and state/territory crude hospitalisation rates per 100,000 people. | Reference period March 2026; released 17 September 2026; accessed 20 November 2026 | Creative Commons Attribution 4.0 International (<https://www.abs.gov.au/website-privacy-copyright-and-disclaimer>). |
| **Bureau of Infrastructure and Transport Research Economics (BITRE)**, *Road trauma Australia 2021 statistical summary* (2022), Table 1.2 — <https://www.bitre.gov.au/sites/default/files/documents/road_trauma_2021.pdf> | 2021 road crash deaths (1,123 total; 132 pedestrians, 235 motorcyclists, 40 cyclists = 407 vulnerable road users) for Introduction and Chapter 2 contextual comparison only. | Published 2022; accessed 20 November 2026 | Creative Commons Attribution 3.0 Australia (excluding Commonwealth Coat of Arms and departmental photos/graphics; attribution: Commonwealth of Australia). |

*Note on newer releases:* The National Road Safety Data Hub published a newer hospitalised-injury series covering 2017–2023 on 30 September 2026 (<https://datahub.roadsafety.gov.au/reporting/hospitalised-injuries-road-crashes>). We retained the September 2023 release specified by the project brief because it provides an uninterrupted 11-year span (2011–2021) matched to the September 2023 Data Dictionary.

#### Data Summary Table

| Raw File | Content & Key Attributes | Temporal Granularity | Raw Sheet Dimensions | Period Covered | Update Frequency |
| --- | --- | --- | --- | --- | --- |
| `hospitalisation_injury_publication_sep2023.xlsx` (National) | Aggregated counts of cases, died-in-care cases, and bed days by cause category, road user (12 traffic categories + N/A), counterparty (10 + N/A), age group (7 bands + unknown), sex, and ABS remoteness area. | Monthly | 117,919 rows × 13 columns *(86,140 Traffic rows; 31,779 non-traffic/other excluded)* | 2011–2021 | Periodic (September 2023 series; superseded for 2017+ by Data Hub) |
| `state-and-territory-hospitalisation-injury-publication-2023.xlsx` (State & Territory) | Hospitalisations and bed days across 8 jurisdictions (NSW, VIC, QLD, SA, WA, TAS, NT, ACT) arranged in 5 tabular blocks (`ST_total`: 176 × 6 active; plus 4 out-of-scope sub-blocks: road user 1,371 × 7, age 1,232 × 7, counterparty 704 × 7, sex 352 × 7). | 6-monthly (Jan–Jun, Jul–Dec) | 5 blocks on `raw` sheet *(active `ST_total`: 176 rows × 6 columns → 88 state-year rows)* | 2011–2021 | As above |
| `First-Nations-hospitalised-injuries-2023.xlsx` *(Explored; out of scope)* | Hospitalisations and bed days for First Nations and non-Indigenous Australians across 5 blocks (`FN_age_a`/`FN_age_b` 264 × 7 verified duplicate, road user 351 × 7, remoteness 132 × 7, counterparty 176 × 7). | 6-monthly | 5 blocks on `raw` sheet *(inspected in KNIME; excluded from website)* | 2011–2021 | As above |
| `310104.xlsx` (ABS Table 4 Population) | Quarterly Estimated Resident Population by state/territory and Australia (`Data1` sheet); filtered to 30 June each year (2011–2021). National denominator uses the official ABS `Australia` series (including Other Territories) rather than an 8-state sum. | Quarterly (used annually at 30 June) | 180 rows × 28 columns *(filtered to 11 national rows and 88 unpivoted state-year rows)* | 2011–2021 | Quarterly |
| `external_deaths_2021.csv` (Transcribed from BITRE 2022, Table 1.2) | 2021 road deaths total and vulnerable road-user breakdown (Pedestrians, Motorcyclists, Cyclists). | Annual (2021) | 4 rows × 5 columns | 2021 | Annual publication |

*Unit of observation:* A row in the Bureau's raw Excel sheets represents an aggregated count for a combination of categorical attributes, not an individual patient. The underlying clinical unit is a **hospital separation** (an episode of admitted patient care ending in discharge, transfer, or death). One person admitted twice counts as two separations.

#### Data Governance

##### 1. Data Collection Process
Hospital records originate from admitted-patient morbidity systems across Australian public and private hospitals, compiled nationally into the Australian Institute of Health and Welfare's National Hospital Morbidity Database (NHMD). As documented in the September 2023 Data Dictionary (Department of Infrastructure, Transport, Regional Development, Communications and the Arts, 2023, pp. 1–3):

- **Scope & anti-double-counting rules:** Includes standard Australian hospital separations ending between 1 January 2011 and 31 December 2021 with a Principal Diagnosis in the injury range `S00–T98`. Excludes non-standard care types (unqualified newborn days, posthumous organ procurement, hospital boarders), transfers-in from another hospital (admission mode 1), non-acute statistical admissions (admission mode 2), non-acute rehabilitation-coded records (`Z50`), and medical/surgical complications (`Y40–Y84`), sequelae (`Y85–Y89`), and allergen contact.
- **Clinical coding evolution:** Separations are coded under the International Statistical Classification of Diseases and Related Health Problems, 10th Revision, Australian Modification (ICD-10-AM), spanning the **6th edition** (2010–11) through the **11th edition** (2019–20 to 2021–22).
- **Road traffic scope:** The raw national sheet contains six cause categories: *(a) Road vehicle traffic accidents (traffic)*, *(b) non-traffic*, *(c) unknown traffic*, *(d) other transport*, *(e) other trauma events*, and *(f) medical events*. Published road-crash figures—and all charts on our site—use category **(a) traffic** only. Category **(c) unknown traffic** (listed by ICD-10-AM code range such as `V00.9`–`V89.9` in Data Dictionary Table 1, p. 5) is excluded, matching BITRE's published totals across all 11 years; because those unknown-location cases may include some public-road crashes, true road-crash hospitalisations could be higher.
- **Definition of hospitalisations:** Calculated as total traffic cases minus **died in care** (separation mode 8 where death occurred within 30 days of admission). Fatalities are tracked separately through road-death collections.

##### 2. Data Quality Assessment
Auditing the raw workbooks, the September 2023 Data Dictionary, and the Australian Institute of Health and Welfare's data quality documentation identified nine material quality constraints that directly shaped our visual design:

1. **Victoria series break (from 1 July 2012):** Victoria excluded cases treated solely within Emergency Departments from admitted-patient counts. The National Injury Surveillance Unit (Flinders University) estimated this reduced national admitted counts by **−5.6%** in 2012–13 (~−2.8% in calendar year 2012), with uneven effects across road-user groups (Data Dictionary, p. 4).
2. **New South Wales series break (from June 2017):** New South Wales similarly ceased counting episodes delivered entirely within emergency departments or urgent care centres as hospital admissions, disproportionately reducing injury and poisoning admissions from 2017 onward (Data Dictionary, p. 4). Both breaks are explicitly marked on Chapters 1, 2, and 4 rather than smoothed over.
3. **Ageing quality statement:** The most recent Australian Institute of Health and Welfare *Data Quality Statement: Admitted Patient Care* on METEOR covers **2017–18** (Australian Institute of Health and Welfare, 2019)—noting a Western Australian admission-practice change (2012–13 to 2013–14) and missing external-cause codes for ~80% of injury separations in New South Wales private hospitals in 2015–16 and 2016–17. Later-year hospital reporting anomalies (2018–2021) are not covered there; we disclose this transparently on `about-data.html`.
4. **Usual residence vs. crash location & separation year vs. crash year:** Remoteness (ASGS Major Cities, Regional, Remote, Other/unknown) and state/territory reflect the patient's **usual residence** (Data Dictionary, p. 3), not where the crash happened. Furthermore, calendar year reflects the date of **hospital separation**, not the crash date. State totals sum to slightly fewer than national totals (a gap of 480 cases in 2011 and 470 in 2021) because some patients had no recorded state of residence or lived in offshore/migratory areas.
5. **Bed-days methodology break (1 July 2015):** Introduction of Australian Coding Standard 2104 (ICD-10-AM 9th edition) changed rehabilitation coding (`Z50`) and transfer bed-day counting (Data Dictionary, p. 3), causing bed days per case to jump from 4.06 (2014) to 5.62 (2016). Consequently, bed days are retained in downloadable CSVs for transparency but excluded from longitudinal charts.
6. **Unreliable `Died_cases` column:** The national sheet's `Died_cases` counts drop abruptly in 2020 and are blank in 2021; therefore, no in-hospital mortality visualisations are built from it.
7. **Small-number suppression & sparse cells:** State tables contain suppressed cells (`n.p.`, not published), which we preserve as missing (`null`) and never impute as zero. Certain subgroups (e.g., Remote car occupants, `n = 602` in 2021) are relatively small, so shares are paired with exact sample sizes (`Remote (602 cases)`).
8. **Crude rates & population vintage:** Rates per 100,000 use ABS 30 June Estimated Resident Population (March 2026 release) and are **crude** (neither age-standardised nor adjusted for kilometres travelled). They differ slightly from BITRE's own published rates (which used a custom 30 June 2021 ABS snapshot and stop at 2018): e.g., our 2021 national rate is **153.8** per 100,000.
9. **Unequal age bands & revision lag:** Age at admission is provided in seven unequal-width bands (`0-7`, `8-16`, `17-25`, `26-39`, `40-64`, `65-74`, `75+`), so age charts instruct readers to compare *within each row across years* rather than comparing raw bar heights across bands. Data are subject to ongoing revision.

##### 3. Security, Privacy, and Ethical Considerations
- **Statutory privacy and Five Safes:** The Australian Institute of Health and Welfare governs its collections under the *Privacy Act 1988 (Cth)* and the *Australian Institute of Health and Welfare Act 1987 (Cth)* *(note: `docs/ref-extra-info.md` contains a "1998" transcription typo; the statutory Act is 1988)*, with AIHW Ethics Committee approval for each collection and data release structured around the **Five Safes** framework (Safe Projects, Safe People, Safe Data, Safe Settings, Safe Outputs; Desai, Ritchie, & Welpton, 2016; Australian Institute of Health and Welfare, n.d.-b).
- **Non-disclosure ("Safe Outputs"):** All files are pre-aggregated counts without personal identifiers. Because many granular rows in the raw national sheet contain only 1–2 cases, our visualisation aggregates 12 road-user types into 5 groups and 10 counterparty types into 6 groups, never displays unaggregated micro-cells, preserves `n.p.` suppressions, and makes no attempt at re-identification.
- **Ethical scope decision on First Nations data:** Although the project brief includes a First Nations workbook—which our team inspected during initial data familiarisation—we made a deliberate ethical decision **not** to include First Nations visualisations in the public website. Under the *AIATSIS Code of Ethics for Aboriginal and Torres Strait Islander Research* (Australian Institute of Aboriginal and Torres Strait Islander Studies, 2020, pp. 6–7, 12–15), ethical obligations apply to secondary analysis of existing non-identifiable datasets and require meaningful engagement and Indigenous governance/consent. Best-practice Australian road-safety research models this directly—for example, Raftery and Wundersitz (2026) embedded the Principal Policy Officer for Aboriginal Road Safety throughout study design and interpretation alongside formal ethics approval, noting that Aboriginal road trauma must be interpreted within systemic historical, cultural, and remoteness contexts. Because our student team did not conduct community engagement with Aboriginal and Torres Strait Islander people or organisations, we draw no conclusions about First Nations road trauma, document this explicitly on `about-data.html`, and identify culturally governed analysis as future work.
- **Responsible framing & disclaimers:** Following BITRE's departmental disclaimer and ethical communication standards, we never imply fault from counterparty data, never rank jurisdictions as "safe" or "unsafe", and separate observed numbers from policy interpretations.

#### How the Data Supports Answering Section 1.2 Questions

| Question | Processed CSV File(s) Used | Key Attributes | Analytical Limits Disclosed |
| --- | --- | --- | --- |
| **Q0 (Scale vs. deaths)** | `national_by_year_derived.csv`, `national_by_year_road_user_group.csv`, `external_deaths_2021.csv` | `hospitalisations`, `deaths`, `road_user_group`, `calendar_year` | Separate national collections & definitions; ~35:1 is a guide, not an exact ratio. |
| **Q1 (Counts vs. rates)** | `national_by_year_derived.csv` | `calendar_year`, `hospitalisations`, `yoy_change_pct_hosp`, `population`, `rate_per_100k` | Victoria (2012) & NSW (2017) series breaks; crude rates (no age/exposure adjustment). |
| **Q2 (Who is hurt & 2020 split)** | `national_by_year_road_user_group.csv`, `national_by_year_age.csv`, `national_by_age_road_user_group_year.csv`, `national_monthly_2020_baseline.csv` | `road_user_group`, `index_2011`, `age_group`, `month_num`, `baseline_min/max/mean`, `value_2019`, `value_2020` | Unequal age bands; ageing population context; 2020 monthly data shows *when* counts shifted, not *why*. |
| **Q3 (Crash partners & remoteness)** | `national_by_road_user_counterparty_year.csv`, `national_car_occupants_counterparty_remoteness.csv` (+ `road_user_groups.csv`, `counterparty_groups.csv` lookups) | `road_user_group`, `counterparty_group`, `remoteness`, `hospitalisations`, `share_within_*` | Counterparty ≠ fault; remoteness = usual residence, not crash location; small Remote sample (`n = 602`). |
| **Q4 (State counts vs. rates)** | `state_by_year_rates.csv` | `state_code`, `state_name`, `calendar_year`, `cases` (aliased to `hospitalisations`), `population`, `rate_per_100k`, `is_break_year`, `series_break_note` | Residence-based; crude rates; Victoria (2012) & NSW (2017) breaks; state sum < national total due to unrecorded residence (470 gap in 2021). |

---

### 2.2 Data Processing and Analysis

All data ingestion, cleaning, transformation, population joining, quality-assurance reconciliation, and exploratory analysis were implemented in a single, self-contained KNIME Analytics Platform 5.12.1 workflow (`knime/gicungdc_Hospitalised_Injuries.knwf`, **247 executed nodes**).

#### Key Attributes and Data Types

| Attribute | Source / Stage | Data Type | Domain / Units & Role in Pipeline |
| --- | --- | --- | --- |
| `Cause of injury` | BITRE National raw (`#12`) | Nominal categorical | 6 injury-cause classes; filtered to `"Traffic"` only (`#18`). |
| `Road user` / `road_user_group` | BITRE raw (`#12`) → Lookup (`#166`, `#167`) | Nominal categorical | 12 raw traffic road-user roles mapped to 5 plain-language groups (`Car occupants`, `Motorcyclists`, `Cyclists`, `Pedestrians`, `Other road users`). |
| `Counterparty` / `counterparty_group` | BITRE raw (`#12`) → Lookup (`#168`, `#169`) | Nominal categorical | 10 raw ICD-10-AM crash-partner classes mapped to 6 plain-language groups. |
| `Sex` | BITRE raw (`#12`) → Rule (`#28`) | Nominal categorical | `Male`, `Female`, `Other or unknown` (supporting breakdown `national_by_road_user_sex.csv`). |
| `state_code` / `state_name` | BITRE State raw (`#7`) → Lookup (`#179`, `#180`) | Nominal categorical | 8 Australian jurisdictions (`NSW`, `VIC`, `QLD`, `SA`, `WA`, `TAS`, `NT`, `ACT`) paired with full names for Chapter 4 (`C9`, `C10`). |
| `series_break_flag`, `is_break_year`, `series_break_note` | Derived Rules (`#157`–`#159`) | Nominal categorical (boolean / text) | Flags Victoria (`≥ 2012`; break start `2012`) and New South Wales (`≥ 2017`; break start `2017`) admission-policy breaks. |
| `Age group` / `age_order` | BITRE raw (`#12`) → Rules (`#27`, `#29`) | Ordinal | 7 unequal-width bands (`0-7` = 1 to `75+` = 7) plus `Unknown` = 8 for deterministic heatmap ordering (`C4`). |
| `ABS remoteness area` / `remoteness` | BITRE raw (`#12`) → Rule (`#26`) | Ordinal (with unknown) | Ordered urban-to-remote tiers (`Major Cities`, `Regional`, `Remote`) plus `Other or unknown` (`C8`). |
| `Calendar year` / `calendar_year` | BITRE raw & ABS (`#12`, `#7`, `#133`) | Interval | Discrete calendar years `2011–2021` (separation year); serves as primary temporal axis (`C1`–`C4`, `C9`). |
| `Month` / `month_num` / `year_month` | BITRE raw → Lookup & Formula (`#23`–`#25`) | Ordinal / Interval | Month names mapped to `1–12` and composite integer `YYYYMM` (`201101–202112`) for monthly sorting (`C5`). |
| `Count of cases`, `Died_cases`, `Hospitalisations` (`cases`) | BITRE raw (`#12`, `#7`) | Ratio (quantitative) | Non-negative counts of hospital separations; `Hospitalisations = Count of cases − Died_cases` verified at `#21`–`#22`. |
| `Bed days` / `bed_days_per_case` | BITRE raw → Formula (`#117`) | Ratio (quantitative) | Total admitted bed days and mean stay length (`bed_days / hospitalisations`); retained in CSVs, excluded from trend charts due to 2015–16 coding break. |
| `population` | ABS Table 4 (`310104.xlsx`, `#129`–`#139`) | Ratio (quantitative) | 30 June Estimated Resident Population (persons) for Australia (`22.34M–25.69M`) and 8 jurisdictions (`231k–8.11M`). |
| `rate_per_100k` | Derived Formula (`#142`, `#162`) | Ratio (quantitative) | Crude annual hospitalisations per 100,000 population: `(hospitalisations / population) × 100,000` (`C2`, `C9`, `C10`). |
| `index_2011` | Derived Formula (`#56`, `#182`) | Ratio (index) | Indexed growth relative to 2011 baseline: `(hospitalisations / baseline_2011) × 100` (`2011 = 100`; `C3`). |
| `yoy_change_*`, `yoy_change_pct_*`, `share_*_pct`, `change_2020_vs_2019_pct` | Derived Formulas (`#47`–`#51`, `#79`, `#181`, `#195`, `#199`, `#210`, `#220`, `#227`) | Ratio / Percentage | Year-on-year absolute/percentage changes, within-group shares (0–100%), and 2020-vs.-2019 monthly percentage shifts. |
| `baseline_min`, `baseline_max`, `baseline_mean`, `value_2019`, `value_2020` | Derived GroupBy (`#214`–`#239`) | Ratio (quantitative) | 2017–2019 monthly usual-range envelope and 2019/2020 monthly comparisons for `C5`. |
| `deaths` | External Table Creator (`#225`) | Ratio (quantitative) | BITRE 2021 road crash deaths (`1,123` total; `132` pedestrians, `235` motorcyclists, `40` cyclists) for hero context. |

#### Plain-Language Taxonomy Mappings (`Stage 2B`)

To reduce visual clutter and uphold Safe Outputs non-disclosure across sparse cells, `Table Creator` and `Value Lookup` nodes (`#166`–`#169`) map raw ICD-10-AM categories to plain-language groups and export 2021 reference counts (`#170`–`#178`):

* **`road_user_groups.csv` (12 raw categories → 5 groups; 2021 total = 39,505):**
  * **Car occupants (18,539):** Car driver (`13,327`), Car passenger (`4,495`), Car unknown position (`717`).
  * **Motorcyclists (8,883):** Motorcyclist (`8,883`).
  * **Cyclists (8,163):** Pedal cyclist (`8,163`).
  * **Pedestrians (2,334):** Pedestrian (`2,334`).
  * **Other road users (1,586):** Other or unknown (`601`), Heavy transport driver (`383`), Pick-up truck or van occupant (`341`), Bus occupant (`169`), Heavy transport passenger (`56`), Heavy transport unknown position (`36`).
* **`counterparty_groups.csv` (10 raw categories → 6 groups; 2021 total = 39,505):**
  * **Car, pick-up truck or van (16,192):** Car, pick-up truck or van (`16,192`).
  * **No other vehicle, person or object (10,728):** Non-collision transport accident (`10,728`).
  * **Fixed or stationary object (5,596):** Fixed or stationary object (`5,596`).
  * **Other or unspecified (4,737):** Other and unspecified transport accidents (`4,644`), Other non-motor vehicle (`64`), Train (`29`).
  * **Cyclist, motorbike, pedestrian or animal (1,232):** Pedestrian or animal (`481`), Pedal cycle (`451`), 2- or 3-wheeled motor vehicle (`300`).
  * **Heavy vehicle or bus (1,020):** Heavy transport vehicle or bus (`1,020`).

#### Data Cleaning, Transformation, and Joining Log

1. **Data Filtering & Scope Control:**
   * **National traffic scope (`#12` → `#18`):** Reading `hospitalisation_injury_publication_sep2023.xlsx` (`raw` sheet) imports **117,919 rows × 13 columns**. Filtering to `Cause of injury = "Traffic"` retains **86,140 rows** and removes **31,779** non-traffic, unknown-traffic, other-transport, other-trauma, and medical rows to match official BITRE road-crash publications.
   * **Multi-block state & First Nations workbooks (`#2`–`#11`):** Both workbooks arrange five independent tables horizontally on a single `raw` sheet. Separate `Excel Reader` nodes extract each block cleanly by cell range. Only `ST_total` (`#7`, 176 half-yearly rows) feeds the active Chapter 4 pipeline; the 4 unused state demographic sub-blocks (`ST_road_user`, `ST_sex`, `ST_age`, `ST_counterparty`), all 5 First Nations blocks (excluded on AIATSIS ethical grounds), and 3 early un-grouped prototype export branches (`superseded_*`) are preserved in clearly labelled grey **Out of Scope** boxes for auditability.

2. **Handling Missing Values & Label Standardisation:**
   * **Integer imputation (`#20`):** In the 86,140 Traffic rows, `Died_cases` is blank in **84,142 rows (97.7%)** (meaning zero deaths in that cell) and `Count of cases` is blank in **4,578 rows (5.31%)** (bed-days-only carryover separations where `Bed days ≥ 1` and `Hospitalisations = 0`). The *Missing Value* node imputes blanks in those two integer columns to `0`.
   * **Identity verification (`#21`–`#22`):** A *Math Formula* computes `hosp_check = Count of cases − Died_cases` and a *Rule Engine* (`check_flag`) verifies exact agreement with BITRE's `Hospitalisations` across all 86,140 rows (`413,013` total cases − `2,129` died in care = `410,884` hospitalisations, zero mismatches).
   * **Suppression preservation (`#14`–`#17`):** In out-of-scope First Nations and state sub-tables, *String to Number* converts numeric strings to integers while explicitly leaving suppressed `"n.p."` cells as missing values rather than imputing zero.
   * **Categorical standardisation (`#26`–`#28`):** Three *Rule Engine* nodes standardise inconsistent missing labels across the national table: `ABS remoteness area = "Missing"` (**6,645 rows**) → `"Other or unknown"`; `Age group = "Missing"` (**1 row**) → `"Unknown"`; `Sex = "intersex or indeterminate or missing"` (**15 rows**) → `"Other or unknown"`. In the state table, *String Manipulation* (`#77`) uppercases jurisdiction codes (`NSW`, `VIC`, `QLD`, `SA`, `WA`, `TAS`, `NT`, `ACT`) for reliable joining.

3. **Duplicate Verification:**
   * **National raw sheet (`#240`):** A *Duplicate Row Filter* placed inline between `#28` and Master Hub `#29` evaluates the 7-column composite key (`Calendar year`, `Month`, `ABS remoteness area`, `Age group`, `Sex`, `Road user`, `Counterparty`). Input and output counts are both **86,140 rows**, formally verifying **0 duplicate records**.
   * **First Nations inspection (`#13`):** A *Table Difference Finder* confirmed that the two age blocks (`FN_age_a` and `FN_age_b`, 264 rows each) in the First Nations workbook contained identical data.

4. **Normalisation, Transformation, and Derived Variables:**
   * **Temporal & ordinal keys (`#23`–`#25`, `#29`):** A `Table Creator` + `Value Lookup` converts month names (`January`–`December`) into `month_num` (`1–12`), `Math Formula` `#25` derives `year_month = Calendar year × 100 + month_num`, and `Rule Engine` `#29` assigns `age_order` (`1–8`) to create **Master Cleaned Hub `#29`** (86,140 rows × 18 columns).
   * **Half-year to annual aggregation (`#146`):** State `ST_total` half-yearly records (176 rows) are summed by `(year, state)` into **88 state-year rows** (`8 jurisdictions × 11 years`).
   * **Headline & trend metrics (`#45`–`#57`, `#117`, `#181`–`#188`):** Two `Lag Column` nodes (`lag = 1`) and `Math Formula` nodes compute YoY absolute and percentage changes for hospitalisations and bed days, `bed_days_per_case`, and `index_2011` (`value / baseline_2011 × 100`) at both national and road-user-group levels.
   * **2020 lockdown baseline (`#214`–`#239`):** Two parallel branches (one grouped by the 5 road-user groups, one aggregated across `"All road users"` via `Constant Value Column Appender` `#236`) compute 2017–2019 monthly `baseline_mean`, `baseline_min`, and `baseline_max`, join 2019 and 2020 monthly totals, calculate `change_2020_vs_2019_pct`, and concatenate/sort into 72 rows (`12 months × 6 groups`) for `C5`.
   * **Series-break metadata (`#157`–`#159`):** Three *Rule Engine* nodes attach `series_break_flag`, `is_break_year` (true for `VIC 2012` and `NSW 2017`), and human-readable `series_break_note` labels directly into `state_by_year_rates.csv`.

5. **Dataset Joining & Reconciliation Checks:**
   * **ABS Table 4 ERP extraction & join (`#129`–`#144`, `#160`–`#165`):** `Excel Reader` `#129` ingests `310104.xlsx` (`Data1`, **180 quarterly rows × 28 columns**). `Date&Time Part Extractor` `#133` extracts year and month *(note: KNIME parses `"Jun-2011"` as `2011-06-01`, whereas the official ABS reference date is 30 June)*. `Row Filter` `#132` retains June quarters for `2011–2021` (**11 rows**), exporting `national_population.csv` (`11 × 2`, using the official ABS `Australia` series including Other Territories—e.g., `25,685,412` in 2021 vs. `25,680,562` for the 8-state sum) and unpivoting (`#134`) across 8 jurisdictions into `state_population.csv` (`88 × 3`). `Joiner` nodes `#141` and `#161` join these denominators to compute national and state `rate_per_100k` (`#142`, `#162`).
   * **Reconciliation against BITRE summary tables (`#19`, `#30`–`#44`, `#147`–`#156`):** Five dedicated QA branches cross-check cleaned raw aggregations against BITRE's official published summary sheets—National `T1` (annual total), `T2` (road user), `T3` (age group), `T4` (remoteness), and State `T1` (`Table Difference Finder` `#147`: `0` differing rows; national-vs.-state sum check `#156`). All discrepancy checks verify **zero difference**, confirming that no records were lost or distorted during processing.

#### Annotated KNIME Workflow Architecture

The finalised workflow is organised into **12 colour-coded horizontal swimlanes** (left-to-right data flow, curved connections enabled, all **247 / 247 nodes** annotated and `EXECUTED`):

* **Band 1:** *Stage 1A — ABS Population Extraction* (11 nodes) and *Chapter 4 — State & Territory Rates, T1 Reconciliation & EDA* (28 nodes).
* **Band 2:** *Stage 1B & 2A — National Ingestion, Cleaning, Duplicate QA & Raw EDA* (15 nodes) and *Chapter 1 — National Headline Totals, YoY, Crude Rates, External Deaths & EDA* (22 nodes).
* **Band 3:** *Stage 2B — Taxonomy Mapping & Lookup Exports* (12 nodes), *Chapter 3 — Crash-Partner Flows & Remoteness* (16 nodes), *Quality Assurance — National T1–T4 Reconciliation* (16 nodes), *Chapter 2 — Road-User Trends, Age, 2020 Anomaly & EDA* (57 nodes), and *Supporting Analytical Tables* (29 nodes, 4 active reference CSVs).
* **Band 4 (Muted Grey):** *Out of Scope — Explored Datasets Not Visualised* (18 nodes: First Nations & 4 unused state sub-blocks) and *Out of Scope (Superseded) — Early Un-Grouped Prototype Exports* (24 nodes: 3 `superseded_*` CSV writers).

`[INSERT FIGURE 2.1: Exported KNIME workflow diagram (assets/img/workflow.svg) showing all 12 colour-coded annotated swimlanes of gicungdc_Hospitalised_Injuries.knwf, Master Hub #29, Grouped Hub #169, QA reconciliation checks, EDA branches, and the 16 active CSV Writers.]`

#### Submission Bundle Verification

* **Naming & embedded data:** Both the archive filename (`gicungdc_Hospitalised_Injuries.knwf`) and internal workflow root folder (`gicungdc_Hospitalised_Injuries/`) include the team name `gicungdc`. All 5 raw input files (`hospitalisation_injury_publication_sep2023.xlsx`, `state-and-territory-hospitalisation-injury-publication-2023.xlsx`, `First-Nations-hospitalised-injuries-2023.xlsx`, `310104.xlsx`, and the September 2023 Data Dictionary PDF) plus all output CSVs are embedded under `data/`.
* **Execution & parity verification:** Automated archive validation confirmed ZIP CRC integrity (`1,425` entries), `247 / 247` nodes in `EXECUTED` state, and **100% content parity** between all 16 active CSV Writers in `data/output/` and the live website datasets in `assets/data/processed/`.

---

### 2.3 Data Exploration

Exploratory data analysis (EDA) was conducted directly inside KNIME using three *Statistics* nodes (`#241`, `#242`, `#254`) and four exploratory visualisations (`Histogram` `#243`, `Line Plot` `#244` → `Image View` `#251`, `Line Plot` `#249` → `Image View` `#253`, and `Scatter Plot` `#245` styled with `Color Palette Designer` `#248`).

#### Summary Statistics (`KNIME Statistics Nodes #241, #242 & #254`)

| Dataset & Node | Attribute | Rows (*n*) | Minimum | Median | Mean | Maximum | Std. Dev. |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Cleaned Raw National** (`#241`, off `#29`) | `Hospitalisations` (per row) | 86,140 | 0 | 2.0 | 4.77 | 121 | 8.92 |
| **Cleaned Raw National** (`#241`, off `#29`) | `Bed days` (per row) | 86,140 | 1 | 6.0 | 23.44 | 1,095 | 47.13 |
| **Cleaned Raw National** (`#241`, off `#29`) | `Count of cases` (per row) | 86,140 | 0 | 2.0 | 4.79 | 121 | 8.94 |
| **Cleaned Raw National** (`#241`, off `#29`) | `Died_cases` (per row) | 86,140 | 0 | 0.0 | 0.02 | 4 | 0.17 |
| **National Annual** (`#242`, off `#144`) | `hospitalisations` | 11 | 34,024 | 37,966 | 37,353.1 | 39,866 | 2,322.7 |
| **National Annual** (`#242`, off `#144`) | `bed_days` | 11 | 144,160 | 187,793 | 183,535.5 | 219,157 | 28,729.1 |
| **National Annual** (`#242`, off `#144`) | `bed_days_per_case` | 11 | 4.06 | 4.95 | 4.89 | 5.62 | 0.50 |
| **National Annual** (`#242`, off `#144`) | `population` (30 June ERP) | 11 | 22,340,024 | 24,190,907 | 24,173,594 | 25,685,412 | 1,172,814 |
| **National Annual** (`#242`, off `#144`) | `rate_per_100k` | 11 | 148.02 | 153.80 | 154.47 | 161.06 | 4.36 |
| **National Annual** (`#242`, off `#144`) | `yoy_change_pct_hosp` | 10 | −4.77% | +1.22% | +1.54% | +5.07% | 2.85% |
| **State × Year Rates** (`#254`, off `#164`) | `cases` (per state-year) | 88 | 456 | 2,842.5 | 4,582.9 | 11,474 | 4,131.4 |
| **State × Year Rates** (`#254`, off `#164`) | `bed_days` (per state-year) | 88 | 2,026 | 14,429.5 | 22,387.4 | 67,778 | 20,679.6 |
| **State × Year Rates** (`#254`, off `#164`) | `rate_per_100k` (per state-year) | 88 | 96.39 *(TAS 2011)* | 146.13 | 161.65 | 336.71 *(NT 2018)* | 47.00 |

`[INSERT FIGURE 2.2: Screenshots of KNIME Statistics node outputs — #241 (cleaned national raw table), #242 (national annual derived metrics), and #254 (state-by-year rates across 88 jurisdiction-years).]`

#### Exploratory Visualisations in KNIME

1. **Row-Level Sparsity Check (`Histogram #243`):**
   Plotting `Hospitalisations` across all 86,140 cleaned traffic rows revealed an extreme right-skewed distribution (mean `4.77`, median `2`, max `121`): **41.1%** of rows (`35,392`) represent a single hospitalisation, **62.0%** (`53,393`) have `≤ 2` cases, **79.3%** (`68,298`) have `≤ 5` cases, and **5.69%** (`4,899`) have `0` hospitalisations (the 4,578 bed-days-only carryover rows plus 321 rows where all admitted cases died in hospital). This finding directly motivated grouping raw categories into 5 road-user and 6 counterparty groups to prevent noisy micro-cell displays and uphold Safe Outputs privacy standards.

   `[INSERT FIGURE 2.3: KNIME Histogram (#243) — "Distribution of Hospitalisations per Raw Row (2011–2021, Traffic Injuries)", illustrating the heavy concentration of 1–2 case rows and long right tail.]`

2. **Diverging Travel-Mode Trajectories (`Pivot #250` → `Line Plot #244` → `Image View #251`):**
   While national counts rose `+16.1%` (`34,033` → `39,505`), indexing each road-user group to `2011 = 100` immediately exposed stark internal divergence: **Cyclists** surged to `151.4` (`+51.4%`, `5,391` → `8,163`, expanding from `15.8%` to `20.7%` of all injuries), **Motorcyclists** rose to `117.4` (`+17.4%`, `7,565` → `8,883`), **Car occupants** rose modestly to `111.1` (`+11.1%`, `16,690` → `18,539`), **Other road users** stayed nearly flat at `97.1` (`−2.9%`, `1,633` → `1,586`), and **Pedestrians** fell to `84.7` (`−15.3%`, `2,754` → `2,334`).

   `[INSERT FIGURE 2.4: KNIME Line Plot (#244 / Image View #251) — "Hospitalised Injuries by Road-User Group, Indexed (2011 = 100)", showing Cyclists pulling sharply ahead while Pedestrians declined.]`

3. **2020 Monthly Lockdown Anomaly (`Row Filter #252` → `Line Plot #249` → `Image View #253`):**
   Annual totals showed only a moderate `−4.8%` national dip in 2020 (`39,866` → `37,966`), masking dramatic within-year volatility. Plotting monthly 2020 totals against the 2017–2019 `min`–`max` range and `mean` for *All road users* revealed a sharp trough in **April 2020** (`2,357` cases vs. usual range `3,364–3,488`, `−32.4%` vs. April 2019), followed by a mid-year rebound. Checking the grouped monthly table (`national_monthly_2020_baseline.csv`) then uncovered the striking mode split behind that dip: in April 2020, **Pedestrians** plunged `−59.8%` (`106` vs. `227–264`), **Car occupants** dropped `−45.9%` (`879` vs. `1,590–1,624`), and **Motorcyclists** fell `−37.5%` (`503` vs. `778–843`), whereas **Cyclists** *climbed* `+15.9%` (`773` vs. `619–668`).

   `[INSERT FIGURE 2.5: KNIME Line Plot (#249 / Image View #253) — "Monthly Hospitalisations in 2020 vs. 2017–2019 Usual Range (All Road Users)", highlighting the abrupt April 2020 lockdown drop below the 3-year envelope.]`

4. **Jurisdictional Volume vs. Per-Capita Rate Reversal (`Color Palette #248` → `Row Filter #246` → `Scatter Plot #245`):**
   Plotting 2021 state hospitalisations (`cases`) against `rate_per_100k` colour-coded by `state_code` immediately exposed why raw counts distort geographic risk. The **Northern Territory** recorded the fewest cases (`710`) yet by far the highest crude rate (`286.1` per 100,000), sitting as a prominent right-hand outlier; conversely, **New South Wales** (`9,003` cases) sat near the top for volume yet had Australia's lowest crude rate (`111.2`), while **Victoria** (`11,130`, `170.0`) and **Queensland** (`10,447`, `200.3`) combined high volume with elevated rates.

   `[INSERT FIGURE 2.6: KNIME Scatter Plot (#245) — "State & Territory Hospitalisations vs. Crude Rate per 100,000 (2021)", illustrating the Northern Territory high-rate/low-volume outlier versus New South Wales high-volume/low-rate position.]`

#### Initial Observations & Analytical Challenges

These exploratory findings directly shaped our **"Looking Past the Headlines"** narrative structure:
* **Headline counts vs. rates (Chapter 1):** National raw counts increased `+16.1%` (`34,033` → `39,505`), but pairing them with ABS ERP showed a nearly flat crude rate (`152.3` → `153.8`, `+1.0%`, SD `4.36` across 11 years), proving population growth (`+15.0%`) accounted for nearly all of the headline rise.
* **Hidden demographic & mode shifts (Chapter 2):** Beneath the flat overall rate, cycling injuries climbed `+51.4%`, older Australians (`65+`) expanded from `11.4%` (`3,874`) to `13.9%` (`5,476`) of all hospitalisations, and 2020 lockdowns redistributed injuries rather than simply eliminating them.
* **Non-collision dominance & remoteness gradient (Chapter 3):** Aggregating the 5 × 6 counterparty matrix revealed that over one-quarter (`27.2%`, `10,728`) of 2021 injuries involved *no other vehicle, person, or object*—concentrated among cyclists (`45.4%`) and motorcyclists (`42.3%`)—while single-vehicle crashes among car occupants jumped sevenfold from **Major Cities (`8.3%`, 986 / 11,889)** to **Regional (`24.6%`, 1,420 / 5,784)** and **Remote (`57.3%`, 345 / 602)** areas.
* **State reversal (Chapter 4):** Volume-only views spotlight Victoria, Queensland, and New South Wales (`77.4%` of 2021 state-assigned cases) while obscuring the Northern Territory's `2.6×` higher per-capita burden relative to New South Wales.

**Key Analytical Challenges Encountered:**
1. **Bed-days coding discontinuity (2015–16):** Summary statistics (`#242`) immediately flagged an abrupt jump in `bed_days_per_case` from `4.06` (2014) to `4.94` (2015) and `5.62` (2016) due to ICD-10-AM 9th edition rehabilitation changes; we therefore excluded bed days from longitudinal charts while keeping them in downloadable CSVs.
2. **State admission-policy breaks:** Victoria (2012) and New South Wales (2017) breaks visibly shifted both state and national curves; rather than smoothing or hiding them, we engineered explicit break flags (`#157`–`#159`) rendered as dashed rules (`C1`–`C3`) and `"break"` badges (`C9`).
3. **Unequal age bands:** The seven BITRE age bands span widths from 8 years (`0-7`) to 25 years (`40-64`), ruling out direct cross-band bar-height comparisons and steering `C4` toward a row-by-year share heatmap with an explicit caveat.
4. **Small counts & `n.p.` suppressions:** Sparse cells in Remote car occupants (`n = 602` in 2021) required printing sample sizes directly on axis labels (`C8`), while widespread `n.p.` suppressions—together with AIATSIS ethical governance requirements—reinforced keeping the First Nations dataset out of scope.
5. **State-vs.-national sum gap:** Reconciling `ST_total` against national totals confirmed that jurisdiction counts sum to `39,035` in 2021 (`470` fewer than the `39,505` national total) because patients with unrecorded or offshore/migratory usual residence are excluded from state tables; this caveat is disclosed in Chapter 4 and `about-data.html`.

---

## 3 Visualisation Design

### 3.1 Website Design

#### Information Architecture and Navigation Structure

The website is organised as a linear, self-paced **six-page data story**—an Introduction (`index.html`), four sequentially numbered chapters (`chapter-1.html` through `chapter-4.html`), and a methodological reference hub (`about-data.html`)—accompanied by an internal, `noindex` QA verification page (`stats-check.html`).

| Page | Title & Role in "Looking Past the Headlines" | Main Content & Components | Primary Audience |
| --- | --- | --- | --- |
| `index.html` | **Introduction — Beyond the Road Toll Headline** | Hero stat (~35 hospitalisations per death), 4 live data-driven stat cards, *"Looking past the headlines"* thesis block, *"Who this is for"*, annotated 4-chapter roadmap, *"Three quick tips before you explore"*, and primary CTA (*Start the story*). | Everyday road users |
| `chapter-1.html` | **1. Is it getting worse?** | **C1** National counts line + **C2** National crude rate line (side by side on desktop), Key takeaways, methodological `.data-note`, and Chapter bridge to Chapter 2. | Everyday road users |
| `chapter-2.html` | **2. Who is getting hurt?** | Sidebar/strip controls (*"How do you travel?"* + *Index / Counts* toggle), **C3** wide multi-line chart above **C4** Age heatmap and **C5** 2020 monthly range band, Key takeaways, `.data-note`, and Chapter bridge to Chapter 3. | Everyday road users |
| `chapter-3.html` | **3. How do crashes happen?** | Sidebar/strip controls (*"How do you travel?"*), **C6** wide Counterparty Sankey above **C7** Counterparty shares dot plot and **C8** Car remoteness gradient dot plot, Key takeaways, `.data-note`, and Chapter bridge to Chapter 4. | Everyday road users |
| `chapter-4.html` | **4. Where does it hit hardest?** | Sidebar/strip controls (*Year* slider 2011–2021 + *Sort by: Rate / Count* toggle), **C9** State tile-grid map beside **C10** Paired count & rate dot plots, Key takeaways, **"Bringing the story together"** 4-card synthesis, and **"What this means in practice"** audience takeaways. | All audiences |
| `about-data.html` | **About the data** | Pill-style in-page jump navigation (*Sources, What counts, How we prepared the data, What the numbers cannot say, Quoting these numbers fairly, Privacy and ethics, Glossary, Downloads*) plus a live-generated 16-file CSV downloads table. | Journalists, researchers, students, planners |
| `stats-check.html` | **Internal QA check** *(not in public nav)* | Automated browser-side verification of all key statistics (`expected.js`) and cross-file data invariants (`validate.js`). | Project team |

**Navigation & wayfinding design:**
- A **sticky site header** (`.site-header`) stays pinned at the top of every page, displaying the site brand, navigation links (with current page indicated by both bold weight and a 3 px bottom ink bar—never colour alone), and a **"Chapter n of 4"** progress indicator on chapter pages.
- On viewports `< 768 px`, the navigation collapses inside a native `<details class="site-nav">` disclosure (`Menu` button, ≥ 44 px tap target) and automatically opens at `≥ 768 px` via `main.js`.
- Every page begins with a keyboard-focusable **"Skip to main content"** link (`.skip-link`), and `main.js` observes the sticky header height via `ResizeObserver` to dynamically update CSS `scroll-padding-top`, ensuring keyboard focus and `#anchor` jumps are never hidden behind sticky bars.
- Every chapter closes with a distinct **`.chapter-bridge`** (*"Next in the story"*) framing the unanswered question that leads into the next chapter, paired with explicit Back/Next navigation buttons.

#### Page Layout and Wireframes: From Initial Concept to Final Workspace

Our page layout evolved through two clear development stages, driven by iterative prototyping and Week 12 lecturer feedback on vertical scrolling and narrative cohesion:

##### Stage 1 — Initial Wireframe Concept (Weeks 10–11)
Our earliest wireframes laid out each chapter in a narrower single-column flow (`~1100 px` max width) with a full-width sticky horizontal controls bar sitting immediately below the sticky site header, and charts stacked mostly vertically beneath descriptive chapter headings (such as *"1. The hidden toll"* and *"4. Where you live"*). While this initial layout established a consistent card anatomy (title, takeaway, *"How to read this chart"*, *"View as table"*, CSV download, and caveats), testing on laptop screens and Week 12 lecturer critique highlighted two clear usability issues:
1. Stacking a sticky horizontal control bar under a sticky header consumed too much vertical viewport height.
2. Stacking charts vertically forced readers to scroll far down the page to compare paired views (such as counts vs. rates or Sankey vs. exact shares).

```text
STAGE 1 INITIAL WIREFRAME (Weeks 10–11 — superseded)
+--------------------------------------------------------------+
| Header (sticky): Title | Intro | 1 | 2 | 3 | 4 | About       |
+--------------------------------------------------------------+
| Controls bar (sticky horizontal strip): How do you travel?   |
| Showing: ...                                         [Reset] |
+--------------------------------------------------------------+
| H1: Descriptive chapter title + takeaway                     |
+--------------------------------------------------------------+
| MAIN CHART CARD (full width)                                 |
+--------------------------------------------------------------+
| SUPPORTING CHART A (stacked / narrower viewport)             |
+--------------------------------------------------------------+
| SUPPORTING CHART B                                           |
+--------------------------------------------------------------+
```

- `[INSERT FIGURE 3.1a: Initial Stage 1 wireframes (Weeks 10–11) created during early planning, showing the original top horizontal control bar and vertical page flow before iterative refinement.]`

##### Stage 2 — Final Implemented Layout (Week 12 Refinement)
To resolve scrolling fatigue while preserving full-width readability, we redesigned all interactive chapters (Chapters 2–4) into a wider `80rem` (~1280 px) **adaptive workspace** while keeping prose blocks capped at comfortable reading measures (`52rem`–`62rem`):
- On **desktop (`≥ 64em` / 1024 px)**, `.chapter-workspace` uses a two-column grid (`15.5rem` sticky left `.chapter-controls` rail + flexible `.chapter-content` column). Moving filters to a slim left sidebar frees vertical viewport height for the charts while keeping controls visible as readers scan down the chapter.
- On **tablet and mobile (`< 64em`)**, controls collapse smoothly into a compact horizontal card directly above the charts.
- Within `.chapter-content`, `.chart-row` arranges charts **side by side in a two-column grid at `≥ 56em` (896 px)**: Chapter 1 pairs **C1** and **C2** side by side; Chapters 2 and 3 place flagship charts (**C3** and **C6**) full-width (`.chart-card--wide`) directly above their two supporting charts side by side; and Chapter 4 uses an asymmetric split (`.chart-row--ch4`: `0.85fr` for the square **C9** tile map beside `1.35fr` for the paired **C10** dot plots). Every card also gains an **Expand** button opening a full-width `<dialog>` modal whenever a reader wants close inspection.

```text
STAGE 2 FINAL DESKTOP CHAPTER WORKSPACE (>= 1024 px) — e.g. Chapters 2 & 3
+------------------------------------------------------------------------------+
| [Skip to main content]                                                       |
| STICKY HEADER: Road crash injuries in Australia | Intro 1 2 3 4 About | Ch n |
+------------------------------------------------------------------------------+
| PAGE INTRO (full width)                                                      |
|   H1: Chapter Question (e.g., "Who is getting hurt?")                        |
|   .takeaway callout: Headline assumption vs. underlying tension              |
+------------------+-----------------------------------------------------------+
| STICKY SIDEBAR   | MAIN CHART CARD (.chart-card--wide, full grid span)       |
| (15.5rem)        |   Title                                        [Expand]   |
| Filter & compare |   Dynamic takeaway with highlighted .takeaway-num pills   |
|                  |   [> How to read this chart]                              |
| How do you       |   Legend (when applicable)                                |
| travel?          |   [  D3 SVG Chart  ..................................  ]  |
|  [✓ Everyone   ] |   [View as table]  [Download CSV]                         |
|  [  In a car   ] |   Source: ...  |  Caveat: ...                             |
|  [  On a bike  ] +-----------------------------+-----------------------------+
|  ...             | SUPPORTING CHART CARD A     | SUPPORTING CHART CARD B     |
|                  |   Title           [Expand]  |   Title           [Expand]  |
| Show:            |   Dynamic takeaway          |   Dynamic takeaway          |
|  [✓ Index      ] |   [> How to read]           |   [> How to read]           |
|  [  Counts     ] |   [  D3 SVG Chart  ]        |   [  D3 SVG Chart  ]        |
|                  |   [Table] [CSV]             |   [Table] [CSV]             |
| Showing: ...     +-----------------------------+-----------------------------+
| [Reset]          | KEY TAKEAWAYS (.story-takeaways)                          |
|                  |   - Synthesised multi-chart insights                      |
|                  |   .data-note: Reading the numbers carefully               |
|                  | CHAPTER BRIDGE (.chapter-bridge): "Next in the story"     |
|                  |   < Back: Previous chapter          Next: Next chapter >  |
+------------------+-----------------------------------------------------------+
```

```text
INTRODUCTION PAGE (index.html)                 ABOUT THE DATA PAGE (about-data.html)
+------------------------------------------+   +------------------------------------------+
| STICKY HEADER                            |   | STICKY HEADER                            |
+------------------------------------------+   +------------------------------------------+
| HERO (centred focal block)               |   | H1: About the data + intro takeaway      |
|  H1: Road deaths make the news.          |   | Jump-pill nav: [Sources][What counts]... |
|      Road injuries fill the hospitals.   |   +------------------------------------------+
|  Lead (~35:1) + [Start the story]        |   | Card: Sources table (with licences)      |
|  [39,505] [1,123] [+16%] [49% vs 36%]    |   | Card: What counts as a road crash injury |
|  Caveat on separate collections          |   | Card: How we prepared the data (KNIME)   |
+------------------------------------------+   | Card: What the numbers cannot say        |
| Section: Looking past the headlines      |   | Card: Quoting these numbers fairly       |
| Section: Who this is for                 |   | Card: Privacy and ethics                 |
| Section: How the story unfolds (1–4)     |   | Card: 2-col Plain-language Glossary      |
| Section: Three quick tips                |   | Card: Generated 16-CSV Downloads table   |
| [Start Chapter 1]  [About the data]      |   | < Back: Ch 4      Back to Introduction > |
+------------------------------------------+   +------------------------------------------+
```

- `[INSERT FIGURE 3.1b: Final implemented layout screenshots/wireframes of the Introduction, Chapter Workspace (desktop sidebar + side-by-side grid & mobile), and About the Data pages.]`
- `[INSERT FIGURE 3.2: Visual storyboard diagram illustrating the user journey across the four chapters.]`

#### Storyboard: "Looking Past the Headlines"

The narrative structure gives each text layer a distinct job—preventing triple-repetition of statistics while guiding readers cleanly from assumption to insight:

1. **Page intro (`.page-intro .takeaway`):** Frames the chapter's headline assumption vs. underlying tension before the charts.
2. **Chart card takeaways (`.chart-card__takeaway`):** Reports the specific finding of each chart—with quantitative figures styled in `.takeaway-num` pills—and updates live whenever controls change.
3. **Key takeaways (`.story-takeaways`):** Synthesises what the chapter's charts reveal *together*.
4. **Reading the numbers carefully (`.data-note`):** Separates methodological caveats calmly from the main prose.

| Frame | Page & Goal | Headline Assumption | What the User Does | What They Discover Underneath | Handoff / Bridge |
| --- | --- | --- | --- | --- | --- |
| **1. Hook** | `index.html` — Gauge scale & decide relevance | Road deaths represent the full scale of road trauma. | Reads 4 live stat cards and 3 reading tips; clicks *Start the story*. | 39,505 hospitalisations vs. 1,123 deaths (~35:1) in 2021; 49% of patients were walking/cycling/riding vs. 36% of deaths. | *"Hospitalisations rose 16% between 2011 and 2021. Does that mean roads became more dangerous?"* |
| **2. Trend vs. Rate** | `chapter-1.html` — Check if road trauma is worsening | Raw admissions rose +16.1% (34,033 → 39,505, peak 39,866 in 2019). | Inspects **C1** and **C2** side by side; hovers/focuses years and 2012/2017 break rules. | Population grew +15.0%; the crude rate barely moved (152.3 → 153.8 per 100,000, +1.0%). | *"A flat national average can flatten out opposing trends—are the same kinds of people getting hurt?"* |
| **3. Shifting Groups** | `chapter-2.html` — Find "people like me" & inspect shifts | A calm national rate means the mix of injured road users stayed steady. | Picks a travel mode (e.g., *On a bike*), toggles *Index / Counts* on **C3**, inspects **C4** age cells and **C5** 2020 band. | Cyclists surged +51.4% and motorcyclists +17.4% while pedestrians fell −15.3%; ages 65+ grew 11.4% → 13.9% (6.1% → 12.7% among cyclists); in April 2020 overall injuries fell −32.4% and pedestrians −59.8%, yet cyclists rose +15.9%. | *"Because riders, walkers, and drivers share the road differently, how do these crashes actually happen?"* |
| **4. Crash Mechanics** | `chapter-3.html` — Understand crash partners & remoteness | "Road crash" means two cars colliding or a car hitting a pedestrian. | Traces flows in **C6** Sankey, filters **C7** exact shares against the *Everyone* average, and inspects **C8** remoteness gradient. | 88.4% of pedestrians were hit by a car/van, yet 45.4% of cyclists and 42.3% of motorcyclists crashed with *no other vehicle, person or object*. Single-vehicle car injuries jump from 8.3% (Major Cities) to 24.6% (Regional) and 57.3% (Remote). | *"Leaving major cities changes how car crashes happen. How much does where you live shape state hospitalisation rates?"* |
| **5. Geographic Burden & Synthesis** | `chapter-4.html` — Compare states & synthesize takeaways | Populous states (NSW, VIC, QLD) look hardest-hit from raw counts. | Drags the *Year* slider (2011–2021) on **C9**, toggles *Sort by: Rate / Count* on **C10**, and reads the 4-chapter conclusion. | Adjusting for population flips the map: in 2021 NT recorded 286.1 per 100,000 (710 cases) vs. NSW at 111.2 (9,003 cases)—a decade-long divide. Practical takeaways translate findings for road users, researchers, and planners. | *"Explore the data & methods"* → `about-data.html`. |
| **6. Verification & Reuse** | `about-data.html` — Audit methods & download data | Secondary users need transparent definitions and caveats. | Uses jump pills to review sources, caveats, ethics, glossary, and downloads any of the 16 CSVs. | Full transparency on ICD-10-AM scope, series breaks, crude rates, and responsible quoting. | Complete closed-loop story. |

#### Technical & Responsive Architecture

- **Zero-framework, zero-CDN reliability:** Built in plain HTML, CSS, and native ES modules served directly by GitHub Pages with no build step. D3 v7.9.0 and `d3-sankey` v0.12.3 are **vendored locally** in `assets/vendor/` and re-exported from one module (`assets/js/utils/d3.js`), preventing CDN outages from blanking the site and addressing the absence of Subresource Integrity on ES module imports.
- **Pixel-exact responsive redraws (no blurry SVG scaling):** Every chart card attaches a debounced `ResizeObserver` (120 ms) that redraws SVG coordinates to the container's pixel width rather than scaling via `viewBox`. This guarantees chart typography never shrinks below `0.8125rem` (13 px; floor 12 px).
- **Readable mobile scrolling + Expand modal:** On viewports `< 768 px`, dense charts enforce minimum legible draw widths (e.g., 580 px for lines/heatmaps/band-line, 680 px for end-labelled lines, 720 px for the Sankey, 520 px for dot plots, 92 px tiles for the tile map) inside an overflow-scrolling `.chart-card__body`. Whenever a chart overflows horizontally, `chart-card.js` automatically displays a pill cue (*"Scroll sideways to see the full chart →"*) and sets `tabIndex = 0` so keyboard users can scroll it—preventing page-level horizontal scroll at 320 px (WCAG 1.4.10) while keeping every chart usable on phones. On any viewport, selecting **Expand** moves the live chart into a full-width `<dialog class="chart-modal">` (`min(96vw, 90rem)`) with scaled typography and strokes.

---

### 3.2 Visualisation Design

#### Design Principles & Theoretical Grounding

Our visual design applies four complementary frameworks from the unit curriculum:

1. **Munzner's Nested Model & Marks/Channels Effectiveness (Munzner, 2014):** Quantitative comparisons prioritise the highest-accuracy perceptual channels—position on a common aligned scale (line charts **C1–C3**, range band **C5**, horizontal dot plots **C7, C8, C10**). Where spatial or 2D matrix encoding requires colour luminance (**C4** heatmap, **C9** tile map) or area/width (**C6** Sankey), we pair the chart with printed numeric values and an exact-value supporting dot plot.
2. **Graphical Integrity & Data-Ink Discipline (Tufte, 2001):** Count and share axes start at zero; chartjunk, 3D effects, and non-data decoration are eliminated; direct labels and white text halos replace heavy legend lookups; and series breaks are marked explicitly as reference rules rather than disguised as smooth trends.
3. **Inspection Visualisation Heuristics (Zuk & Carpendale, 2006; Zuk et al., 2006):** We never rely on colour to imply reading order for categories, account for colour perception across small marks (adding a darker edge stroke on pale purple markers), avoid dual axes, maintain Gestalt proximity between controls and charts, and integrate text directly with visuals.
4. **Chartability & WCAG 2.1 AA Accessibility (Elavsky, Bennett, & Moritz, 2022; W3C, 2018):** Every chart is engineered across Chartability's Perceivable, Operable, Understandable, Compromising, Assistive, and Flexible dimensions—never relying on colour alone, providing keyboard roving tabindex, screen-reader SVG metadata, accessible data tables, and reduced-motion compliance.

#### Visualisation Suite Overview (10 Charts across 4 Chapters)

Each chapter pairs one flagship visual with supporting visualisations specifically chosen to compensate for the main chart's perceptual limits:

| ID | Chapter | Chart Title & Type | Visual Encoding (Marks & Channels) | Role / Weakness Compensated |
| --- | --- | --- | --- | --- |
| **C1** | 1 | **Hospitalisations per year** — Line chart (`line.js`) | Line + circle markers; X = year, Y = count (zero baseline); dashed vertical rules for 2012 & 2017 breaks; direct labels at 2011, 2019 peak, 2021. | **Main chart:** establishes the headline upward climb (+16.1%). |
| **C2** | 1 | **Hospitalisations per 100,000 people (crude rate)** — Line chart (`line.js`) | Identical idiom, aligned X scale & margins to C1; Y = crude rate (zero baseline); same break rules. | **Compensates for C1:** raw counts ignore Australia's +15.0% population growth; side-by-side placement avoids misleading dual axes. |
| **C3** | 2 | **Hospitalisations by how people travel** — Multi-series indexed/count line chart (`line.js`, wide) | 4 road-user lines + dashed *All road users* reference; X = year, Y = Index (`2011 = 100`) or Counts; triple-encoded by colour + marker shape + dash pattern + nudged right-end labels; horizontal reference line at 100. | **Main chart:** makes growth rates comparable across groups of vastly different size; *Index/Counts* toggle restores true scale. |
| **C4** | 2 | **Age of people hospitalised, by year** — Sequential heatmap (`heatmap.js`) | 7 × 11 grid of rectangles; X = year, Y = age band (`0-7` top to `75+` bottom); single-hue blue sequential luminance for share (%) + printed values (≥ 30 px cell width) with auto-contrast text/backing plate. | **Compensates for C3:** travel-mode trends hide demographic ageing (65+ share rising from 11.4% to 13.9%, and 6.1% to 12.7% among cyclists). |
| **C5** | 2 | **Hospitalisations per month in 2020, against the usual range** — Range band + line chart (`band-line.js`) | Shaded area (`--color-band`) with stroked min/max borders = 2017–2019 usual range; dashed mean line; bold coloured 2020 line with group marker; dark rings marking out-of-band months; April callout connector. | **Compensates for C3:** annual totals hide *within-year* lockdown timing (April 2020 pedestrians −59.8% vs. cyclists +15.9%). |
| **C6** | 3 | **Who was hurt, and in what kind of crash (2021)** — Custom Sankey diagram (`sankey.js`, wide) | Left/right node rectangles + curved horizontal flows (layout via `d3-sankey`, custom rendering/interaction/a11y); link width = hospitalisations; hue = source road-user group; non-overlapping wrapped labels + totals. | **Main chart:** reveals the full many-to-many structure of all 39,505 hospitalisations across 5 road-user groups and 6 crash-partner types. |
| **C7** | 3 | **What people were hurt with, share of the group (2021)** — Sorted horizontal dot plot (`dot-plot.js`) | 6 rows sorted descending by share; leader line from 0 + filled dot + printed percentage; hollow grey reference dot for *Everyone* average when a group is selected. | **Compensates for C6:** Sankey ribbon widths are hard to read precisely; dot plot gives exact aligned-position percentages and benchmark comparison. |
| **C8** | 3 | **Single-vehicle car occupant injuries by remoteness (2021)** — Horizontal dot plot (`dot-plot.js`) | 3 ordered rows (*Major Cities, Regional, Remote*) with sample size printed in each label; X = 0–100% share with no other vehicle, person, or object. | **Compensates for C6/C7:** national crash-partner breakdowns hide the dramatic urban-to-remote shift (8.3% → 24.6% → 57.3%). |
| **C9** | 4 | **Hospitalisations per 100,000 people, by state or territory** — Custom tile-grid map (`tile-map.js`) | 8 equal squares on a 4 × 4 geographic approximation grid; 5-step quantised blue scale **locked across 2011–2021**; printed state code + rate with auto-contrast; `"break"` pill badge on break start years (VIC 2012, NSW 2017). | **Main chart:** eliminates geographic area distortion (WA/NT/QLD dominating ACT/TAS) while showing spatial pattern across time via the Year slider. |
| **C10** | 4 | **Counts and rates by state or territory** — Paired aligned dot plots (`dot-plot.js`) | Two synchronised panels (Counts left, Rates right) sharing identical row order; keyed by `state_code` so rows smoothly animate when toggled between *Sort by: Rate* and *Sort by: Count*. | **Compensates for C9:** tile maps cannot show precise rank gaps or contrast raw volume directly against per-capita burden. |

#### Detailed Chart-by-Chart Design Decisions and Justifications

- **C1 & C2 — National Counts and Crude Rate Lines (`chapter-1.html`):**
  - *Why chosen:* Line charts are the standard, highest-accuracy idiom for continuous ordered time series (Munzner, 2014). Placing C1 and C2 side by side with identical horizontal scales and zero-based vertical axes lets readers visually compare the steep upward count slope (+16.1%, 34,033 → 39,505, peak 39,866 in 2019) directly against the nearly horizontal crude rate line (+1.0%, 152.3 → 153.8, peak 161.1 in 2016).
  - *Alternatives rejected:* A **dual-axis chart** was rejected because arbitrary axis scaling can fabricate or exaggerate intersections and confuses general readers. **Bar charts** imply discrete independent categories and clutter vertical series-break lines. **Area charts** add unnecessary ink (Tufte, 2001).
  - *Advantages / disadvantages:* Instantly legible and honest with zero baselines; disadvantage is that a zero baseline compresses small percentage fluctuations on C2, which we mitigate via direct start/end labels and exact tooltips.

- **C3 — Multi-Series Road-User Trends (`chapter-2.html`):**
  - *Why chosen:* Raw counts make smaller groups (pedestrians: 2,334 in 2021) look almost flat beneath car occupants (18,539). Indexing every series to `2011 = 100` with a dashed reference line at 100 immediately exposes the divergence: Cyclists `151.4` (+51.4%), Motorcyclists `117.4` (+17.4%), All `116.1` (+16.1%), Car occupants `111.1` (+11.1%), and Pedestrians `84.7` (−15.3%).
  - *Safeguard against index weakness:* Because an index hides absolute magnitude—and starts slightly below the lowest index value rather than zero—the sidebar provides a one-click **Index / Counts** toggle (zero baseline in Counts mode) and every tooltip reports both raw hospitalisations and index value. *"Other road users"* (1,586 cases in 2021) is omitted as a separate line to reduce clutter but included in the *All road users* dashed total and documented in the card caveat.
  - *Alternatives rejected:* **Small multiples** weaken direct cross-group slope comparison; **slope charts** (2011 vs. 2021 only) would hide the 2020 dip and the 2012/2017 series breaks; **stacked area charts** distort interior series baselines.

- **C4 — Age-by-Year Share Heatmap (`chapter-2.html`):**
  - *Why chosen:* Displaying 7 age groups across 11 years (77 cells) as 7 overlapping lines creates severe spaghetti clutter, while 100% stacked bars make middle bands hard to track. A single-hue sequential heatmap (`d3.interpolateBlues`, 0.15–0.90) reveals horizontal darkening in the `65-74` and `75+` rows at a glance while dynamically rescaling when a user selects a specific travel mode (e.g., showing cyclists aged 65+ rising from 6.1% / 327 cases in 2011 to 12.7% / 1,034 cases in 2021).
  - *Disadvantages mitigated:* Colour luminance is lower precision than position (Munzner, 2014). Every cell ≥ 30 px wide therefore prints its percentage directly, using `readableTextColor()` to pick dark or white text meeting 4.5:1 contrast (falling back to a crisp white label plate on mid-tone blues). Tooltips and tables add exact counts and known-age totals, and the card caveat explicitly reminds readers not to compare unequal-width age bands directly.

- **C5 — 2020 Monthly Range Band (`chapter-2.html`):**
  - *Why chosen:* Comparing 2020 solely against 2019 risks mistaking ordinary seasonal noise for a lockdown anomaly. Plotting the 2017–2019 min–max envelope as a shaded band with stroked top/bottom edges (`--color-break`), a dashed 3-year mean, and bold rings around out-of-band 2020 months cleanly distinguishes extraordinary months: in April 2020, All road users fell −32.4% (2,357 vs. 3,364–3,488 usual range) and Pedestrians plunged −59.8% (106 vs. 227–264), whereas Cyclists jumped +15.9% (773 vs. 619–668) and stayed above typical ranges across most of the year.
  - *Alternatives rejected:* A **12-month × road-user heatmap** requires reading colour across different scales; **2019 vs. 2020 dual lines** hide normal multi-year variance.

- **C6 — Counterparty Flow Sankey (`chapter-3.html`):**
  - *Why chosen:* A Sankey diagram directly encodes the bipartite relationship between *how someone travelled* (5 left nodes) and *what else was involved* (6 plain-language right nodes, grouped from 10 raw ICD-10-AM categories) across all 39,505 cases in 2021. Ribbon thickness makes the contrast unmistakable: massive vehicle-collision bands for car occupants (10,009) and pedestrians (2,063) versus huge *"No other vehicle, person or object"* bands for cyclists (3,705) and motorcyclists (3,759).
  - *Implementation transparency:* Only the node/link coordinate layout uses the official `d3-sankey` v0.12.3 module (approved as direct D3 usage); SVG rendering, anti-overlap label spreading (`spreadLabels`), selection/hover emphasis, tooltips, and roving-tabindex keyboard navigation are custom-authored in `assets/js/visualizations/sankey.js`.
  - *Alternatives rejected:* **Chord diagrams** are unintuitive for general public audiences; **treemaps** lose direct source-to-target flow tracing. *Disadvantage mitigated:* Ribbon thickness cannot be read to 0.1% precision, so **C7** sits immediately below it with exact sorted percentages.

- **C7 & C8 — Counterparty Shares & Car Remoteness Dot Plots (`chapter-3.html`):**
  - *Why chosen:* Cleveland-style horizontal dot plots use position along a common zero-based percentage axis—the single most accurate quantitative channel—with far less ink than heavy horizontal bars (Tufte, 2001). Reusing one modular `dot-plot.js` component across C7, C8, and C10 creates strong visual consistency.
  - *Key design details:* **C7** always renders all six counterparty rows (including 0.0% rows such as *Pedestrians → No other vehicle*) so categories never silently vanish, and overlays a hollow grey reference dot showing the *Everyone* average whenever a single road user is selected (e.g., Cyclists 45.4% vs. Everyone 27.2% for single-vehicle crashes; Pedestrians 88.4% vs. Everyone 41.0% for car/van collisions). **C8** fixes its scope to car occupants (clearly noted as fixed across travel selections), prints exact sample sizes in row labels (`Major Cities (11,889 cases)`, `Regional (5,784 cases)`, `Remote (602 cases)`, plus `264` with unrecorded remoteness noted in the card caveat), and exposes the steep single-vehicle gradient (`8.3%` → `24.6%` → `57.3%`).

- **C9 — State & Territory Tile-Grid Map (`chapter-4.html`):**
  - *Why chosen:* A conventional choropleth of Australia suffers severe geographic area bias: Western Australia, Queensland, and the Northern Territory occupy most of the visual canvas, while the Australian Capital Territory and Tasmania nearly disappear. An equal-square 4 × 4 tile grid preserves familiar spatial orientation while giving every jurisdiction equal visual weight, room to print both state code and exact rate, and space for an explicit `"break"` badge in series-break years (VIC 2012, NSW 2017).
  - *Critical integrity choice:* The 5-step quantised blue scale computes one **fixed domain across all 11 years (2011–2021)** via `colourDomain()` so colours retain identical numeric meaning as the user drags the Year slider.
  - *Alternatives rejected:* **Choropleth map** (area bias, tiny ACT/TAS, external GeoJSON overhead); **proportional symbol map** (suits counts, not rates).

- **C10 — Paired Counts & Rates Dot Plots (`chapter-4.html`):**
  - *Why chosen:* Pairing raw counts (left panel) and crude rates (right panel) in identical row order makes the "headline vs. underneath" reversal visually unavoidable. In 2021 sorted by rate, the Northern Territory sits first (`286.1` per 100,000, `710` cases) and New South Wales sits last (`111.2`, `9,003` cases); toggling *Sort by: Count* smoothly animates rows (keyed by `state_code`) to put Victoria (`11,130`), Queensland (`10,447`), and New South Wales (`9,003`) at the top while the Northern Territory drops to last.

- `[INSERT FIGURES 3.3–3.10: Design sketches and/or annotated live screenshots of C1–C10 demonstrating marks, channels, direct labels, and responsive behaviour.]`
- `[INSERT FIGURE 3.11: Annotated screenshot of one chart card showing title, Expand button, highlighted takeaway pills, "How to read this chart", hover/focus tooltip, and table/CSV actions.]`

#### Colour Palette, Typography, Labelling, and Accessibility Decisions

All colours are defined once as CSS custom properties in `assets/css/styles.css` and read lazily at draw time by `constants.js`, ensuring **one colour carries one consistent meaning** across the entire site:

| Semantic Role | CSS Token & Hex | Non-Colour Redundancy & Contrast Safeguard |
| --- | --- | --- |
| **Car occupants** | `--color-car-occupants: #0072B2` (Blue) | Okabe–Ito colour-blind-safe palette (Okabe & Ito, 2008); paired with **circle** marker & **solid** line. |
| **Motorcyclists** | `--color-motorcyclists: #D55E00` (Vermillion) | Okabe–Ito palette; paired with **square** marker & **dashed (`6 3`)** line. |
| **Cyclists** | `--color-cyclists: #009E73` (Bluish green) | Okabe–Ito palette; paired with **triangle** marker & **dotted (`2 3`)** line. |
| **Pedestrians** | `--color-pedestrians: #CC79A7` (Reddish purple) + `--color-pedestrians-edge: #9C5C82` | Chosen over Okabe–Ito orange (< 3:1 on white); 1.5 px darker edge stroke (`#9C5C82`) keeps hue distinct while strengthening WCAG 1.4.11 non-text contrast; paired with **diamond** marker & **dash-dot (`8 3 2 3`)** line. |
| **Other road users** | `--color-other-road-users: #6B6B6B` (Mid grey) | Distinct from *All road users*; used in C6 Sankey and totals. |
| **All road users** | `--color-all-road-users: #222222` (Near-black) | Dark **dashed (`4 4`)** reference line on C3; solid dark line on C1/C2. |
| **Sequential scale (C4, C9)** | `d3.interpolateBlues(0.15 → 0.90)` | Single-hue luminance ramp works in greyscale and across all forms of colour-vision deficiency; `readableTextColor()` automatically selects `#1A1A1A` or `#FFFFFF` text reaching ≥ 4.5:1 (or places text on a white plate when neither reaches 4.5:1). |
| **Usual range band (C5)** | `--color-band: #DCE6F2` + `--color-break: #767676` | Band top/bottom edges are stroked in `#767676` so shape never relies on pale fill alone. |
| **UI Surfaces & Text** | Surface `#FFFFFF`, Page `#F2F4F6`, Text `#1A1A1A`, Muted `#595959` (7:1 on white), Ink `#12263A`, Strong control border `#767676` (4.5:1) | High-contrast neutral chrome keeps data hues visually prominent. |
| **Focus Indicator** | `--color-focus: #0B5FFF` (3 px ring + white inner halo) | Dual-tone focus ring (`.chart__ring-halo` + `.chart__ring`) remains clearly visible even on dark blue heatmap cells and map tiles; `@media (forced-colors: active)` switches to system `Highlight` / `CanvasText`. |

**Typography & labelling:** Body text is set at `1rem` (16 px, line-height `1.65`) using native system sans-serif stacks (`--font-body`, `--font-display`) with `tabular-nums` on all numeric displays; SVG chart text is `0.8125rem` (13 px, scaling up to `0.9375rem` / 15 px inside the Expand modal)—strictly above the 12 px readability floor. Direct labels carry a 3 px white halo (`paint-order: stroke`) and automatic vertical anti-collision spacing (`14 px` minimum gap on C3 end labels; `spreadLabels()` on C6 Sankey nodes).

**Chartability & WCAG 2.1 AA Compliance Summary:**
- *Perceivable:* ≥ 4.5:1 text contrast (SC 1.4.3), ≥ 3:1 graphics contrast (SC 1.4.11), never colour alone (SC 1.4.1; triple-encoded lines, printed values in C4/C9, tick icons `✓` on selected radio pills, underline + bold on active nav).
- *Operable:* Full keyboard operability with roving tabindex (SC 2.1.1), visible dual-tone focus indicators (SC 2.4.7), ≥ 44 px minimum touch targets (`--target: 2.75rem`), hoverable & Escape-dismissible tooltips (SC 1.4.13).
- *Understandable:* Plain-language editorial voice (Introduction and `About the data` achieved Flesch-Kincaid Grade 8; Chapters 1–4 scored higher due to statistical/institutional terminology—documented candidly in §4.1 and targeted for simplification in §5), *"How to read this chart"* disclosure on every card, explicit units in every title and axis, and a glossary on `about-data.html`.
- *Compromising & Assistive:* Interactive SVGs use `role="group"` (avoiding `role="img"` hiding focusable child marks from screen readers) with dynamically updated `<title>` and `<desc>` elements (`describeChart()`); every chart provides a one-click **"View as table"** semantic `<table>` (`<caption>`, `scope="col"`, focusable scroll region) and **Download CSV** button.
- *Flexible:* Respects browser font-size settings (`rem` units throughout), `@media (prefers-reduced-motion: reduce)` (`getDuration()` returns `0 ms`), `@media (forced-colors: active)`, and WCAG 1.4.10 reflow down to 320 px without page-level horizontal scroll.

#### Annotations and Tooltips

| Chart(s) | Embedded Annotations | Purpose |
| --- | --- | --- |
| **C1, C2, C3** | Dashed vertical rules labelled *"Victoria break"* (2012) and *"NSW break"* (2017) | Prevent readers from misinterpreting admission-policy drops as sudden road-safety gains. |
| **C1, C2** | Direct labels at 2011, Peak (2019 on C1), and 2021 | Anchor start, peak, and end values immediately without forcing hover. |
| **C3** | Horizontal reference line (`2011 = 100`) + anti-collision end labels (`Cyclists +51%`, etc.) | Communicate divergence direction and magnitude at the end of each line without eye-scanning a legend. |
| **C4** | Dynamic card takeaway comparing 65+ share in 2011 vs. 2021 + printed cell shares | Highlight the demographic ageing trend across any selected travel mode. |
| **C5** | Dotted connector & top-margin callout (`April 2020: X% compared with April 2019`) + outer dark rings on out-of-band months | Pinpoint lockdown disruption and distinguish statistically unusual months from seasonal noise. |
| **C6** | Wrapped node names + exact totals printed beside every left and right node | Let readers gauge group scale while scanning flow thickness. |
| **C9** | Stepped rate legend + `"break"` pill badges inside VIC (2012) and NSW (2017) tiles | Warn about breaks directly in the year they occur while scrubbing the slider. |

**Unified Tooltip Architecture (`utils/tooltip.js`):** One shared `<div id="chart-tooltip" role="tooltip">` serves every chart across the site, formatted consistently as **Title → Key/Value rows → Optional methodological note** (e.g., series-break reminder or *"Above the usual range"*). Tooltips open on pointer hover/tap *and* keyboard focus (`showTooltipAt()` with `aria-describedby` linked while open), remain hoverable via a 200 ms hide grace period, flip away from viewport edges, close on `Escape` without moving focus, and automatically re-host inside `<dialog class="chart-modal">` (`setTooltipHost()`) when a chart is expanded so they render cleanly in the browser top layer.

---

### 3.3 Interaction Design

#### Interaction Philosophy

Following the project brief's emphasis on *both explanatory communication and structured exploratory analysis*, every chapter's default state tells its core story immediately without requiring any clicks. A compact set of purposeful controls then lets readers interrogate the specific dimensions raised by that chapter:

- **Per-chapter isolated state (`utils/state.js`):** Controls belong strictly to their own chapter and do **not** silently carry over across page navigation. This prevents disorienting hidden filter states when moving to a new question.
- **Continuous visibility of system status (Nielsen, 1994):** Every interactive chapter renders a debounced `aria-live="polite"` status line (`"Showing: Cyclists, index 2011 = 100"`) and a one-click **Reset** button right beside its controls, while every chart's takeaway sentence updates dynamically to narrate the current selection.

#### Table of Interactions

| # | Interactive Feature | Location | Input Method | Expected User Behaviour | System Response | UX & Analytical Purpose |
| --- | --- | --- | --- | --- | --- | --- |
| **1** | **"How do you travel?" selector** | Ch 2 & Ch 3 sidebar/strip *(independent per chapter)* | Click/tap pill; Arrow keys within native radio group | Selects *Everyone*, *In a car*, *On a motorbike*, *On a bike*, or *On foot* | Updates C3 emphasis + C4/C5 datasets (Ch 2) or C6 emphasis + C7 dataset (Ch 3); updates card takeaways, legends, C4 CSV link, and `"Showing: …"` status (~300 ms transition). *C8 stays fixed to car occupants.* | Personal relevance ("people like me") and guided comparison without filter overload. |
| **2** | **Show: Index / Counts toggle** | Ch 2 sidebar/strip | Click/tap; Arrow keys | Switches C3 between `Index (2011 = 100)` and `Counts` | Transitions C3 line paths, Y-axis scale/title (zero baseline in Counts), reference line visibility, and status line (~300 ms). | Compensates for the hidden group-size limitation of an indexed chart. |
| **3** | **Year range slider (2011–2021)** | Ch 4 sidebar/strip | Drag slider; Left/Right, Home/End keys | Scrubs across calendar years (default 2021) | Live-updates C9 tile colours/values/break badges, C10 counts & rates, dynamic page intro sentence, and card takeaways against the locked 2011–2021 colour domain. | Reveals geographic stability and series-break years over time without distracting autoplay. |
| **4** | **Sort by: Rate / Count toggle** | Ch 4 sidebar/strip | Click/tap; Arrow keys | Toggles C10 row ordering (default *Rate*) | Smoothly animates keyed state rows in both C10 panels simultaneously and updates C10's takeaway sentence. | Visually proves how population flips state rankings between raw volume and per-100,000 burden. |
| **5** | **Expand full-width chart modal** | Every chart card (C1–C10) | Click/tap **Expand**; `Escape`, backdrop click, or **Close** button | Wants a larger, high-detail view of a dense chart | Moves the live SVG & legend into a native `<dialog>` (`min(96vw, 90rem)`), redraws at expanded dimensions with larger typography, re-hosts tooltips in top layer, and restores chart & focus on close. | Enables close inspection on laptops, projectors, or dense multi-series / Sankey charts. |
| **6** | **Hover / Focus / Tap tooltips** | Every chart (C1–C10) | Pointer hover/move, tap, keyboard focus; `Escape` to dismiss | Inspects exact values for a year, month, age cell, node/flow, row, or state | Displays formatted tooltip with exact figures and break/range notes; links `aria-describedby` in keyboard mode. | Details on demand without cluttering charts with excessive text. |
| **7** | **Interactive highlight** | C1–C3, C5 markers; C6 Sankey nodes & links | Hover or keyboard focus | Focuses a data point or Sankey node | Highlights active marker ring or isolates connected Sankey flows (`stroke-opacity: 0.85`, muting unrelated flows to `0.10`). | Aids tracing individual paths through overlapping flows or multi-line charts. |
| **8** | **View as table** | Every chart card (C1–C10) | Click/tap button; Enter/Space | Requests exact tabular numbers or uses a screen reader | Replaces chart body with a semantic accessible `<table>` synced to current filters, moves focus to table wrapper, and flips button to *"Back to chart"*. | Precision lookup and Chartability/WCAG alternative format. |
| **9** | **Download CSV** | Every chart card + `about-data.html` | Click/tap link | Downloads underlying processed dataset | Downloads exact CSV powering that chart (on C4, switches dynamically between `national_by_year_age.csv` and `national_by_age_road_user_group_year.csv`). | Supports secondary audience verification and reuse. |
| **10** | **"How to read this chart"** | Every chart card (C1–C10) | Click/tap `<summary>`; Enter/Space | Opens guidance on encoding or controls | Expands plain-language reading instructions inline without covering the chart. | Lowers visual-literacy barrier while keeping default cards clean. |
| **11** | **Reset button** | Ch 2, Ch 3, Ch 4 controls | Click/tap; Enter/Space | Restores default story view | Resets chapter state to defaults (*Everyone*, *Index*, *2021*, *Rate*) and updates status line. | Error tolerance and safe exploration (Nielsen, 1994). |
| **12** | **Mobile horizontal scroll cue** | Overflowing charts on `< 768 px` screens | Swipe or keyboard Left/Right on focused chart body | Reads full-width charts on narrow phone screens | Displays *"Scroll sideways to see the full chart →"* pill whenever `scrollWidth > clientWidth` and enables keyboard scrolling (`tabIndex = 0`). | Preserves ≥ 13 px chart readability on phones without breaking page-level 320 px reflow. |
| **13** | **Reduced motion preference** | All pages | OS/browser `prefers-reduced-motion: reduce` | Prefers no motion animations | Sets all D3 transition durations (`getDuration()`) to `0 ms` and disables CSS smooth scroll. | Vestibular accessibility and user-agent flexibility. |

#### Keyboard Navigation Model

Every chart implements a **single Tab stop** via `makeRovingFocus()` (`assets/js/utils/a11y.js`), preventing keyboard users from having to Tab through dozens of SVG nodes:

- **Line & Band Charts (C1, C2, C3, C5):** `Left`/`Right` step across years or months; `Home`/`End` jump to first/last; on multi-series **C3**, `Up`/`Down` switch between travel-mode lines (including the keyboard-reachable *All road users* dashed line).
- **Age Heatmap (C4):** 2D grid navigation—`Left`/`Right` move across years, `Up`/`Down` move across age bands, `Home`/`End` jump to first/last cell.
- **Counterparty Sankey (C6):** Arrow keys cycle through all 11 nodes (5 left, 6 right) in reading order; focusing any node highlights its connected flows and lists every flow count and share in the tooltip.
- **Dot Plots (C7, C8, C10):** Arrow keys move sequentially through rows in current sorted visual order.
- **Tile-Grid Map (C9):** Spatial neighbour algorithm (`neighbour()` in `tile-map.js`) moves `Up`/`Down`/`Left`/`Right` to the geographically adjacent tile on the 4 × 4 grid (falling back to reading order at row edges).

#### Interaction Alternatives Considered

- **Full multi-facet filter drawer (rejected):** Letting users cross-filter age × sex × remoteness × counterparty × state simultaneously would create state explosion, unpublishable 1–2 case cells, and the cognitive overload identified in the reference Power BI dashboard.
- **Brush/zoom on time axes (rejected):** With only 11 annual data points (2011–2021), zooming adds UI complexity without analytical gain.
- **Autoplay button on the Year slider (rejected):** Unsolicited animation introduces motion hazards, makes break badges easy to miss, and harms careful state-by-state comparison compared with direct manual scrubbing.

---

## 4 Iteration and Validation

### 4.1 Testing and Refinements

#### Iterative Design & Engineering Refinements

Development progressed iteratively across design planning, stand-up critiques (Weeks 10–12), component builds, and dedicated UX/accessibility refactoring passes. Major documented iterations include:

| Iteration | Problem / Trigger Identified | Adjustment Made | Impact / Evidence in Codebase |
| --- | --- | --- | --- |
| **1. Narrative Reframing ("Looking Past the Headlines")** | Early chapter titles (*"1. The hidden toll"*, *"4. Where you live"*) were descriptive rather than questioning, and key numbers were repeated identically across intros, cards, and summaries. | Reframed the entire site around **"Looking Past the Headlines"** (`docs/storyboard.md`), renaming chapters as investigative questions, adding `.chapter-bridge` handoffs between chapters, styling card metrics in `.takeaway-num` pills, and adding a 4-card synthesis + **"What this means in practice"** audience block in Chapter 4. | `docs/storyboard.md`, `index.html`, `chapter-1.html`–`chapter-4.html` *(commits `1cf0975`, `6d0be41`, `7f6d255`)* |
| **2. Controls Repositioning (Top Bar → Adaptive Desktop Sidebar)** | Placing filters in a full-width sticky horizontal bar under the sticky header consumed excessive vertical screen space on laptops, pushing charts down the fold. | Redesigned `.chapter-workspace` to a `15.5rem` sticky left sidebar on desktop (`≥ 64em`), widening the container to `80rem` (~1280 px) while preserving a compact top strip on smaller screens. | `assets/css/styles.css`, `chapter-2.html`–`chapter-4.html` *(commit `1cf0975`)* |
| **3. Mobile Chart Readability & Expandable Modal (Revising Sankey Fallback)** | Our initial plan hid the **C6** Sankey below 640 px and squeezed wide charts onto narrow screens, risking cramped labels and loss of visual context on mobile; simultaneously, dense multi-series/Sankey charts benefited from full-width inspection on desktop. | Replaced the Sankey-hiding workaround with minimum readable draw widths inside a horizontally scrollable `.chart-card__body` paired with an automatic `"Scroll sideways →"` pill cue (`tabIndex = 0`), AND added an **Expand** button on every chart card opening a native `<dialog class="chart-modal">` with scaled typography and top-layer tooltip re-hosting (`setTooltipHost()`). | `assets/js/utils/chart-card.js`, `assets/js/utils/tooltip.js`, `assets/js/visualizations/*.js` *(commits `1cf0975`, `d5b7bab`)* |
| **4. Offline Dependency Vendoring & Schema QA** | Hot-linking D3 from a CDN risked blank charts during outages and lacked Subresource Integrity for ES modules; manual transcription of prose statistics risked drift between text and CSVs. | Vendored D3 v7.9.0 and `d3-sankey` v0.12.3 into `assets/vendor/` with a single import point (`utils/d3.js`); built strict CSV schema validation (`load-data.js`), live `data-stat` token hydration (`stats.js`), and the automated QA page `stats-check.html` checking all key statistics (`expected.js`) and cross-file invariants (`validate.js`). | `assets/vendor/`, `assets/js/utils/load-data.js`, `expected.js`, `stats-check.html` *(commit `16ea9b9`)* |
| **5. Accessibility & Contrast Hardening** | Okabe–Ito reddish purple (`#CC79A7`) sat borderline on white (~3.0:1), mid-tone blues in C4/C9 could drop below 4.5:1 text contrast, and `role="img"` on interactive SVGs risked hiding focusable child marks from screen readers. | Added `--color-pedestrians-edge: #9C5C82` stroke outlining for Pedestrian marks; implemented dynamic `readableTextColor()` contrast calculation with automatic white label plates on C4/C9; switched interactive SVGs to `role="group"` with `<title>`/`<desc>`; and added dual-tone focus rings + `forced-colors` support. | `assets/css/styles.css`, `assets/css/charts.css`, `assets/js/utils/a11y.js` |

#### Before-and-After Comparisons

- `[INSERT FIGURE 4.1: Before-and-after comparison — Stage 1 initial wireframe / Week 12 stand-up layout (vertical scrolling, top control bar, descriptive headings) vs. Final responsive desktop sidebar, side-by-side 2-column chart grid, and "Looking Past the Headlines" narrative.]`
- `[INSERT FIGURE 4.2: Before-and-after screenshot — Compact chart card vs. Expanded full-width <dialog> modal view (e.g., C6 Sankey or C3 Indexed Lines).]`
- `[INSERT FIGURE 4.3: Mobile viewport (375 px / 320 px) showing collapsed Menu disclosure, compact controls strip, and "Scroll sideways to see the full chart →" pill without page-level horizontal scroll.]`

#### Lecturer Feedback & Weekly Stand-up Log

| Round | Date | Source | What Was Reviewed | Feedback / Issue Raised | Change Made | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| **1** | 16 November 2026 (Week 10) | Lecturer (Weekly Stand-up) | Early data exploration and initial project scope | Clarify and commit to a well-defined target audience before designing visualisations. | Selected the general Australian public (everyday road users) as primary audience to raise awareness of non-fatal trauma, paired with journalists/researchers as secondary audience (`About the data`). | `ppt/COS30045-stand-up-w10.pptx` |
| **2** | 23 November 2026 (Week 11) | Lecturer (Weekly Stand-up) | Interactive prototypes for Chapters 1–4 and development plan | Strengthen team organisation and task tracking using GitHub Projects. | Adopted GitHub Projects alongside feature branches and pull requests to coordinate Chapter 1–4 builds, QA checks, and integration cleanly. | `ppt/COS30045-stand-up-w11.pptx` |
| **3** | 30 November 2026 (Week 12) | Lecturer (Weekly Stand-up) | Full working site, early layout, and chapter narrative | Unify the site around a more centralised theme/story and place charts side by side so readers do not have to scroll as far down each page. | Reframed the entire story around **"Looking Past the Headlines"** (`docs/storyboard.md`), restructured desktop chapters with a `15.5rem` sticky left control sidebar and side-by-side two-column chart grids (`≥ 56em`), added `.chapter-bridge` transitions and Chapter 4's practical takeaways, and added an **Expand** modal for full-width chart inspection. | `ppt/COS30045-stand-up-w12.pptx`, commits `1cf0975`, `6d0be41`, `7f6d255`, `d5b7bab` |

*Context on narrative iteration:* A central challenge across Rounds 1–3 was working "data-first" rather than "vision-first". In practice, data stories usually start with a clear research question or communication goal before sourcing data; here, starting from a pre-assigned national dataset meant having to discover a unifying vision *from* the data itself. Choosing a general-public awareness audience in Week 10 gave the project direction, yet our early chapters still felt somewhat disconnected—explaining why Week 12's lecturer feedback was pivotal in tying all four chapters together under the single **"Looking Past the Headlines"** tension.

#### Verification & Accessibility Testing Results

The team executed the full verification and accessibility test suite against the live GitHub Pages deployment (`https://academic-labs.github.io/road-crash-injuries/`), preserving all six Lighthouse HTML reports in `docs/web-check/`:

- [x] **Automated numeric & data-integrity QA (`stats-check.html`):** Confirmed 100% pass across all `EXPECTED_STATS` and `validateData()` cross-file invariants with zero console errors.
- [x] **Cross-control consistency check:** Verified every filter change (Ch 2 travel mode + Index/Counts, Ch 3 travel mode, Ch 4 Year slider + Sort toggle) updates chart marks, dynamic card takeaways, `"Showing: …"` status line, Expand modal, and *"View as table"* consistently.
- [x] **Keyboard-only walkthrough:** Navigated every page using `Tab`, `Shift+Tab`, `Arrow` keys, `Home`/`End`, `Enter`/`Space`, and `Escape` without a mouse; confirmed focus rings remain visible and never disappear beneath the sticky header.
- [x] **Screen-reader spot check (NVDA / VoiceOver):** Verified that the skip link, SVG `<title>`/`<desc>`, mark `aria-label`, `aria-live="polite"` status updates, and *"View as table"* semantics all work functionally. *Observed friction:* stepping through dense interactive SVG marks via screen reader felt verbose and less fluid than ideal; streamlining spoken summaries and table-first shortcuts is logged in §5.
- [x] **Reflow & zoom audit:** Tested at `320 px`, `768 px`, and `1280 px` widths and `200%` browser zoom; confirmed zero page-level horizontal scroll.
- [x] **Contrast & automated accessibility audits (Lighthouse & WAVE):** Ran Google Lighthouse across all six public pages (4 December 2026; saved HTML reports in `docs/web-check/`) and WAVE (**AIM Score: 10 / 10** across all six public pages), confirming strong WCAG 2.1 AA compliance and identifying one minor heading-hierarchy defect on Chapter 1.
- [x] **Readability check (WebFX Readability Tool):** Assessed all six public pages using WebFX Read-Able (<https://www.webfx.com/tools/read-able/>) against our ≤ Grade 9 plain-language target (see results table below).
- [x] **Reduced-motion check:** Enabled OS *"Reduce motion"* and confirmed all D3 transitions snap immediately (`0 ms`).

##### Automated Lighthouse, WAVE, and Readability Audit Summary

| Page | Lighthouse Performance | Lighthouse Accessibility | Lighthouse Best Practices | Lighthouse SEO | WAVE AIM Score | WebFX Flesch-Kincaid Grade | Audit Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `index.html` | **100** | **100** | **100** | **100** | **10 / 10** | **Grade 8** | Meets ≤ Grade 9 target; zero accessibility findings. |
| `chapter-1.html` | **88** | **98** | **100** | **100** | **10 / 10** | **Grade 11** | One minor Lighthouse finding (`heading-order`): Chapter 1 has no controls sidebar (`<h2>Filter & compare</h2>`), so `<h1>` jumps directly to `<h3 class="chart-card__title">`. |
| `chapter-2.html` | **81** | **100** | **100** | **100** | **10 / 10** | **Grade 14** | Zero accessibility findings; higher grade score reflects multi-syllable statistical & source terms. |
| `chapter-3.html` | **79** | **100** | **100** | **100** | **10 / 10** | **Grade 13** | Zero accessibility findings; higher grade score reflects counterparty & remoteness caveats. |
| `chapter-4.html` | **79** | **100** | **100** | **100** | **10 / 10** | **Grade 14** | Zero accessibility findings; dense synthesis & practical guidance raises sentence length. |
| `about-data.html` | **100** | **100** | **100** | **100** | **10 / 10** | **Grade 8** | Meets ≤ Grade 9 target through short bulleted explanations and plain-language glossary; zero accessibility findings. |

**Critical reflection on audit findings:**
1. **Accessibility strength vs. real-world ergonomics:** Automated scores are near-perfect (`98–100` Lighthouse Accessibility, `10/10` WAVE AIM, `100` Best Practices and SEO), and the lone `heading-order` warning on `chapter-1.html` has a straightforward root cause (chart cards default to `<h3>` assuming a preceding sidebar `<h2>`). However, our manual screen-reader pass revealed that passing automated checks does not automatically guarantee a pleasant audio experience across complex SVGs—confirming why manual assistive-tech testing remains essential.
2. **Readability gap on Chapters 1–4:** While `index.html` and `about-data.html` achieved **Grade 8** (meeting our ≤ Grade 9 public-readability goal), Chapters 1–4 scored **Grades 11–14** on WebFX's automated URL grader. Two factors drove those scores upward: (a) unavoidable multi-syllable domain and institutional nouns (e.g., *"hospitalisations"*, *"motorcyclists"*, *"Bureau of Infrastructure and Transport Research Economics"*, *"jurisdictions"*), and (b) longer compound sentences in takeaways and caveats scraped alongside SVG labels. Breaking chapter takeaways into shorter single-clause sentences is therefore prioritised in Section 5.

---

### 4.2 Usability Evaluation

#### Evaluation Approach and Scope

Rather than conducting external user survey sessions, the team evaluated the website through a **three-part expert-informed and heuristic usability evaluation** combining:

1. **Iterative Lecturer Reviews (Weeks 10–12):** Weekly formative critiques from the unit lecturer assessing target-audience clarity, narrative coherence, visual layout, and scrolling ergonomics (logged in §4.1).
2. **Formal Heuristic Inspection:** Systematic team audit of every public page and chart against **Nielsen's 10 Usability Heuristics (1994)**, **Visualisation Evaluation Heuristics (Zuk & Carpendale, 2006; Zuk et al., 2006)**, and **Chartability / WCAG 2.1 AA Critical Heuristics (Elavsky et al., 2022; W3C, 2018)**.
3. **Internal Goal-Based Task Walkthrough:** The team stepped through five realistic user-goal scenarios (`T1`–`T5`, written in everyday language without UI instructions; see Appendix B) across desktop (`1280 px`), tablet (`768 px`), and mobile (`320–375 px`) viewports to identify interaction friction, layout bottlenecks, or potential data misreadings.

#### Heuristic & Expert-Informed Evaluation Matrix

| Evaluation Lens / Heuristic | Key Question Checked | Issue Observed in Earlier Prototype | Action Taken & Current Verified State |
| --- | --- | --- | --- |
| **Visibility of system status** *(Nielsen, 1994)* | Can a reader immediately tell which chapter, travel mode, measure, or year is active? | Filters sat above the fold and scrolled out of view; chart takeaways remained static when selections changed. | Sticky `"Chapter n of 4"` header, sticky desktop sidebar (`≥ 64em`), `aria-live="polite"` `"Showing: …"` status line, and live-updating card takeaways with `.takeaway-num` pills. |
| **Match between system and the real world** *(Nielsen, 1994)* | Do headings, categories, and controls use everyday Australian language? | Early titles (*"1. The hidden toll"*, *"4. Where you live"*) felt fragmented; raw ICD-10-AM labels (*"Non-collision transport accident"*) were overly clinical. | Centralised **"Looking Past the Headlines"** story theme (Week 12 lecturer feedback), natural Australian English prose, plain-language travel pills (*"On a bike"*), and grouped counterparty wording (*"No other vehicle, person or object"*). |
| **User control, freedom & error prevention** *(Nielsen, 1994)* | Can users explore freely without getting trapped in confusing filter states? | Cross-page filter persistence risked hiding why a later chapter looked filtered. | Per-chapter isolated state (`utils/state.js`), one-click **Reset** button in every interactive chapter, and graceful `DataError` / empty-state cards with fallback CSV download links. |
| **Flexibility & efficiency of use / Spatial density** *(Nielsen, 1994; Zuk et al., 2006)* | Can users compare paired charts without excessive scrolling or cramped labels? | Week 12 lecturer feedback noted long vertical scrolling; dense charts (C3, C6) felt tight in split columns and on small phones. | Side-by-side two-column grids (`≥ 56em`), wide hero slots for C3/C6, full-width **Expand** `<dialog>` modal with scaled typography, and minimum readable draw widths + horizontal scroll cue on mobile. |
| **Visual integrity & perceptual accuracy** *(Tufte, 2001; Zuk & Carpendale, 2006)* | Do visual variables avoid distortion and double-encode colour? | Pale purple (`#CC79A7`) was borderline on white; mid-tone heatmap/map blues could lower label contrast; Sankey widths alone lacked exact precision. | Added `--color-pedestrians-edge: #9C5C82`, triple-encoded C3 lines (hue + shape + dash), dynamic `readableTextColor()` 4.5:1 contrast with white label plates (C4, C9), locked 2011–2021 tile-map domain, and exact-value supporting dot plots (C7, C10). |
| **Chartability & WCAG 2.1 AA** *(Elavsky et al., 2022; W3C, 2018)* | Is every chart perceivable, operable by keyboard, understandable, and available in tabular form? | Early SVGs used `role="img"` (masking focusable marks), tooltips sat behind modal dialogs, and post-build audits flagged a `heading-order` skip on Ch 1, Grades 11–14 readability on Ch 1–4, and verbose screen-reader navigation. | Switched interactive SVGs to `role="group"` + `<title>`/`<desc>`, built single-Tab-stop roving focus, re-hosted tooltips inside `<dialog>`, achieved `98–100` Lighthouse Accessibility & `10/10` WAVE AIM, and logged Ch 1 heading order, Ch 1–4 sentence simplification, and audio ergonomics in §5. |

#### Internal Task Walkthrough Summary

Walking through the five user-goal scenarios (`T1`–`T5` in Appendix B) on the final build confirmed that:
- **T1 (Counts vs. crude rates, Ch 1):** Placing **C1** and **C2** side by side lets readers immediately contrast the `+16.1%` count climb against the `+1.0%` crude rate line without scrolling back and forth.
- **T2 (Cyclist trends, ageing & April 2020, Ch 2):** Selecting *"On a bike"* in the sticky sidebar updates **C3**, **C4**, and **C5** simultaneously, with live card takeaways stating `+51.4%`, `6.1%` → `12.7%`, and `+15.9%` in April 2020.
- **T3 (Crash partners & remoteness, Ch 3):** **C6** visually establishes the large non-collision band for cyclists while **C7** gives the exact `45.4%` figure beside the `27.2%` overall average, and **C8** cleanly separates the car-occupant remoteness gradient (`8.3%` → `57.3%`) with an explicit fixed-scope caveat.
- **T4 (State count vs. rate reversal & table view, Ch 4):** Toggling *Sort by: Rate / Count* smoothly reorders **C10** rows so the NT (`286.1`, `710` cases) vs. NSW (`111.2`, `9,003` cases) reversal is unmistakable, and *"View as table"* renders synced accessible figures.
- **T5 (Methodological limits & downloads, About the data):** In-page jump pills lead directly to *"What the numbers cannot say"* and the generated 16-file Downloads table.

#### Evaluation Limitation

Relying on team experience, heuristic inspection, and lecturer stand-up critiques provided rapid, high-leverage design refinements, particularly around narrative cohesion and scrolling ergonomics. However, because the team knows the dataset and interface intimately, internal walkthroughs cannot fully substitute for observing independent first-time readers (who may interpret statistical terms like "crude rate" or "index" differently or rely on assistive technologies). Conducting formal moderated usability testing and user surveys with external participants is therefore prioritised in Section 5 (*Future Improvements*), using the ready-to-run task script preserved in **Appendix B**.

---

## 5 Conclusion and Future Improvements

### Key Findings

Looking past four familiar road-safety headlines across eleven years of Australian hospital records (2011–2021) reveals a substantially richer and more actionable picture of road trauma:

1. **The hidden non-fatal scale (~35:1):** In 2021, 39,505 people were hospitalised after a road traffic crash compared with 1,123 road deaths, and nearly half of hospitalised patients (49.1%) were pedestrians, motorcyclists, or cyclists—compared with 36.2% of deaths.
2. **Population growth explains the national count rise:** Raw admissions climbed +16.1% (34,033 → 39,505, peaking at 39,866 in 2019), closely tracking Australia's +15.0% population growth; the national crude rate moved only +1.0% (152.3 → 153.8 per 100,000).
3. **Sharp demographic and modal divergence behind a flat average:** Cyclist hospitalisations surged +51.4% and motorcyclist admissions rose +17.4% while pedestrian admissions declined −15.3%. Patients aged 65+ increased from 11.4% to 13.9% of all admissions and more than doubled as a share of injured cyclists (6.1% to 12.7%). During April 2020 pandemic restrictions, overall admissions fell −32.4% and pedestrian admissions plunged −59.8%, yet cyclist admissions rose +15.9%.
4. **Crash mechanics and geography defy urban stereotypes:** While 88.4% of hospitalised pedestrians were struck by a car, pick-up truck, or van, 45.4% of cyclists and 42.3% of motorcyclists were hurt with *no other vehicle, person, or object involved*. Among car occupants, single-vehicle injuries climbed from 8.3% (Major Cities) and 24.6% (Regional) to 57.3% (Remote). At the jurisdictional level, population adjustment reversed raw rankings—placing the Northern Territory (286.1 per 100,000) at more than double New South Wales (111.2) in 2021.

### Lessons Learnt

- **Discovering a vision from provided data requires deliberate narrative iteration:** Unlike real-world projects where analysts begin with a clear research question or editorial vision and then seek out data, this brief inverted the process—asking us to build a vision *out of* a pre-assigned dataset. Even after committing to a general-public awareness audience in Week 10, our early chapters felt somewhat disconnected until we stepped back from individual charts and forged a single organising thesis (**"Looking Past the Headlines"**) linking every chapter into a question-and-handoff chain.
- **Lead with the message before locking in accessibility constraints:** Planning strict technical accessibility rules (roving tabindex, contrast matrices, table fallbacks, and rigid reflow constraints) at the very start of the project inadvertently narrowed our early creative ideation and limited the visual encodings we felt comfortable exploring. A key takeaway for future projects is to let the central narrative message and exploratory visual design lead first—establishing *what* story needs to be told and the most compelling way to show it—and then systematically harden accessibility once the core visual concept is settled.
- **Narrative framing transforms comprehension:** Structuring every chapter around a concrete *"headline assumption vs. what lies underneath"* tension—with distinct roles for intro copy, live card takeaways, multi-chart synthesis, and separated `.data-note` caveats—proved far clearer than our earlier descriptive, dashboard-like structure.
- **Modular visualisation design pays off:** Reusing one `dot-plot.js` component across three charts (C7, C8, C10) and one `line.js` component across three charts (C1, C2, C3) ensured uniform interaction, contrast handling, and responsive modal scaling.
- **Per-chapter state beats global cross-filtering:** Keeping controls isolated per chapter eliminated confusing hidden filter states and reduced cognitive load.
- **Automated data-integrity QA prevents silent drift:** Building `stats-check.html`, `load-data.js` schema guards, and locally vendored D3 modules caught data-contract mismatches early and eliminated runtime CDN fragility, while manual Lighthouse, WAVE, readability, and screen-reader checks revealed nuances that automated checks alone miss.

### Future Improvements

1. **Formal external usability testing and user surveys:** Run the five goal-based tasks (`T1`–`T5`) and post-test survey protocol prepared in **Appendix B** with independent participants representing everyday road users, journalists/students, and assistive-technology users to empirically validate comprehension (especially around crude rates, indexed baselines, and series breaks) and measure task completion times and satisfaction.
2. **Plain-language copy simplification, screen-reader ergonomics, and Ch 1 heading fix:** Rewrite compound chapter takeaways in Chapters 1–4 into shorter single-clause sentences to bring automated readability closer to the Grade 8–9 benchmark achieved on `index.html` and `about-data.html`; resolve the lone Lighthouse `heading-order` warning on `chapter-1.html` (rendering chart card titles as `<h2>` when no sidebar precedes them); and streamline spoken SVG summaries / table-first shortcuts so screen-reader exploration feels more pleasant and less verbose.
3. **Culturally governed First Nations road-trauma chapter:** Revisit the excluded First Nations workbook only in partnership with Aboriginal and Torres Strait Islander researchers or community organisations under the *AIATSIS Code of Ethics* (2020) and CARE Principles for Indigenous Data Governance—following culturally embedded models such as Raftery and Wundersitz (2026).
4. **Exposure-adjusted and age-standardised rates:** Integrate vehicle-kilometres-travelled (VKT), active-travel participation surveys, and ABS age-specific population pyramids to move from crude per-capita burden toward genuine risk comparisons.
5. **Remoteness-specific population rates:** Pair ASGS remoteness hospitalisations with matching ABS remoteness population denominators to calculate crude and age-standardised rates across Major Cities, Regional, and Remote Australia.
6. **Migration to the newer 2017–2023 Data Hub series:** Extend the story as post-2021 hospitalisation series mature, enabling post-pandemic recovery analysis (e.g., testing nationally whether Victorian post-lockdown plateaus in motorised trauma vs. persistent cycling claims observed by Lim (2024) hold Australia-wide).
7. **Within-year injury severity lens:** Analyse bed days per case *within* post-2015–16 years (respecting the ACS 2104 coding break) to show which crash types and age groups require the longest hospital stays.
8. **URL deep-linking for secondary users:** Optional query-parameter support (e.g., `chapter-2.html?travel=bike`) so journalists and researchers can link directly to a specific view while keeping default chapter navigation stateless.

---

## 6 References

*(APA 7th edition.)*

### Primary Data & Official Documentation

- Australian Bureau of Statistics. (2026). *National, state and territory population* (Table 4: Population – states and territories, `310104.xlsx`, reference period March 2026, released 17 September 2026) [Data set]. Retrieved November 20, 2026, from <https://www.abs.gov.au/statistics/people/population/national-state-and-territory-population/mar-2026>
- Australian Institute of Health and Welfare. (2019). *Data quality statement: Admitted patient care 2017–18*. METEOR. <https://meteor.aihw.gov.au/content/724188>
- Australian Institute of Health and Welfare. (n.d.-a). *National hospitals data collection*. <https://www.aihw.gov.au/about-our-data/our-data-collections/national-hospitals-data-collection>
- Australian Institute of Health and Welfare. (n.d.-b). *Data governance*. <https://www.aihw.gov.au/about-our-data/data-governance>
- Bureau of Infrastructure and Transport Research Economics. (2022). *Road trauma Australia 2021 statistical summary*. Department of Infrastructure, Transport, Regional Development, Communications and the Arts. Retrieved November 20, 2026, from <https://www.bitre.gov.au/sites/default/files/documents/road_trauma_2021.pdf>
- Bureau of Infrastructure and Transport Research Economics. (2023). *Hospitalised Injury* (September 2023 release) [Data set]. Department of Infrastructure, Transport, Regional Development, Communications and the Arts. Retrieved October 8, 2026, from <https://www.bitre.gov.au/resource/road-safety/hospitalised-injury>
- Department of Infrastructure, Transport, Regional Development, Communications and the Arts. (2023). *Data dictionary: Hospitalised injuries from road crashes (September 2023)*. Australian Government. <https://www.bitre.gov.au/sites/default/files/documents/hospitalised-injury-data-dictionary-september-2023.pdf>
- Department of Infrastructure, Transport, Regional Development, Communications and the Arts. (n.d.). *Disclaimers*. <https://www.infrastructure.gov.au/disclaimers>
- National Road Safety Data Hub. (2026). *Hospitalised injuries from road crashes (2017–2023)*. Australian Government. <https://datahub.roadsafety.gov.au/reporting/hospitalised-injuries-road-crashes>

### Policy, Ethics, and Data Governance

- Australian Institute of Aboriginal and Torres Strait Islander Studies. (2020). *AIATSIS code of ethics for Aboriginal and Torres Strait Islander research*. <https://aiatsis.gov.au/sites/default/files/2020-10/aiatsis-code-ethics.pdf>
- Australian Institute of Health and Welfare. (2026a, November 27). *Injury in Australia: Ranked causes of injury hospitalisations*. Australian Government. <https://www.aihw.gov.au/reports/injury/injury-in-australia/contents/ranked-causes>
- Australian Institute of Health and Welfare. (2026b, November 27). *Injury in Australia: Transport accidents*. Australian Government. Retrieved December 4, 2026, from <https://www.aihw.gov.au/reports/injury/transport-accidents>
- Desai, T., Ritchie, F., & Welpton, R. (2016). *Five Safes: Designing data access for research* (Economics Working Paper Series, 20161601). University of the West of England. <https://ideas.repec.org/p/uwe/wpaper/20161601.html>
- Infrastructure and Transport Ministers. (2021). *National Road Safety Strategy 2021–30*. Commonwealth of Australia. <https://www.roadsafety.gov.au/sites/default/files/documents/National-Road-Safety-Strategy-2021-30.pdf>

### Domain Literature (Australian Road Trauma)

- Baldock, M. R. J., & Raftery, S. J. (2025). A cross-sectional study of the prevalence of medical conditions as contributors to road crashes in South Australia. *Traffic Injury Prevention*, 26(1), 24–32. <https://doi.org/10.1080/15389588.2024.2389205>
- Fancourt, H. S. M., Vrancic, S., Neeman, T., Phipps, M., & Perriman, D. M. (2022). Serious cycling-related fractures in on and off-road accidents: A retrospective analysis in the Australian Capital Territory region. *Injury*, 53(10), 3233–3239. <https://doi.org/10.1016/j.injury.2022.07.011>
- Lim, A. (2024). Post-lockdown burden of road injury involving hospitalisation in Victoria, Australia: A statewide, population-based time series analysis. *Emergency Medicine Australasia*, 36(5), 716–725. <https://doi.org/10.1111/1742-6723.14422>
- Raftery, S. J., & Wundersitz, L. N. (2026). *Aboriginal road crash fatalities in South Australia* (Report No. CASR251). Centre for Automotive Safety Research, Adelaide University. <http://casr.adelaide.edu.au/publications/list>

### Visualisation Design, Accessibility, and Usability

- Bostock, M., & Observable. (2024). *D3.js (Version 7.9.0) and d3-sankey (Version 0.12.3)* [Computer software]. <https://d3js.org/>
- Elavsky, F., Bennett, C. L., & Moritz, D. (2022). How accessible is my visualization? Evaluating visualization accessibility with Chartability. *Computer Graphics Forum*, 41(3), 57–66. <https://doi.org/10.1111/cgf.14522>
- Munzner, T. (2014). *Visualization analysis and design*. A K Peters/CRC Press. <https://doi.org/10.1201/b17511>
- Nielsen, J. (1994). *10 usability heuristics for user interface design*. Nielsen Norman Group. <https://www.nngroup.com/articles/ten-usability-heuristics/>
- Okabe, M., & Ito, K. (2008). *Color Universal Design (CUD): How to make figures and presentations that are friendly to colorblind people*. <https://jfly.uni-koeln.de/color/>
- Tufte, E. R. (2001). *The visual display of quantitative information* (2nd ed.). Graphics Press.
- World Wide Web Consortium. (2018). *Web content accessibility guidelines (WCAG) 2.1*. <https://www.w3.org/TR/WCAG21/>
- Zuk, T., & Carpendale, S. (2006). Theoretical analysis of uncertainty visualizations. *Proceedings of SPIE 6060, Visualization and Data Analysis 2006*, 606007. <https://doi.org/10.1117/12.643631>
- Zuk, T., Schlesier, L., Neumann, P., Hancock, M. S., & Carpendale, S. (2006). Heuristics for information visualization evaluation. In *Proceedings of the 2006 AVI Workshop on BEyond Time and Errors: Novel Evaluation Methods for Information Visualization (BELIV '06)* (pp. 55–60). Association for Computing Machinery. <https://doi.org/10.1145/1168149.1168162>

---

## 7 Appendices

### Appendix A — Generative AI Declaration

#### A.1 Introduction
During the COS30045 Data Visualisation project (*Looking Past the Headlines: Hospitalised Road Crash Injuries in Australia, 2011–2021*), Team `gicungdc` used generative AI tools strictly as assistive development, editing, and verification aids. All analytical direction, dataset governance decisions (including excluding First Nations data on AIATSIS ethical grounds), KNIME data processing (`gicungdc_Hospitalised_Injuries.knwf`), literature verification, lecturer stand-up responses, and final editorial sign-off were directed and verified by the student team.

#### A.2 Usage Details

| Tool / Model | Dates Used | Scope of Assistance | Human Review & Verification |
| --- | --- | --- | --- |
| **ChatGPT 6-Instant** and **Qwen 4-Max Preview** | Nov 2026 | Initial data-exploration cross-checks and early discussion drafting. | Independently verified against BITRE raw Excel sheets, summary tables T1–T4, and KNIME outputs. |
| **Claude Sonnet 5.5** | Nov 2026 | Assisted in drafting modular HTML/CSS/D3 chart components, shared accessibility helpers (`a11y.js`), and schema/QA utilities (marked with `// AI-ASSISTED` comments in source files). | Reviewed, integrated, and tested by team members across desktop and mobile browsers, `stats-check.html`, WAVE, and Google Lighthouse. |
| **Antigravity (Gemini)** | Dec 2026 | Assisted in auditing the live codebase against the COS30045 brief, extracting Lighthouse audit scores, and restructuring/polishing this Design Book around `docs/storyboard.md`. | Team independently completed and verified KNIME Sections 2.2–2.3, opened and verified every primary source and PDF paper in `docs/papers/`, ran Lighthouse/WAVE/WebFX/screen-reader audits, and supplied all stand-up feedback and reflections. |

**Verification practices applied to all AI-assisted outputs:**
- Every numeric claim in the website and Design Book is backed by KNIME CSV exports and checked programmatically via `stats-check.html` (`expected.js` + `validate.js`).
- No AI-suggested academic citation was accepted without opening and verifying the primary document or official URL directly (all cited domain papers are archived in `docs/papers/`).
- All AI-drafted code was tested locally over HTTP and on the live GitHub Pages deployment.

#### A.3 Reflection
Using generative AI tools substantially accelerated technical implementation—particularly boilerplate D3 SVG scaffolding, responsive CSS grid/modal refactoring, and auditing consistency between our live code and written documentation—allowing a two-person team to deliver ten custom/modular D3 visualisations with strong automated accessibility scores (`98–100` Lighthouse Accessibility, `10/10` WAVE AIM).

At the same time, the project highlighted clear limits of AI assistance. Generative tools cannot replace domain judgement, authentic storytelling, or human testing: early AI-assisted drafts risked carrying forward stale planning assumptions or over-engineering rigid accessibility checklists before the central story had matured, which narrowed our early creative exploration. It was ultimately weekly lecturer critiques (especially Week 12's push for a centralised theme and side-by-side layouts), hands-on inspection of the primary PDFs and KNIME tables, and manual screen-reader and readability checks that uncovered the real usability gaps and shaped the final *"Looking Past the Headlines"* narrative. Used critically and transparently, generative AI served best as a disciplined engineering and editing partner rather than a substitute for human design judgement.

---

### Appendix B — Usability Evaluation Protocol and Heuristic Audit Summary

*Note: As documented in Section 4.2, our team relied on iterative lecturer reviews, heuristic inspection, and internal goal-based walkthroughs rather than external participant survey sessions. The five goal-based tasks (`T1`–`T5`) and participant briefing script below were used for internal walkthroughs and are preserved as a ready-to-run instrument for future external usability testing (§5).*

#### B.1 Goal-Based Walkthrough & Future Usability Tasks

| Task ID | User Goal (Everyday Language — No UI Instructions) | Target Page(s) | Objective Completion Criteria |
| --- | --- | --- | --- |
| **T1** | *"Imagine a friend says Australian roads are getting much more dangerous because road-crash hospitalisations climbed 16% between 2011 and 2021. Using this site, check whether that claim holds up once you account for population growth."* | `chapter-1.html` | States that raw hospitalisations rose ~16% (34,033 → 39,505) while population grew ~15%, leaving the crude rate nearly flat (152.3 → 153.8 per 100,000, +1.0%). |
| **T2** | *"Suppose you ride a bicycle regularly. Find out how hospitalisations among cyclists changed from 2011 to 2021, whether older cyclists make up a larger share than they used to, and what happened to cyclist admissions in April 2020."* | `chapter-2.html` | Isolates cyclists and reports: (a) +51.4% decade increase, (b) 65+ share roughly doubled (6.1% → 12.7%), and (c) April 2020 rose (+15.9%) above the usual 2017–2019 range. |
| **T3** | *"Find out what kind of crash most commonly puts cyclists in hospital—and check how single-vehicle car crashes differ between people living in Major Cities and Remote communities."* | `chapter-3.html` | Identifies *"No other vehicle, person or object"* as the leading category for cyclists (45.4%), and reports the remoteness jump for car occupants (8.3% Major Cities → 57.3% Remote). |
| **T4** | *"In 2021, compare New South Wales and the Northern Territory: which had more hospitalised people overall, and which had the higher rate per 100,000 residents? Also check whether you can inspect the exact figures in a table."* | `chapter-4.html` | Reports NSW had more cases (9,003 vs. 710) while NT had more than double the crude rate (286.1 vs. 111.2 per 100,000), and opens the table view. |
| **T5** | *"Before quoting these figures in a short article, check two things the numbers **cannot** tell you and find where you could download the source data."* | `about-data.html` | Names at least two documented limits (e.g., crude rates / no kilometres travelled, usual residence vs. crash location, Victoria/NSW series breaks, separation year vs. crash year) and locates the Downloads section. |

#### B.2 Prepared Participant Briefing & Post-Test Survey Script *(For Future External Testing)*
> *"Thank you for helping test our road-crash injury data story website. We are testing the website, not you—there are no right or wrong answers, and anything that feels confusing helps us improve the design. We will ask you to complete five short tasks while thinking aloud about what you notice or expect. Participation is voluntary, you may stop at any time, and no personal details will be recorded."*

- **Post-test prompts for future sessions:**
  1. Overall ease of use (1 = Very difficult, 5 = Very easy).
  2. Which chart or page was clearest, and why?
  3. Which chart, control, or wording was most confusing?
  4. What is the main takeaway you remember from the site?

---

### Appendix C — Plain-Language Glossary

*(Synced directly with `about-data.html`.)*

- **Hospitalisation:** A person admitted to hospital after a road crash. People who died in hospital within 30 days of admission are not counted.
- **Road crash (traffic):** A crash in traffic. Crashes off the road, or at unknown locations, are not included.
- **Road user group:** How a person was travelling: in a car (driver or passenger), on a motorbike, on a bike, on foot, or "other" (vans and utes, heavy vehicles, buses, unknown).
- **Vulnerable road users (this project):** Pedestrians, motorcyclists, and cyclists.
- **Counterparty:** The other vehicle, person, or object involved. It is not a statement about fault.
- **No other vehicle, person or object:** The crash was recorded as having no collision with another vehicle, person, or object—for example a fall or loss of control.
- **Rate per 100,000 people:** Hospitalisations divided by population, times 100,000, using 30 June population estimates. Crude: not adjusted for age or for how much people travel.
- **Index (2011 = 100):** A value divided by its 2011 value, times 100. An index of 150 means 50% more than in 2011.
- **Series break:** A year when hospitals changed how they admit patients (Victoria 2012; New South Wales June 2017), so comparisons across that year need care.
- **Remoteness area:** The type of area where the patient usually lives: Major Cities, Regional, Remote, or Other or unknown. It is not where the crash happened.
- **Year:** The year the person left hospital (separation), not the year of the crash.

---

### Appendix D — Pre-Submission Action Checklist *(Working Section — Remove Before PDF Export)*

*All references, domain literature, KNIME processing/EDA sections, and QA/accessibility audits are now complete!* Only final layout & metadata items remain before exporting to PDF:

#### 1. Final Metadata (`[FILL]` — to complete in `.docx`)
- **Title Page:** Student names & IDs, tutorial day/time, year & semester, final body word count, and auto-generated Table of Contents page numbers.

#### 2. Visual Figures & Screenshots to Embed (`[INSERT FIGURE]`)
- **Figure 2.1:** Embed exported KNIME workflow diagram (`assets/img/workflow.svg`).
- **Figures 2.2–2.6:** KNIME *Statistics* node tables (`#241`, `#242`, `#254`) and the four titled KNIME EDA plots (Histogram `#243`, Road-User Index `#244`/`#251`, 2020 Monthly Anomaly `#249`/`#253`, 2021 State Scatter `#245`).
- **Figures 3.1a–3.2:** Stage 1 initial wireframes (`Figure 3.1a`), Stage 2 final layout screenshots/wireframes (`Figure 3.1b`), and visual storyboard diagram (`Figure 3.2`).
- **Figures 3.3–3.11:** Sketches and/or annotated screenshots of C1–C10 plus one annotated chart-card anatomy callout.
- **Figures 4.1–4.3:** Before-and-after iteration screenshots (Stage 1 wireframe/layout vs. final sidebar & side-by-side grid; normal card vs. Expand modal; mobile scroll cue).

#### 3. Clean-Up Before Export
- Remove the top **Draft Status & Markers** callout box and this entire **Appendix D** working checklist before exporting to PDF.
