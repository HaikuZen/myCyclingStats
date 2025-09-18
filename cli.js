#!/usr/bin/env node

const { program } = require('commander');
const GPXParser = require('./lib/gpx-parser');
const DatabaseService = require('./lib/database-service');
const chalk = require('chalk');
const Table = require('cli-table3');
const boxen = require('boxen');
const ora = require('ora');
const inquirer = require('inquirer');
const fs = require('fs').promises;
const path = require('path');

/**
 * Cycling Calories Calculator - Command Line Interface
 * A comprehensive tool for analyzing GPX files and calculating cycling metrics
 */

const BANNER = `
🚴‍♂️ ${chalk.bold.blue('Cycling Calories Calculator')} 🚴‍♀️
${chalk.dim('Advanced GPX Analysis & Fitness Tracking')}
`;

class CyclingCLI {
    constructor() {
        this.parser = new GPXParser();
        this.databaseService = new DatabaseService();
        this.setupProgram();
    }

    setupProgram() {
        program
            .name('cycling-calc')
            .description('Analyze GPX files and calculate cycling metrics')
            .version('2.0.0')
            .option('-v, --verbose', 'enable verbose output')
            .option('--no-color', 'disable colored output');

        // Analyze command
        program
            .command('analyze <gpxFile>')
            .description('analyze a GPX file and display detailed metrics')
            .option('-o, --output <format>', 'output format: table, json, csv', 'table')
            .option('-s, --save <file>', 'save results to file')
            .option('--detailed', 'show detailed analysis including segments and zones')
            .option('--calories-only', 'show only calorie estimation')
            .action(this.analyzeCommand.bind(this));

        // Compare command
        program
            .command('compare <gpxFile1> <gpxFile2>')
            .description('compare two GPX files side by side')
            .option('-m, --metric <metric>', 'focus on specific metric: distance, speed, calories, elevation')
            .action(this.compareCommand.bind(this));

        // Batch command
        // The --save-to-db option enables saving analyzed GPX data to SQLite database
        // It automatically skips duplicates based on filename or ride content (distance, duration, start time)
        program
            .command('batch <directory>')
            .description('analyze all GPX files in a directory')
            .option('-r, --recursive', 'search recursively')
            .option('--summary', 'show only summary statistics')
            .option('--save-to-db', 'save analyzed rides to database (skips duplicates)')
            .action(this.batchCommand.bind(this));

        // Interactive command
        program
            .command('interactive')
            .alias('i')
            .description('start interactive mode')
            .action(this.interactiveCommand.bind(this));

        // Web command
        program
            .command('web')
            .description('start the web interface')
            .option('-p, --port <port>', 'port number', '8000')
            .option('--open', 'open browser automatically')
            .action(this.webCommand.bind(this));

        // Stats command
        program
            .command('stats <gpxFile>')
            .description('show quick stats for a GPX file')
            .action(this.statsCommand.bind(this));
    }

    async analyzeCommand(gpxFile, options) {
        try {
            console.log(BANNER);
            
            const spinner = ora(`Analyzing ${chalk.cyan(gpxFile)}`).start();
            
            // Check if file exists
            if (!await this.fileExists(gpxFile)) {
                spinner.fail(`File not found: ${gpxFile}`);
                process.exit(1);
            }

            const data = await this.parser.parse(gpxFile);
            spinner.succeed('Analysis complete!');

            if (options.caloriesOnly) {
                this.displayCaloriesOnly(data);
            } else {
                this.displayResults(data, options);
            }

            // Save results if requested
            if (options.save) {
                await this.saveResults(data, options.save, options.output);
                console.log(chalk.green(`Results saved to ${options.save}`));
            }

        } catch (error) {
            console.error(chalk.red('Error:'), error.message);
            if (options.verbose) {
                console.error(error.stack);
            }
            process.exit(1);
        }
    }

    async compareCommand(gpxFile1, gpxFile2, options) {
        try {
            console.log(BANNER);
            
            const spinner = ora('Comparing GPX files').start();
            
            const [data1, data2] = await Promise.all([
                this.parser.parse(gpxFile1),
                this.parser.parse(gpxFile2)
            ]);
            
            spinner.succeed('Comparison complete!');
            
            this.displayComparison(data1, data2, gpxFile1, gpxFile2, options);

        } catch (error) {
            console.error(chalk.red('Error:'), error.message);
            process.exit(1);
        }
    }

