// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below

//console.log("🔥 Extension activated");
import * as vscode from 'vscode';

import { exec } from "child_process";
import { promisify } from "util";

import { getRepository, getStagedDiff } from "./git";
import { buildPrompt } from "./prompt";

const execAsync = promisify(exec);

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "git-ai-commit" is now active!');

	// The command has been defined in the package.json file
	// Now provide the implementation of the command with registerCommand
	// The commandId parameter must match the command field in package.json
	const disposable = vscode.commands.registerCommand(
		'git-ai-commit.generateCommit',
		async () => {
			try {
				const repository = await getRepository();
				const diff = await getStagedDiff(repository);
				const prompt = buildPrompt(diff);

				console.log(prompt);

				if (!diff.trim()) {
					vscode.window.showInformationMessage(
						"No staged changes."
					);
					return;
				}

				vscode.window.showInformationMessage(
					`Diff length: ${diff.length} characters`
				);

				console.log(diff);

			} catch (error) {
				vscode.window.showErrorMessage(
					error instanceof Error
						? error.message
						: "Unknown error"
				);
			}
		}
	);

	context.subscriptions.push(disposable);
}

// This method is called when your extension is deactivated
export function deactivate() { }
