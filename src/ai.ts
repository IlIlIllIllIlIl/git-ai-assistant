import OpenAI from "openai";

const MODEL = "gpt-5.5";

export async function generateCommitMessage(
    apiKey: string,
    prompt: string
): Promise<string> {
    const client = new OpenAI({
        apiKey,
    });

    const response = await client.responses.create({
        model: MODEL,
        input: prompt,
    });

    return response.output_text.trim();
}