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

    npm run build
    npm run start

## Test on your phone
Use a trusted Wi-Fi network, with the phone and computer on the same one.

    npm run build
    npm run phone

Run `ipconfig` and find the IPv4 Address of your Wi-Fi adapter. On the phone open:

- http://YOUR-IP:3000/?debug=1            what a phone visitor gets (Lite)
- http://YOUR-IP:3000/?mode=full&debug=1  40,000 dots, to test speed

Press Ctrl+C to stop the server. If a firewall blocks the phone on a company computer,
do not change company security settings. Use a personal computer.

## Modes

| URL | Result |
| --- | --- |
| (none) | Chosen automatically |
| ?mode=full | Particles, with no automatic downgrade |
| ?mode=lite | Still hero, tap ripple, portal |
| ?mode=still | Still images, no portal zoom |

Reduced motion and Calm mode always win, even over ?mode=full.
On Windows, turning off Settings > Accessibility > Visual effects > Animation effects
turns on reduced motion, so you will see Still mode.

## Where to change things

| What | File |
| --- | --- |
| Text and page structure | components/Experience.tsx |
| Colors and layout | app/globals.css |
| Spring, push strength, ripple | lib/wave.ts (the `physics` shader) |
| Number of dots | components/Experience.tsx (`side`: 300 = 90,000) |
| When Full, Lite or Still is used | lib/mode.ts |
| Image cropping | lib/art.ts |

## Differences from the design doc
- Plain three.js instead of React Three Fiber, to keep the code smaller.
- Dots cover only the parts that differ from the plain sky and sea.

## Not in this build
Services, jelly cards, contact form, gravity scene and voyage.
"Start a project" goes to a placeholder. The page is set to noindex, and
the social preview image is prepared but not yet linked. Change both before launch.
