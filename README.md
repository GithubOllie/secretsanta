# Secret Santa Treasure Hunty


Serve `src` over HTTP or HTTPS (for example, run `python3 -m http.server 8000` inside `src`). No installation or build is needed. Opening files directly may prevent the browser from loading the JSON configuration.

The phone-first page displays **Secret Santa Treasure Hunt** above **Reveal clue** on a Christmas background. Tapping hides the title and button and displays one status line at a time:

- “Identifying Device...” (0–2 seconds).
- “Device found: iPhone” (or another detected device family, 2–4 seconds).
- “Scanning for Photos Folder(s)...”
- “1 Folder Found”
- Fictional photo count rising to exactly 891, followed by a brief pause.
- “Starting Upload”
- “Uploading photos…” with a filling gold progress bar instead of changing percentage text. The full introduction lasts twelve seconds.
- The full bar remains visible with “✅ 891 photos uploaded”. After a two-second pause following the twelve-second introduction, “A Christmas joke - your photos have definitely not been uploaded to a secret location.” and the “Stop Messing About and Just Give Me The Clue” button fade in together over 2.8 seconds below the completed bar. Reduced-motion settings disable the fade. The joke and button remain until tapped. The longer message and button label wrap on phones.
- The first treasure-hunt clue, **Use Me Go!**, only after tapping that button.

The design stays minimal. No photos are accessed and no data is uploaded. Configured media can load from external sites. The optional **Scan QR** control requests camera access only after it is tapped, so participants can scan the next printed clue code.

Device detection uses browser-provided identifiers, including platform hints when available. It identifies a general family such as iPhone, iPad, Android device, Windows PC or Mac; it does not claim an exact model. iPads using desktop identification are recognised using the Mac platform plus multitouch signal. Identification is best effort: spoofed identifiers, desktop mode and privacy settings can affect it. Unknown identifiers display “Device detected” instead of a guessed family. The label is used locally and is not stored or sent anywhere.

During the photo scan, one invented filename changes rapidly beneath the counter. iPhone/iPad/iPod use `IMG_####.HEIC`-style names, Android uses timestamp-based `IMG_YYYYMMDD_HHMMSS.jpg` names, and other devices use `IMG_####.JPG`. Android has no universal filename convention; this uses the timestamp convention illustrated in the Android Open Source Project camera sample. These are plausible styles, not detection of a visitor's camera settings. A fictional library is generated once per visit: image numbers begin above zero and advance with uneven gaps, as though files have been deleted. Android timestamps advance by irregular intervals, including longer breaks between groups of photos, and stay in the past. The found counter still ends at 891; the final filename number is independent of that count. Names pause on the final photo and disappear before upload. No thumbnails or real files are accessed. The filename is excluded from screen-reader announcements to avoid reading a stream of changing names.

## Set the clue

Edit `src/clues.json` to change any clue. Each entry from `clue1` through `clue10` has a `type` of `text`, `sound`, or `image`, and a `content` string containing text or a media URL. Image entries can also set `alt` for a description. Relative media paths are supported. Clue 2 and clue 3 currently use example audio and an image; replace them with your own when ready. Clues 4–10 show placeholders until configured. If the configuration cannot be loaded, the page's fallback text is shown. Keep the page filenames unchanged after making QR codes. Open `test.html` to access all ten pages without scanning.

Each clue screen displays the title **Secret Santa Treasure Hunt** above its number (**Clue 1:**, **Clue 2:**, etc.) and clue text.

## Additional clue pages

The original fallback for clue two is:

> Pink flamingo club
>
> I'm gonna keep on singing at the pink flamingo club
>
> I'm gonna keep on singing at the pink flamingo club

Additional pages use independently generated, random ten-letter filenames. The homepage has no next-page link, so participants cannot skip the physical hunt by clicking through. Clue two shares the Christmas background and opens directly without replaying the prank. Its longer text wraps to fit phones. It requests no search-engine indexing; an unlisted filename discourages casual guessing but is not access control.

## Scan the next clue

After Clue 1 is revealed, and at the bottom of each subsequent clue except the final one, tap **Scan QR** to open the phone camera. Each printed QR code must contain the full HTTPS address of the next clue, for example `https://YOUR-HUNT-ADDRESS/chjsutrktx.html`. The scanner accepts only HTTP(S) addresses.

Phone browsers require a trusted HTTPS address before they allow camera access. A local `python3 -m http.server` is useful for checking the pages but cannot test camera scanning on a phone.

The original fallback for **Clue 3** is:

> It's not fair, I'm full of beans and not air,
>
> I should be kicked, not used for a sit,
>
> I've been sent to the corner, though I've done nothing wrong,
>
> Look beneath me to carry on.

Local testing does not need a public URL. QR-code artwork and public links are deferred until the hosting address is known, as requested.

## Image and audio clues

Clue pages support local or remote images and audio. Images scale to the screen and audio has visible play/pause controls; visitors tap Play to start it.

## Hosting

Upload the entire `src` directory, including `clues.json` and `vendor`, to a static host.

The existing timeline checks can be run with `node --test tests/sequence.test.cjs`. The former console controller tests were removed because that interface no longer exists. Visual browser verification is unavailable due to the local-file URL policy.
