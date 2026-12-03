# Avystrix website: version 1

Home page (particle wave, letter portal, services, case study, process, contact), four
service pages, About, Privacy and a "page not found" page.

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

## Put it on your server

1. Run `npm run build`.
2. Upload everything inside `out` to your web folder, keeping the folders as they are.
   Replace the old files, including the `_next` folder.
3. Open these on the live site and check they load:
   `/`, `/about/`, `/services/run/`, `/privacy/`, `/sitemap.xml`
4. Open a made up address such as `/abc`. To show the site's own "not found" page, your
   web server must be told to use `404.html`. On Nginx that is `error_page 404 /404.html;`.
   On Apache it is `ErrorDocument 404 /404.html`.

`npm run preview` serves the built `out` folder on your computer.

## Search engines

The site is hidden from search engines (`noindex`) by default. When the contact details,
page text and privacy page are final, build with indexing turned on.

PowerShell:

    $env:NEXT_PUBLIC_ALLOW_INDEXING="true"; npm run build

Command Prompt:

    set NEXT_PUBLIC_ALLOW_INDEXING=true&& npm run build

The setting lasts until you close that window. Check that `out/index.html` contains
`content="index, follow"` before uploading.

Page titles, descriptions, the social preview image, `sitemap.xml`, `robots.txt` and
organization data are already included. No analytics tool is installed.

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
| Email and WhatsApp number (shown only when filled in) | `lib/site.ts` |
| Service cards, service pages, questions, process steps | `lib/site.ts` |
| Home sections below the hero | `components/HomeSections.tsx` |
| Hero words and the portal | `components/Experience.tsx` |
| About page | `app/about/page.tsx` |
| Privacy page | `app/privacy/page.tsx` |
| Header and footer | `components/SiteHeader.tsx`, `components/SiteFooter.tsx` |
| Jelly cards and cursor ripple | `components/Effects.tsx` |
| Depth meter labels | `components/DepthMeter.tsx` |
| Colors and layout | `app/globals.css` |
| Logo, tab icon, home-screen icon, link preview image | Generated from the brand files: run `python3 brand/source/web.py` (writes `components/Logo.tsx`, `app/icon.svg`, `app/apple-icon.png`, `public/img/logo.png`, `public/img/social-preview-logo.jpg`) |
| Hero image files and crop | `lib/art.ts`, `public/img` |
| Particle behaviour | `lib/wave.ts` |

## Not in this build

Gravity effect (planned for 1.1), boat voyage (planned for 2), sound,
real email sending and analytics.
