import * as vscode from "vscode";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

interface GitExtension {
    getAPI(version: 1): GitAPI;
}

interface GitAPI {
    repositories: Repository[];
}

export interface Change {
    uri: vscode.Uri;
}

export interface Repository {
    rootUri: vscode.Uri;

    inputBox: {
        value: string;
    };

    state: {
        indexChanges: Change[];
        workingTreeChanges: Change[];
    };
}

export async function getRepository(): Promise<Repository> {
    const gitExtension =
        vscode.extensions.getExtension<GitExtension>("vscode.git");

    if (!gitExtension) {
        throw new Error("Git extension not found.");
    }

    const git = gitExtension.isActive
        ? gitExtension.exports
        : await gitExtension.activate();

    const api = git.getAPI(1);

    if (api.repositories.length === 0) {
        throw new Error("No Git repository found.");
    }

    return api.repositories[0];
}

export async function getStagedDiff(
    repository: Repository
): Promise<string> {
    const { stdout } = await execAsync(
        "git diff --cached",
        {
            cwd: repository.rootUri.fsPath,
        }
    );

    return stdout;
}