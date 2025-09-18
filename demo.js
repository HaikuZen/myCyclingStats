#!/usr/bin/env node

const chalk = require('chalk');
const inquirer = require('inquirer');
const { exec } = require('child_process');
const path = require('path');

/**
 * Interactive Demo for Cycling Calories Calculator v2.0
 * Showcases both CLI and Web interfaces
 */

const BANNER = `
🚴‍♂️ ${chalk.bold.blue('Cycling Calories Calculator v2.0')} 🚴‍♀️
${chalk.dim('Interactive Demo - Dual Interface Showcase')}
`;

async function main() {
    console.clear();
    console.log(BANNER);
    
    const { choice } = await inquirer.prompt([{
        type: 'list',
        name: 'choice',
        message: 'What would you like to demo?',
        choices: [
            { name: '🌐 Web Interface Demo', value: 'web' },
            { name: '🖥️  Command Line Interface Demo', value: 'cli' },
            { name: '📊 Feature Comparison', value: 'compare' },
            { name: '🚀 Quick Start Guide', value: 'guide' },
            { name: '🧪 Test with Sample Data', value: 'test' },
            { name: '🔧 Technical Overview', value: 'tech' },
            { name: '🚪 Exit', value: 'exit' }
        ]
    }]);

    switch (choice) {
        case 'web':
            await demoWebInterface();
            break;
        case 'cli':
            await demoCLI();
            break;
        case 'compare':
            await showComparison();
            break;
        case 'guide':
            await showQuickStart();
            break;
        case 'test':
            await testWithSampleData();
            break;
        case 'tech':
            await showTechnicalOverview();
            break;
        case 'exit':
            console.log(chalk.green('\nThanks for exploring Cycling Calories Calculator! 🚴‍♂️'));
            process.exit(0);
            break;
    }
    
    await continueDemo();
}

async function demoWebInterface() {
    console.log(`\n${chalk.bold('🌐 Web Interface Demo')}\n`);
    
    console.log('The web interface provides:');
    console.log('• 📁 Drag & drop GPX file upload');
    console.log('• 📊 Interactive charts with Chart.js');
    console.log('• 📅 Period range filtering');
    console.log('• 🌤️  Weather information display');
    console.log('• 🎨 Multiple themes (Light, Dark, Cupcake, Forest)');
    console.log('• 📱 Responsive design for all devices');
    console.log('• ⚡ HTMX-powered dynamic updates');
    
    const { startWeb } = await inquirer.prompt([{
        type: 'confirm',
        name: 'startWeb',
        message: 'Would you like to start the web server now?',
        default: true
    }]);
    
    if (startWeb) {
        console.log(chalk.blue('\n🚀 Starting web server...'));
        
        const { port } = await inquirer.prompt([{
            type: 'input',
            name: 'port',
            message: 'Port number:',
            default: '8000'
        }]);
        
        console.log(chalk.green(`\n✨ Web interface will start on http://localhost:${port}`));
        console.log(chalk.dim('Press Ctrl+C to stop the server\n'));
        
        exec(`node index-new.js --web --port ${port}`, (error, stdout, stderr) => {
            if (error) {
                console.error(chalk.red('Error starting web server:'), error.message);
                return;
            }
            console.log(stdout);
            if (stderr) console.error(stderr);
        });
        
        // Give server time to start
        setTimeout(() => {
            const start = process.platform === 'darwin' ? 'open' :
                         process.platform === 'win32' ? 'start' : 'xdg-open';
            exec(`${start} http://localhost:${port}`);
        }, 2000);
        
        return; // Don't continue to main menu
    }
}

