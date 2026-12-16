# Zencards

A landing page for Zencards, a shared task board for small teams (a mini Trello).
It has a mobile layout and a desktop layout, a working sample board you can try,
and a sign-up box.

## How to run it

1. Download or clone this repo.
2. Open `landing/index.html` in any browser, or right-click it in VS Code and
   choose "Open with Live Server".

No install or build step is needed. The Roboto font loads from Google Fonts,
so an internet connection is needed for it to look right.

## Decisions I made

- One self-contained HTML file, so the logo, phone image and styles travel together.
- Google Material style: white background, Google blue, red, yellow and green,
  Roboto text, and pill-shaped buttons.
- Mobile first layout that switches to two columns on wider screens, with the
  phone image scaled to its column so it never overflows the screen.
- The sign-up box is a preview only, since there is no backend yet.