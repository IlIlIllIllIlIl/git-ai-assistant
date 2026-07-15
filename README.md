# AI Commit

AI Commit is a Visual Studio Code extension that generates Git commit messages and Pull Request descriptions using AI.

## Features

* Generate Conventional Commit messages
* Generate Pull Request descriptions
* Support for multiple AI providers:

  * Gemini
  * OpenAI
  * Ollama (coming soon)
* Custom prompt support
* Runtime prompt instructions
* Automatic retry for temporary API failures

## Requirements

You need an API key for the selected AI provider.

## Extension Settings

* `aiCommit.provider`
* `aiCommit.customPrompt`
* `aiCommit.askAdditionalInstructions`

## Usage

1. Stage your changes.
2. Open the Command Palette.
3. Run **AI: Generate Commit Message** or **AI: Generate PR Description**.

## License

MIT