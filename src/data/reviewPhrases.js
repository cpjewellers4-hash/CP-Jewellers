// Phrases for the free review helper on /review/:n (no AI, no server).
// The customer taps what actually happened on their visit — including "okay"
// and "not good" answers — and the page joins the matching sentences. Several
// wordings per answer, so two customers rarely get the same text.

export const LANGS = [
  { id: 'hl', label: 'Hinglish' },
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिंदी' },
];

export const ITEMS = [
  { id: 'necklace', label: 'Necklace / Haar', en: 'a necklace', hl: 'necklace', hi: 'हार' },
  { id: 'earrings', label: 'Earrings / Jhumka', en: 'earrings', hl: 'earrings', hi: 'ईयररिंग्स' },
  { id: 'bangles', label: 'Bangles / Chudi', en: 'bangles', hl: 'chudiyan', hi: 'चूड़ियाँ' },
  { id: 'ring', label: 'Ring', en: 'a ring', hl: 'ring', hi: 'अंगूठी' },
  { id: 'pendant', label: 'Pendant', en: 'a pendant', hl: 'pendant', hi: 'पेंडेंट' },
  { id: 'mangalsutra', label: 'Mangalsutra', en: 'a mangalsutra', hl: 'mangalsutra', hi: 'मंगलसूत्र' },
  { id: 'chain', label: 'Chain', en: 'a chain', hl: 'chain', hi: 'चेन' },
  { id: 'bracelet', label: 'Bracelet / Kada', en: 'a bracelet', hl: 'bracelet', hi: 'ब्रेसलेट' },
];

export const SERVICES = [
  { id: 'exchange', label: 'Old gold exchange',
    en: ['I got my old gold exchanged here.', 'I exchanged my old gold here.'],
    hl: ['Yahan purane sone ka exchange karwaya.', 'Purana sona yahan exchange karwaya.'],
    hi: ['यहाँ पुराने सोने का एक्सचेंज करवाया।', 'पुराना सोना यहाँ एक्सचेंज करवाया।'] },
  { id: 'repair', label: 'Repair / resizing',
    en: ['I got a piece repaired here.', 'I came here for repair and resizing.'],
    hl: ['Yahan jewellery repair karwayi.', 'Repair aur size theek karwane aaye the.'],
    hi: ['यहाँ गहने की रिपेयरिंग करवाई।', 'रिपेयर और साइज़ ठीक करवाने आए थे।'] },
  { id: 'browse', label: 'Just looked around',
    en: ['I visited to look at the collection.', 'I came by to see the collection.'],
    hl: ['Collection dekhne aaye the.', 'Yahan designs dekhne aaye the.'],
    hi: ['कलेक्शन देखने आए थे।', 'यहाँ डिज़ाइन देखने आए थे।'] },
];

export const BOUGHT = {
  en: ['I bought {items} from C.P. Jewellers.', 'Recently purchased {items} here.', 'Visited C.P. Jewellers and bought {items}.'],
  hl: ['Maine C.P. Jewellers se {items} ki shopping ki.', 'Yahan se {items} liya.', 'C.P. Jewellers se {items} kharida.'],
  hi: ['मैंने C.P. Jewellers से {items} की ख़रीदारी की।', 'यहाँ से {items} लिया।', 'C.P. Jewellers से {items} ख़रीदा।'],
};
export const AND = { en: 'and', hl: 'aur', hi: 'और' };

export const RATINGS = [
  { id: 'good', label: 'Good' },
  { id: 'ok', label: 'Okay' },
  { id: 'bad', label: 'Not good' },
];