    async batchCommand(directory, options) {
        try {
            console.log(BANNER);
            
            const spinner = ora(`Scanning ${directory} for GPX files`).start();
            
            const gpxFiles = await this.findGPXFiles(directory, options.recursive);
            
            if (gpxFiles.length === 0) {
                spinner.fail('No GPX files found');
                return;
            }
            
            spinner.text = `Found ${gpxFiles.length} GPX files. Analyzing...`;
            
            // Initialize database if saving is requested
            if (options.saveToDb) {
                try {
                    await this.databaseService.initialize();
                } catch (dbError) {
                    spinner.fail(`Failed to initialize database: ${dbError.message}`);
                    return;
                }
            }
            
            const results = [];
            let savedCount = 0;
            let skippedCount = 0;
            
            for (let i = 0; i < gpxFiles.length; i++) {
                const file = gpxFiles[i];
                const filename = path.basename(file);
                
                try {
                    spinner.text = `Analyzing ${filename} (${i + 1}/${gpxFiles.length})`;
                    const data = await this.parser.parse(file);
                    
                    let dbResult = null;
                    if (options.saveToDb) {
                        try {
                            // Check for duplicates
                            const duplicateCheck = await this.databaseService.checkForDuplicate(
                                filename, 
                                {
                                    distance: data.summary.distance,
                                    duration: data.summary.totalTime / 60, // Convert to minutes
                                    startTime: data.summary.startTime
                                }
                            );
                            
                            if (duplicateCheck.isDuplicate) {
                                dbResult = {
                                    saved: false,
                                    skipped: true,
                                    reason: `Duplicate (${duplicateCheck.type}): ${duplicateCheck.existing.gpx_filename}`
                                };
                                skippedCount++;
                            } else {
                                // Save to database
                                spinner.text = `Saving ${filename} to database (${i + 1}/${gpxFiles.length})`;
                                const rideId = await this.databaseService.saveGPXAnalysis(data, filename);
                                dbResult = {
                                    saved: true,
                                    skipped: false,
                                    rideId: rideId
                                };
                                savedCount++;
                            }
                        } catch (dbError) {
                            dbResult = {
                                saved: false,
                                skipped: false,
                                error: `DB Error: ${dbError.message}`
                            };
                        }
                    }
                    
                    results.push({ 
                        file: filename, 
                        data, 
                        dbResult 
                    });
                } catch (error) {
                    results.push({ file: filename, error: error.message });
                }
            }
            
            let successMessage = `Analyzed ${results.length} files`;
            if (options.saveToDb) {
                successMessage += ` • Saved: ${savedCount} • Skipped: ${skippedCount}`;
            }
            spinner.succeed(successMessage);
            
            this.displayBatchResults(results, options);

        } catch (error) {
            console.error(chalk.red('Error:'), error.message);
            process.exit(1);
        }
    }

    async interactiveCommand() {
        console.clear();
        console.log(BANNER);
        
        while (true) {
            const { action } = await inquirer.prompt([{
                type: 'list',
                name: 'action',
                message: 'What would you like to do?',
                choices: [
                    { name: '📁 Analyze GPX file', value: 'analyze' },
                    { name: '⚖️  Compare two GPX files', value: 'compare' },
                    { name: '📊 Batch analyze directory', value: 'batch' },
                    { name: '🌐 Start web interface', value: 'web' },
                    { name: '🚪 Exit', value: 'exit' }
                ]
            }]);

            if (action === 'exit') {
                console.log(chalk.green('Goodbye! 🚴‍♂️'));
                break;
            }

            try {
                await this.handleInteractiveAction(action);
            } catch (error) {
                console.error(chalk.red('Error:'), error.message);
                await inquirer.prompt([{ type: 'input', name: 'continue', message: 'Press Enter to continue...' }]);
            }
        }
    }

    async webCommand(options) {
        console.log(BANNER);
        console.log(chalk.blue('Starting web interface...\n'));

        try {
            // Import and start the web server
            const startWebServer = require('./index');
            await startWebServer(parseInt(options.port), options.open);
        } catch (error) {
            console.error(chalk.red('Failed to start web server:'), error.message);
            process.exit(1);
        }
    }

    async statsCommand(gpxFile) {
        try {
            const spinner = ora(`Loading ${path.basename(gpxFile)}`).start();
            const data = await this.parser.parse(gpxFile);
            spinner.stop();

            this.displayQuickStats(data, gpxFile);
        } catch (error) {
            console.error(chalk.red('Error:'), error.message);
            process.exit(1);
        }
    }

