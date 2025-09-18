# 🚴‍♂️ Cycling Calories Calculator v2.0

A comprehensive, unified application for analyzing cycling data from GPX files. Works as both a powerful command-line tool and a modern web interface.

## ✨ Features

### 🔄 Dual Interface
- **Command Line Interface (CLI)**: Perfect for automation, batch processing, and integration
- **Web Interface**: Beautiful, interactive UI with real-time charts and drag-and-drop functionality

### 📊 Comprehensive Analysis
- **GPX Parsing**: Extract detailed data from GPX files including GPS coordinates, elevation, speed, heart rate, power, and cadence
- **Calorie Calculation**: Multiple estimation methods (power-based, heart rate-based, distance/elevation-based)
- **Route Segmentation**: Automatically identify climbs, descents, and flat sections
- **Performance Zones**: Analyze speed zones, heart rate zones, and power zones
- **Weather Integration**: Display current conditions and forecasts (ready for API integration)

### 🎯 Advanced Features
- **Interactive Charts**: Real-time visualization with Chart.js
- **Period Filtering**: Analyze data by custom date ranges
- **Batch Processing**: Analyze multiple GPX files at once
- **Data Export**: Export results in JSON, CSV, or text formats
- **File Comparison**: Side-by-side comparison of different rides

## 🚀 Quick Start

### Installation

```bash
# Install dependencies
npm install

# Optional: Install globally for CLI access anywhere
npm run install-global
```

### Web Interface

```bash
# Start web server
npm start
# or
npm run web

# Development mode (auto-restart)
npm run dev
```

Then open http://localhost:8000 in your browser.

### Command Line Usage

```bash
# Basic analysis
node index-new.js analyze ride.gpx

# Interactive mode
node index-new.js interactive

# Compare two rides
node index-new.js compare ride1.gpx ride2.gpx

# Batch process directory
node index-new.js batch ./gpx-files --recursive

# Quick stats
node index-new.js stats ride.gpx

# Start web interface from CLI
node index-new.js web
```

#### Global CLI (after `npm run install-global`)

```bash
# Analyze with detailed output
cycling-calc analyze ride.gpx --detailed

# Show only calories
cycling-calc analyze ride.gpx --calories-only

# Save results to file
cycling-calc analyze ride.gpx --save results.json --output json

# Batch process with summary
cycling-calc batch ./rides --summary

# Interactive mode
cycling-calc interactive
```

## 📁 File Structure

```
cycling-calories-calculator/
├── 📄 index-new.js          # Unified app launcher
├── 🖥️ cli.js                # Command-line interface
├── 📚 lib/
│   └── gpx-parser.js        # Core GPX parsing engine
├── 🌐 index.html            # Web interface
├── 🎨 app.js                # Frontend JavaScript
├── 💅 styles.css            # Custom CSS
├── 📋 package.json          # Project configuration
└── 📖 README-UNIFIED.md     # This file
```

## 🔧 API Reference

### Core GPX Parser (`lib/gpx-parser.js`)

```javascript
const GPXParser = require('./lib/gpx-parser');

const parser = new GPXParser();
const data = await parser.parse('path/to/file.gpx');

console.log(data.summary);      // Basic ride statistics
console.log(data.analysis);     // Detailed analysis
console.log(data.segments);     // Route segments
console.log(data.points);       // All GPS points
```

### CLI Integration (`cli.js`)

```javascript
const CyclingCLI = require('./cli');

const cli = new CyclingCLI();
cli.run();
```

### Web Server (`index-new.js`)

```javascript
const startWebServer = require('./index-new');

// Start server on port 3000
await startWebServer(3000, true); // true = auto-open browser
```

## 📊 Data Structure

### Summary Data
```javascript
{
  distance: 45.2,           // km
  totalTime: 7200,          // seconds
  movingTime: 6800,         // seconds
  avgSpeed: 24.1,           // km/h
  maxSpeed: 58.3,           // km/h
  elevationGain: 892,       // meters
  elevationLoss: 856,       // meters
  maxElevation: 1205,       // meters
  minElevation: 342,        // meters
  averageHeartRate: 156,    // bpm (if available)
  averagePower: 234,        // watts (if available)
  pointCount: 2847
}
```

### Analysis Data
```javascript
{
  caloriesBurned: {
    estimated: 1247,
    method: 'power',        // power|heart_rate|distance_elevation
    breakdown: {
      base: 980,
      elevation: 156,
      heartRate: null,
      power: 1247
    }
  },
  speedZones: {
    'Recovery (0-15 km/h)': 12.3,
    'Endurance (15-25 km/h)': 45.7,
    // ... percentages
  },
  heartRateZones: { /* if HR data available */ },
  powerZones: { /* if power data available */ },
  elevationProfile: [
    { distance: 0, elevation: 342, gradient: 0 },
    { distance: 0.1, elevation: 345, gradient: 3.0 },
    // ...
  ]
}
```

## 🌟 Advanced Usage

### CLI Commands Reference

| Command | Description | Example |
|---------|-------------|---------|
| `analyze <file>` | Analyze single GPX file | `cycling-calc analyze ride.gpx --detailed` |
| `compare <f1> <f2>` | Compare two GPX files | `cycling-calc compare ride1.gpx ride2.gpx` |
| `batch <dir>` | Analyze directory of GPX files | `cycling-calc batch ./rides --recursive` |
| `stats <file>` | Quick statistics | `cycling-calc stats ride.gpx` |
| `interactive` | Interactive mode | `cycling-calc interactive` |
| `web` | Start web interface | `cycling-calc web --port 3000 --open` |

