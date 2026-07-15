import { retry } from "../utils/retry";
import { AIProvider } from "./provider";

export class GeminiProvider implements AIProvider {
    constructor(private readonly apiKey: string) {}

    async generateCommitMessage(prompt: string): Promise<string> {
        return retry(async () => {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${this.apiKey}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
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
                    }),
                }
            );

            if (!response.ok) {
                const error = await response.text();
                throw new Error(error);
            }

            const json = await response.json() as GeminiResponse;

            return (
                json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ??
                ""
            );
        });
    }
}

interface GeminiResponse {
    candidates?: {
        content?: {
            parts?: {
                text?: string;
            }[];
        };
    }[];
}