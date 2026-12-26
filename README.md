# KxChen36’s personal site

[English](https://kx-36.github.io/?lang=en) · [中文](https://kx-36.github.io/?lang=zh)

Open `index.html` in a browser. The site is static and runs without a build step, analytics, or a backend. A language in the URL takes priority over a saved preference. Without one, the page uses the browser language. The theme follows the system until the visitor chooses a theme.

- `index.html` contains the English copy and its Chinese translations.
- `style.css` controls the layout, accessible focus states, and color themes.
- `app.js` switches languages and replays paired delivery counts from [AckDrop](https://github.com/kx-36/ackdrop/tree/v0.1.1). The two cases are `basic` and `ignored`. No emails or model requests are sent.
- The [upstream examples](https://kx-36.github.io/?lang=en#contributions) link to the real pull requests and [small Node.js checks](https://github.com/kx-36/kx-36/tree/main/repro). The page runs no third-party libraries.
- `assets/` includes the local illustrations, icons, and share image. The desk illustration was created with an image generation tool. The project landscapes and icons are original pixel drawings.

[Space Grotesk](assets/fonts/space-grotesk-OFL.txt) and [DM Sans](assets/fonts/dm-sans-OFL.txt) are distributed under the SIL Open Font License. The GitHub mark identifies links to GitHub.
