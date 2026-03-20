const anchors = {
  work: { name: 'Charleroi (Work)', lat: 40.1376, lon: -79.8993 },
  lawrenceville: { name: 'Lawrenceville', lat: 40.4659, lon: -79.9608 },
  mom: { name: 'Trafford', lat: 40.3856, lon: -79.7598 },
  inlaws: { name: 'Robinson / McKees Rocks', lat: 40.4559, lon: -80.1334 },
};

const candidateAreas = [
  {
    name: 'Bridgeville',
    lat: 40.3562,
    lon: -80.1101,
    description: 'Good west-southwest compromise if you want easier access to Robinson while staying south of the city.',
  },
  {
    name: 'Mt. Lebanon',
    lat: 40.3753,
    lon: -80.0448,
    description: 'A polished South Hills option with strong access into both the city and the western suburbs.',
  },
  {
    name: 'Bethel Park',
    lat: 40.3276,
    lon: -80.0395,
    description: 'Often a practical middle ground for a southern commute and frequent family visits.',
  },
  {
    name: 'Castle Shannon',
    lat: 40.3648,
    lon: -80.0226,
    description: 'Closer to the city than some South Hills options while still keeping Charleroi reachable.',
  },
  {
    name: 'Greentree',
    lat: 40.4184,
    lon: -80.0453,
    description: 'A stronger pick if access to Robinson and Lawrenceville matters almost as much as work.',
  },
  {
    name: 'Monroeville',
    lat: 40.4212,
    lon: -79.7881,
    description: 'A better fit if staying close to Trafford is important, though the work trip gets longer.',
  },
  {
    name: 'West Mifflin',
    lat: 40.3637,
    lon: -79.8664,
    description: 'A southeast-leaning compromise that splits the difference between Trafford and Charleroi.',
  },
  {
    name: 'Pleasant Hills',
    lat: 40.3359,
    lon: -79.9603,
    description: 'An affordable-feeling midpoint for balancing South Hills access with a southern job commute.',
  },
  {
    name: 'Scott Township',
    lat: 40.3917,
    lon: -80.0828,
    description: 'Useful if you want a suburban feel while keeping fast access toward Robinson and downtown corridors.',
  },
  {
    name: 'South Fayette',
    lat: 40.3643,
    lon: -80.1667,
    description: 'Worth watching if schools and western-suburb access matter, but it trades off Trafford proximity.',
  },
];

const controls = {
  workWeight: document.querySelector('#workWeight'),
  momWeight: document.querySelector('#momWeight'),
  inLawWeight: document.querySelector('#inLawWeight'),
  maxBudget: document.querySelector('#maxBudget'),
  rerankButton: document.querySelector('#rerankButton'),
  results: document.querySelector('#results'),
  summaryText: document.querySelector('#summaryText'),
  template: document.querySelector('#resultCardTemplate'),
  outputs: {
    workWeight: document.querySelector('#workWeightValue'),
    momWeight: document.querySelector('#momWeightValue'),
    inLawWeight: document.querySelector('#inLawWeightValue'),
  },
};

