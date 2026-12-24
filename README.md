# Cuebook

A Windows companion for learning how to describe music in Suno. Browse techniques, hear arrangement changes, and assemble a prompt from the ideas you want to try.

[Download Cuebook for Windows x64](https://github.com/JohnathonCurrie/Cuebook/releases/latest/download/Cuebook.exe)

Run Cuebook.exe to install for your Windows account. Open Cuebook from Start on subsequent launches. Microsoft Edge WebView2 Runtime is required. The launcher checks GitHub when it opens and every four hours. Select **Update Available** or open **Settings** and choose **Install & restart**. The download is checked against the release asset's SHA-256 digest and version before the previous executable is replaced.

## First song

1. In Techniques, play the chapters of **On the Dial**. Compare the sax fill with the solo. Click the wording to copy it or use **+** to add it to the current draft. Ctrl+K opens search.
2. In Prompt builder, describe the genre and feeling. Set the overall sound in Styles and place local production cues in Lyrics. Copy each field into Suno. Timing and delivery vary by model and take.
3. Open a technique's **How to use** panel after listening. Record the result with **Worked well** or **Missed the mark**. Adjust the context and wording before saving.
4. **My taste** keeps listening notes, preferred cues and things to avoid. General preferences match any draft. Shared genre or mood words add weight. Positive votes suggest wording and negative totals flag it if present. Related starter ideas come from a built-in vocabulary.

## Comparing instrumental takes

Search **Evolving instrumentation**, open **Full prompt & tips** and choose **Start a new draft**. The draft starts with empty Lyrics and a set of suggested Suno controls in **Settings & listening notes**. Apply the controls in Suno manually. Use **Duplicate** to keep the original while changing a single prompt phrase or slider value for the next take.

The Styles counter tracks a 1,000-character limit. Longer drafts are preserved and show how many characters to trim before copying. **Exclude styles** has its own clipboard button. **Saved lists** includes local lists and incoming proposals. Adding a list merges comma-separated entries and removes duplicates. Using a proposal leaves it available for review in **My taste**.

## Optional Codex handoff

Copy a local chat deep link with Ctrl+Alt+L in the desktop app and save it in Cuebook Settings. **Analyze in chat** prepares a message for you to paste alongside your reference. **Discuss in chat** includes your draft for review. Attach your own reference in chat. Cuebook does not transmit the audio, notes or drafts to a server.

The data directory is %LOCALAPPDATA%\Cuebook\Data. Open it from Settings to back it up. Keep private data out of the source checkout. Local Codex sessions with access to this directory can append suggestions to suggestions.json. Each item in the JSON array uses a unique alphanumeric or hyphenated uid, string fields track, note, context, field (styles, lyrics or exclude), cue, and a boolean avoid. Use field exclude with avoid set to false to recommend an exclusion list. Review proposals in My taste before they affect recommendations. The app saves preferences, drafts, window position and taste locally and keeps the previous save as a .bak.

## Development

Use a Windows x64 machine with the .NET 10 SDK and WebView2. Run the following from the repository root.

```powershell
dotnet run --project app -- --dev --test
dotnet publish app -c Release -o dist
```

The debug smoke test runs in an isolated temporary profile and produces screenshots and a result log under tests. It exercises the clipboard with a multiline example and restores prior plain text. The release is the single dist/Cuebook.exe file. Increment Version in app/Cuebook.csproj and publish a matching vMAJOR.MINOR.PATCH GitHub Release for the launcher to discover.

The original listening example uses programmed sampled instruments. The app bundles DM Sans and Lucide icons. License texts are in app/web and available under Settings. The assets are already checked in. 

