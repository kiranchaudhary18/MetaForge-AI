import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { websiteName, websiteUrl, pageTitle, metaDescription, keywords } = body;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("Gemini API Error: GEMINI_API_KEY is not set in environment variables.");
      return NextResponse.json({ error: "Gemini API key is not configured" }, { status: 500 });
    }

    const prompt = `You are an expert SEO copywriter. Optimize the following metadata for the website:
Website Name: ${websiteName || "Not specified"}
Website URL: ${websiteUrl || "Not specified"}
Current Title: ${pageTitle || "Not specified"}
Current Description: ${metaDescription || "Not specified"}
Current Keywords: ${keywords || "Not specified"}

Optimization guidelines:
1. pageTitle: MUST be a highly compelling search snippet title between 45 and 58 characters. Focus on key industry terms.
2. metaDescription: MUST be a high-conversion meta description between 120 and 155 characters. Include a call to action.
3. keywords: Provide exactly 5-8 highly relevant, comma-separated keywords.

Return ONLY a raw JSON object. Do not wrap it in markdown code blocks.
Format:
{
  "pageTitle": "Optimized Page Title Here",
  "metaDescription": "Optimized meta description here.",
  "keywords": "keyword1, keyword2, keyword3"
}`;

    const geminiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

    const response = await fetch(geminiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API Error:", errorText);
      return NextResponse.json({ error: "Gemini API request failed" }, { status: response.status });
    }

    const data = await response.json();
    const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textResponse) {
      return NextResponse.json({ error: "No response content from Gemini" }, { status: 500 });
    }

    const cleanJson = textResponse.trim().replace(/^```json\s*/i, "").replace(/```$/, "");
    const parsedData = JSON.parse(cleanJson);

    return NextResponse.json(parsedData);
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    console.error("Generate API Route Error:", error);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
