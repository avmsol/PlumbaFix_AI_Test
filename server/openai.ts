import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface PlumbingAnalysisResult {
  issueTitle: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  confidence: "low" | "medium" | "high";
  parts: Array<{
    name: string;
    quantity: number;
    description: string;
    specifications?: string[];
  }>;
  tools: Array<{
    name: string;
    usageTip: string;
  }>;
  repairSteps: string[];
}

export async function analyzePlumbingImage(base64Image: string): Promise<PlumbingAnalysisResult> {
  try {
    const imageData = base64Image.includes("base64,") 
      ? base64Image 
      : `data:image/jpeg;base64,${base64Image}`;

    const prompt = `You are an expert plumbing diagnostic assistant. Analyze this image of a plumbing issue and provide a detailed diagnosis.

Your response MUST be valid JSON in exactly this format:
{
  "issueTitle": "Brief descriptive title of the issue (e.g., 'Leaking P-Trap Connection')",
  "description": "Detailed 2-3 sentence explanation of the problem, its likely cause, and repair approach",
  "severity": "low|medium|high|critical",
  "confidence": "low|medium|high",
  "parts": [
    {
      "name": "Specific part name (e.g., '1-1/2 inch PVC P-Trap')",
      "quantity": 1,
      "description": "Brief description of the part and why it's needed",
      "specifications": ["Optional array of specific specs like 'Schedule 40 PVC', 'ABS approved']"
    }
  ],
  "tools": [
    {
      "name": "Tool name (e.g., 'Adjustable Wrench')",
      "usageTip": "How to use this tool for this specific repair"
    }
  ],
  "repairSteps": [
    "Turn off the water supply at the shutoff valve beneath the sink or at the main line",
    "Place a bucket under the P-trap to catch any remaining water",
    "Use channel-lock pliers to loosen the slip nuts connecting the P-trap to the drain pipes",
    "Remove the old P-trap and clean the connection points of any debris or old putty",
    "Apply PTFE tape to the threads of the new connections if using threaded fittings",
    "Install the new P-trap, ensuring proper alignment with the drain and tailpiece",
    "Hand-tighten the slip nuts, then use pliers to snug them an additional 1/4 turn",
    "Turn the water back on and check for leaks while running water for 2-3 minutes"
  ]
}

Guidelines:
- Be specific with part names, sizes, and materials
- Include 2-5 parts typically needed for the repair
- Include 3-6 common tools needed
- **CRITICAL: You MUST provide exactly 5-8 clear, sequential repair steps** - This field is required and cannot be empty
- Each repair step should be a complete sentence describing one actionable task
- Include safety considerations in the steps (turn off water, use protective gear, etc.)
- Steps should be in logical order from preparation to completion
- Severity: critical=immediate danger/flooding, high=major leak/damage, medium=functional issue, low=preventive/cosmetic
- Confidence: high=clearly visible issue, medium=likely diagnosis, low=hard to see details
- If the image doesn't show a plumbing issue, still provide helpful analysis of what you can see

Respond ONLY with the JSON object, no additional text.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt,
            },
            {
              type: "image_url",
              image_url: {
                url: imageData,
              },
            },
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 8192,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No response from AI");
    }

    console.log("OpenAI raw response:", content);
    const result = JSON.parse(content) as PlumbingAnalysisResult;
    console.log("Parsed result repairSteps:", result.repairSteps);

    // Validate and ensure required fields exist
    if (!result.issueTitle || !result.description) {
      throw new Error("Invalid response format from AI");
    }

    // Ensure arrays exist
    result.parts = result.parts || [];
    result.tools = result.tools || [];
    result.repairSteps = result.repairSteps || [];

    // Set defaults for missing fields
    result.severity = result.severity || "medium";
    result.confidence = result.confidence || "medium";

    return result;
  } catch (error) {
    console.error("OpenAI analysis error:", error);
    throw new Error(
      error instanceof Error 
        ? `AI analysis failed: ${error.message}` 
        : "Failed to analyze image"
    );
  }
}
