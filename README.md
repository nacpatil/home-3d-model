# Home 3D model — outdoor Christmas lighting plan

An approximate 3D model of the house, built from the blueprints (floor plans, roof plan, front elevation) and street photos. The front elevation is the accurate part; sides and back are simplified massing.

The model shows the lighting plan from the project report, colour-coded:

- **Roof lighting:** A1 entrance roof, A2 bay-window roof and A3 upper-left eave (Output 1); B main gable + returns (Output 2)
- **Power:** GFCI outlet (door side wall, 1 ft high), controller, unlit Gen 2 extensions with flow arrows, and the shrub extension cords + timer
- **Seasonal decor:** shrub net lights, wreath and bows, door garland, window candles and solar lanterns

## View it

Online: https://nacpatil.github.io/home-3d-model/

Or open `index.html` through a local web server:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Then open http://127.0.0.1:8000/index.html. It loads three.js from unpkg, so it needs an internet connection.

- Drag to orbit, right-drag to pan, scroll to zoom.
- The view buttons are Front, Left corner, Right corner, Top, Outlet and Output 1 links.
- **Night + lights on** shows the lights lit; **Highlights** toggles the colour coding.
- In the legend, hover a row to isolate that component; untick it to hide it.
- URL options: `?view=front|left|right|top|outlet|out1` and `&night=1`.

Units are feet. The model is approximate and not a measured installation drawing.
