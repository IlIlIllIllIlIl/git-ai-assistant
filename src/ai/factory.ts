import { AIProvider } from "./provider";
import { GeminiProvider } from "./gemini";
import { OpenAIProvider } from "./openai";
import { OllamaProvider } from "./ollama";

export function createProvider(
    provider: string,
    apiKey: string
): AIProvider {
    switch (provider) {
        case "gemini":
            return new GeminiProvider(apiKey);

        case "openai":
            return new OpenAIProvider(apiKey);

        case "ollama":
            return new OllamaProvider();

        default:
            throw new Error(`Unknown provider: ${provider}`);
    }
}