async function demoCLI() {
    console.log(`\n${chalk.bold('🖥️  Command Line Interface Demo')}\n`);
    
    console.log('The CLI provides powerful features:');
    console.log('• 🔍 Single file analysis with detailed metrics');
    console.log('• ⚖️  Side-by-side comparison of rides');
    console.log('• 📁 Batch processing of directories');
    console.log('• 🎯 Interactive mode with guided prompts');
    console.log('• 💾 Multiple export formats (JSON, CSV, text)');
    console.log('• 🎨 Beautiful terminal output with colors');
    console.log('• 🔧 Scriptable and automation-friendly');
    
    console.log(`\n${chalk.underline('Available Commands:')}`);
    console.log(`${chalk.green('cycling-calc analyze <file.gpx>')}     - Analyze single GPX file`);
    console.log(`${chalk.green('cycling-calc compare <f1> <f2>')}      - Compare two GPX files`);
    console.log(`${chalk.green('cycling-calc batch <directory>')}      - Batch analyze directory`);
    console.log(`${chalk.green('cycling-calc interactive')}            - Interactive mode`);
    console.log(`${chalk.green('cycling-calc stats <file.gpx>')}       - Quick statistics`);
    console.log(`${chalk.green('cycling-calc web')}                   - Start web interface`);
    
    console.log(`\n${chalk.underline('Example Usage:')}`);
    console.log(`${chalk.cyan('# Analyze with detailed output')}`);
    console.log(`cycling-calc analyze ride.gpx --detailed`);
    console.log(`\n${chalk.cyan('# Compare two rides')}`);
    console.log(`cycling-calc compare ride1.gpx ride2.gpx`);
    console.log(`\n${chalk.cyan('# Batch process with summary')}`);
    console.log(`cycling-calc batch ./gpx-files --summary --recursive`);
    console.log(`\n${chalk.cyan('# Save results to JSON')}`);
    console.log(`cycling-calc analyze ride.gpx --output json --save results.json`);
    
    const { tryDemo } = await inquirer.prompt([{
        type: 'confirm',
        name: 'tryDemo',
        message: 'Would you like to try the interactive CLI mode?',
        default: true
    }]);
    
    if (tryDemo) {
        console.log(chalk.blue('\n🚀 Starting interactive CLI mode...'));
        exec('node cli.js interactive');
        return; // Don't continue to main menu
    }
}

async function showComparison() {
    console.log(`\n${chalk.bold('📊 Feature Comparison: CLI vs Web Interface')}\n`);
    
    const features = [
        ['Feature', 'CLI', 'Web Interface'],
        ['─'.repeat(20), '─'.repeat(10), '─'.repeat(15)],
        ['GPX Analysis', '✅ Advanced', '✅ Visual'],
        ['Calorie Calculation', '✅ Detailed', '✅ Real-time'],
        ['File Upload', '✅ Path-based', '✅ Drag & Drop'],
        ['Batch Processing', '✅ Directory scan', '❌ Single file'],
        ['Data Export', '✅ JSON/CSV/Text', '❌ View only'],
        ['File Comparison', '✅ Side-by-side', '❌ Not available'],
        ['Charts & Graphs', '❌ Text tables', '✅ Interactive'],
        ['Automation', '✅ Scriptable', '❌ Manual'],
        ['Themes', '❌ Terminal colors', '✅ Multiple themes'],
        ['Mobile Friendly', '❌ Desktop only', '✅ Responsive'],
        ['Real-time Updates', '❌ Static output', '✅ HTMX dynamic'],
        ['Offline Use', '✅ Fully offline', '✅ Offline capable']
    ];
    
    features.forEach((row, index) => {
        if (index === 0) {
            console.log(chalk.bold(row.join(' | ')));
        } else if (index === 1) {
            console.log(row.join('|'));
        } else {
            const [feature, cli, web] = row;
            const cliFormatted = cli.includes('✅') ? chalk.green(cli) : 
                               cli.includes('❌') ? chalk.red(cli) : cli;
            const webFormatted = web.includes('✅') ? chalk.green(web) : 
                               web.includes('❌') ? chalk.red(web) : web;
            console.log(`${feature} | ${cliFormatted} | ${webFormatted}`);
        }
    });
    
    console.log(`\n${chalk.bold('💡 Recommendation:')}`);
    console.log('• Use CLI for: automation, batch processing, integration, detailed analysis');
    console.log('• Use Web for: visual analysis, interactive exploration, mobile access, presentations');
}

async function showQuickStart() {
    console.log(`\n${chalk.bold('🚀 Quick Start Guide')}\n`);
    
    console.log(`${chalk.underline('1. Installation')}`);
    console.log(chalk.cyan('npm install'));
    console.log('# Installs all dependencies\n');
    
    console.log(`${chalk.underline('2. Start Web Interface')}`);
    console.log(chalk.cyan('npm start'));
    console.log('# Starts web server on http://localhost:8000\n');
    
    console.log(`${chalk.underline('3. Use CLI')}`);
    console.log(chalk.cyan('node index-new.js analyze your-ride.gpx'));
    console.log('# Analyzes a GPX file\n');
    
    console.log(`${chalk.underline('4. Install CLI Globally (Optional)')}`);
    console.log(chalk.cyan('npm run install-global'));
    console.log('# Enables "cycling-calc" command everywhere\n');
    
    console.log(`${chalk.underline('5. Interactive Mode')}`);
    console.log(chalk.cyan('cycling-calc interactive'));
    console.log('# Guided interface for all features\n');
    
    console.log(`${chalk.bold('📁 File Structure:')}`);
    console.log('├── index-new.js      # Main application');
    console.log('├── cli.js           # Command line interface');
    console.log('├── lib/             # Core parsing engine');
    console.log('├── index.html       # Web interface');
    console.log('└── package.json     # Configuration\n');
    
    console.log(`${chalk.bold('🎯 Next Steps:')}`);
    console.log('1. Get some GPX files from your cycling computer or app');
    console.log('2. Try the web interface for visual analysis');
    console.log('3. Use CLI for batch processing multiple files');
    console.log('4. Integrate with your existing workflows');
}

