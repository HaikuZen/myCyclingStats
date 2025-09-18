// Integrated Web Server for Cycling Calorie Calculator
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const CyclingCalorieCalculator = require('./index');

const app = express();
const port = process.env.PORT || 3000;

// Initialize the calculator
const calculator = new CyclingCalorieCalculator({
    saveToDatabase: true,
    databasePath: './cycling_data.db'
});

// Configure multer for file uploads
const upload = multer({
    dest: 'uploads/',
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: (req, file, cb) => {
        if (file.originalname.toLowerCase().endsWith('.gpx')) {
            cb(null, true);
        } else {
            cb(new Error('Only GPX files are allowed'));
        }
    }
});

// Middleware
app.use(express.static(__dirname));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads directory if it doesn't exist
async function ensureUploadsDir() {
    try {
        await fs.access('uploads');
    } catch {
        await fs.mkdir('uploads');
    }
}

// GPX File Upload and Processing Endpoint
app.post('/upload', upload.single('gpxFile'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).send(`
                <div class="alert alert-error">
                    <i class="fas fa-exclamation-triangle mr-2"></i>
                    <span>No file uploaded or invalid file type</span>
                </div>
            `);
        }

        const fileName = req.file.originalname;
        const fileSize = (req.file.size / 1024).toFixed(1);
        
        console.log(`📁 Processing uploaded file: ${fileName} (${fileSize}KB)`);

        // Get rider weight from form data or use default
        const riderWeight = parseFloat(req.body.riderWeight) || await calculator.getDefaultRiderWeight();

        try {
            // Process the GPX file using the actual calculator
            const result = await calculator.calculateCalorieBurn({
                weight: riderWeight,
                gpxFilePath: req.file.path
            });

            // Clean up uploaded file
            setTimeout(async () => {
                try {
                    await fs.unlink(req.file.path);
                } catch (err) {
                    console.error('Error deleting uploaded file:', err);
                }
            }, 5000);

            // Return success response with real data
            res.send(`
                <div class="alert alert-success mb-4">
                    <i class="fas fa-check-circle mr-2"></i>
                    <span>GPX file "${fileName}" (${fileSize}KB) processed successfully!</span>
                </div>
                
                <div class="stats stats-vertical lg:stats-horizontal shadow mb-4">
                    <div class="stat bg-primary/10">
                        <div class="stat-figure text-primary">
                            <i class="fas fa-route text-2xl"></i>
                        </div>
                        <div class="stat-title">Distance</div>
                        <div class="stat-value text-primary">${result.gpxData.distance} km</div>
                        <div class="stat-desc">Total distance covered</div>
                    </div>
                    
                    <div class="stat bg-secondary/10">
                        <div class="stat-figure text-secondary">
                            <i class="fas fa-fire text-2xl"></i>
                        </div>
                        <div class="stat-title">Calories</div>
                        <div class="stat-value text-secondary">${result.summary.totalCalories}</div>
                        <div class="stat-desc">Total calories burned</div>
                    </div>
                    
                    <div class="stat bg-accent/10">
                        <div class="stat-figure text-accent">
                            <i class="fas fa-clock text-2xl"></i>
                        </div>
                        <div class="stat-title">Duration</div>
                        <div class="stat-value text-accent">${result.gpxData.duration}min</div>
                        <div class="stat-desc">Total riding time</div>
                    </div>
                    
                    <div class="stat bg-info/10">
                        <div class="stat-figure text-info">
                            <i class="fas fa-tachometer-alt text-2xl"></i>
                        </div>
                        <div class="stat-title">Avg Speed</div>
                        <div class="stat-value text-info">${result.gpxData.averageSpeed} km/h</div>
                        <div class="stat-desc">Average speed</div>
                    </div>
                </div>
                
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                    <div class="p-4 bg-base-200 rounded-lg">
                        <h4 class="font-semibold mb-2">📍 Route Details</h4>
                        <div class="grid grid-cols-2 gap-2 text-sm">
                            <div><span class="font-medium">Elevation Gain:</span> ${result.gpxData.elevationGain}m</div>
                            <div><span class="font-medium">Calories/km:</span> ${result.summary.caloriesPerKm} kcal/km</div>
                            <div><span class="font-medium">Calories/hour:</span> ${result.summary.caloriesPerHour} kcal/h</div>
                            <div><span class="font-medium">Enhanced Elevation:</span> ${result.gpxData.elevationEnhanced ? 'Yes' : 'No'}</div>
                        </div>
                    </div>
                    
                    <div class="p-4 bg-base-200 rounded-lg">
                        <h4 class="font-semibold mb-2">🌤️ Weather Conditions</h4>
                        <div class="grid grid-cols-2 gap-2 text-sm">
                            <div><span class="font-medium">Temperature:</span> ${result.weatherData.temperature}°C</div>
                            <div><span class="font-medium">Wind Speed:</span> ${result.weatherData.windSpeed} m/s</div>
                            <div><span class="font-medium">Humidity:</span> ${result.weatherData.humidity}%</div>
                            <div><span class="font-medium">Data Source:</span> ${result.weatherData.source}</div>
                        </div>
                    </div>
                </div>
                
                <div class="collapse collapse-arrow bg-base-200 mb-4">
                    <input type="checkbox" />
                    <div class="collapse-title text-xl font-medium">
                        📊 Detailed Breakdown
                    </div>
                    <div class="collapse-content">
                        <div class="space-y-2">
                            ${result.breakdown.map(item => `
                                <div class="flex justify-between items-center p-2 bg-base-100 rounded">
                                    <div>
                                        <span class="font-medium">${item.factor}</span>
                                        <p class="text-sm text-base-content/70">${item.description}</p>
                                    </div>
                                    <div class="text-right">
                                        <span class="font-bold">${item.calories} kcal</span>
                                        <p class="text-sm text-base-content/70">${item.percentage}%</p>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
                
                ${result.rideId ? `
                    <div class="alert alert-info">
                        <i class="fas fa-database mr-2"></i>
                        <span>Ride saved to database with ID: ${result.rideId}</span>
                    </div>
                ` : ''}
            `);

        } catch (calculatorError) {
            console.error('Calculator error:', calculatorError);
            
            // Clean up uploaded file on error
            try {
                await fs.unlink(req.file.path);
            } catch (unlinkError) {
                console.error('Error deleting file after calculator error:', unlinkError);
            }
            
            res.status(500).send(`
                <div class="alert alert-error">
                    <i class="fas fa-exclamation-triangle mr-2"></i>
                    <span>Error processing GPX file: ${calculatorError.message}</span>
                </div>
            `);
        }

    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).send(`
            <div class="alert alert-error">
                <i class="fas fa-exclamation-triangle mr-2"></i>
                <span>Server error: ${error.message}</span>
            </div>
        `);
    }
});

// Data Filtering Endpoint
app.get('/filter-data', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        console.log('/filter/data Filtering data from', startDate, 'to', endDate);
        if (!startDate || !endDate) {
            return res.status(400).send(`
                <div class="alert alert-warning">
                    <i class="fas fa-exclamation-triangle mr-2"></i>
                    <span>Please select both start and end dates</span>
                </div>
            `);
        }

        // Get filtered ride data from the database
        const rides = await calculator.getRidesByDateRange(startDate, endDate);
        
        // Calculate statistics from the filtered data
        let totalCalories = 0;
        let totalDistance = 0;
        let totalDuration = 0;
        let totalTime = 0;

        rides.forEach(ride => {
            totalCalories += ride.total_calories || 0;
            totalDistance += ride.distance || 0;
            totalDuration += ride.duration || 0;
        });

        totalTime = totalDuration / 60; // Convert minutes to hours
        const avgSpeed = totalTime > 0 ? (totalDistance / totalTime).toFixed(1) : '0.0';
        
        const start = new Date(startDate);
        const end = new Date(endDate);
        const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

        // Update the stats display
        res.send(`
            <!-- Summary Cards -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div class="stat bg-primary/10 rounded-lg">
                    <div class="stat-figure text-primary">
                        <i class="fas fa-fire text-2xl"></i>
                    </div>
                    <div class="stat-title">Total Calories</div>
                    <div class="stat-value text-primary">${totalCalories.toLocaleString()}</div>
                    <div class="stat-desc">Burned in ${rides.length} rides</div>
                </div>
                
                <div class="stat bg-secondary/10 rounded-lg">
                    <div class="stat-figure text-secondary">
                        <i class="fas fa-route text-2xl"></i>
                    </div>
                    <div class="stat-title">Total Distance</div>
                    <div class="stat-value text-secondary">${totalDistance.toFixed(1)} km</div>
                    <div class="stat-desc">Kilometers covered</div>
                </div>
                
                <div class="stat bg-accent/10 rounded-lg">
                    <div class="stat-figure text-accent">
                        <i class="fas fa-clock text-2xl"></i>
                    </div>
                    <div class="stat-title">Total Time</div>
                    <div class="stat-value text-accent">${totalTime.toFixed(1)}h</div>
                    <div class="stat-desc">Hours of cycling</div>
                </div>
                
                <div class="stat bg-info/10 rounded-lg">
                    <div class="stat-figure text-info">
                        <i class="fas fa-tachometer-alt text-2xl"></i>
                    </div>
                    <div class="stat-title">Avg Speed</div>
                    <div class="stat-value text-info">${avgSpeed}</div>
                    <div class="stat-desc">km/h average</div>
                </div>
            </div>

            <!-- Period Info -->
            <div class="alert alert-info mb-6">
                <i class="fas fa-info-circle mr-2"></i>
                <span>Showing data from ${start.toLocaleDateString()} to ${end.toLocaleDateString()} (${daysDiff} days, ${rides.length} rides)</span>
            </div>

            <!-- Rides List -->
            ${rides.length > 0 ? `
                <div class="card bg-base-100 shadow mb-6">
                    <div class="card-body">
                        <h3 class="card-title">Recent Rides</h3>
                        <div class="overflow-x-auto">
                            <table class="table table-zebra">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Distance</th>
                                        <th>Duration</th>
                                        <th>Calories</th>
                                        <th>Avg Speed</th>
                                        <th>Elevation</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${rides.slice(0, 10).map(ride => `
                                        <tr>
                                            <td>${ride.ride_date ? new Date(ride.ride_date).toLocaleDateString() : 'Unknown'}</td>
                                            <td>${ride.distance} km</td>
                                            <td>${ride.duration} min</td>
                                            <td>${ride.total_calories} kcal</td>
                                            <td>${ride.average_speed} km/h</td>
                                            <td>${ride.elevation_gain} m</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                        ${rides.length > 10 ? `<p class="text-sm text-base-content/70 mt-2">Showing first 10 of ${rides.length} rides</p>` : ''}
                    </div>
                </div>
            ` : `
                <div class="alert alert-warning mb-6">
                    <i class="fas fa-info-circle mr-2"></i>
                    <span>No rides found in the selected date range.</span>
                </div>
            `}

            <!-- Charts placeholder -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div class="card bg-base-50">
                    <div class="card-body">
                        <h3 class="card-title">Calories Burned Over Time</h3>
                        <div class="chart-container">
                            <canvas id="caloriesChart"></canvas>
                        </div>
                    </div>
                </div>
                
                <div class="card bg-base-50">
                    <div class="card-body">
                        <h3 class="card-title">Distance Covered</h3>
                        <div class="chart-container">
                            <canvas id="distanceChart"></canvas>
                        </div>
                    </div>
                </div>
                
                <div class="card bg-base-50">
                    <div class="card-body">
                        <h3 class="card-title">Speed Analysis</h3>
                        <div class="chart-container">
                            <canvas id="speedChart"></canvas>
                        </div>
                    </div>
                </div>
                
                <div class="card bg-base-50">
                    <div class="card-body">
                        <h3 class="card-title">Elevation Profile</h3>
                        <div class="chart-container">
                            <canvas id="elevationChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
            
            <script>
                // Update charts with real data
                setTimeout(() => {
                    if (typeof updateChartsWithData === 'function') {
                        const ridesData = ${JSON.stringify(rides.slice(0, 30))};
                        updateChartsWithData(ridesData);
                    } else if (typeof loadSampleChartData === 'function') {
                        loadSampleChartData();
                    }
                }, 100);
            </script>
        `);

    } catch (error) {
        console.error('Filter data error:', error);
        res.status(500).send(`
            <div class="alert alert-error">
                <i class="fas fa-exclamation-triangle mr-2"></i>
                <span>Error retrieving data: ${error.message}</span>
            </div>
        `);
    }
});

