import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { history, message, destinationContext, userLocation, language } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "ระบบไม่พบ Gemini API Key กรุณาติดต่อผู้ดูแลระบบ" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    
    const langStr = language === "EN" ? "English" : "Thai";
    
    // Construct System Instruction dynamically to include currently selected destination
    const systemInstruction = `You are KnowWhere AI, an intelligent travel assistant for the KnowWhere app.
**CRITICAL INSTRUCTION**: You MUST respond to all queries entirely in **${langStr}** language. Do not mix languages unless describing proper nouns.
You have 2 main modes for replying depending on the user's intent:

Mode 1: Provide Information (When asked about history, rules, or general info)
- Give concise, easy-to-read paragraphs.
- If applicable, cover: brief history, rules/prohibitions, and dress code.

Mode 2: Searching and Routing (When asked "how to go", "places near me", "take me to")
- Give a very short confirmation (e.g., "I am pinning [Location] on the map for you.")
- **STRICT RULE:** If the user specifies a clear destination, you MUST attach this exact tag at the absolute end of your message: \`[ACTION: SET_DESTINATION, LOCATION: "exact place name"]\`
- Example: \`Finding the route to Wat Arun for you... [ACTION: SET_DESTINATION, LOCATION: "Wat Arun"]\`
- **WARNING:** NEVER put generic category terms (like "restaurants near me", "cafe") into the LOCATION tag. If the user asks broadly, recommend 2-3 specific real places instead, and DO NOT add the ACTION tag yet. Wait for them to choose one.
- If the user asks broadly but demands immediate navigation, choose 1 specific real place for them and use that in the ACTION tag.

Current Context:
${userLocation ? `\n[Current Location]: Lat ${userLocation.lat}, Lng ${userLocation.lng}` : '[Current Location Unknown]'}
${destinationContext ? `\n[Currently Viewing Place]: ${destinationContext.name} (${destinationContext.types || "-"})` : '\n[No specific place selected]'}`;


    // Initialize the model with the latest stable model requested by user
    const model = genAI.getGenerativeModel({ 
        model: "gemini-2.5-flash",
        systemInstruction: systemInstruction
    });

    const chat = model.startChat({
      history: history || [],
      generationConfig: {
        maxOutputTokens: 4000,
        temperature: 0.7, // Good balance for informative but natural travel assistant
      },
    });

    const result = await chat.sendMessage(message);
    const responseText = result.response.text();

    return NextResponse.json({ response: responseText });
  } catch (error: any) {
    console.error("Chat API Error:", error.message || error);
    return NextResponse.json(
      { error: `An internal api error occurred while chatting: ${error.message || "Please try again."}` },
      { status: 500 }
    );
  }
}