async function testWithSampleData() {
    console.log(`\n${chalk.bold('🧪 Testing with Sample Data')}\n`);
    
    console.log('This demo would normally:');
    console.log('• Generate sample GPX data');
    console.log('• Run analysis on test files');
    console.log('• Show expected output formats');
    console.log('• Demonstrate error handling\n');
    
    console.log(chalk.yellow('📝 Note: Sample GPX generation not implemented in this demo'));
    console.log('To test with real data:');
    console.log('1. Export a GPX file from Strava, Garmin Connect, or similar');
    console.log('2. Use: cycling-calc analyze your-file.gpx --detailed');
    console.log('3. Or drag & drop into the web interface\n');
    
    console.log(`${chalk.bold('Expected Output:')}`);
    console.log('┌─────────────────┬──────────┬──────┐');
    console.log('│ Metric          │ Value    │ Unit │');
    console.log('├─────────────────┼──────────┼──────┤');
    console.log('│ Distance        │ 42.5     │ km   │');
    console.log('│ Average Speed   │ 24.8     │ km/h │');
    console.log('│ Elevation Gain  │ 658      │ m    │');
    console.log('│ Calories        │ 1,247    │ cal  │');
    console.log('└─────────────────┴──────────┴──────┘');
}

async function showTechnicalOverview() {
    console.log(`\n${chalk.bold('🔧 Technical Overview')}\n`);
    
    console.log(`${chalk.underline('Architecture:')}`);
    console.log('• 🏗️  Unified application with dual interfaces');
    console.log('• 📦 Modular design with shared core engine');
    console.log('• 🔄 Single codebase for CLI and web functionality\n');
    
    console.log(`${chalk.underline('Core Technologies:')}`);
    console.log('• Node.js - Runtime environment');
    console.log('• Express.js - Web server framework');
    console.log('• HTMX 2.x - Dynamic web interactions');
    console.log('• Chart.js - Interactive data visualization');
    console.log('• DaisyUI + Tailwind CSS - Modern UI components');
    console.log('• Commander.js - CLI argument parsing');
    console.log('• Inquirer.js - Interactive prompts');
    console.log('• xml2js - GPX file parsing\n');
    
    console.log(`${chalk.underline('Key Components:')}`);
    console.log(`${chalk.green('GPXParser')} - Core parsing engine`);
    console.log('  • Extracts GPS coordinates, elevation, speed');
    console.log('  • Calculates distances using Haversine formula');
    console.log('  • Identifies ride segments (climbs, descents)');
    console.log('  • Analyzes performance zones\n');
    
    console.log(`${chalk.green('CyclingCLI')} - Command line interface`);
    console.log('  • Provides comprehensive CLI commands');
    console.log('  • Beautiful terminal output with colors');
    console.log('  • Interactive mode for guided workflows');
    console.log('  • Export capabilities (JSON, CSV, text)\n');
    
    console.log(`${chalk.green('Web Server')} - HTTP interface`);
    console.log('  • File upload with multer');
    console.log('  • HTMX-powered dynamic updates');
    console.log('  • RESTful API endpoints');
    console.log('  • Static file serving\n');
    
    console.log(`${chalk.underline('Data Flow:')}`);
    console.log('1. 📄 GPX file input (CLI path or web upload)');
    console.log('2. 🔍 XML parsing and validation');
    console.log('3. 📊 Data extraction and calculation');
    console.log('4. 🎯 Analysis and zone categorization');
    console.log('5. 📈 Output formatting (CLI tables or web HTML)');
}

async function continueDemo() {
    console.log('\n');
    const { continue: cont } = await inquirer.prompt([{
        type: 'confirm',
        name: 'continue',
        message: 'Return to main menu?',
        default: true
    }]);
    
    if (cont) {
        await main();
    } else {
        console.log(chalk.green('\nThanks for exploring Cycling Calories Calculator! 🚴‍♂️'));
        console.log(chalk.dim('Star us on GitHub: https://github.com/yourusername/cycling-calories-calculator'));
    }
}

// Start the demo
main().catch(error => {
    console.error(chalk.red('Demo error:'), error.message);
    process.exit(1);
});