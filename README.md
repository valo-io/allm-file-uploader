# allm-file-uploader

Recursively uploads files from a folder into an AnythingLLM document folder, then embeds them into a matching workspace.

## Setup

```
npm install
```
```bash
cp config.json.example config.json
```
Edit `config.json`:

- `apiUrl` - AnythingLLM base URL, e.g. `http://localhost:3001`
- `apiKey` - your AnythingLLM API key
- `extensions` - file extensions to upload, e.g. `[".md", ".pdf"]`
- `maxFileSizeMB` - files larger than this are skipped
- `requestsPerSecond` - upload rate limit
- `timeoutMs` - per-request timeout
- `maxRetries` - retry attempts per file on failure
- `retryDelayMs` - base delay between retries
- `markDoneFiles` - if true, renames each uploaded file to `name.ext.done` so reruns skip it
- `doneSuffix` - suffix used for the above

## Run

```
node index.js "C:\path\to\folder"
```

The folder's base name is used as both the AnythingLLM document folder and workspace name.

## Legal

This project is not affiliated with, endorsed by, or sponsored by Mintplex Labs or AnythingLLM. AnythingLLM, the AnythingLLM logo, and all related trademarks are the property of Mintplex Labs or their respective owners. This tool interacts with AnythingLLM's public API for convenience and interoperability purposes only. All rights to AnythingLLM and its associated branding remain with Mintplex Labs.