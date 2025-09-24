const express = require('express');
const multer = require('multer');
const marked = require('marked');
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const port = 3000;

// Set up multer for handling file uploads
const storage = multer.diskStorage({
    destination: 'uploads/',
    filename: function(req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });

// Serve static files from public directory
app.use(express.static('public'));

// Serve files from uploads directory
app.use('/uploads', express.static('uploads'));

// Create uploads directory if it doesn't exist
(async () => {
    try {
        await fs.mkdir('uploads');
    } catch (err) {
        if (err.code !== 'EEXIST') {
            console.error('Error creating uploads directory:', err);
        }
    }
})();

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.post('/convert', upload.single('markdown'), async (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded');
    }

    try {
        // Read the uploaded markdown file
        const markdownContent = await fs.readFile(req.file.path, 'utf-8');
        
        // Convert markdown to HTML
        const htmlContent = marked.parse(markdownContent);

        // Create a unique filename for the HTML
        const htmlFilename = req.file.filename + '.html';
        const htmlPath = path.join('uploads', htmlFilename);

        // Save HTML content to a temporary file
        await fs.writeFile(htmlPath, `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        line-height: 1.6;
                        max-width: 800px;
                        margin: 0 auto;
                        padding: 20px;
                    }
                </style>
            </head>
            <body>
                ${htmlContent}
            </body>
            </html>
        `);

        // Clean up the original markdown file
        await fs.unlink(req.file.path);

        // Redirect to preview page with the HTML filename
        res.redirect(`/preview?file=${htmlFilename}`);

    } catch (error) {
        console.error('Error processing file:', error);
        res.status(500).send('Error processing file');
    }
});

app.get('/preview', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'preview.html'));
});

app.get('/generate-pdf', async (req, res) => {
    const htmlFile = req.query.file;
    if (!htmlFile) {
        return res.status(400).send('No HTML file specified');
    }

    try {
        const htmlPath = path.join(__dirname, 'uploads', htmlFile);
        const pdfPath = path.join(__dirname, 'uploads', htmlFile.replace('.html', '.pdf'));

        // Launch puppeteer
        const browser = await puppeteer.launch({
            headless: 'new',  // Using new headless mode
            args: ['--no-sandbox']
        });
        const page = await browser.newPage();

        // Load HTML file
        const htmlContent = await fs.readFile(htmlPath, 'utf-8');
        await page.setContent(htmlContent, {
            waitUntil: 'networkidle0'
        });

        // Generate PDF
        await page.pdf({
            path: pdfPath,
            format: 'A4',
            margin: {
                top: '20px',
                right: '20px',
                bottom: '20px',
                left: '20px'
            }
        });

        await browser.close();

        // Send PDF file
        res.download(pdfPath, 'converted.pdf', async (err) => {
            if (err) {
                console.error('Error sending PDF:', err);
            }
            // Clean up files after sending
            try {
                await fs.unlink(htmlPath);
                await fs.unlink(pdfPath);
            } catch (cleanupErr) {
                console.error('Error cleaning up files:', cleanupErr);
            }
        });

    } catch (error) {
        console.error('Error generating PDF:', error);
        res.status(500).send('Error generating PDF');
    }
});

app.post('/convert-html', upload.single('html'), async (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded');
    }

    try {
        // Check if it's an HTML file
        if (!req.file.originalname.match(/\.(html|htm)$/)) {
            return res.status(400).send('Please upload an HTML file');
        }

        const htmlPath = req.file.path;
        const pdfPath = path.join('uploads', `${Date.now()}-output.pdf`);

        // Launch puppeteer
        const browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox']
        });
        const page = await browser.newPage();

        // Read and load HTML content
        const htmlContent = await fs.readFile(htmlPath, 'utf-8');
        await page.setContent(htmlContent, {
            waitUntil: 'networkidle0'
        });

        // Generate PDF
        await page.pdf({
            path: pdfPath,
            format: 'A4',
            margin: {
                top: '20px',
                right: '20px',
                bottom: '20px',
                left: '20px'
            }
        });

        await browser.close();

        // Send PDF file
        res.download(pdfPath, 'converted.pdf', async (err) => {
            if (err) {
                console.error('Error sending PDF:', err);
            }
            // Clean up files after sending
            try {
                await fs.unlink(htmlPath);
                await fs.unlink(pdfPath);
            } catch (cleanupErr) {
                console.error('Error cleaning up files:', cleanupErr);
            }
        });

    } catch (error) {
        console.error('Error generating PDF:', error);
        res.status(500).send('Error generating PDF');
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
