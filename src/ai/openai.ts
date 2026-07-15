import { retry } from "../utils/retry";
import { AIProvider } from "./provider";

export class OpenAIProvider implements AIProvider {
    constructor(
        private readonly apiKey: string
    ) {}

    async generateCommitMessage(prompt: string): Promise<string> {
        return retry(async () => {
            const response = await fetch(
                "https://api.openai.com/v1/responses",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${this.apiKey}`,
                    },
                    body: JSON.stringify({
                        model: "gpt-5.5",
                        input: prompt,
                    }),
                }
            );

            if (!response.ok) {
                const error = await response.text();
                throw new Error(error);
            }

            const json = await response.json() as OpenAIResponse;

            return json.output_text?.trim() ?? "";
        });
    }
}

interface OpenAIResponse {
    output_text?: string;
}