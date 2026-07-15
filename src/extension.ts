import * as vscode from "vscode";

import { registerGenerateCommitCommand } from "./commands/generateCommit";
import { registerSetApiKeyCommand } from "./commands/setApiKey";
import { registerGeneratePrDescriptionCommand } from "./commands/generatePrDescription";

export function activate(context: vscode.ExtensionContext) {
	console.log("git-ai-commit is now active!");

	context.subscriptions.push(
		registerGenerateCommitCommand(context)
	);

	context.subscriptions.push(
		registerSetApiKeyCommand(
			context,
			"gemini",
			"git-ai-commit.setGeminiApiKey"
		)
	);

	context.subscriptions.push(
		registerSetApiKeyCommand(
			context,
			"openai",
			"git-ai-commit.setOpenAIApiKey"
		)
	);

	context.subscriptions.push(
		registerGeneratePrDescriptionCommand(context)
	);
}

export function deactivate() { }