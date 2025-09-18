const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const port = 8000;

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

// Serve static files
app.use(express.static(__dirname));

// Handle GPX file upload
app.post('/upload', upload.single('gpxFile'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).send(`
                <div class="alert alert-error">
                    <i class="fas fa-exclamation-triangle mr-2"></i>
                    <span>No file uploaded or invalid file type</span>
                </div>
            `);
        }

        // Here you would normally parse the GPX file
        // For this example, we'll return mock data
        const fileName = req.file.originalname;
        const fileSize = (req.file.size / 1024).toFixed(1);
        
        // Simulate processing time
        setTimeout(() => {
            // Clean up uploaded file (optional)
            fs.unlink(req.file.path, (err) => {
                if (err) console.error('Error deleting file:', err);
            });
        }, 5000);

        // Return success response with mock data
        res.send(`
            <div class="alert alert-success mb-4">
                <i class="fas fa-check-circle mr-2"></i>
                <span>GPX file "${fileName}" (${fileSize}KB) processed successfully!</span>
            </div>
            
            <div class="stats stats-vertical lg:stats-horizontal shadow">
                <div class="stat bg-primary/10">
                    <div class="stat-figure text-primary">
                        <i class="fas fa-route text-2xl"></i>
                    </div>
                    <div class="stat-title">Distance</div>
                    <div class="stat-value text-primary">${(Math.random() * 50 + 10).toFixed(1)} km</div>
                    <div class="stat-desc">Total distance covered</div>
                </div>
                
                <div class="stat bg-secondary/10">
                    <div class="stat-figure text-secondary">
                        <i class="fas fa-fire text-2xl"></i>
                    </div>
                    <div class="stat-title">Calories</div>
                    <div class="stat-value text-secondary">${Math.floor(Math.random() * 1000 + 500)}</div>
                    <div class="stat-desc">Estimated calories burned</div>
                </div>
                
                <div class="stat bg-accent/10">
                    <div class="stat-figure text-accent">
                        <i class="fas fa-clock text-2xl"></i>
                    </div>
                    <div class="stat-title">Duration</div>
                    <div class="stat-value text-accent">${(Math.random() * 3 + 1).toFixed(1)}h</div>
                    <div class="stat-desc">Total riding time</div>
                </div>
                
                <div class="stat bg-info/10">
                    <div class="stat-figure text-info">
                        <i class="fas fa-tachometer-alt text-2xl"></i>
                    </div>
                    <div class="stat-title">Avg Speed</div>
                    <div class="stat-value text-info">${(Math.random() * 10 + 15).toFixed(1)} km/h</div>
                    <div class="stat-desc">Average speed</div>
                </div>
            </div>
            
            <div class="mt-4 p-4 bg-base-200 rounded-lg">
                <h4 class="font-semibold mb-2">📍 Route Details</h4>
                <div class="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <span class="font-medium">Max Elevation:</span> ${Math.floor(Math.random() * 500 + 100)}m
                    </div>
                    <div>
                        <span class="font-medium">Total Climb:</span> ${Math.floor(Math.random() * 1000 + 200)}m
                    </div>
                    <div>
                        <span class="font-medium">Max Speed:</span> ${(Math.random() * 20 + 25).toFixed(1)} km/h
                    </div>
                    <div>
                        <span class="font-medium">Moving Time:</span> ${(Math.random() * 2.5 + 0.8).toFixed(1)}h
                    </div>
                </div>
            </div>
        `);
        
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).send(`
            <div class="alert alert-error">
                <i class="fas fa-exclamation-triangle mr-2"></i>
                <span>Error processing file: ${error.message}</span>
            </div>
        `);
    }
});

// Handle data filtering
app.get('/filter-data', (req, res) => {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
        return res.status(400).send(`
            <div class="alert alert-warning">
                <i class="fas fa-exclamation-triangle mr-2"></i>
                <span>Please select both start and end dates</span>
            </div>
        `);
    }
    
    // Simulate data filtering
    const start = new Date(startDate);
    const end = new Date(endDate);
    const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    
    // Generate mock filtered data
    const totalCalories = Math.floor(Math.random() * daysDiff * 500 + daysDiff * 200);
    const totalDistance = Math.floor(Math.random() * daysDiff * 30 + daysDiff * 10);
    const totalTime = (Math.random() * daysDiff * 2 + daysDiff * 0.5).toFixed(1);
    const avgSpeed = (totalDistance / parseFloat(totalTime)).toFixed(1);
    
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
                <div class="stat-desc">Burned in ${daysDiff} days</div>
            </div>
            
            <div class="stat bg-secondary/10 rounded-lg">
                <div class="stat-figure text-secondary">
                    <i class="fas fa-route text-2xl"></i>
                </div>
                <div class="stat-title">Total Distance</div>
                <div class="stat-value text-secondary">${totalDistance} km</div>
                <div class="stat-desc">Kilometers covered</div>
            </div>
            
            <div class="stat bg-accent/10 rounded-lg">
                <div class="stat-figure text-accent">
                    <i class="fas fa-clock text-2xl"></i>
                </div>
                <div class="stat-title">Total Time</div>
                <div class="stat-value text-accent">${totalTime}h</div>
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
            <span>Showing data from ${start.toLocaleDateString()} to ${end.toLocaleDateString()} (${daysDiff} days)</span>
        </div>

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
            // Reinitialize charts with new data
            setTimeout(() => {
                if (typeof loadSampleChartData === 'function') {
                    loadSampleChartData();
                }
            }, 100);
        </script>
    `);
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

// Create uploads directory if it doesn't exist
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

app.listen(port, () => {
    console.log(`🚴‍♂️ Cycling Calories Calculator server running on http://localhost:${port}`);
    console.log('📁 Upload directory created');
    console.log('🎯 Ready to receive GPX files!');
});

module.exports = app;