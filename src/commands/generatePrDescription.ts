import * as vscode from "vscode";

import { createProvider } from "../ai/factory";
import { getCustomPrompt, getProvider } from "../config";
import { preprocessDiff } from "../diff";
import { getRepository, getStagedDiff } from "../git";
import { buildPrPrompt } from "../prPrompt";
import { getApiKey } from "../secret";

export function registerGeneratePrDescriptionCommand(
    context: vscode.ExtensionContext
): vscode.Disposable {
    return vscode.commands.registerCommand(
        "git-ai-commit.generatePrDescription",
        async () => {
            await vscode.window.withProgress(
                {
                    location: vscode.ProgressLocation.Notification,
                    title: "Generating PR description...",
                    cancellable: false,
                },
                async (progress) => {
                    try {
                        progress.report({
                            message: "Reading staged changes..."
                        });

                        const repository = await getRepository();

                        const diff = await getStagedDiff(repository);

                        if (!diff.trim()) {
                            vscode.window.showInformationMessage(
                                "No staged changes."
                            );
                            return;
                        }

                        progress.report({
                            message: "Building prompt..."
                        });

                        const processedDiff = preprocessDiff(diff);

                        const customPrompt = getCustomPrompt();

                        const prompt = buildPrPrompt(
                            processedDiff,
                            customPrompt
                        );

                        const providerName = getProvider();

                        let apiKey = "";

                        if (providerName !== "ollama") {
                            apiKey = await getApiKey(
                                context,
                                providerName
                            ) ?? "";

                            if (!apiKey) {
                                vscode.window.showErrorMessage(
                                    `API Key for ${providerName} is not set.`
                                );
                                return;
                            }
                        }

                        progress.report({
                            message: "Generating PR description..."
                        });

                        const provider = createProvider(
                            providerName,
                            apiKey
                        );

                        const result =
                            await provider.generateCommitMessage(prompt);

                        progress.report({
                            message: "Copying to clipboard..."
                        });

                        await vscode.env.clipboard.writeText(result);

                        vscode.window.showInformationMessage(
                            "PR description copied to clipboard."
                        );
                    } catch (error) {
                        vscode.window.showErrorMessage(
                            error instanceof Error
                                ? error.message
                                : "Unknown error"
                        );
                    }
                }
            );
        }
    );
}