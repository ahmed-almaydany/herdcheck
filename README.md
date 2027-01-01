# رفيق الحقل — HerdCheck

Offline-first triage aid for small livestock holders. Built for the Nile Delta: cheap Android phones, patchy internet, Arabic-first UI.

## The problem
Smallholders in Egypt often wait days before calling a vet, because the vet may be far and a visit costs money. By the time help arrives, a treatable case (bloat, mastitis, heat stress, foot rot) has become an emergency. Separately, milk and meat are frequently sold before a drug's withdrawal period has passed, which is a public-health problem and a real income risk for the farmer when milk is rejected at the collection point.

## What it does
1. **Symptom triage** — 26 plain-Arabic symptoms grouped by body system. The app returns one of three actions (call the vet now / see a vet within 24–48h / monitor), first-aid steps that are safe to do without drugs, and up to three *possible* conditions labelled as possibilities, never as a diagnosis.
2. **Withdrawal-period calculator** — the farmer enters the withdrawal days printed on the drug's own leaflet; the app computes the first safe date for milk and meat and warns if today is still inside the window. It deliberately ships no drug numbers of its own: guessing a withdrawal period is exactly the kind of error that gets milk rejected or a residue into the food chain.
3. **Case log** — cases are stored on the device (localStorage) and never leave it.

## Why it is built this way
- **No backend, no account, no tracking.** Everything is static files. It works with the phone in airplane mode after the first load.
- **No dosage advice.** The app never tells a farmer to inject anything. That decision belongs to a vet.
- **Arabic first, RTL native**, 13px+ type, big tap targets for use in sunlight with rough hands.
- **Service worker** caches the whole app on first visit.

## Run it
```bash
python3 -m http.server 8000
# open http://localhost:8000
```
Deploy: any static host (GitHub Pages, Netlify, Cloudflare Pages). No build step.

## Structure
```
index.html            shell, three views
app.js                triage engine, withdrawal math, case log
styles.css            RTL dark theme
data/triage.json      symptoms, conditions, first-aid text (editable by a vet)
sw.js                 offline cache
manifest.webmanifest  installable PWA
```

## Limitations and next steps
- The symptom/condition table is a first pass and needs review by a licensed veterinarian before any real-world use.
- No photos, no audio. A photo-based lesion check and an Arabic voice mode for low-literacy users are the obvious next features.
- Not a substitute for a vet. The disclaimer is on screen at all times.

## License
MIT
