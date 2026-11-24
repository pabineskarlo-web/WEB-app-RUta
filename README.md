# RUTA

RUTA is an offline-friendly road-safety learning guide. Its optional AI learning
assistant runs locally through Ollama. Chat messages and lesson-progress context
stay on this computer; the app does not require an Anthropic or other cloud API
key, account, or billing.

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
`.env.example` file shows the default. No API key or `.env` file is required;
remove any old `ANTHROPIC_API_KEY` entry from `.env` because RUTA no longer uses it.

## Privacy and troubleshooting

The Python server sends chat requests only to the local Ollama service at
`127.0.0.1:11434`. Downloading a model requires internet access once; after it
is downloaded, chat inference runs locally. No API billing is used. The local
model can be slower or less accurate than a cloud model, so verify road-safety
and legal information with current official guidance.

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
