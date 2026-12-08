# Home 3D model — outdoor Christmas lighting plan

An approximate 3D model of the house, built from the blueprints (floor plans, roof plan, front elevation) and street photos. The front elevation is the accurate part; sides and back are simplified massing.

It renders the lighting plan from the project report photorealistically (bloom, sky, image-based lighting, textured materials) and colour-codes every component:

- **Roof lighting:** A1 entrance roof, A2 bay-window roof and A3 upper-left eave (Output 1); B main gable + returns (Output 2)
- **Power:** GFCI outlet (door side wall, 1 ft high), controller, unlit Gen 2 extensions with flow arrows, and the shrub extension cords + timer
- **Shrub nets, one per shrub:** each net drawn at its real size and bulb grid, draped over its shrub, with its coverage checked (red dots mark gaps)
- **Seasonal decor:** wreath and bows, door garland, window candles and solar lanterns

## Pages

- `index.html` — the 3D model: https://nacpatil.github.io/home-3d-model/
- `inventory.html` — the shopping list with specs, quantities, estimated costs, buy links, tick-off progress, a shrub net calculator (type in your own shrub sizes) and the load on the door outlet: https://nacpatil.github.io/home-3d-model/inventory.html
- `amazon.html` — the Amazon buy list: one recommended listing per item plus alternatives: https://nacpatil.github.io/home-3d-model/amazon.html
- `inventory.js` — the shared inventory data and Amazon picks all pages read (edit quantities, prices and links here)

## Run locally

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Then open http://127.0.0.1:8000/. It loads three.js from unpkg, so it needs an internet connection.

## Using the model

- Drag to orbit, right-drag to pan, scroll to zoom. **H** hides the panel for clean screenshots.
- **Time of day:** Day, Blue hour, Night. **Lights on** toggles every light.
- **Roof light effect:** Festive, Warm white, Classic C9, Candy cane, Rainbow wave, Red-green chase, Twinkle, Icicle, Royal, Red-white-blue, with brightness and speed sliders.
- **Shrub net lights:** warm white, match the roof effect, multicolour or off.
- **Measure (M):** click two points to measure (snaps to corners, hold Alt to place freely); **Dimensions** shows the blueprint widths and heights.
- **Components legend:** hover a row, or point at an item on the house, to isolate it; click an item on the house for its specs; untick to hide, **Specs** opens what the component is and the ideal item to buy. **Plan highlights** shows the colour-coded layout.
- URL options: `?view=hero|front|left|right|top|outlet|out1`, `&time=day|dusk|night`, `&fx=festive|warm|classic|candy|rainbow|chase|twinkle|icicle|royal|patriot`, `&net=warm|match|multi|off`, `&hl=0` (plan highlights are on by default), `&clean=1`, `&specs=<component>` (for example `specs=B`), `&hover=<component>`, `&dims=1`, `&m=ax,ay,az,bx,by,bz` (measurements in feet, several separated by `;`).

Units are feet. The model is approximate and not a measured installation drawing. Prices are planning estimates from the report.
