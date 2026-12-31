# Garage Years and Rental Years

**Private archive.** This is a complete copy of the two-page site, including original personal galleries, street addresses, landlord contact information, rents, VINs, plates and other personal data. Do not publish this copy unless you intend to make that information available. A private repository by itself does not ensure private GitHub Pages access. The site has no sign-in screen. Check the photos as well as the data files before sharing.

## Preview locally
Extract the ZIP and open index.html in your browser. Use Homes in the header for Rental Years. No server, build, or external assets are required.

## Publishing on GitHub Pages
1. Make a new repository and clone it in GitHub Desktop. Copy the **contents** of this directory into your local repository root, keeping the photos folder and subfolders intact. Include .nojekyll if visible. Do not upload the ZIP itself. There are more than 500 files, so a desktop client is easier than the browser uploader.
2. Confirm index.html and homes.html are at the top level, not inside another directory. Commit your files to main and push to GitHub.
3. In the repository choose Settings → Pages → Deploy from a branch. Select main and /(root), then Save. Check the visibility before publishing.
4. Use the link shown on the Pages settings screen. Use the Homes switch or append homes.html to the site's URL.

GitHub's documentation: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Vehicles
Edit cars.js. Each entry has a separate folder under photos/cars/. The album uses the photo numbers listed for each vehicle folder in previews.js. Numbers start at 1. The first is the main photo; the others are the thumbnail strip. Unlisted vehicles use their first six photos. Place additional images in the folder and append their filenames to the photos array. For imported galleries with thumbnails:true, supply a matching JPG in the thumbs subfolder for each WebP, or set thumbnails:false to use the full photos for previews. A vehicle with no photos can use cover.webp instead. Use image filenames without paths.

## Ownership
The model field is separate from the ownership dates. Enter purchase and sale years as integers in start and end. Leave unknown fields null. Set owned:true for current vehicles. Dates use YYYY-MM-DD, and the timeline shows a point for a known sale or loss with no purchase date. Technical details, VINs and plates are private; do not publish these files on a public host. Enter prices and odometer readings as numbers without currency signs or commas. The places array lists locations in order. Vehicle order is the order of entries in cars.js, not an inferred purchase history.

## Homes
Add one record per rental in homes.js. Save the photos in photos/homes/<street number>/ and list the filenames in the record’s photos array. Use a distinct folder suffix for a repeated number (e.g., 123-B). Keep the full address in the address field, not the folder name. The first photo is the main image unless preview specifies another order using one-based photo numbers. The gallery works without photos. For a local or private host, explicitly list files; uploading images alone cannot populate a static page.

Use start and end for years or moveIn and moveOut for YYYY-MM-DD dates. Set current:true only for a current rental. Leave unknown fields out. Optional fields include city, unit, type, rentStart, rentEnd, rent, deposit, beds, baths, sqft, note, short (timeline label) and details (pairs of labels and values). Use roommates for a list of names and shares for monthly amounts keyed by name. Landlord contact information is stored in landlord with name, phone and email. For a return to the same property, reuse the folder and enter the dates as a separate record. Keep addresses and rental costs private.

## Navigation
Swipe or use the left and right arrow keys with the lineup focused. Use All cars or All homes by the timeline to choose an entry. Select a thumbnail to change the main photo. Select the main photo or a gallery image to open the viewer. Use the arrow buttons or keyboard to move between photos.