    displayResults(data, options) {
        console.log('\n' + boxen(chalk.bold('📊 Analysis Results'), {
            padding: 1,
            borderColor: 'blue',
            borderStyle: 'round'
        }));

        if (options.output === 'json') {
            console.log(JSON.stringify(data, null, 2));
            return;
        }

        // Basic info
        this.displayBasicInfo(data);
        
        // Summary table
        this.displaySummaryTable(data.summary);
        
        // Detailed analysis
        if (options.detailed) {
            this.displayDetailedAnalysis(data.analysis);
            this.displaySegments(data.segments);
        }
    }

    displayBasicInfo(data) {
        console.log('\n' + chalk.bold('📋 Track Information'));
        console.log(`Name: ${chalk.cyan(data.metadata.name)}`);
        if (data.metadata.description) {
            console.log(`Description: ${data.metadata.description}`);
        }
        console.log(`Author: ${data.metadata.author}`);
        if (data.metadata.time) {
            console.log(`Created: ${chalk.yellow(data.metadata.time.toLocaleString())}`);
        }
        console.log(`Points: ${chalk.magenta(data.points.length.toLocaleString())}`);
    }

    displaySummaryTable(summary) {
        const table = new Table({
            head: [chalk.blue('Metric'), chalk.blue('Value'), chalk.blue('Unit')],
            style: { head: [], border: [] }
        });

        const formatTime = (seconds) => {
            const hours = Math.floor(seconds / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            const remainingSeconds = Math.floor(seconds % 60);
            return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
        };

        table.push(
            [chalk.green('Distance'), chalk.white(summary.distance.toFixed(2)), 'km'],
            [chalk.green('Total Time'), chalk.white(formatTime(summary.totalTime)), 'h:mm:ss'],
            [chalk.green('Moving Time'), chalk.white(formatTime(summary.movingTime)), 'h:mm:ss'],
            [chalk.green('Average Speed'), chalk.white(summary.avgSpeed.toFixed(1)), 'km/h'],
            [chalk.green('Max Speed'), chalk.white(summary.maxSpeed.toFixed(1)), 'km/h'],
            [chalk.green('Elevation Gain'), chalk.white(summary.elevationGain.toFixed(0)), 'm'],
            [chalk.green('Elevation Loss'), chalk.white(summary.elevationLoss.toFixed(0)), 'm']
        );

        if (summary.averageHeartRate) {
            table.push([chalk.green('Avg Heart Rate'), chalk.white(summary.averageHeartRate.toFixed(0)), 'bpm']);
        }
        if (summary.averagePower) {
            table.push([chalk.green('Avg Power'), chalk.white(summary.averagePower.toFixed(0)), 'W']);
        }

        console.log('\n' + table.toString());
    }

    displayCaloriesOnly(data) {
        const calories = data.analysis.caloriesBurned;
        
        console.log('\n' + boxen(
            `🔥 ${chalk.bold.red(calories.estimated)} calories burned\n` +
            `Method: ${chalk.dim(calories.method.replace('_', ' '))}`,
            {
                padding: 1,
                borderColor: 'red',
                borderStyle: 'double'
            }
        ));

        if (calories.breakdown.power) {
            console.log(`💪 Power-based calculation: ${chalk.yellow(calories.breakdown.power)} cal`);
        } else if (calories.breakdown.heartRate) {
            console.log(`❤️  Heart rate-based: ${chalk.yellow(calories.breakdown.heartRate)} cal`);
        } else {
            console.log(`📏 Distance-based: ${chalk.yellow(calories.breakdown.base)} cal`);
            console.log(`⛰️  Elevation bonus: ${chalk.yellow(calories.breakdown.elevation)} cal`);
        }
    }

    displayDetailedAnalysis(analysis) {
        console.log('\n' + chalk.bold('🔍 Detailed Analysis'));
        
        // Calories
        console.log('\n' + chalk.underline('Calories Burned:'));
        console.log(`Estimated: ${chalk.red.bold(analysis.caloriesBurned.estimated)} calories`);
        console.log(`Method: ${analysis.caloriesBurned.method}`);

        // Speed zones
        if (analysis.speedZones) {
            console.log('\n' + chalk.underline('Speed Zone Distribution:'));
            const speedTable = new Table({
                head: [chalk.blue('Zone'), chalk.blue('Percentage')],
                style: { head: [], border: [] }
            });

            Object.entries(analysis.speedZones).forEach(([zone, percentage]) => {
                speedTable.push([zone, `${percentage.toFixed(1)}%`]);
            });

            console.log(speedTable.toString());
        }

        // Heart rate zones
        if (analysis.heartRateZones) {
            console.log('\n' + chalk.underline('Heart Rate Zone Distribution:'));
            const hrTable = new Table({
                head: [chalk.blue('Zone'), chalk.blue('Percentage')],
                style: { head: [], border: [] }
            });

            Object.entries(analysis.heartRateZones).forEach(([zone, percentage]) => {
                hrTable.push([zone, `${percentage.toFixed(1)}%`]);
            });

            console.log(hrTable.toString());
        }

        // Power data
        if (analysis.powerZones) {
            console.log('\n' + chalk.underline('Power Analysis:'));
            console.log(`Average Power: ${chalk.yellow(analysis.powerZones.average.toFixed(0))} W`);
            console.log(`Maximum Power: ${chalk.yellow(analysis.powerZones.maximum.toFixed(0))} W`);
            if (analysis.powerZones.normalizedPower) {
                console.log(`Normalized Power: ${chalk.yellow(analysis.powerZones.normalizedPower.toFixed(0))} W`);
            }
        }
    }

    displaySegments(segments) {
        if (segments.length === 0) return;

        console.log('\n' + chalk.bold('🗂️ Ride Segments'));
        
        const segmentTable = new Table({
            head: [chalk.blue('Type'), chalk.blue('Distance'), chalk.blue('Elevation'), chalk.blue('Avg Grade'), chalk.blue('Max Grade')],
            style: { head: [], border: [] }
        });

        segments.forEach(segment => {
            const typeIcon = segment.type === 'climb' ? '⬆️' : segment.type === 'descent' ? '⬇️' : '➡️';
            segmentTable.push([
                `${typeIcon} ${segment.type}`,
                `${segment.distance.toFixed(2)} km`,
                `${segment.elevationChange > 0 ? '+' : ''}${segment.elevationChange.toFixed(0)} m`,
                `${(segment.avgGradient * 100).toFixed(1)}%`,
                `${(segment.maxGradient * 100).toFixed(1)}%`
            ]);
        });

        console.log(segmentTable.toString());
    }

    displayComparison(data1, data2, file1, file2, options) {
        console.log('\n' + boxen(chalk.bold('⚖️ GPX Comparison'), {
            padding: 1,
            borderColor: 'yellow',
            borderStyle: 'round'
        }));

        const table = new Table({
            head: [
                chalk.blue('Metric'),
                chalk.blue(path.basename(file1)),
                chalk.blue(path.basename(file2)),
                chalk.blue('Difference')
            ],
            style: { head: [], border: [] }
        });

        const metrics = [
            ['Distance (km)', data1.summary.distance, data2.summary.distance],
            ['Avg Speed (km/h)', data1.summary.avgSpeed, data2.summary.avgSpeed],
            ['Max Speed (km/h)', data1.summary.maxSpeed, data2.summary.maxSpeed],
            ['Elevation Gain (m)', data1.summary.elevationGain, data2.summary.elevationGain],
            ['Calories', data1.analysis.caloriesBurned.estimated, data2.analysis.caloriesBurned.estimated],
            ['Moving Time (min)', data1.summary.movingTime / 60, data2.summary.movingTime / 60]
        ];

        metrics.forEach(([metric, val1, val2]) => {
            const diff = val2 - val1;
            const diffStr = diff > 0 ? chalk.green(`+${diff.toFixed(1)}`) : chalk.red(diff.toFixed(1));
            const percentDiff = val1 !== 0 ? ` (${(diff / val1 * 100).toFixed(1)}%)` : '';
            
            table.push([
                metric,
                val1.toFixed(1),
                val2.toFixed(1),
                diffStr + percentDiff
            ]);
        });

        console.log(table.toString());
    }

    displayBatchResults(results, options) {
        console.log('\n' + boxen(chalk.bold('📊 Batch Analysis Results'), {
            padding: 1,
            borderColor: 'green',
            borderStyle: 'round'
        }));

        if (options.summary) {
            // Summary statistics
            const successful = results.filter(r => !r.error);
            const totalDistance = successful.reduce((sum, r) => sum + r.data.summary.distance, 0);
            const totalCalories = successful.reduce((sum, r) => sum + r.data.analysis.caloriesBurned.estimated, 0);
            const avgSpeed = successful.reduce((sum, r) => sum + r.data.summary.avgSpeed, 0) / successful.length;

            console.log(`\n📈 Summary of ${successful.length} rides:`);
            console.log(`Total Distance: ${chalk.cyan(totalDistance.toFixed(1))} km`);
            console.log(`Total Calories: ${chalk.red(totalCalories.toFixed(0))} cal`);
            console.log(`Average Speed: ${chalk.yellow(avgSpeed.toFixed(1))} km/h`);
            
            // Database summary if saving was enabled
            if (options.saveToDb) {
                const saved = results.filter(r => r.dbResult && r.dbResult.saved).length;
                const skipped = results.filter(r => r.dbResult && r.dbResult.skipped).length;
                const dbErrors = results.filter(r => r.dbResult && r.dbResult.error).length;
                
                console.log('\n💾 Database Summary:');
                console.log(`Saved to DB: ${chalk.green(saved)} rides`);
                if (skipped > 0) console.log(`Skipped (duplicates): ${chalk.yellow(skipped)} rides`);
                if (dbErrors > 0) console.log(`DB Errors: ${chalk.red(dbErrors)} rides`);
            }
        } else {
            // Detailed table
            const tableHead = [chalk.blue('File'), chalk.blue('Distance'), chalk.blue('Calories'), chalk.blue('Avg Speed'), chalk.blue('Status')];
            if (options.saveToDb) {
                tableHead.push(chalk.blue('Database'));
            }
            
            const table = new Table({
                head: tableHead,
                style: { head: [], border: [] }
            });

            results.forEach(result => {
                if (result.error) {
                    const row = [
                        result.file,
                        chalk.gray('—'),
                        chalk.gray('—'),
                        chalk.gray('—'),
                        chalk.red('Error')
                    ];
                    if (options.saveToDb) {
                        row.push(chalk.gray('—'));
                    }
                    table.push(row);
                } else {
                    const row = [
                        result.file,
                        `${result.data.summary.distance.toFixed(1)} km`,
                        `${result.data.analysis.caloriesBurned.estimated} cal`,
                        `${result.data.summary.avgSpeed.toFixed(1)} km/h`,
                        chalk.green('✓')
                    ];
                    
                    if (options.saveToDb) {
                        if (result.dbResult) {
                            if (result.dbResult.saved) {
                                row.push(chalk.green(`💾 Saved (#${result.dbResult.rideId})`));
                            } else if (result.dbResult.skipped) {
                                row.push(chalk.yellow('⚠️ Skipped (duplicate)'));
                            } else if (result.dbResult.error) {
                                row.push(chalk.red('❌ DB Error'));
                            } else {
                                row.push(chalk.gray('—'));
                            }
                        } else {
                            row.push(chalk.gray('—'));
                        }
                    }
                    
                    table.push(row);
                }
            });

            console.log(table.toString());
            
            // Show duplicate details if any
            if (options.saveToDb) {
                const duplicates = results.filter(r => r.dbResult && r.dbResult.skipped);
                if (duplicates.length > 0) {
                    console.log('\n' + chalk.yellow('⚠️ Skipped duplicates:'));
                    duplicates.forEach(dup => {
                        console.log(`  ${dup.file}: ${dup.dbResult.reason}`);
                    });
                }
                
                const dbErrors = results.filter(r => r.dbResult && r.dbResult.error);
                if (dbErrors.length > 0) {
                    console.log('\n' + chalk.red('❌ Database errors:'));
                    dbErrors.forEach(err => {
                        console.log(`  ${err.file}: ${err.dbResult.error}`);
                    });
                }
            }
        }
    }

    displayQuickStats(data, filename) {
        const summary = data.summary;
        const calories = data.analysis.caloriesBurned.estimated;

        console.log('\n' + boxen(
            `📁 ${chalk.bold(path.basename(filename))}\n\n` +
            `🏃‍♂️ ${chalk.cyan(summary.distance.toFixed(1))} km` + ' • ' +
            `🔥 ${chalk.red(calories)} cal` + ' • ' +
            `⚡ ${chalk.yellow(summary.avgSpeed.toFixed(1))} km/h` + ' • ' +
            `⛰️ ${chalk.green(summary.elevationGain.toFixed(0))} m`,
            {
                padding: 1,
                borderColor: 'cyan',
                borderStyle: 'round'
            }
        ));
    }

    async handleInteractiveAction(action) {
        switch (action) {
            case 'analyze':
                const { file } = await inquirer.prompt([{
                    type: 'input',
                    name: 'file',
                    message: 'Enter GPX file path:',
                    validate: async (input) => {
                        if (!input) return 'Please enter a file path';
                        if (!await this.fileExists(input)) return 'File does not exist';
                        return true;
                    }
                }]);

                const { detailed } = await inquirer.prompt([{
                    type: 'confirm',
                    name: 'detailed',
                    message: 'Show detailed analysis?',
                    default: true
                }]);

                await this.analyzeCommand(file, { detailed });
                break;

            case 'compare':
                const files = await inquirer.prompt([
                    {
                        type: 'input',
                        name: 'file1',
                        message: 'First GPX file:',
                        validate: async (input) => await this.fileExists(input) || 'File does not exist'
                    },
                    {
                        type: 'input',
                        name: 'file2',
                        message: 'Second GPX file:',
                        validate: async (input) => await this.fileExists(input) || 'File does not exist'
                    }
                ]);

                await this.compareCommand(files.file1, files.file2, {});
                break;

            case 'batch':
                const { directory } = await inquirer.prompt([{
                    type: 'input',
                    name: 'directory',
                    message: 'Enter directory path:',
                    default: '.'
                }]);

                const { recursive, summary, saveToDb } = await inquirer.prompt([
                    {
                        type: 'confirm',
                        name: 'recursive',
                        message: 'Search recursively?',
                        default: false
                    },
                    {
                        type: 'confirm',
                        name: 'summary',
                        message: 'Show summary only?',
                        default: false
                    },
                    {
                        type: 'confirm',
                        name: 'saveToDb',
                        message: 'Save rides to database? (skips duplicates)',
                        default: false
                    }
                ]);

                await this.batchCommand(directory, { recursive, summary, saveToDb });
                break;

            case 'web':
                await this.webCommand({ port: '8000', open: true });
                break;
        }

        console.log('\n');
        await inquirer.prompt([{ type: 'input', name: 'continue', message: 'Press Enter to continue...' }]);
        console.clear();
        console.log(BANNER);
    }

    async fileExists(filePath) {
        try {
            await fs.access(filePath);
            return true;
        } catch {
            return false;
        }
    }

    async findGPXFiles(directory, recursive = false) {
        const files = [];
        
        async function scanDir(dir) {
            const items = await fs.readdir(dir, { withFileTypes: true });
            
            for (const item of items) {
                const fullPath = path.join(dir, item.name);
                
                if (item.isFile() && item.name.toLowerCase().endsWith('.gpx')) {
                    files.push(fullPath);
                } else if (item.isDirectory() && recursive) {
                    await scanDir(fullPath);
                }
            }
        }
        
        await scanDir(directory);
        return files;
    }

    async saveResults(data, filename, format) {
        let content;
        
        switch (format) {
            case 'json':
                content = JSON.stringify(data, null, 2);
                break;
            case 'csv':
                content = this.convertToCSV(data);
                break;
            default:
                content = this.convertToText(data);
        }
        
        await fs.writeFile(filename, content);
    }

    convertToCSV(data) {
        // Simple CSV conversion for summary data
        const headers = ['Metric', 'Value', 'Unit'];
        const rows = [
            ['Distance', data.summary.distance.toFixed(2), 'km'],
            ['Average Speed', data.summary.avgSpeed.toFixed(1), 'km/h'],
            ['Max Speed', data.summary.maxSpeed.toFixed(1), 'km/h'],
            ['Elevation Gain', data.summary.elevationGain.toFixed(0), 'm'],
            ['Calories', data.analysis.caloriesBurned.estimated, 'cal']
        ];
        
        return [headers, ...rows].map(row => row.join(',')).join('\n');
    }

    convertToText(data) {
        return `GPX Analysis Report
===================

Track: ${data.metadata.name}
Author: ${data.metadata.author}
Date: ${data.metadata.time || 'Unknown'}

Summary:
--------
Distance: ${data.summary.distance.toFixed(2)} km
Average Speed: ${data.summary.avgSpeed.toFixed(1)} km/h
Max Speed: ${data.summary.maxSpeed.toFixed(1)} km/h
Elevation Gain: ${data.summary.elevationGain.toFixed(0)} m
Calories Burned: ${data.analysis.caloriesBurned.estimated} cal

Generated by Cycling Calories Calculator CLI
`;
    }

    run() {
        program.parse();
    }
}

// Run if called directly
if (require.main === module) {
    const cli = new CyclingCLI();
    cli.run();
}

module.exports = CyclingCLI;