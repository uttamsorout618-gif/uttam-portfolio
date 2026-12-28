# Uttam Sorout — Portfolio
Final website backup, version 44. The live site is unchanged.

## Preview on Windows
Extract the whole ZIP. Open the Uttam-Sorout-Portfolio folder in VS Code.
Open a terminal in that folder and run:

    npx --yes serve@14 dist -l 3000

Open http://localhost:3000 in your browser. Press Ctrl+C to stop.
The preview command requires Node.js and may download the serve utility.
Alternatively use VS Code Live Server on dist/index.html.

## Edit
- dist/index.html contains markup, text and links.
- dist/style.css, work.css, bridge.css, build.css, contact.css and polish.css control layout.
- dist/transitions.js handles section scrolling. dist/work.js handles Skills and project demos.
- bridge.jsx is the editable React and Framer Motion source for dist/bridge.js.
  After changing it, run npm ci followed by npm run bundle from the project root.
- originals contains the original assets included in the source repository.
- .openai/hosting.json is the existing site configuration.

## Hosting
The ready-to-serve directory is dist. Publish only its contents on a static host.
The production bundle is included. No rebuild is needed for preview.
Check the personal contact details in the page and dist/resume.pdf before public sharing.
Linked services and the standalone apps showcased here are separate from this portfolio.
