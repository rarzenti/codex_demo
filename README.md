# Pittsburgh Home Search Helper

A lightweight static app that ranks Pittsburgh-area neighborhoods based on how well they balance:

- commuting to **1 Power Lane, Charleroi, PA**
- staying reasonably close to **Trafford**
- staying reasonably close to the **Robinson / McKees Rocks** area
- quickly opening **Zillow** searches for each recommended area

## How it works

The app includes a list of plausible neighborhoods around Pittsburgh and scores each one using weighted straight-line distances to your key destinations. You can tune the priority sliders for:

- work commute
- proximity to your mom
- proximity to your in-laws

Each result includes:

- an estimated work-drive time
- approximate distances to family anchor points
- a Zillow link filtered to that area
- a Google Maps link so you can sanity-check the triangle of destinations

## Running it locally

Because this is a static site, you can open `index.html` directly in your browser, or serve it locally:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Notes

- The commute estimates are rough screening tools, not live traffic calculations.
- Zillow URLs can change over time, but this app builds search links that are easy to refine once you land on Zillow.
- If you want this to become a more advanced app later, the next step would be adding live commute APIs and imported listing data.