function haversineMiles(pointA, pointB) {
  const toRadians = (deg) => (deg * Math.PI) / 180;
  const earthRadiusMiles = 3958.8;
  const dLat = toRadians(pointB.lat - pointA.lat);
  const dLon = toRadians(pointB.lon - pointA.lon);
  const lat1 = toRadians(pointA.lat);
  const lat2 = toRadians(pointB.lat);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

  return 2 * earthRadiusMiles * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function estimateDriveMinutes(distanceMiles) {
  return Math.round(distanceMiles * 1.45 + 8);
}

function buildZillowUrl(areaName, maxBudget) {
  const params = new URLSearchParams({
    searchQueryState: JSON.stringify({
      usersSearchTerm: `${areaName}, PA`,
      mapBounds: {},
      isMapVisible: true,
      filterState: {
        price: { max: Number(maxBudget) },
        sortSelection: { value: 'days' },
      },
      pagination: {},
    }),
  });

  return `https://www.zillow.com/homes/${encodeURIComponent(areaName)}-_rb/?${params.toString()}`;
}

function buildMapsUrl(area) {
  const destination = encodeURIComponent(`${area.name}, PA`);
  const work = encodeURIComponent('1 Power Lane, Charleroi, PA');
  const mom = encodeURIComponent('291 Hillcrest Drive, Trafford, PA');
  const inlaws = encodeURIComponent('111 Lakeview Dr, McKees Rocks, PA');

  return `https://www.google.com/maps/dir/${destination}/${work}/${mom}/${inlaws}`;
}

function fitReason(area) {
  const smallest = [
    { label: 'work', value: area.workMiles },
    { label: 'mom', value: area.momMiles },
    { label: 'in-laws', value: area.inLawMiles },
  ].sort((a, b) => a.value - b.value)[0];

  if (smallest.label === 'work') {
    return 'Best of the top options for keeping the work commute in check.';
  }

  if (smallest.label === 'mom') {
    return 'Especially strong if you want easier visits to Trafford.';
  }

  return 'Strongest when Robinson / McKees Rocks access is the top family priority.';
}

function scoreArea(area, weights) {
  const workMiles = haversineMiles(area, anchors.work);
  const momMiles = haversineMiles(area, anchors.mom);
  const inLawMiles = haversineMiles(area, anchors.inlaws);
  const lawrencevilleMiles = haversineMiles(area, anchors.lawrenceville);

  const weightedDistance =
    workMiles * weights.workWeight + momMiles * weights.momWeight + inLawMiles * weights.inLawWeight;

  return {
    ...area,
    workMiles,
    momMiles,
    inLawMiles,
    lawrencevilleMiles,
    estimatedWorkMinutes: estimateDriveMinutes(workMiles),
    score: Math.max(1, 100 - weightedDistance / (weights.totalWeight * 0.75)),
  };
}

function renderResults() {
  const weights = {
    workWeight: Number(controls.workWeight.value),
    momWeight: Number(controls.momWeight.value),
    inLawWeight: Number(controls.inLawWeight.value),
  };
  weights.totalWeight = weights.workWeight + weights.momWeight + weights.inLawWeight;

  const budget = Number(controls.maxBudget.value || 350000);

  const ranked = candidateAreas
    .map((area) => scoreArea(area, weights))
    .sort((a, b) => b.score - a.score);

  controls.results.innerHTML = '';
  ranked.forEach((area, index) => {
    const fragment = controls.template.content.cloneNode(true);
    fragment.querySelector('.rank-badge').textContent = `#${index + 1} match`;
    fragment.querySelector('.score-pill').textContent = `${area.score.toFixed(1)} fit score`;
    fragment.querySelector('.area-name').textContent = area.name;
    fragment.querySelector('.area-description').textContent = area.description;
    fragment.querySelector('.work-distance').textContent = `${area.workMiles.toFixed(1)} mi · ~${area.estimatedWorkMinutes} min`;
    fragment.querySelector('.mom-distance').textContent = `${area.momMiles.toFixed(1)} mi`;
    fragment.querySelector('.inlaw-distance').textContent = `${area.inLawMiles.toFixed(1)} mi`;
    fragment.querySelector('.fit-reason').textContent = fitReason(area);
    fragment.querySelector('.zillow-link').href = buildZillowUrl(area.name, budget);
    fragment.querySelector('.map-link').href = buildMapsUrl(area);
    controls.results.appendChild(fragment);
  });

  const top = ranked[0];
  controls.summaryText.textContent = `${top.name} currently ranks first with an estimated ${top.estimatedWorkMinutes}-minute work drive and balanced access to family.`;
}

Object.entries(controls.outputs).forEach(([key, output]) => {
  const input = controls[key];
  output.textContent = input.value;
  input.addEventListener('input', () => {
    output.textContent = input.value;
  });
});

controls.rerankButton.addEventListener('click', renderResults);
renderResults();
