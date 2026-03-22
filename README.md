# 🌐 Atmos — Weather Intelligence Dashboard

A responsive weather dashboard built with ReactJS and the Open-Meteo API, featuring real-time weather data, air quality metrics, and historical trend analysis.

## Live Demo
> Deploy to Vercel or Netlify for hosting (see Deployment section)

---

## Features

### Page 1 — Current Weather & Hourly Forecast
- **Auto-detects user location** via browser GPS on load (fallback: Nagpur, India)
- **Date picker** to view any past or present date
- **Temperature**: Current, Min, Max with °C / °F toggle
- **Atmospheric Conditions**: Precipitation, Humidity, UV Index
- **Sun Cycle**: Sunrise & Sunset in IST
- **Wind & Air**: Max Wind Speed, Precipitation Probability
- **Air Quality**: European AQI, PM10, PM2.5, CO, NO₂, SO₂ (CO₂ not available via Open-Meteo)
- **6 Hourly Charts** (drag-to-zoom, horizontal scroll, mobile-friendly):
  - Temperature (toggleable °C/°F)
  - Relative Humidity
  - Precipitation (bar chart)
  - Visibility
  - Wind Speed (10m)
  - PM10 & PM2.5 combined

### Page 2 — Historical Analysis (Max 2 Years)
- Date range selector with 2-year maximum enforcement
- **Historical Charts** (drag-to-zoom, horizontal scroll):
  - Temperature: Mean, Max, Min (line chart)
  - Sun Cycle: Sunrise & Sunset in IST decimal hours (line chart)
  - Precipitation: Daily totals (bar chart)
  - Wind: Max Wind Speed (line chart)
  - Air Quality: PM10 & PM2.5 daily means (line chart)

---

## Tech Stack
- **Framework**: React 18
- **Charts**: Recharts (zoom, scroll, responsive)
- **Date Handling**: date-fns, react-datepicker
- **APIs**:
  - [Open-Meteo Forecast API](https://open-meteo.com/)
  - [Open-Meteo Air Quality API](https://air-quality-api.open-meteo.com/)
  - [Open-Meteo Archive API](https://archive-api.open-meteo.com/)
  - [Nominatim Reverse Geocoding](https://nominatim.openstreetmap.org/)

---

## Setup & Installation

### Prerequisites
- Node.js v16+
- npm v8+

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/weather-dashboard.git
cd weather-dashboard

# 2. Install dependencies
npm install

# 3. Start development server
npm start
```

The app will open at `http://localhost:3000`

> **Note**: Allow location access when prompted for accurate local weather. The app falls back to Nagpur, India if permission is denied.

### Build for Production
```bash
npm run build
```
Output is in the `build/` folder.

---

## Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel --prod
```

### Netlify
```bash
npm run build
# Drag the build/ folder to netlify.com/drop
```

---

## Project Structure

```
src/
├── components/
│   ├── charts/
│   │   └── ChartCard.jsx       # Reusable chart with zoom/scroll
│   ├── pages/
│   │   ├── CurrentPage.jsx     # Page 1: Today's weather
│   │   └── HistoricalPage.jsx  # Page 2: Historical range
│   └── ui/
│       ├── Navbar.jsx          # Top navigation
│       ├── StatCard.jsx        # Individual metric card
│       └── Loader.jsx          # Loading spinner
├── hooks/
│   └── useGeolocation.js       # GPS + reverse geocoding
├── utils/
│   └── api.js                  # All Open-Meteo API calls
├── styles/
│   └── global.css              # Global styles, dark theme
├── App.jsx
└── index.js
```

---

## Performance

- All API calls are made in parallel using `Promise.all`
- Geolocation uses cached position (`maximumAge: 300000`)
- Chart data is pre-processed before render
- Target: **< 500ms** to first meaningful paint on fast connections

---

## API Notes

| Metric | Source |
|--------|--------|
| Temperature, Wind, Precipitation | Open-Meteo Forecast / Archive |
| UV Index | Open-Meteo Forecast |
| PM10, PM2.5, CO, NO₂, SO₂, AQI | Open-Meteo Air Quality API |
| CO₂ | ❌ Not available (requires sensor networks) |
| Sunrise/Sunset | Open-Meteo (all times shown in IST) |

---

## License
MIT
