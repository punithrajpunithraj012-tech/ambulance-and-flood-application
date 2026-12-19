# Bengaluru Smart City AI

Intelligence for Safer, Smarter and More Sustainable Cities.

A static web app (HTML, CSS, vanilla JavaScript). No build step, no dependencies, no backend.
All traffic, GPS, rainfall and water-level data is SIMULATED for demonstration. The "AI" is a set of
transparent demonstration algorithms (congestion-weighted Dijkstra routing, weighted flood-risk score),
not a trained machine-learning model. The map is a schematic, not a real map.

## Files
- index.html  page structure
- styles.css  theme and layout (dark, light, system)
- app.js      data, algorithms, views, interactions
- favicon.svg app icon
- _headers    security headers (Netlify and Cloudflare Pages)
- vercel.json security headers (Vercel)

## Run locally
    python3 -m http.server 8080
then open http://localhost:8080 (opening index.html directly also works).

## Deploy (any static host)
- Netlify: drag this folder onto app.netlify.com/drop.
- Vercel: `npx vercel --prod` in this folder (framework: Other, no build command, output: current directory).
- Cloudflare Pages: create a project, upload the folder, leave build command empty.
- GitHub Pages: push the files to a repo, Settings > Pages > deploy from the main branch root.

## Notes
- Fonts (Sora, Inter) load from Google Fonts; system fonts are used if blocked or offline.
- To use real data, replace the simulated values in app.js (`S.zs`, edge congestion `E[].c`, GPS) with API responses.
- To use a real tile map, add Leaflet and a tile provider, and extend the Content-Security-Policy if you add one.
