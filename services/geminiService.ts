import { GoogleGenAI, Type, Schema } from "@google/genai";
import { FeastPlan } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelName = "gemini-2.5-flash";

// --- Schema Definitions ---

const menuSuggestionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    dishes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of dish names for a full course menu"
    }
  },
  required: ["dishes"]
};

// --- Helper for JSON Extraction ---
function extractJsonFromText(text: string): any {
  try {
    // 1. Try parsing directly
    return JSON.parse(text);
  } catch (e) {
    // 2. Try extracting from markdown code blocks
    const match = text.match(/```json\s*([\s\S]*?)\s*```/);
    if (match) {
      return JSON.parse(match[1]);
    }
    // 3. Try finding the outermost braces
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1) {
      return JSON.parse(text.substring(start, end + 1));
    }
    throw new Error("Failed to extract valid JSON from model response.");
  }
}

// --- API Functions ---

export const suggestMenu = async (occasion: string, guestCount: number): Promise<string[]> => {
  try {
    const prompt = `
      Suggest a cohesive, impressive, yet manageable full-course menu for: "${occasion}" for ${guestCount} people.
      The cuisine MUST be Sri Lankan, Indian, Arabian, or a fusion/mix of these. AVOID western-only menus unless requested.
      Include a starter, main course(s), sides, and dessert.
      Return just the list of dish names.
    `;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: menuSuggestionSchema,
        temperature: 0.7
      }
    });

    if (!response.text) return [];
    const result = JSON.parse(response.text);
    return result.dishes || [];
  } catch (error) {
    console.error("Error suggesting menu:", error);
    throw error;
  }
};

export const generateFeastPlan = async (
  dishes: string[],
  guestCount: number,
  title: string
): Promise<FeastPlan> => {
  try {
    // We construct the expected JSON structure description manually since we cannot use responseSchema with googleSearch tools easily in all contexts.
    const jsonStructure = `
    {
      "themeTitle": "string",
      "totalEstimatedCost": number, // Sum of all ingredients in LKR
      "recipes": [
        {
          "id": "string",
          "name": "string",
          "description": "string",
          "prepTime": "string",
          "cookTime": "string",
          "servings": number,
          "tips": ["string"],
          "ingredients": [
            {
              "name": "string",
              "amount": "string",
              "unit": "string",
              "estimatedPrice": number, // LKR
              "category": "Fresh Produce" | "Meat & Seafood" | "Dairy & Chilled" | "Bakery" | "Rice, Pasta & Pulses" | "Spices & Condiments" | "Oils & Sauces" | "Biscuits & Snacks" | "Beverages" | "Frozen Food" | "Household" | "Other"
            }
          ],
          "steps": [
            { "stepNumber": number, "instruction": "string", "timerMinutes": number | null, "timerTitle": "string (optional, short name for voice)" }
          ]
        }
      ],
      "timeline": [
        { "timeOffset": "string", "task": "string", "details": "string", "relatedDish": "string" }
      ]
    }
    `;

    const prompt = `
      Create a detailed feast plan for a custom menu.
      Title: "${title || "My Feast"}"
      Guest Count: ${guestCount}
      
      Dishes:
      ${dishes.map(d => `- ${d}`).join('\n')}
      
      TASKS:
      1. Search for CURRENT prices in Sri Lanka (LKR) for the main ingredients using online supermarkets like Keells, Cargills, or Glomark.
      2. Generate a JSON object strictly following the structure below.
      3. Ensure costs are realistic for the current economic situation in Sri Lanka.
      4. Group ingredients by typical supermarket aisles.
      5. Include expert chef tips.
      6. For any step with a timer, provide a "timerTitle" (max 3 words) for voice notifications (e.g., "Pasta", "Simmering", "Baking").

      OUTPUT JSON STRUCTURE:
      ${jsonStructure}

      IMPORTANT: Output ONLY the JSON object. Do not add conversational text.
    `;

    const response = await ai.models.generateContent({
      model: modelName, // Using gemini-2.5-flash which supports grounding
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }], // Enable Google Search for pricing
        temperature: 0.4
      }
    });

    if (!response.text) throw new Error("No response from AI");

    // Parse the JSON manually
    const plan = extractJsonFromText(response.text) as FeastPlan;

    // Extract sources from grounding metadata if available
    const sources: string[] = [];
    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      response.candidates[0].groundingMetadata.groundingChunks.forEach(chunk => {
        if (chunk.web?.uri) {
          sources.push(chunk.web.uri);
        }
      });
    }

    // De-duplicate sources
    plan.sources = Array.from(new Set(sources));

    // Add user inputs to plan
    plan.guestCount = guestCount;
    plan.occasion = title;

    return plan;
  } catch (error) {
    console.error("Error generating feast plan:", error);
    throw error;
  }
};