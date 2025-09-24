# File to PDF Converter

A web-based application that converts Markdown and HTML files to PDF format using Node.js, Express, and Puppeteer.

## Features

- Convert Markdown files to PDF
- Convert HTML files to PDF
- Clean, modern web interface
- Automatic file cleanup after conversion
- Preview functionality for converted files

## Technical Stack

- **Backend**: Node.js with Express.js
- **Markdown Processing**: marked (v4.0.12)
- **PDF Generation**: Puppeteer (v19.7.0)
- **File Upload**: Multer (v1.4.4)
- **Frontend**: HTML/CSS (Responsive design)

## Project Structure

```
project/
├── node_modules/
├── uploads/          # Temporary storage for uploaded files
├── views/           
│   ├── index.html    # Main upload interface
│   └── preview.html  # Preview page for converted files
├── server.js        # Main application logic
├── package.json     # Project dependencies
└── package-lock.json
```

## API Endpoints

1. **/** (GET)
   - Serves the main upload interface

2. **/convert** (POST)
   - Handles Markdown file uploads
   - Converts Markdown to HTML
   - Redirects to preview page

3. **/convert-html** (POST)
   - Processes HTML file uploads
   - Directly converts to PDF

4. **/preview** (GET)
   - Shows HTML preview before PDF generation

5. **/generate-pdf** (GET)
   - Creates final PDF from HTML
   - Downloads the generated PDF
   - Cleans up temporary files

## Workflow

1. **Markdown to PDF**:
   - User uploads .md file
   - Server converts to HTML using marked
   - HTML is styled with basic CSS
   - Puppeteer generates PDF
   - PDF is sent to user
   - Temporary files are cleaned up

2. **HTML to PDF**:
   - User uploads .html file
   - Puppeteer directly converts to PDF
   - PDF is sent to user
   - Temporary files are cleaned up

## Security Features

- File type validation
- Automatic cleanup of uploaded files
- Sandboxed PDF generation using Puppeteer
- No persistent storage of user files

## System Requirements

- Node.js
- Modern web browser
- Internet connection for dependency installation

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the server:
   ```bash
   npm start
   ```

3. Access the application:
   - Open browser
   - Navigate to `http://localhost:3000`

## Notes

- The application runs on port 3000 by default
- Temporary files are stored in the `uploads` directory
- PDF generation uses A4 format with standard margins
- The application uses the new headless mode of Puppeteer
