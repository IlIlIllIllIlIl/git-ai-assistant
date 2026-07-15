import * as vscode from "vscode";

import { getRepository, getStagedDiff } from "./git";
import { buildPrompt } from "./prompt";
import { saveApiKey } from "./secret";
import { getApiKey } from "./secret";
import { generateCommitMessage } from "./ai";
import { GeminiProvider } from "./ai/gemini";
import { sanitizeCommitMessage } from "./sanitize";
import { preprocessDiff } from "./diff";

export function activate(context: vscode.ExtensionContext) {
	console.log('Congratulations, your extension "git-ai-commit" is now active!');

	// Generate Commit
	const disposable = vscode.commands.registerCommand(
		"git-ai-commit.generateCommit",
		async () => {
			await vscode.window.withProgress(
				{
					location: vscode.ProgressLocation.Notification,
					title: "Generating commit message...",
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

						const prompt = buildPrompt(processedDiff);

						const apiKey = await getApiKey(context);

						if (!apiKey) {
							vscode.window.showErrorMessage(
								"Gemini API Key is not set."
							);
							return;
						}

						progress.report({
							message: "Generating commit message..."
						});

						const provider = new GeminiProvider(apiKey);

						const rawMessage =
							await provider.generateCommitMessage(prompt);

						progress.report({
							message: "Updating Source Control..."
						});

						const message =
							sanitizeCommitMessage(rawMessage);

						repository.inputBox.value = message;

						vscode.window.showInformationMessage(
							"Commit message generated."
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

	// Set OpenAI API Key
	const setApiKeyDisposable = vscode.commands.registerCommand(
		"git-ai-commit.setApiKey",
		async () => {
			const apiKey = await vscode.window.showInputBox({
				title: "OpenAI API Key",
				prompt: "Enter your OpenAI API Key",
				password: true,
				ignoreFocusOut: true,
			});

			if (!apiKey) {
				return;
			}

			await saveApiKey(context, apiKey);

			vscode.window.showInformationMessage(
				"API Key saved."
			);
		}
	);

	context.subscriptions.push(
		disposable,
		setApiKeyDisposable
	);
}

export function deactivate() { }