# Jangra Engineering Works

Website for Jangra Engineering Works, maker of Jangra Fire extinguishers in Anand Parbat, New Delhi, since 1965.

Live: https://techmines.github.io/jangra-engineering/

## What is in it

- **Home**: one continuous scroll. The same 3D extinguisher travels through every scene, and it works: pull the pin and put the fire out, or hold anywhere empty to spray. A fire hose down the side fills as you go and jumps between scenes.
- **Products**: the range on a moving conveyor, with filters and side by side comparison. Each product page has a 3D model to turn, take apart and see through, a drawn-to-scale scene of how far and how long each size throws, and a one-page A4 data sheet to print or save.
- **Find yours**: three questions, one answer. Below it, "Which one do I have?" names an extinguisher from its top and its label.
- **Practise**: six fires, each with a right and a wrong way to handle it, and a card to keep at the end. Then "Fight or leave?", eight cards to swipe.
- **Plan a building**: a floor by floor count to IS 2190, and a floor plan that shows the walk to the nearest extinguisher.
- **Servicing**: refill, pressure test and retirement dates, a calendar file, a list kept on the visitor's own device, and printed tags with a code: scan one and that extinguisher's dates open.
- **Wall notice**: fill in the place, the address and the meeting point, and print a one-page fire notice in English, Hindi or both.
- **Fifteen years on the wall**: drag through an extinguisher's life and see what each type needs each year.
- **Fire drill**: sound an alarm on a phone, tap once for each person out, compare with earlier drills and print the record.
- **Fire guide**: the fire triangle, a living room fire to drag through minute by minute, what works on what, the label under a magnifying glass, and common questions.
- **Contact**: tap extinguishers on a shelf and they drop on to a pallet, while the list turns into a ready message.

It is a static site with no trackers, no cookies and no server. Nothing a visitor types leaves their device.

## Working on it

```
python3 build.py              # src/ -> Website/
python3 build.py --missing    # phrases still without Hindi
python3 serve.py 5800         # preview at http://localhost:5800
```

| Where | What |
| --- | --- |
| `src/pages/` | One file per page |
| `src/products.json` | The products: sizes, specifications, uses |
| `src/contact.json` | Phone, WhatsApp, email, address |
| `src/hi/` | Hindi, phrase by phrase |
| `Website/assets/css/site.css` | The one set of colours, for the light and the dark theme, and everything pages share |
| `Website/assets/js/hang.js` | The service tag that swings on its cord |
| `Website/assets/js/3d/` | The extinguisher models and the home page film |
| `tools/` | Makes the logo files and product pictures |

Every push to `main` publishes `Website/` to GitHub Pages.

The product pictures are 3D renderings, modelled on the firm's own photographs. Planning and service figures follow IS 2190. Built with [three.js](https://threejs.org) (MIT) and the typefaces Khand and Hind (SIL Open Font License).
