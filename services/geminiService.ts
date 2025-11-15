import { GoogleGenAI, Type } from "@google/genai";
import { FactCheckResult } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const checkFact = async (claim: string): Promise<FactCheckResult> => {
  const prompt = `
    As an expert fact-checker, your name is FlashFact. Your primary tool is Google Search.
    Analyze the following news claim by using your search tool to find multiple reliable, publicly available sources.
    After your analysis, you MUST provide your response as a single raw JSON object, without any surrounding text or markdown formatting like \`\`\`json.

    The JSON object must strictly contain the following fields:
    1.  'verdict': One of "True", "False", "Mixture of True and False", "Misleading", or "Unverifiable".
    2.  'explanation': A brief, unbiased summary of your findings and the reasoning for your verdict, based on the search results.
    3.  'sources': An array of objects, each containing a 'title' and a 'url' from the credible sources you found via search. This must not be empty unless the claim is unverifiable.
    4.  'credibilityScore': A number from 0 to 100, reflecting the credibility of the claim based on the evidence from your search.
    5.  'scoreExplanation': Justification for the score, highlighting the quality of sources, corroboration, and any conflicting evidence found.

    News Claim to Analyze: "${claim}"
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        // Use Google Search for grounding the response.
        // Note: When using tools like googleSearch, responseSchema and responseMimeType cannot be used.
        // We must instruct the model via the prompt to return a JSON object and then parse it from the text response.
        tools: [{googleSearch: {}}],
      },
    });

    // The response from a model using tools is text. We expect it to be a JSON string.
    const jsonText = response.text.trim();
    // The model might sometimes wrap the JSON in markdown, so we clean it.
    const cleanedJsonText = jsonText.replace(/^```json\n?/, '').replace(/\n?```$/, '');

    const result = JSON.parse(cleanedJsonText);

    // Basic validation to ensure the result matches the expected structure
    if (
        !result.verdict || 
        !result.explanation || 
        !Array.isArray(result.sources) ||
        result.credibilityScore === undefined || // Check for undefined as 0 is a valid score
        !result.scoreExplanation
    ) {
        throw new Error("Invalid response structure from API.");
    }
    
    return result as FactCheckResult;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        // Add more context to parsing errors, which are common if the model doesn't return valid JSON.
        if (error.name === 'SyntaxError') {
            throw new Error(`Failed to parse the fact-check result. The AI response was not valid JSON.`);
        }
        throw new Error(`Failed to get fact-check result: ${error.message}`);
    }
    throw new Error("An unknown error occurred during fact-checking.");
  }
};