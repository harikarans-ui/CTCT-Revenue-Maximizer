/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { Contact, DiscountRecommendation } from "../types";

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export async function getDiscountRecommendation(contact: Contact): Promise<DiscountRecommendation> {
  const prompt = `
    Analyze the activity of a trial user for Constant Contact and recommend a discount to convert them to a paid user.
    
    User: ${contact.name}
    Email: ${contact.email}
    Trial Days Left: ${Math.max(0, Math.ceil((new Date(contact.trialEndDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))}
    Last Activity: ${contact.lastActivityDate}
    Activities: ${JSON.stringify(contact.activities)}
    
    If the user is active but hasn't converted, offer a moderate discount (e.g., 15-20%).
    If the user is passive (low activity), offer a higher discount (e.g., 30-50%) to re-engage them.
    If the user is very active and trial is almost over, offer a small nudge (e.g., 10%).
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          discountPercentage: { type: Type.NUMBER, description: "The recommended discount percentage" },
          reason: { type: Type.STRING, description: "The reason for this recommendation" },
          suggestedMessage: { type: Type.STRING, description: "A personalized message to send to the user" },
        },
        required: ["discountPercentage", "reason", "suggestedMessage"],
      },
    },
  });

  const result = JSON.parse(response.text || "{}");
  return {
    contactId: contact.id,
    ...result,
  };
}
