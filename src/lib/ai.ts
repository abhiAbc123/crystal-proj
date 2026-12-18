export class AiNotConfiguredError extends Error {
  constructor() {
    super(
      "No free AI API key is configured. Add GEMINI_API_KEY (Google AI Studio) or GROQ_API_KEY (Groq) to .env.local or enter one in the banner."
    );
    this.name = "AiNotConfiguredError";
  }
}

export interface ClientAiOverride {
  provider: "gemini" | "groq";
  apiKey: string;
}

function getServerGeminiKey(): string | undefined {
  const raw =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  const trimmed = raw?.trim();
  return trimmed || undefined;
}

export function getAiConfigStatus(): {
  configured: boolean;
  provider: string | null;
  model: string | null;
} {
  if (getServerGeminiKey()) {
    return {
      configured: true,
      provider: "Google Gemini",
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    };
  }
  if (process.env.GROQ_API_KEY) {
    return {
      configured: true,
      provider: "Groq",
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    };
  }
  return {
    configured: false,
    provider: null,
    model: null,
  };
}

function extractJsonObject<T>(raw: string): T {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  return JSON.parse(cleaned) as T;
}

export async function generateStructuredJson<T>(params: {
  systemInstruction: string;
  userPrompt: string;
  temperature?: number;
  override?: ClientAiOverride;
}): Promise<{ data: T; provider: string; model: string }> {
  const serverGemini = getServerGeminiKey();
  const serverGroq = process.env.GROQ_API_KEY?.trim() || undefined;

  const geminiKey =
    serverGemini ||
    (params.override?.provider === "gemini"
      ? params.override.apiKey.trim()
      : "");
  const groqKey =
    serverGroq ||
    (params.override?.provider === "groq"
      ? params.override.apiKey.trim()
      : "");

  if (geminiKey) {
    const primaryModel =
      process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
    const candidateModels = Array.from(
      new Set([primaryModel, "gemini-2.5-flash", "gemini-2.5-flash-lite"])
    );

    let lastStatus = 500;
    let lastErrorText = "Gemini request failed.";

    for (const model of candidateModels) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(geminiKey)}`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: params.systemInstruction }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: params.userPrompt }],
            },
          ],
          generationConfig: {
            temperature: params.temperature ?? 0.3,
            responseMimeType: "application/json",
          },
        }),
      });

      if (!res.ok) {
        lastStatus = res.status;
        lastErrorText = await res.text();
        // Retry with fallback Gemini models only on transient capacity or missing-model errors.
        if (res.status === 404 || res.status === 429 || res.status === 503) {
          continue;
        }
        throw new Error(`Gemini API error (${res.status}): ${lastErrorText}`);
      }

      const json = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };

      const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        lastErrorText = "Gemini API returned an empty response.";
        continue;
      }

      return {
        data: extractJsonObject<T>(text),
        provider: "Google Gemini",
        model,
      };
    }

    throw new Error(`Gemini API error (${lastStatus}): ${lastErrorText}`);
  }

  if (groqKey) {
    const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: params.temperature ?? 0.3,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: params.systemInstruction },
          { role: "user", content: params.userPrompt },
        ],
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Groq API error (${res.status}): ${errorText}`);
    }

    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const text = json.choices?.[0]?.message?.content;
    if (!text) {
      throw new Error("Groq API returned an empty response.");
    }

    return {
      data: extractJsonObject<T>(text),
      provider: "Groq",
      model,
    };
  }

  throw new AiNotConfiguredError();
}
