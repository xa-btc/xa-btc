# Maintaining XA
Open the sibling XA-preview.html in a browser. It embeds both themes and follows your system preference. GitHub supplies its own typography, mobile spacing and image caching. Animation is optional and may be suppressed.

## Local use
Run from this directory with Node.js 24 and PowerShell 7. No package installation is needed.

```powershell
node scripts/render.mjs --preview
pwsh -File scripts/check.ps1
```

To refresh first run `node scripts/fetch.mjs`. Wait for success before rendering. Public access works without credentials when quota allows. If rate limited, wait for reset or use a read-only public access token in PROFILE_TOKEN for the fetch process only. Never save it here. A request failure or unexpected contribution markup stops the refresh and leaves the last complete published profile in place. The calendar uses GitHub’s public HTML and may need parser changes if GitHub changes its format.

## Editing
Edit config/profile.json and rerender. Each featured entry holds the exact repo name, display name, one-line summary and 22-unit SVG icon path. Array order sets card order. Keep descriptions under 44 characters. Only discovered public projects appear. Exclude removes names from repository totals, languages, recent pushes and cards. The profile repo itself is excluded by default. New public repos automatically enter totals. Add them to featured for a card. Toggle each section with true or false. Use HTTPS links. Theme arrays in config/theme.json hold background, surface, border, text, secondary text and accent respectively. Palette supplies six chart colors. Generated files are overwritten.

## Data
generated/public.json is the last public snapshot. Totals cover owned public repositories including forks and archives except exclusions. Downloads count GitHub installer and distribution packages across all published releases including prereleases. Repeat downloads and automatic updates count. Source, documentation, checksums and signatures are excluded. Set repository-specific filename allowlists in config/packages.json with case-insensitive regular expressions. Unlisted repositories use the default installer and packaged archive rules in scripts/packages.mjs. Cards show the newest stable release by publication date when available. Languages sum GitHub language bytes. Recent dates are repository pushes in UTC. The calendar shows GitHub’s public account-wide contribution levels and tooltip counts, independent of exclusions. Anonymous counts may be included according to profile settings. No private repo names are fetched.

## Publish later
When ready, create an empty public repository named xa-btc under xa-btc. Publish the contents of this folder at its root, including .github. Leave the preview outside. The default branch README appears on the profile. Enable Actions and allow the workflow to write contents on that branch. Run Refresh XA profile manually from Actions to test. It also runs at minute 17 every six hours UTC. Only changed output is committed. Check the workflow log for quota, branch protection or API errors. Disable the workflow to freeze the snapshot.

