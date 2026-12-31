# Garage Years — GitHub package without photos

Upload the extracted files into the same folder as your existing index.html. Keep your existing photos/cars and photos/homes directories intact. This package intentionally omits photos. The car and home galleries require those folders; the Adventures map uses world.webp, which is included.

Open index.html for Cars, homes.html for Homes, and travel.html for Travel. The site is static and does not need a build step. Keep your personal records private. GitHub Pages does not inherit private access settings from your ChatGPT site.

## Travel
Edit travel.js to update destinations, years, stories and map coordinates. The local world.webp map uses a Robinson projection of Natural Earth geographic data from QGIS world_map.gpkg. Positions are percentages of the image width and height.

## Vehicles
Edit cars.js. Each entry has a separate folder under photos/cars/. The album uses the photo numbers listed for each vehicle folder in previews.js. Numbers start at 1. The first is the main photo; the others are the thumbnail strip. Unlisted vehicles use their first six photos. Place additional images in the folder and append their filenames to the photos array. For imported galleries with thumbnails:true, supply a matching JPG in the thumbs subfolder for each WebP, or set thumbnails:false to use the full photos for previews. A vehicle with no photos can use cover.webp instead. Use image filenames without paths.

## Ownership
The model field is separate from the ownership dates. Enter purchase and sale years as integers in start and end. Leave unknown fields null. Set owned:true for current vehicles. Dates use YYYY-MM-DD, and the timeline shows a point for a known sale or loss with no purchase date. Technical details, VINs and plates are private; do not publish these files on a public host. Enter prices and odometer readings as numbers without currency signs or commas. The places array lists locations in order. Vehicle order is the order of entries in cars.js, not an inferred purchase history.

## Homes
Add one record per rental in homes.js. Save the photos in photos/homes/<street number>/ and list the filenames in the record’s photos array. Use a distinct folder suffix for a repeated number (e.g., 123-B). Keep the full address in the address field, not the folder name. The first photo is the main image unless preview specifies another order using one-based photo numbers. The gallery works without photos. For a local or private host, explicitly list files; uploading images alone cannot populate a static page.

Use start and end for years or moveIn and moveOut for YYYY-MM-DD dates. Set current:true only for a current rental. Leave unknown fields out. Optional fields include city, unit, type, rentStart, rentEnd, rent, deposit, beds, baths, sqft, note, short (timeline label) and details (pairs of labels and values). Use roommates for a list of names and shares for monthly amounts keyed by name. Landlord contact information is stored in landlord with name, phone and email. For a return to the same property, reuse the folder and enter the dates as a separate record. Keep addresses and rental costs private.

## Navigation
Swipe or use the left and right arrow keys with the lineup focused. Use All cars or All homes by the timeline to choose an entry. Select a thumbnail to change the main photo. Select the main photo or a gallery image to open the viewer. Use the arrow buttons or keyboard to move between photos.
