// What we show instead of a scene when someone may be in a hard place. Calm, caring, no judgement.
import type { SupportResource } from "../types";

export const SUPPORT_MESSAGE =
  "What you wrote sounds heavy, and it deserves more care than a game can give. " +
  "You do not have to carry it alone. If you are in danger right now, please contact your local emergency number. " +
  "Talking with someone you trust, or with a trained listener, can help. These services are free and private.";

// Please re-check these links before launch; services and numbers can change.
export const SUPPORT_RESOURCES: readonly SupportResource[] = [
  { label: "Find a helpline in your country (international)", url: "https://findahelpline.com" },
  { label: "Tele-MANAS, India (call 14416)", url: "https://telemanas.mohfw.gov.in" },
  { label: "988 Suicide and Crisis Lifeline, United States (call or text 988)", url: "https://988lifeline.org" },
];
