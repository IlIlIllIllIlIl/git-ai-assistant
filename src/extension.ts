// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below

//console.log("🔥 Extension activated");
import * as vscode from 'vscode';

import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

interface GitExtension {
	getAPI(version: 1): GitAPI;
}

interface GitAPI {
	repositories: Repository[];
}

interface Change {
	uri: vscode.Uri;
}

interface Repository {
	rootUri: vscode.Uri;
	state: {
		indexChanges: Change[];
		workingTreeChanges: Change[];
	};
}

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
			const gitExtension =
				vscode.extensions.getExtension<GitExtension>("vscode.git");

			if (!gitExtension) {
				vscode.window.showErrorMessage("Git extension not found.");
				return;
			}

			const git = gitExtension.isActive
				? gitExtension.exports
				: await gitExtension.activate();

			const api = git.getAPI(1);

			if (api.repositories.length === 0) {
				vscode.window.showInformationMessage(
					"No Git repository found."
				);
				return;
			}

			const repository = api.repositories[0];

			try {
				const { stdout } = await execAsync(
					"git diff --cached",
					{
						cwd: repository.rootUri.fsPath
					}
				);

				if (!stdout.trim()) {
					vscode.window.showInformationMessage(
						"No staged changes."
					);
					return;
				}

				vscode.window.showInformationMessage(
					`Diff length: ${stdout.length} characters`
				);

				console.log(stdout);

			} catch (error) {
				vscode.window.showErrorMessage(
					"Failed to read git diff."
				);

				console.error(error);
			}
		}
	);

	context.subscriptions.push(disposable);
}

// This method is called when your extension is deactivated
export function deactivate() { }
