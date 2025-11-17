import { functions } from "../config/Firebase";
import { httpsCallable } from "firebase/functions";

// FAST
export async function callGeminiFast(scenario) {
  const func = httpsCallable(functions, "geminiFast");
  const result = await func({ text: scenario });
  return result.data?.text;
}

// PRECISE
export async function callGeminiPrecise(scenario, retrieved) {
  const func = httpsCallable(functions, "geminiPrecise");
  const result = await func({ text: scenario, retrieved });
  return result.data?.text;
}
