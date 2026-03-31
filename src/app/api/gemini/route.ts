import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "ระบบไม่พบ Gemini API Key กรุณาลองใหม่อีกครั้ง หรือติดต่อผู้ดูแลระบบ" },
        { status: 500 }
      );
    }

    const { placeName, placeTypes, language } = await request.json();

    if (!placeName) {
      return NextResponse.json(
        { error: "ไม่พบชื่อสถานที่ในการค้นหา" },
        { status: 400 }
      );
    }

    const langStr = language === "EN" ? "English" : "Thai";

    const prompt = `You are an expert travel guide. Analyze the tourist destination '${placeName}' (types: ${placeTypes || 'not specified'}).
Provide an engaging and accurate summary in ${langStr} for a travel website. Return the response in this EXACT JSON structure:

{
  "summary": "...", // A single paragraph (2-3 sentences) summarizing highlights and why to visit.
  "alerts": ["Rule 1", "Rule 2", ...] // Array of strings (Do's & Don'ts).
}

*** Instructions for 'alerts' ***
- Identify key rules/warnings (e.g., dress code, noise, pets, photography rules).
- If there are no special rules, put EXACTLY: "${language === "EN" ? "No special rules found." : "ไม่มีข้อมูลข้อห้ามพิเศษ"}" in the array.

*** VERY IMPORTANT ***
Your response MUST be entirely in ${langStr}. DO NOT use any markdown formatting outside of the JSON.`;

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const result = await model.generateContent(prompt);
    const candidateText = result.response.text();

    if (!candidateText) {
      throw new Error("Invalid response from Gemini API");
    }

    let parsedResponse;
    try {
      parsedResponse = JSON.parse(candidateText);
    } catch (e) {
      console.error("Failed to parse Gemini JSON:", candidateText);
      throw new Error("Failed to parse Gemini JSON");
    }

    return NextResponse.json(parsedResponse);
  } catch (error: any) {
    console.error("Gemini Route Error:", error.message || error);
    return NextResponse.json(
      { error: `เกิดข้อผิดพลาดภายในระบบ: ${error.message || "กรุณาลองใหม่อีกครั้ง"}` },
      { status: 500 }
    );
  }
}
