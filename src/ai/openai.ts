import { AIProvider } from "./provider";

export class OpenAIProvider implements AIProvider {
    constructor(
        private readonly apiKey: string
    ) {}

    async generateCommitMessage(): Promise<string> {
        throw new Error(
            "OpenAI provider is not implemented yet."
        );
    }
}