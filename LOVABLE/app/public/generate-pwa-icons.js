import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Icon sizes we need for PWA
const iconSizes = [
    { size: 192, name: 'icon-192x192.png' },
    { size: 512, name: 'icon-512x512.png' },
    { size: 180, name: 'icon-180x180.png' },
    { size: 152, name: 'icon-152x152.png' },
    { size: 144, name: 'icon-144x144.png' },
    { size: 120, name: 'icon-120x120.png' },
    { size: 114, name: 'icon-114x114.png' },
    { size: 96, name: 'icon-96x96.png' },
    { size: 76, name: 'icon-76x76.png' },
    { size: 72, name: 'icon-72x72.png' },
    { size: 60, name: 'icon-60x60.png' },
    { size: 57, name: 'icon-57x57.png' },
    { size: 32, name: 'icon-32x32.png' },
    { size: 16, name: 'icon-16x16.png' }
];

async function generateIcons() {
    console.log('🏆 Starting PWA icon generation from SVG...');

    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();

    // Read the SVG file
    const svgPath = path.join(__dirname, 'icon.svg');
    const svgContent = fs.readFileSync(svgPath, 'utf-8');

    for (const icon of iconSizes) {
        console.log(`📸 Generating ${icon.name}...`);

        // Set viewport to the icon size
        await page.setViewport({
            width: icon.size,
            height: icon.size,
            deviceScaleFactor: 1
        });

        // Create HTML with the SVG scaled to fit
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { margin: 0; padding: 0; overflow: hidden; }
                    svg { width: 100%; height: 100%; }
                </style>
            </head>
            <body>
                <div style="width: ${icon.size}px; height: ${icon.size}px;">
                    ${svgContent.replace('width="512"', `width="${icon.size}"`).replace('height="512"', `height="${icon.size}"`)}
                </div>
            </body>
            </html>
        `;

        await page.setContent(html);

        // Take screenshot and save as PNG
        const outputPath = path.join(__dirname, icon.name);
        await page.screenshot({
            path: outputPath,
            omitBackground: false
        });

        console.log(`✅ Created: ${icon.name}`);
    }

    await browser.close();

    console.log('\n🎉 All PWA icons generated successfully!');
    console.log('\n📱 Mobile PWA Installation Requirements:');
    console.log('1. ✅ Manifest.json with maskable icons');
    console.log('2. ✅ Service Worker registered');
    console.log('3. ✅ HTTPS connection (or localhost for testing)');
    console.log('4. ✅ PNG icons in multiple sizes');
    console.log('\n🔄 Next steps:');
    console.log('1. Clear browser cache on mobile device');
    console.log('2. Visit the site in Chrome or Safari');
    console.log('3. Look for "Add to Home Screen" prompt');
}

generateIcons().catch(console.error);