## Inspiration
Ahmed is a veterinary student from Menoufia. In his village, the gap between "the animal looks off" and "the vet arrives" is often two or three days, and that gap is where treatable cases become emergencies. The second gap is quieter: milk sold before a drug's withdrawal period ends. It gets rejected at the collection point, or worse, it does not.

## What it does
HerdCheck is an offline-first web app in Arabic for small livestock holders.

- **Symptom triage.** 26 symptoms in plain Arabic, grouped by body system. The app returns one of three actions — call the vet now, see a vet within 24–48 hours, or monitor — plus first-aid steps that are safe without drugs, and up to three possible conditions explicitly labelled as possibilities, not a diagnosis.
- **Withdrawal calculator.** The farmer enters the withdrawal days printed on the drug's leaflet; the app computes the first safe date for milk and meat and tells them whether today is still inside the window.
- **Case log.** Stored on the device. Nothing leaves the phone.

## How we built it
Vanilla HTML/CSS/JS, no framework, no build step. The triage engine is a scoring rule set over a JSON table (`data/triage.json`) that a vet can edit without touching code. A service worker caches every asset on first load so the app works in airplane mode — which matters when the nearest signal is a walk away. The UI is RTL-native, dark by default (battery and night use), with 44px+ tap targets.

## Challenges
The hard part was not the code, it was deciding what the app must refuse to do. It ships no drug dosages and no withdrawal numbers of its own: both would be confident-sounding guesses with real consequences. The withdrawal calculator therefore takes the number from the manufacturer's leaflet and does only the arithmetic. The triage output is worded as an action and a possibility, never as a diagnosis.

## Accomplishments
- A complete, installable PWA that runs with zero backend and zero cost to the farmer.
- A rule table separated from the engine, so a veterinarian can correct the medical content without a developer.
- Honest failure modes: the app escalates to a human instead of pretending to know.

## What we learned
Veterinary decision support fails on trust, not on features. A tool that says "call the vet now" in the right moment is worth more than one that tries to answer everything.

## What's next
Photo-based lesion check, an Arabic voice mode for low-literacy users, and a reviewed symptom table signed off by a licensed vet before any wider release.

## Built with
html, css, javascript, pwa, service-worker, offline-first