export const ASPECTS = [
  { id: 'staff', label: 'Staff & service', p: {
    good: { en: ['The staff was helpful and patient.', 'Staff behaviour was very good and they guided me well.'], hl: ['Staff bahut helpful tha aur achhe se samjhaya.', 'Staff ka behaviour bahut achha tha.'], hi: ['स्टाफ़ बहुत मददगार था और अच्छे से समझाया।', 'स्टाफ़ का व्यवहार बहुत अच्छा था।'] },
    ok: { en: ['The staff was okay.', 'Service was fine.'], hl: ['Staff theek tha.', 'Service theek-thaak thi.'], hi: ['स्टाफ़ ठीक था।', 'सर्विस ठीक-ठाक थी।'] },
    bad: { en: ['The staff could have been more helpful.'], hl: ['Staff thoda aur help kar sakta tha.'], hi: ['स्टाफ़ थोड़ी और मदद कर सकता था।'] },
  } },
  { id: 'designs', label: 'Designs', p: {
    good: { en: ['They have a good range of designs.', 'Lots of designs to choose from.'], hl: ['Designs ki bahut achhi range hai.', 'Chunne ke liye kaafi designs the.'], hi: ['डिज़ाइन की बहुत अच्छी रेंज है।', 'चुनने के लिए काफ़ी डिज़ाइन थे।'] },
    ok: { en: ['The design range was decent.'], hl: ['Designs theek-thaak the.'], hi: ['डिज़ाइन ठीक-ठाक थे।'] },
    bad: { en: ['I expected more designs.'], hl: ['Aur zyada designs ki ummeed thi.'], hi: ['और ज़्यादा डिज़ाइन की उम्मीद थी।'] },
  } },
  { id: 'price', label: 'Rate & billing', p: {
    good: { en: ['Rates and billing were clear and fair.', 'Pricing was transparent.'], hl: ['Rate aur billing saaf aur sahi the.', 'Rate pure transparent the.'], hi: ['रेट और बिलिंग साफ़ और सही थे।', 'रेट पूरी तरह साफ़ थे।'] },
    ok: { en: ['Prices were okay.'], hl: ['Rate theek the.'], hi: ['रेट ठीक थे।'] },
    bad: { en: ['I found the prices on the higher side.'], hl: ['Rate thode zyada lage.'], hi: ['रेट थोड़े ज़्यादा लगे।'] },
  } },
  { id: 'purity', label: 'Hallmark & purity', p: {
    good: { en: ['They explained the hallmark and purity clearly.'], hl: ['Hallmark aur purity achhe se samjhayi.'], hi: ['हॉलमार्क और शुद्धता अच्छे से समझाई।'] },
    ok: { en: ['Hallmark details were shared.'], hl: ['Hallmark ki jaankari mili.'], hi: ['हॉलमार्क की जानकारी मिली।'] },
    bad: { en: ['Hallmark and purity were not explained clearly.'], hl: ['Hallmark aur purity ke baare mein saaf nahi bataya.'], hi: ['हॉलमार्क और शुद्धता के बारे में साफ़ नहीं बताया।'] },
  } },
];

export const OVERALL = [
  { id: 'good', label: 'Happy', p: { en: ['Overall a very good experience.', 'Happy with my experience here.', 'I would recommend C.P. Jewellers.'], hl: ['Overall experience bahut achha raha.', 'Yahan ka experience achha raha.', 'C.P. Jewellers ko zaroor recommend karenge.'], hi: ['कुल मिलाकर अनुभव बहुत अच्छा रहा।', 'यहाँ का अनुभव अच्छा रहा।', 'C.P. Jewellers को ज़रूर सुझाएँगे।'] } },
  { id: 'ok', label: 'Average', p: { en: ['Overall an average experience.'], hl: ['Overall experience theek-thaak raha.'], hi: ['कुल मिलाकर अनुभव ठीक-ठाक रहा।'] } },
  { id: 'bad', label: 'Not happy', p: { en: ['Not fully satisfied this time.'], hl: ['Is baar poori tarah santusht nahi hue.'], hi: ['इस बार पूरी तरह संतुष्ट नहीं हुए।'] } },
];

const pick = (list, seed, salt) => list[(seed + salt * 7) % list.length];
const joinList = (words, lang) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} ${AND[lang]} ${words.at(-1)}`);

/** Build the review text from the customer's choices. Empty when nothing is chosen. */
export function buildReview({ items = [], services = [], aspects = {}, overall = '', lang = 'hl', seed = 0 }) {
  const out = [];
  const names = ITEMS.filter((i) => items.includes(i.id)).map((i) => i[lang]);
  if (names.length) out.push(pick(BOUGHT[lang], seed, 1).replace('{items}', joinList(names, lang)));
  SERVICES.filter((s) => services.includes(s.id)).forEach((s, i) => out.push(pick(s[lang], seed, 2 + i)));
  ASPECTS.forEach((a, i) => { const r = aspects[a.id]; if (r) out.push(pick(a.p[r][lang], seed, 5 + i)); });
  const o = OVERALL.find((x) => x.id === overall);
  if (o) out.push(pick(o.p[lang], seed, 9));
  return out.join(' ');
}
