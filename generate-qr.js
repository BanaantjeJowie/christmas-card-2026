import qrCode from 'qrcode'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const URL = 'https://kerstkaart.banaantjejowie.com'
const OUTPUT_DIR = path.join(__dirname, 'output')

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true })
}

// Generate QR code
async function generateQRCode() {
  try {
    // Generate SVG
    const svgPath = path.join(OUTPUT_DIR, 'qr-code.svg')
    await qrCode.toFile(svgPath, URL, {
      errorCorrectionLevel: 'H',
      margin: 2,
      scale: 4,
    })
    console.log('✅ SVG QR code generated:', svgPath)

    // Generate PNG
    const pngPath = path.join(OUTPUT_DIR, 'qr-code.png')
    await qrCode.toFile(pngPath, URL, {
      errorCorrectionLevel: 'H',
      margin: 2,
      scale: 10,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    })
    console.log('✅ PNG QR code generated:', pngPath)

    // Print summary
    console.log('\n📊 QR Code Summary:')
    console.log(`   URL: ${URL}`)
    console.log(`   Error Correction: High (H)`)
    console.log(`   SVG Size: ${fs.statSync(svgPath).size} bytes`)
    console.log(`   PNG Size: ${fs.statSync(pngPath).size} bytes`)
    console.log('\n🖨️  Recommended Print Size:')
    console.log('   - SVG: Scalable, suitable for any size')
    console.log('   - PNG: 300x300 pixels at 300 DPI = 2.54 x 2.54 cm')
    console.log('   - PNG: 600x600 pixels at 300 DPI = 5.08 x 5.08 cm')
    console.log('\n✅ QR codes generated successfully!')
  } catch (error) {
    console.error('❌ Error generating QR code:', error)
    process.exit(1)
  }
}

generateQRCode()
