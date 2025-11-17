import { initializeApp } from "firebase-admin/app";
import { defineFlow } from "@genkit-ai/core";
import { onCallGenkit } from "@genkit-ai/firebase/functions";
import { gemini15Flash } from "@genkit-ai/googleai";

initializeApp();

// FAST VERSION (minimal analysis)
const fastFlow = defineFlow(
  {
    name: "fastFlow",
    inputSchema: "string",
    outputSchema: "string",
  },
  async (scenario) => {
    const result = await gemini15Flash.generate({
      prompt: scenario,
    });

    return result.text();
  }
);

export const geminiFast = onCallGenkit({}, fastFlow);

// PRECISE VERSION (with retrieved context)
const preciseFlow = defineFlow(
  {
    name: "preciseFlow",
    inputSchema: "object",   // supports multiple keys
    outputSchema: "string",
  },
  async ({ text, retrieved }) => {

    const prompt = `
You are a constitutional analysis assistant.

User scenario:
${text}

Retrieved relevant information:
${retrieved}

Provide a detailed constitutional analysis.
    `.trim();

    const result = await gemini15Flash.generate({
      prompt: prompt,
    });

    return result.text();
  }
);

export const geminiPrecise = onCallGenkit({}, preciseFlow);