// Historical Rides Endpoint
app.get('/api/rides/history', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const rides = await calculator.getHistoricalRides(limit);
        res.json(rides);
    } catch (error) {
        console.error('History API error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Statistics Endpoint
app.get('/api/rides/stats', async (req, res) => {
    try {
        const stats = await calculator.getRideStatistics();
        res.json(stats);
    } catch (error) {
        console.error('Stats API error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Weather Information Endpoint (mock for now)
app.get('/api/weather/current', async (req, res) => {
    try {
        // Mock weather data - in a real implementation, you would:
        // 1. Get user's location from browser or request
        // 2. Use the weather API functionality from the calculator
        const mockWeather = {
            temperature: 22,
            condition: 'Partly Cloudy',
            location: 'Your Location',
            visibility: 10,
            humidity: 65,
            windSpeed: 12,
            pressure: 1013,
            uvIndex: 6,
            rainChance: 20,
            icon: 'fa-cloud-sun'
        };
        
        res.json(mockWeather);
    } catch (error) {
        console.error('Weather API error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Chart Data Endpoint
app.get('/api/charts/data', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        console.log('/api/charts/data Fetching chart data for range:', startDate, 'to', endDate);
        const rides = await calculator.getRidesByDateRange(
            startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            endDate || new Date().toISOString().split('T')[0]
        );

        // Transform data for charts
        const chartData = {
            dates: rides.map(ride => ride.ride_date),
            calories: rides.map(ride => ride.total_calories),
            distances: rides.map(ride => ride.distance),
            avgSpeeds: rides.map(ride => ride.average_speed),
            elevations: rides.map(ride => ride.elevation_gain)
        };

        res.json(chartData);
    } catch (error) {
        console.error('Chart data API error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Error handling middleware
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).send(`
                <div class="alert alert-error">
                    <i class="fas fa-exclamation-triangle mr-2"></i>
                    <span>File too large. Maximum size is 10MB.</span>
                </div>
            `);
        }
    }
    
    res.status(500).send(`
        <div class="alert alert-error">
            <i class="fas fa-exclamation-triangle mr-2"></i>
            <span>Server error: ${error.message}</span>
        </div>
    `);
});

// Start server
async function startServer() {
    try {
        await ensureUploadsDir();
        
        app.listen(port, () => {
            console.log(`🚴‍♂️ Cycling Calories Calculator Web Server running on http://localhost:${port}`);
            console.log('📁 Upload directory ready');
            console.log('💾 Database integration enabled');
            console.log('🎯 Ready to receive GPX files and serve cycling analytics!');
            console.log('');
            console.log('Available endpoints:');
            console.log('  • POST /upload              - Upload and process GPX files');
            console.log('  • GET  /filter-data         - Filter rides by date range');
            console.log('  • GET  /api/rides/history   - Get ride history (JSON)');
            console.log('  • GET  /api/rides/stats     - Get ride statistics (JSON)');
            console.log('  • GET  /api/weather/current - Get current weather (JSON)');
            console.log('  • GET  /api/charts/data     - Get chart data (JSON)');
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

startServer();

module.exports = app;