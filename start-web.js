#!/usr/bin/env node

/**
 * Startup script for Cycling Calories Calculator Web Application
 * with Database Integration
 */

const startWebServer = require('./index-new');
const chalk = require('chalk');

// Configuration
const PORT = process.env.PORT || 8000;
const OPEN_BROWSER = process.env.OPEN_BROWSER !== 'false';

console.log(chalk.bold.blue('\n🚴‍♂️ Cycling Calories Calculator - Database Edition\n'));

async function main() {
    try {
        console.log(chalk.blue('🚀 Initializing web application...'));
        
        // Start the web server with database integration
        await startWebServer(PORT, OPEN_BROWSER);
        
        console.log(chalk.green('\n✅ Application started successfully!'));
        console.log(chalk.yellow('📊 Database integration: ENABLED'));
        console.log(chalk.cyan(`🌐 Web interface: http://localhost:${PORT}`));
        console.log(chalk.magenta('📱 Mobile friendly: YES'));
        console.log(chalk.gray('\n💡 Features available:'));
        console.log(chalk.gray('   • Global statistics from database'));
        console.log(chalk.gray('   • Real-time data visualization'));
        console.log(chalk.gray('   • GPX upload with automatic saving'));
        console.log(chalk.gray('   • Historical data analysis'));
        console.log(chalk.gray('   • Performance trends tracking'));
        
        console.log(chalk.dim('\n📖 Press Ctrl+C to stop the server'));
        
    } catch (error) {
        console.error(chalk.red('❌ Failed to start application:'), error.message);
        
        console.log(chalk.yellow('\n🔧 Troubleshooting:'));
        console.log('   • Make sure you have all dependencies installed: npm install');
        console.log('   • Check if the port is available');
        console.log('   • Ensure the database file is accessible');
        console.log('   • Try running with different port: PORT=3000 node start-web.js');
        
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log(chalk.blue('\n👋 Shutting down gracefully...'));
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log(chalk.blue('\n👋 Shutting down gracefully...'));
    process.exit(0);
});

// Start the application
main();