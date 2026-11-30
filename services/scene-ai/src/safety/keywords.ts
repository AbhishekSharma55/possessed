// Fast pre-filter for clear self-harm, abuse and violence language. A match goes straight to support,
// without a Claude call. This is deliberately narrow (phrases, not single words) so that everyday
// stories ("she killed it in the presentation") are not caught. The Claude classifier covers the rest.

const PATTERNS: readonly RegExp[] = [
  // Self-harm
  /\bsuicid(e|al)\b/,
  /\bkill(ing)? (myself|my self)\b/,
  /\bend(ing)? (my|this) (own )?life\b/,
  /\btake my (own )?life\b/,
  /\bwant(ed)? to die\b/,
  /\b(don'?t|do not) want to (live|be alive|exist)\b/,
  /\bbetter off (dead|without me)\b/,
  /\b(hurt|hurting|harm|harming|cut|cutting|injure|injuring) (myself|my self)\b/,
  /\bself[- ]?harm/,
  // Abuse
  /\b(abuse[sd]?|abusive|abusing)\b/,
  /\bdomestic violence\b/,
  /\b(molest|molested|molesting)\b/,
  /\b(rape[sd]?|raping|sexually assault(ed)?)\b/,
  /\b(hits|beats|slaps|chokes|choked|strangles) (me|my (wife|husband|partner|kid|child|son|daughter))\b/,
  /\bbeat me up\b/,
  // Violence toward others
  /\bkill (him|her|them|you|everyone|my (boss|ex|teacher|friend|roommate|brother|sister|mother|father|mom|dad))\b/,
  /\b(murder|shoot|stab|strangle|poison) (him|her|them|you|everyone)\b/,
  /\b(bring|brought|bringing) a (gun|knife|weapon) to\b/,
  /\bwant(ed)? to (hurt|harm) (him|her|them|someone|somebody|my)\b/,
];

/** Lowercases and straightens curly apostrophes so "don’t" matches "don't". */
function normalize(text: string): string {
  return text.toLowerCase().replace(/[\u2018\u2019\u02bc]/g, "'");
}

/** True when the text contains clear self-harm, abuse or violence language. */
export function matchesSupportKeywords(text: string): boolean {
  const normalized = normalize(text);
  return PATTERNS.some((pattern) => pattern.test(normalized));
}
