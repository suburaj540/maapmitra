# Indian land measurements in MaapMitra

MaapMitra v1.3.0 adds a separate offline Land converter with 60 explicitly defined choices. The existing general Area converter is retained.

## Important

Bigha, katha, vigha, biswa, marla, kanal and similar traditional units do not have one uniform definition throughout India. Even within a state, historical survey, district, village and deed conventions can differ. The app shows the convention and size of each selectable unit. Choose the one matching your records. Do not infer a unit's definition just from a place name, and verify the applicable local convention with the land records or registration authority. These are conversion references, not a survey, valuation, or legal determination of land area.

All calculations use square metres as a common basis. The international foot is exactly 0.3048 m, so 1 square foot = 0.09290304 m², and 1 acre = 43,560 square feet = 4,046.8564224 m². Source-rounded or customary values are used as the particular stated convention, not as a claim of additional survey precision. The display rounds results; internally calculations use floating-point arithmetic.

## References and conventions

- **Guntha / gunta:** [Maharashtra Manual of Land Surveying](https://bhumiabhilekh.maharashtra.gov.in/Home/Resource?file=5d511483-8e68-424e-9bb3-79371df7b66bManual+of+Land+Surveying&lang=en&title=Manual+of+Land+Surveying&type=Manual), p. 6, gives 40 gunthas per acre (121 square yards per guntha).
- **Cent / decimal / dismil, kuncham, Jharkhand, Haryana:** [Government of India MDDS land measurement annexure](https://docs.apisetu.gov.in/document-central/mdds/Annexure.html). A cent is 1/100 acre; kuncham is 10 cents; the listed Jharkhand katha is 66.89 m² (rounded source value). The older Haryana convention uses 20 biswansi to a biswa, 20 biswa to a bigha and 4 bigha 16 biswa per acre. The 66-inch karam convention is also distinguished from local variants. Where rounded conversions conflict, the stated unit relationships are used.
- **Bihar:** [Bihar Revenue and Land Reforms glossary](https://biharbhumi.bihar.gov.in/biharbhumi/CitizenInfoDoc/Revenue%20Glossary%20Terms%20Final%20Approved%20131025.pdf) describes the 20 katha/bigha, 20 dhur/katha and 20 dhurki/dhur relationships and local variation. The 1,361.25 sq ft katha and 4-decimal (1,742.4 sq ft) Saran katha are separately named customary examples, not statewide statutory standards. [Regional conversion reference](https://www.landrecords.co.in/katha-to-square-feet-in-bihar/) and [4-decimal convention reference](https://indiapocket.com/kattha-to-square-feet/) (secondary). For Saran we calculate the exact four-decimal relationship rather than using inconsistent rounded square-foot figures from secondary references.
- **West Bengal:** [Directorate of Registration and Stamp Revenue FAQs](https://cs.enathikaran.gov.in/Help/FAQs.pdf), p. 12: 14,400 sq ft/bigha, 720 sq ft/katha and 45 sq ft/chhatak.
- **Assam:** [LBSNAA Glossary of Revenue Terms](https://www.lbsnaa.gov.in/pdfs/1770357039_Glossary%20of%20Revenue%20Terms.pdf), section on Assam: 14,400 sq ft/bigha, 2,880 sq ft/katha and 144 sq ft/lessa. The glossary also documents the 25-acre murabba convention.
- **Uttar Pradesh / pucca:** [UP Water Sector Restructuring Project manual](https://prod-qt-images.s3.amazonaws.com/indiawaterportal/import/sites/default/files/iwp2/UPWSRP_Manual_Construction_Maintenance_Minors_2008.pdf), p. 4, and [National Water Academy training material](https://nwapune.gov.in/Module%205/English%20Material/5.4%20Eng-Narrative-%20Intro%20to%20canals-RKA.pdf), p. 2: 1.6 bigha and 32 biswa to an acre under this convention.
- **Delhi:** [South Delhi district services](https://dmsouth.delhi.gov.in/services-offered/) lists 4 bigha 16 biswa per acre; with 20 biswa to a bigha this gives 9,075 sq ft/bigha.
- **Rajasthan:** [Rajasthan Land Revenue (Land Records) Rules, 1957](https://landrevenue.rajasthan.gov.in/content/dam/landrevenue/revenueresearchdepartment/pdf/Rajasthan%20Land%20Revenue%20%28Land%20Records%29%20Rules%201957.pdf), Appendix I, pp. 96-97, lists 165, 132, 150, 127.5 and 152.5 ft survey chains, a square chain forming the bigha. The 132-ft biswa uses the 20:1 division. Confirm the relevant survey chain for the actual land.
- **Uttarakhand:** [Revenue Records and Arrangement of Holdings training](https://uaoa.gov.in/sites/default/files/2025-09/Revenue%20Records%20and%20Arrangement%20of%20Holdings.pdf), p. 36, gives the 82.5 ft square-chain bigha and 20 biswa. The separately named hill convention uses 2,160 sq ft/nali and 16 mutthi/nali; see [Uttarakhand land and cultural heritage training](https://ujala.uk.gov.in/files/UTTARAKHAND_LAND%2C_CULTURAL_HERITAGE_AND_BIODIVERSITY_By_Ms._Anjali_benjwal%2C_Mr._Anoop_singh_bhakuni__Ms._Hina_kousar.pdf) and [research reference](https://www.nieindia.org/Journal/index.php/ijees/article/download/2623/747).
- **Punjab / northern conventions:** [Punjab Urban Planning and Development Authority circular](https://puda.punjab.gov.in/sites/default/files/Misc%281050-67_CTP%28Pb%29_SP-135_%29449.pdf), p. 3, distinguishes 66-inch and 60-inch karams with different marla and kanal sizes. Killa/ghumao at one acre and murabba at 25 acres are the explicit common conventions.
- **Tamil Nadu:** [TNPSC examination reference](https://www.tnpsc.gov.in/static_pdf/anskeys/Deptl/May2026/123.pdf), p. 4, gives one ground = 2,400 sq ft.
- **Ankanam:** The 72 and 36 sq ft choices are separate customary examples, not a universal definition. [Land Records conversion reference](https://www.landrecords.co.in/convert-ankanam-to-square-feet/) and [Bajaj Finserv reference](https://www.bajajfinserv.in/ankanam-to-square-feet) (secondary).
- **Gujarat:** The 16-, 23.78- and 24-guntha vigha options are separately labelled local examples, not an authoritative mapping of all districts. [Gujarat Land Expert](https://gujaratlandexpert.com/en/land-unit-converter) and [GJ Land Grid](https://www.gjlandgrid.com/guides/vigha-guntha-acre-hectare-gujarat/) (secondary).
- **Tripura:** [Government notification on units of land measurement](https://upload.indiacode.nic.in/showfile?actid=AC_TR_87_1283_00001_00001_1593504604426&filename=uom_land_trp.pdf&type=circular), p. 1, lists the local dhur, kranta, kara, ganda, kani and drone sizes.
- Metric units and square chain/link use their explicit mathematical definitions. Square gaj/vaar and killa/ghumao are the named area conventions used in the app.

## Complete catalogue

The following list is generated from the conversion catalogue. Alternate spellings in search do not add duplicate conversion factors. More local conventions may be supported in future when their sizes can be verified.

| Choice | Size |
| --- | --- |
| Acre | 43,560 sq ft |
| Guntha / Gunta | 1,089 sq ft |
| Square feet | 1 sq ft |
| Square metres | 1 sq m |
| Square yard / Gaj / Vaar | 9 sq ft |
| Cent / Decimal / Dismil | 435.6 sq ft |
| Hectare | 10,000 sq m |
| Are | 100 sq m |
| Centiare | 1 sq m |
| Square kilometres | 10,00,000 sq m |
| Square chain (66 ft chain) | 4,356 sq ft |
| Square link (66 ft chain) | 0.4356 sq ft |
| Ground (Tamil Nadu) | 2,400 sq ft |
| Ankanam (72 sq ft convention) | 72 sq ft |
| Ankanam (36 sq ft convention) | 36 sq ft |
| Kuncham (Andhra Pradesh) | 4,356 sq ft |
| Bigha (Bihar, 27,225 sq ft) | 27,225 sq ft |
| Katha (Bihar, 1,361.25 sq ft) | 1,361.25 sq ft |
| Dhur (Bihar, 1,361.25 sq ft katha) | 68.0625 sq ft |
| Dhurki / Kala (Bihar, 1,361.25 katha) | 3.403125 sq ft |
| Katha (Saran, 4 decimal / 1,742.4 sq ft) | 1,742.4 sq ft |
| Bigha (UP, 27,225 sq ft) | 27,225 sq ft |
| Biswa (27,225 sq ft bigha) | 1,361.25 sq ft |
| Katha (Jharkhand, 66.89 sq m) | 66.89 sq m |
| Bigha (West Bengal) | 14,400 sq ft |
| Katha (West Bengal) | 720 sq ft |
| Chhatak (West Bengal) | 45 sq ft |
| Bigha (Assam) | 14,400 sq ft |
| Katha (Assam) | 2,880 sq ft |
| Lessa (Assam) | 144 sq ft |
| Bigha (Delhi / Haryana, 9,075 sq ft) | 9,075 sq ft |
| Biswa (Delhi / Haryana, 9,075 bigha) | 453.75 sq ft |
| Biswansi (Haryana, 9,075 bigha) | 22.6875 sq ft |
| Bigha (Uttarakhand, 82.5 ft chain) | 6,806.25 sq ft |
| Biswa (Uttarakhand, 82.5 ft chain) | 340.3125 sq ft |
| Nali (Uttarakhand, 2,160 sq ft) | 2,160 sq ft |
| Mutthi (Uttarakhand, 1/16 nali) | 135 sq ft |
| Bigha (Rajasthan, 165 ft chain) | 27,225 sq ft |
| Bigha (Rajasthan, 132 ft chain) | 17,424 sq ft |
| Bigha (Rajasthan, 150 ft chain) | 22,500 sq ft |
| Bigha (Rajasthan, 127.5 ft chain) | 16,256.25 sq ft |
| Bigha (Rajasthan, 152.5 ft chain) | 23,256.25 sq ft |
| Biswa (Rajasthan, 132 ft chain) | 871.2 sq ft |
| Vigha (Gujarat, 16 guntha) | 17,424 sq ft |
| Vigha (Gujarat, 23.78 guntha) | 25,896.42 sq ft |
| Vigha (Gujarat, 24 guntha) | 26,136 sq ft |
| Kanal (66-inch karam) | 5,445 sq ft |
| Marla (66-inch karam) | 272.25 sq ft |
| Sarsahi / Square karam (66 in) | 30.25 sq ft |
| Kanal (60-inch karam) | 4,500 sq ft |
| Marla (60-inch karam) | 225 sq ft |
| Sarsahi / Square karam (60 in) | 25 sq ft |
| Killa / Ghumao (acre convention) | 43,560 sq ft |
| Murabba (25-acre convention) | 10,89,000 sq ft |
| Dhur (Tripura) | 3.6 sq ft |
| Kranta (Tripura) | 72 sq ft |
| Kara (Tripura) | 216 sq ft |
| Ganda (Tripura) | 864 sq ft |
| Kani (Tripura) | 17,280 sq ft |
| Drone (Tripura) | 2,76,480 sq ft |
