# Avystrix website: prototype 1

Hero with particle wave, letter portal through the "o" in "beyond", still image fallback,
reduced motion support and Calm mode.

## Run on your computer
Needs Node.js 20.9 or newer (check with `node -v`) and about 1 GB of free disk space.

    npm install
    npm run dev

Open http://localhost:3000/?debug=1
The label at the bottom left shows the mode, the reason for it and the frame rate.

## Check speed (use this, not `npm run dev`)

`npm run build` creates the static site in the `out` folder. Serve that folder:

    npm run build
    npx serve out

## Test on your phone
Use a trusted Wi-Fi network, with the phone and computer on the same one.

    npm run build
    npx serve out -l 3000

Run `ipconfig` and find the IPv4 Address of your Wi-Fi adapter. On the phone open:

- http://YOUR-IP:3000/?debug=1            what a phone visitor gets
- http://YOUR-IP:3000/?mode=full&debug=1  40,000 dots, to test speed

Press Ctrl+C to stop the server. If a firewall blocks the phone on a company computer,
do not change company security settings. Use a personal computer.

## Modes

| URL | Result |
| --- | --- |
| (none) | Chosen automatically. Capable computers and phones start with particles |
| ?mode=full | Particles, with no automatic downgrade |
| ?mode=lite | Still hero, tap ripple, portal |
| ?mode=still | Still images, no portal zoom |

Desktop uses 90,000 dots and touch devices use 40,000. In automatic Full mode, a frame
rate below 45 for about 2 seconds switches to Lite. Some battery saver settings limit
the frame rate, which also leads to Lite.

On touch screens: tap for a ripple, drag sideways to push the dots, swipe up or down to scroll.

Reduced motion and Calm mode always win, even over ?mode=full.
On Windows, turning off Settings > Accessibility > Visual effects > Animation effects
turns on reduced motion, so you will see Still mode.

## Contact form (mock mode)

The form currently only pretends to send. Nothing leaves the browser, and the page says so.
Do not use it to collect real enquiries.

To send real email later: run `server/contact.ts` behind a small server endpoint, then
build with `NEXT_PUBLIC_CONTACT_ENDPOINT` set. The site uses `output: "export"`, so the
server part has to run separately from these static files.

Server environment variables. Set them in your host's settings, never in the code:

| Name | Value |
| --- | --- |
| RESEND_API_KEY | A Resend key with sending access only |
| CONTACT_TO_EMAIL | The inbox that receives enquiries |
| CONTACT_FROM_EMAIL | A sender on a domain verified in Resend |
| SITE_ORIGIN | https://avystrix.com (exactly the address visitors use) |

Build setting: `NEXT_PUBLIC_CONTACT_ENDPOINT` is the address of the endpoint, such as
`/api/contact`. Everything starting with NEXT_PUBLIC_ is visible to visitors, so never
put a key in it. Add rate limiting on your host before launch.

## Where to change things

| What | File |
| --- | --- |
| Text and page structure | components/Experience.tsx |
| Colors and layout | app/globals.css |
| Spring, push strength, ripple | lib/wave.ts (the `physics` shader) |
| Number of dots | components/Experience.tsx (`side`: 300 = 90,000) |
| When Full, Lite or Still is used | lib/mode.ts |
| Touch gestures | lib/wave.ts (`onDown`, `onMove`) |
| Form fields | components/ContactForm.tsx, lib/contact-fields.ts |
| Image cropping | lib/art.ts |

## Differences from the design doc
- Plain three.js instead of React Three Fiber, to keep the code smaller.
- Dots cover only the parts that differ from the plain sky and sea.

## Not in this build
Services, jelly cards, real email sending, gravity scene and voyage.
The contact form is a mock until email is connected. The page is set to noindex, and
the social preview image is prepared but not yet linked. Change both before launch.
