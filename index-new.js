#!/usr/bin/env node

const path = require('path');
const chalk = require('chalk');

/**
 * Unified Cycling Calories Calculator v2.0
 * Main entry point that routes to CLI or Web application
 */

// Check if running as CLI or web app
const args = process.argv.slice(2);
const isWebMode = args.includes('--web') || args.includes('-w');
const isQuiet = args.includes('--quiet') || args.includes('-q');

if (isWebMode) {
    // Start web server from web folder
    const webServerPath = path.join(__dirname, 'web', 'index-new.js');
    require(webServerPath);
} else {
    // If no arguments provided, show help
    if (args.length === 0) {
        showUsage();
    } else {
        // Delegate to CLI
        const CyclingCLI = require('./cli');
        const cli = new CyclingCLI();
        cli.run();
    }
}

function showUsage() {
    console.log(`\n🚴‍♂️ ${chalk.bold.blue('Cycling Calories Calculator')} v2.0.0\n`);
    console.log(chalk.bold('USAGE:'));
    console.log('  node index-new.js --web             Start web interface');
    console.log('  node index-new.js analyze <file.gpx> Analyze GPX file');
    console.log('  node index-new.js interactive        Interactive mode');
    console.log('  node index-new.js compare <f1> <f2>  Compare two GPX files');
    console.log('  node index-new.js batch <directory>  Batch analyze directory\n');
    
    console.log(chalk.bold('WEB INTERFACE:'));
    console.log('  npm run web                          Start web server');
    console.log('  npm start                            Same as above\n');
    
    console.log(chalk.bold('CLI EXAMPLES:'));
    console.log('  cycling-calc analyze ride.gpx --detailed');
    console.log('  cycling-calc compare ride1.gpx ride2.gpx');
    console.log('  cycling-calc batch ./gpx-files --recursive\n');
    
    console.log(chalk.bold('PROJECT STRUCTURE:'));
    console.log('  /web/                                Web application files');
    console.log('  /web/test/                           Web application tests');
    console.log('  /lib/                                Shared libraries');
    console.log('  /cli.js                              Command-line interface\n');
    
    console.log(chalk.dim('For more help: cycling-calc --help'));
}