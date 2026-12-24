# Safiri Health

A phone app that helps patients and carers in Africa find a hospital in India, Turkey, China or South Africa, look up flights and a place to stay, and send the plan to a concierge. One Expo (React Native) codebase runs on iPhone, Android and the web. "Safiri" is a working name.

## Change the concierge address

Edit `concierge.config.json`:

| Setting | What it does |
| --- | --- |
| `appName` | Name shown in the app. Also change `name` in `app.json`. |
| `conciergeEmail` | Where patient requests are sent: an address, or the code FormSubmit gives you for it |
| `ccEmails` | Extra addresses to copy |
| `sendEndpoint` | Service that turns a request into an email |
| `appUrl` | Address the web version is hosted at |
| `allowInAppSettings` | Shows Settings in the app, where a tester can change the address on their own phone. Set to `false` before launch. |

This repository is public, so anything in that file is too. FormSubmit gives you a random alias to use in place of the address after activation.

FormSubmit emails an activation link the first time an address is used. Requests are delivered only after someone opens it. It is a third party that handles patients' details, so replace it with your own server before a public launch: point `sendEndpoint` at something that accepts the JSON in `src/email.ts` and answers `{"success": true}`.

## Run it

```
npm install
npm start            # scan the QR code with Expo Go
npm run typecheck
npm run build:web    # writes the hosted version to ../docs
```

## Hospital data

`data/hospitals.json` is bundled into the app. Empty contact fields are hidden, never guessed. Rebuild after changing it.
