import * as vscode from "vscode";

import { registerGenerateCommitCommand } from "./commands/generateCommit";
import { registerSetApiKeyCommand } from "./commands/setApiKey";

export function activate(context: vscode.ExtensionContext) {
    console.log('git-ai-commit is now active!');

    context.subscriptions.push(
        registerGenerateCommitCommand(context),
        registerSetApiKeyCommand(context)
    );
}

export function deactivate() {}