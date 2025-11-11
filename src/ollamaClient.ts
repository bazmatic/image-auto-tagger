import dotenv from "dotenv";
import { readFileSync } from "fs";

dotenv.config();

interface GenerateRequest {
  model: string;
  prompt: string;
  images?: string[];
  system?: string;
  stream?: boolean;
  options?: {
    num_predict?: number;
  };
}

interface GenerateResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
  done_reason?: string;
}

export class OllamaClient {
  private readonly host: string;
  private readonly apiKey: string | undefined;

  constructor() {
    // Default to localhost, but support cloud via environment variable
    this.host = process.env.OLLAMA_HOST || "http://localhost:11434";
    this.apiKey = process.env.OLLAMA_API_KEY;
  }

  /**
   * Encode an image file to base64
   */
  private encodeImage(imagePath: string): string {
    const imageBuffer = readFileSync(imagePath);
    return imageBuffer.toString("base64");
  }

  /**
   * Generate a description for an image
   */
  async generateImageDescription(
    imagePath: string,
    preferredLength: number,
    avoidTerms: string[]
  ): Promise<string> {
    const base64Image = this.encodeImage(imagePath);

    const avoidInstruction =
      avoidTerms.length > 0
        ? `Avoid mentioning the following: ${avoidTerms.join(", ")}.`
        : "";

    const requestBody: GenerateRequest = {
      model: process.env.OLLAMA_MODEL || "llama3.2-vision",
      prompt:
        `Provide a complete description of this image in approximately ${preferredLength} characters. Be concise and accurate. Ensure the description is complete and not cut off. ${avoidInstruction}`.trim(),
      images: [base64Image],
      stream: false,
    };

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (this.apiKey) {
      headers["Authorization"] = `Bearer ${this.apiKey}`;
    }

    try {
      const response = await fetch(`${this.host}/api/generate`, {
        method: "POST",
        headers,
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Ollama API error: ${response.status} ${response.statusText} - ${errorText}`
        );
      }

      const payload = (await response.json()) as Partial<GenerateResponse>;

      if (typeof payload.response !== "string") {
        throw new Error("Ollama response missing description text");
      }

      if (!payload.done) {
        throw new Error("Ollama response incomplete");
      }

      const data: GenerateResponse = {
        model: payload.model ?? requestBody.model,
        created_at: payload.created_at ?? new Date().toISOString(),
        response: payload.response,
        done: payload.done,
        done_reason: payload.done_reason,
      };

      // Warn if response was truncated
      if (data.done_reason === "length") {
        console.warn(
          `  ⚠️  Warning: Description may be truncated due to length limit`
        );
      }

      return data.response.trim();
    } catch (error) {
      if (error instanceof TypeError && error.message.includes("fetch")) {
        const originalError = error.cause || error;
        throw new Error(
          `Network error connecting to Ollama: ${
            originalError instanceof Error
              ? originalError.message
              : String(originalError)
          }`
        );
      }
      if (error instanceof Error) {
        throw new Error(
          `Failed to generate image description: ${error.message}`
        );
      }
      throw error;
    }
  }
}
