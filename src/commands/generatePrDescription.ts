import * as vscode from "vscode";

import { createProvider } from "../ai/factory";
import {
    getPrCustomPrompt,
    getProvider,
    shouldAskAdditionalInstructions,
} from "../config";
import { preprocessDiff } from "../diff";
import {
    getRepository,
    getBranchDiff,
    getBranches,
    getCurrentBranch,
} from "../git";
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
                        const repository = await getRepository();

                        const branches = await getBranches(repository);

                        const currentBranch =
                            await getCurrentBranch(repository);

                        const baseBranch =
                            await vscode.window.showQuickPick(
                                branches.filter(
                                    branch => branch !== currentBranch
                                ),
                                {
                                    placeHolder:
                                        "Select the base branch",
                                }
                            );

                        if (!baseBranch) {
                            return;
                        }

                        progress.report({
                            message: "Reading branch changes...",
                        });

                        const diff = await getBranchDiff(
                            repository,
                            baseBranch
                        );

                        if (!diff.trim()) {
                            vscode.window.showInformationMessage(
                                "No changes between the selected base branch and the current branch."
                            );
                            return;
                        }

                        progress.report({
                            message: "Building prompt...",
                        });

                        const processedDiff =
                            preprocessDiff(diff);

                        const customPrompt =
                            getPrCustomPrompt();

                        let runtimePrompt = "";

                        if (
                            shouldAskAdditionalInstructions()
                        ) {
                            runtimePrompt =
                                (await vscode.window.showInputBox(
                                    {
                                        title:
                                            "Additional Instructions",
                                        prompt:
                                            "Optional instructions for this generation only.",
                                        placeHolder:
                                            "e.g. Write in Korean, Mention breaking changes...",
                                        ignoreFocusOut:
                                            true,
                                    }
                                )) ?? "";
                        }

                        const finalPrompt = [
                            customPrompt,
                            runtimePrompt,
                        ]
                            .filter(Boolean)
                            .join("\n");

                        const prompt = buildPrPrompt(
                            processedDiff,
                            finalPrompt
                        );

                        const providerName =
                            getProvider();

                        let apiKey = "";

                        if (providerName !== "ollama") {
                            apiKey =
                                (await getApiKey(
                                    context,
                                    providerName
                                )) ?? "";

                            if (!apiKey) {
                                vscode.window.showErrorMessage(
                                    `API Key for ${providerName} is not set.`
                                );
                                return;
                            }
                        }

                        progress.report({
                            message:
                                "Generating PR description...",
                        });

                        const provider =
                            createProvider(
                                providerName,
                                apiKey
                            );

                        const result =
                            await provider.generateCommitMessage(
                                prompt
                            );

                        progress.report({
                            message:
                                "Copying to clipboard...",
                        });

                        await vscode.env.clipboard.writeText(
                            result
                        );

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