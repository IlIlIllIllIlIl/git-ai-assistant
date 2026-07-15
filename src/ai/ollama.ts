import { AIProvider } from "./provider";

export class OllamaProvider implements AIProvider {
    async generateCommitMessage(): Promise<string> {
        throw new Error(
            "Ollama provider is not implemented yet."
        );
    }
}