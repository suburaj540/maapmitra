import type { Unit } from './conversions.ts';

// Each land unit has an explicit convention. Never treat bigha, katha, etc. as
// one national definition. The canonical area is the square metre.
// The supporting source notes and limitations are in LAND_UNITS.md.
const SQFT = 0.09290304;
const ACRE_FT = 43560;
const indian = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 8 });

function imperial(id: string, label: string, symbol: string, badge: string, squareFeet: number, aliases: string[] = []): Unit {
  return { id, label, symbol, factor: squareFeet * SQFT, badge, detail: `1 = ${indian.format(squareFeet)} sq ft`, aliases: [...aliases, badge + "s"] };
}
function metric(id: string, label: string, symbol: string, factor: number, aliases: string[] = []): Unit {
  return { id, label, symbol, factor, badge: symbol, detail: `1 = ${indian.format(factor)} sq m`, aliases };
}

// Common units first, followed by traditional units grouped by convention.
export const LAND_UNITS: Unit[] = [
  imperial('acre', 'Acre', 'ac', 'ac', ACRE_FT, ['acres', 'एकड़']),
  imperial('guntha', 'Guntha / Gunta', 'guntha', 'guntha', ACRE_FT / 40, ['gunta', 'guntas', 'gunthas', 'Maharashtra', 'Karnataka', 'Telangana', 'Andhra Pradesh', 'Gujarat', 'गुंठा']),
  imperial('sqft', 'Square feet', 'ft²', 'ft²', 1, ['sq ft', 'sqft', 'square foot']),
  metric('sqm', 'Square metres', 'm²', 1, ['sq m', 'square meter', 'square meters']),
  imperial('sqyd', 'Square yard / Gaj / Vaar', 'yd²', 'yd²', 9, ['gajam', 'gaz', 'gaj', 'var', 'vaar', 'square yards', 'sq yd', 'गज']),
  imperial('cent', 'Cent / Decimal / Dismil', 'cent', 'cent', ACRE_FT / 100, ['cents', 'decimals', 'dismil', 'dismill', 'desimil', 'shatak', 'satak', 'shotok', 'Kerala', 'Tamil Nadu', 'Bihar', 'West Bengal', 'Odisha', 'Jharkhand', 'डिसमिल', 'शतक']),
  metric('hectare', 'Hectare', 'ha', 10000, ['hectares', 'हेक्टेयर']),
  metric('are', 'Are', 'a', 100, ['ares']),
  metric('centiare', 'Centiare', 'ca', 1, ['centi are', 'centi-are']),
  metric('sqkm', 'Square kilometres', 'km²', 1000000, ['sq km', 'square kilometer']),
  imperial('sqchain', 'Square chain (66 ft chain)', 'ch²', 'ch²', 66 ** 2, ['square chains', 'survey chain']),
  imperial('sqlink', 'Square link (66 ft chain)', 'link²', 'link²', 66 ** 2 / 10000, ['square links', 'survey link']),

  imperial('ground_tn', 'Ground (Tamil Nadu)', 'ground', 'ground', 2400, ['Chennai', 'grounds']),
  imperial('ankanam_ap72', 'Ankanam (72 sq ft convention)', 'ankanam 72', 'ankanam', 72, ['Andhra Pradesh', 'Telangana', 'Nellore', 'ankadam', 'ankanams']),
  imperial('ankanam_ap36', 'Ankanam (36 sq ft convention)', 'ankanam 36', 'ankanam', 36, ['Tirupati', 'Andhra Pradesh', 'Rayalaseema']),
  imperial('kuncham_ap', 'Kuncham (Andhra Pradesh)', 'kuncham', 'kuncham', ACRE_FT / 10, ['kunchams', '10 cents']),

  imperial('bigha_bihar', 'Bigha (Bihar, 27,225 sq ft)', 'bigha BR', 'bigha', 27225, ['Patna', 'Magadh', 'Gaya', 'बीघा']),
  imperial('katha_bihar', 'Katha (Bihar, 1,361.25 sq ft)', 'katha BR', 'katha', 1361.25, ['kattha', 'cottah', 'Patna', 'Gaya', 'Aurangabad', 'कट्ठा', 'कठ्ठा', 'कथा']),
  imperial('dhur_bihar', 'Dhur (Bihar, 1,361.25 sq ft katha)', 'dhur BR', 'dhur', 1361.25 / 20, ['dhur', 'धुर', 'Patna', 'Gaya']),
  imperial('dhurki_bihar', 'Dhurki / Kala (Bihar, 1,361.25 katha)', 'dhurki BR', 'dhurki', 1361.25 / 400, ['Patna', 'Gaya', 'धुरकी', 'कला']),
  imperial('katha_saran', 'Katha (Saran, 4 decimal / 1,742.4 sq ft)', 'katha Saran', 'katha', 4 * ACRE_FT / 100, ['Bihar', 'Chhapra', 'Chhapra convention', 'kattha', 'कट्ठा']),
  imperial('bigha_up', 'Bigha (UP, 27,225 sq ft)', 'bigha UP', 'bigha', 27225, ['Uttar Pradesh', 'pucca', 'बीघा']),
  imperial('biswa_pucca', 'Biswa (27,225 sq ft bigha)', 'biswa 27225', 'biswa', 27225 / 20, ['pucca', 'Uttar Pradesh', 'UP', 'Rajasthan', 'बिस्वा']),

  { ...metric('katha_jh', 'Katha (Jharkhand, 66.89 sq m)', 'katha JH', 66.89, ['kattha', 'kathas', 'katthas', 'Jharkhand', 'कट्ठा']), badge: 'katha' },

  imperial('bigha_wb', 'Bigha (West Bengal)', 'bigha WB', 'bigha', 14400, ['Bengal', 'বিঘা', 'बीघा']),
  imperial('katha_wb', 'Katha (West Bengal)', 'katha WB', 'katha', 720, ['kattha', 'cottah', 'Bengal', 'কাঠা', 'कट्ठा']),
  imperial('chhatak_wb', 'Chhatak (West Bengal)', 'chhatak WB', 'chhatak', 45, ['chatak', 'chattak', 'Bengal', 'ছটাক']),

  imperial('bigha_assam', 'Bigha (Assam)', 'bigha AS', 'bigha', 14400, ['Assam', 'বিঘা', 'बीघा']),
  imperial('katha_assam', 'Katha (Assam)', 'katha AS', 'katha', 2880, ['kattha', 'cottah', 'কঠা', 'কাঠা', 'कट्ठा']),
  imperial('lessa_assam', 'Lessa (Assam)', 'lessa AS', 'lessa', 144, ['lecha', 'locha', 'lesa', 'লেচা']),

  imperial('bigha_delhi', 'Bigha (Delhi / Haryana, 9,075 sq ft)', 'bigha DL', 'bigha', ACRE_FT / 4.8, ['Delhi', 'Haryana', 'NCR', 'बीघा']),
  imperial('biswa_delhi', 'Biswa (Delhi / Haryana, 9,075 bigha)', 'biswa DL', 'biswa', ACRE_FT / 4.8 / 20, ['Delhi', 'Haryana', 'NCR', 'बिस्वा']),
  imperial('biswansi_hr_old', 'Biswansi (Haryana, 9,075 bigha)', 'biswansi HR', 'biswansi', ACRE_FT / 4.8 / 400, ['biswa', 'Haryana', 'बिस्वांसी']),

  imperial('bigha_uk', 'Bigha (Uttarakhand, 82.5 ft chain)', 'bigha UK82', 'bigha', 82.5 ** 2, ['Uttarakhand', 'UK', 'बीघा']),
  imperial('biswa_uk', 'Biswa (Uttarakhand, 82.5 ft chain)', 'biswa UK82', 'biswa', 82.5 ** 2 / 20, ['Uttarakhand', 'UK', 'बिस्वा']),
  imperial('nali_uk', 'Nali (Uttarakhand, 2,160 sq ft)', 'nali UK', 'nali', 2160, ['naali', 'Uttarakhand', 'Garhwal', 'Kumaon', 'नाली']),
  imperial('mutthi_uk', 'Mutthi (Uttarakhand, 1/16 nali)', 'mutthi UK', 'mutthi', 135, ['muthi', 'Uttarakhand', 'Garhwal', 'Kumaon', 'मुट्ठी']),

  // Rajasthan Revenue Rules list chain lengths, and define one bigha as one
  // square chain. The exact chain size (not a district-wide assumption) is key.
  ...[165, 132, 150, 127.5, 152.5].map(chain => imperial(
    `bigha_rj_${String(chain).replace('.', '_')}`,
    `Bigha (Rajasthan, ${chain} ft chain)`, `bigha RJ${chain}`, 'bigha', chain ** 2,
    ['Rajasthan', 'बीघा', chain === 165 ? 'Shahjahani pucca' : chain === 132 ? 'Gantari' : 'local chain']
  )),
  imperial('biswa_rj132', 'Biswa (Rajasthan, 132 ft chain)', 'biswa RJ132', 'biswa', 132 ** 2 / 20, ['Rajasthan', 'Gantari', 'बिस्वा']),

  imperial('vigha_gj16', 'Vigha (Gujarat, 16 guntha)', 'vigha GJ16', 'vigha', 16 * ACRE_FT / 40, ['bigha', 'Saurashtra', 'વીઘા', 'વિઘા']),
  imperial('vigha_gj2378', 'Vigha (Gujarat, 23.78 guntha)', 'vigha GJ23.78', 'vigha', 23.78 * ACRE_FT / 40, ['bigha', 'Gujarat', 'વીઘા', 'વિઘા']),
  imperial('vigha_gj24', 'Vigha (Gujarat, 24 guntha)', 'vigha GJ24', 'vigha', 24 * ACRE_FT / 40, ['bigha', 'Vadodara', 'Gujarat', 'વીઘા', 'વિઘા']),

  imperial('kanal_66', 'Kanal (66-inch karam)', 'kanal 66', 'kanal', ACRE_FT / 8, ['Punjab', 'Haryana', 'Jammu Kashmir', 'standard', 'कनाल', 'ਕਨਾਲ']),
  imperial('marla_66', 'Marla (66-inch karam)', 'marla 66', 'marla', ACRE_FT / 160, ['Punjab', 'Haryana', 'Jammu Kashmir', 'standard', 'मरला', 'ਮਰਲਾ']),
  imperial('sarsahi_66', 'Sarsahi / Square karam (66 in)', 'sarsahi 66', 'sarsahi', 5.5 ** 2, ['Punjab', 'Haryana', 'sarsai', 'square karam', 'करम']),
  imperial('kanal_60', 'Kanal (60-inch karam)', 'kanal 60', 'kanal', 4500, ['Punjab', 'Amritsar', 'Faridkot', 'local', 'कनाल']),
  imperial('marla_60', 'Marla (60-inch karam)', 'marla 60', 'marla', 225, ['Punjab', 'Amritsar', 'Faridkot', 'local', 'मरला']),
  imperial('sarsahi_60', 'Sarsahi / Square karam (60 in)', 'sarsahi 60', 'sarsahi', 25, ['Punjab', 'sarsai', 'square karam', 'करम']),
  imperial('killa', 'Killa / Ghumao (acre convention)', 'killa', 'killa', ACRE_FT, ['kila', 'ghumao', 'ghumaon', 'Punjab', 'Haryana', 'किला']),
  imperial('murabba', 'Murabba (25-acre convention)', 'murabba', 'murabba', 25 * ACRE_FT, ['muraba', 'Punjab', 'Haryana', 'मुरब्बा']),

  imperial('dhur_tripura', 'Dhur (Tripura)', 'dhur TR', 'dhur', 3.6, ['Tripura', 'धुर']),
  imperial('kranta_tripura', 'Kranta (Tripura)', 'kranta TR', 'kranta', 72, ['Tripura']),
  imperial('kara_tripura', 'Kara (Tripura)', 'kara TR', 'kara', 216, ['Tripura']),
  imperial('ganda_tripura', 'Ganda (Tripura)', 'ganda TR', 'ganda', 864, ['Tripura']),
  imperial('kani_tripura', 'Kani (Tripura)', 'kani TR', 'kani', 17280, ['Tripura', 'kani', 'কানি']),
  imperial('drone_tripura', 'Drone (Tripura)', 'drone TR', 'drone', 276480, ['Tripura', 'dron', 'droṇ']),
];