### CLI Options

| Option | Description | Works With |
|--------|-------------|------------|
| `--detailed` | Show detailed analysis | `analyze` |
| `--calories-only` | Show only calorie estimate | `analyze` |
| `--output <format>` | Output format (table/json/csv) | `analyze` |
| `--save <file>` | Save results to file | `analyze` |
| `--recursive` | Search subdirectories | `batch` |
| `--summary` | Show summary only | `batch` |
| `--port <port>` | Web server port | `web` |
| `--open` | Auto-open browser | `web` |

### Web Interface Features

- **📁 Drag & Drop**: Intuitive file upload with visual feedback
- **📊 Real-time Charts**: Interactive visualizations powered by Chart.js
- **📅 Date Filtering**: Filter data by custom date ranges
- **🎨 Theme Support**: Light, dark, and custom themes via DaisyUI
- **📱 Responsive**: Works on desktop, tablet, and mobile devices
- **🔄 Dynamic Updates**: HTMX-powered partial page updates

## 🔌 Extensibility

### Adding New Analysis Features

1. **Extend GPX Parser** (`lib/gpx-parser.js`):
```javascript
performDetailedAnalysis(points) {
    const analysis = {
        // ... existing analysis
        customMetric: this.calculateCustomMetric(points)
    };
    return analysis;
}
```

2. **Update CLI Display** (`cli.js`):
```javascript
displayDetailedAnalysis(analysis) {
    // ... existing display code
    if (analysis.customMetric) {
        console.log(`Custom Metric: ${analysis.customMetric}`);
    }
}
```

3. **Add to Web Interface** (update HTML templates in `index-new.js`)

### Custom Calorie Calculations

```javascript
// Override calorie estimation in GPXParser
estimateCalories(points, analysis) {
    // Your custom calculation logic
    return {
        estimated: customCalorieValue,
        method: 'custom',
        breakdown: { /* ... */ }
    };
}
```

## 🤝 Integration Examples

### Node.js Script Integration

```javascript
const GPXParser = require('./lib/gpx-parser');

async function analyzeRide(gpxFile) {
    const parser = new GPXParser();
    const data = await parser.parse(gpxFile);
    
    console.log(`Ride completed: ${data.summary.distance}km`);
    console.log(`Calories burned: ${data.analysis.caloriesBurned.estimated}`);
    
    return data;
}

// Use with Express.js
app.post('/analyze-ride', upload.single('gpx'), async (req, res) => {
    const data = await analyzeRide(req.file.path);
    res.json(data);
});
```

### Shell Script Integration

```bash
#!/bin/bash
# Process all GPX files in a directory

for file in *.gpx; do
    echo "Analyzing $file..."
    cycling-calc analyze "$file" --output json --save "${file%.gpx}.json"
done

echo "Batch analysis complete!"
```

### Python Integration

```python
import subprocess
import json

def analyze_gpx(file_path):
    result = subprocess.run([
        'cycling-calc', 'analyze', file_path, '--output', 'json'
    ], capture_output=True, text=True)
    
    return json.loads(result.stdout)

# Usage
data = analyze_gpx('ride.gpx')
print(f"Distance: {data['summary']['distance']} km")
```

## 🎨 Theming and Customization

### Web Interface Themes
- Light (default)
- Dark
- Cupcake
- Forest
- Custom themes via DaisyUI

### Custom Styling
Edit `styles.css` to customize:
- Chart colors and styling
- Animation timings
- Responsive breakpoints
- Theme-specific overrides

### Chart Customization
Modify `app.js` to customize Chart.js configurations:
- Colors and gradients
- Animation easing
- Tooltip formatting
- Axis configurations

## 🐛 Troubleshooting

### Common Issues

**GPX Parsing Errors**
```bash
# Check if file is valid GPX
file ride.gpx
# Should show: XML document text

# Try with verbose output
cycling-calc analyze ride.gpx --verbose
```

**Missing Dependencies**
```bash
# Reinstall all dependencies
npm install

# Check for missing peer dependencies
npm ls
```

**Web Server Won't Start**
```bash
# Check if port is in use
netstat -an | findstr :8000

# Try different port
npm run web -- --port 3001
```

**CLI Command Not Found**
```bash
# Install globally
npm run install-global

# Or use npx
npx cycling-calc analyze ride.gpx
```

### Performance Optimization

For large GPX files (>5000 points):
- Use `--summary` flag for batch operations
- Consider sampling points for very dense tracks
- Enable file compression for storage

## 🚀 Future Enhancements

- **🗄️ Database Integration**: SQLite storage for ride history
- **🌐 Weather API**: Real historical weather data
- **📈 Training Analysis**: TSS, IF, NP calculations
- **🗺️ Route Mapping**: Interactive map visualization
- **📱 Mobile App**: React Native companion
- **☁️ Cloud Sync**: Multi-device data synchronization
- **🤝 Social Features**: Ride sharing and comparison
- **🏆 Achievement System**: Personal records and goals

## 📄 License

MIT License - Use freely in your projects!

## 🙏 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests for new functionality
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## 🆘 Support

- 📖 **Documentation**: Check this README and inline comments
- 🐛 **Issues**: Report bugs via GitHub Issues
- 💡 **Feature Requests**: Use GitHub Discussions
- 🤝 **Community**: Join our Discord server (link in repo)

---

**Happy Cycling! 🚴‍♂️📊**