import { NextResponse } from "next/server";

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

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API Error:", errorText);
      return NextResponse.json(
        { error: "เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI กรุณาลองใหม่อีกครั้ง" },
        { status: 500 }
      );
    }

    const data = await response.json();
    const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;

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
  } catch (error) {
    console.error("Gemini Route Error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดภายในระบบ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}
