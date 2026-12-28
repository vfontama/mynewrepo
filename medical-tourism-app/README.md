# Safiri Health

A phone app that helps patients and carers in Africa find a hospital in India, Turkey, China or South Africa, look up flights and a place to stay, and send the plan to a concierge. One Expo (React Native) codebase runs on iPhone, Android and the web. "Safiri" is a working name.

What the app must do, how it works and what is left before launch: [SPEC.md](SPEC.md). Instructions for Claude: [the skill file](../.claude/skills/safiri-health/SKILL.md).

## Change where requests go

Edit `concierge.config.json`:

| Setting | What it does |
| --- | --- |
| `appName` | Name shown in the app. Also change `name` in `app.json`. |
| `web3formsKey` | Key from [web3forms.com](https://web3forms.com). Requests go straight to the inbox the key belongs to. |
| `conciergeEmail` | Used when there is no key, or sending fails: the patient's own email app opens with the request addressed here. |
| `sendEndpoint` | Service that turns a request into an email |
| `allowInAppSettings` | Shows Settings in the app, where a tester can change the key and address on their own phone. Set to `false` before launch. |

This repository is public, so anything in that file is too. A Web3Forms key is meant to be public and hides the address; `conciergeEmail` is readable by anyone, so leave it empty to keep the address private.

Web3Forms is a third party that stores submissions (three years by default, adjustable per form). Before handling real patients' details, point `sendEndpoint` at your own server. It should accept the JSON in `src/email.ts` and answer `{"success": true}`.

## Run it

```
npm install
npm start            # scan the QR code with Expo Go
npm run typecheck
npm run build:web    # writes the hosted version to ../docs
```

## Hospital data

`data/hospitals.json` is bundled into the app. Empty contact fields are hidden, never guessed. Rebuild after changing it.
