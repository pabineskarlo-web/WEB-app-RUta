# RUTA

RUTA is an offline-friendly road-safety learning guide. When served from
localhost, its AI assistant uses Ollama locally. On Firebase Hosting, it uses
Firebase AI Logic with the Gemini Developer API. Hosted chat sends the user's
messages, relevant RUTA lesson and road-sign content, and learning-progress
context to Google; RUTA does not save chat conversations.

## Deploy the static app with Firebase Hosting

The Firebase Hosting configuration serves the web app and its static assets. It
excludes the Python server, tests, and local configuration files. To use the
hosted assistant, enable Firebase AI Logic with the Gemini Developer API and
configure App Check for the registered RUTA Web app. The current model is
`gemini-3.5-flash-lite`, which Firebase lists as not requiring a billing account;
free usage is still subject to the provider's current quotas and terms. The
Firebase web config is in `firebase-ai-config.js`. Add the production
reCAPTCHA Enterprise site key there after registering it with App Check. Do not
deploy with a debug App Check token, and pause if any setup asks you to enable
billing.

1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Install the Firebase CLI and sign in:

   ```powershell
   npm install -g firebase-tools
   firebase.cmd login
   ```

3. From this project folder, select your Firebase project:

   ```powershell
   firebase.cmd projects:list
   firebase.cmd use --add
   ```

4. Deploy the site:

   ```powershell
   firebase.cmd deploy --only hosting
   ```

## Set up local AI on Windows

1. Install Ollama from the [official Windows download page](https://ollama.com/download/windows).
2. Open PowerShell and download the small Qwen2.5 1.5B model (about 986 MB):

   ```powershell
   ollama pull qwen2.5:1.5b
   ```

   The model is multilingual, but response quality can vary by language. Its
   responses may be less capable than larger cloud models.
3. Confirm the model is installed:

   ```powershell
   ollama list
   ```

   The list should include `qwen2.5:1.5b`. Ollama normally runs in the
   background after installation. If it is not running, open the Ollama
   application from the Windows Start menu.
4. Open another PowerShell window in the folder containing `server.py` and run:

   ```powershell
   python -u server.py
   ```

   Keep this window open and open the **exact URL printed by the server** in
   your browser. If port 8000 is occupied, the server selects a free port and
   prints its URL. Do not use a `file://` URL or VS Code Live Server.
5. Check the printed URL plus `/api/health`. It should show
   `"ollamaAvailable": true` and `"modelInstalled": true`.
6. To test chat, open a second PowerShell window in the project folder and run:

   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File .\test-chat.ps1 -BaseUrl "http://127.0.0.1:8000"
   ```

   Replace the port with the one printed by `server.py`. The test uses the
   local model and does not make a paid API request.

The default model can be changed by setting `OLLAMA_MODEL` in `.env`, or as an
environment variable before starting the server. After changing it, download
that model with `ollama pull <model-name>` and restart `server.py`. The
`.env.example` file shows the default. The local Ollama setup needs no AI
provider API key; remove any old `ANTHROPIC_API_KEY` entry from `.env` because
RUTA no longer uses it.

## Privacy and troubleshooting

On localhost, the Python server sends chat requests only to the local Ollama
service at `127.0.0.1:11434`; downloading the model requires internet access
once, but inference runs locally. On Firebase Hosting, prompts, relevant RUTA
lesson and road-sign content, and the included learning-progress context are
sent to Google through Firebase AI Logic. RUTA
does not persist chat histories. Review Google's current Gemini Developer API
data terms and free-tier quotas before sharing the hosted site. Verify
road-safety and legal information with current official guidance.

If `/api/health` shows `"ollamaAvailable": false`, open or restart the Ollama
application, then refresh the health page. If it shows
`"modelInstalled": false`, run `ollama pull qwen2.5:1.5b`. If either health
field remains false, confirm the Ollama service is listening on its default
address, `http://127.0.0.1:11434`.

The chat endpoint limits each client to 20 requests per minute. Each user
message can contain up to 1,200 characters, and the assistant can use up to 10
previous exchanges (21 messages including the latest user message) for context.
Replies can be up to 1,024 generated tokens; longer replies may take more time
with a local model. RUTA does not save chat conversations. Use the expand
control in the chat header to fill the screen; press Escape to return to the
floating panel.

## Tests

Run the server's standard-library tests with:

```powershell
python -m unittest -v test_server.py
```
