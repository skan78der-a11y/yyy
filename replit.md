# Four.meme Voting Page

## Overview
This is a static website for the Four.meme memecoin voting page. It's a pre-built, bundled application that displays a voting interface for memecoin listings on the BNB Chain.

## Technology Stack
- **Frontend**: React (pre-bundled)
- **Server**: Node.js with Express
- **Port**: 5000 (required for Replit webview)

## Project Structure
- `index.html` - Main HTML file with embedded voting interface
- `bundle.js`, `main.js`, `fpbundle.js`, `modals.js` - Pre-bundled JavaScript
- `*.css` - Stylesheets
- `*.png`, `*.svg`, `*.otf` - Static assets (images and fonts)
- `server.js` - Express server to serve static files
- `package.json` - Node.js dependencies

## Setup
The project is configured to run on Replit with:
1. Node.js 20 runtime
2. Express server serving static files on port 5000
3. Cache-control headers to prevent caching issues
4. Workflow configured to auto-start the server

## Features
- **Visit Tracking**: Sends Telegram notifications when visitors access the website
  - Tracks visitor IP, user agent, timestamp, and path
  - Filters out static asset requests to avoid spam
  - Uses Telegram Bot API for real-time notifications
- **Animated Live Vote Feed**: Dynamic voting activity display
  - Shows new votes every 5 seconds with smooth slide-in animation
  - Uses 27 different profile pictures (a1-a28.svg)
  - Displays random wallet addresses and timestamps
  - Maintains up to 6 visible entries
  - Hover effects on profile pictures

## Environment Variables
- `TELEGRAM_BOT_TOKEN`: Bot token from @BotFather (format: XXXXXXXXX:XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX)
- `TELEGRAM_CHAT_ID`: Chat ID where notifications are sent (format: -XXXXXXXXXXXX)

## Recent Changes
- **2025-11-12**: Added visit tracking with Telegram notifications
  - Implemented middleware to track website visits
  - Integrated Telegram Bot API for real-time notifications
  - Added formatted messages with timestamp, IP, path, and user agent
- **2025-11-12**: Initial Replit environment setup
  - Created Express server for static file serving
  - Configured workflow to run on port 5000
  - Added cache control headers
  - Set up deployment configuration
