# PDF Text Extractor with OCR

A beautiful, modern web application that extracts text from image-based PDFs using advanced OCR (Optical Character Recognition) technology.

## Features

✨ **Advanced OCR Technology**
- Powered by Tesseract.js for accurate text recognition
- Supports multiple languages including English, Hindi, Spanish, French, German, Chinese, Japanese, and Arabic
- High-quality text extraction from image-based PDFs

📄 **PDF Processing**
- Multi-page PDF support
- High-resolution rendering for better OCR accuracy
- Real-time progress tracking

🎨 **Beautiful User Interface**
- Modern, gradient design
- Drag & drop file upload
- Responsive layout for all devices
- Real-time results display with page numbers
- Confidence scores for each page

🛠️ **Convenient Features**
- Copy all extracted text to clipboard
- Download extracted text as .txt file
- Page-by-page results with confidence indicators
- Language selection for better accuracy

## How to Use

1. **Open the Application**
   - Simply open `index.html` in any modern web browser (Chrome, Firefox, Safari, Edge)

2. **Upload Your PDF**
   - Drag & drop your PDF file onto the upload area, OR
   - Click "Browse Files" to select a PDF from your computer

3. **Select Language**
   - Choose the appropriate language(s) for your PDF
   - Default is "English + Hindi" for mixed-language documents

4. **Extract Text**
   - Click the "Extract Text" button
   - Watch the progress bar as each page is processed
   - Results appear in real-time on the right side

5. **Use the Results**
   - View extracted text organized by page number
   - See confidence scores for accuracy assessment
   - Click "Copy All" to copy all text to clipboard
   - Click "Download" to save as a text file

## Technical Details

### Technologies Used
- **PDF.js** (v3.11.174) - For PDF rendering and processing
- **Tesseract.js** (v4.1.1) - For OCR text recognition
- **Vanilla JavaScript** - No frameworks required
- **CSS3** - Modern styling with gradients and animations

### Browser Requirements
- Modern web browser with JavaScript enabled
- Recommended: Chrome, Firefox, Safari, or Edge (latest versions)
- Internet connection required (for CDN resources)

### Supported Languages
- English (eng)
- Hindi (हिंदी) (hin)
- Spanish (spa)
- French (fra)
- German (deu)
- Chinese Simplified (chi_sim)
- Japanese (jpn)
- Arabic (ara)
- Multi-language combinations (e.g., English + Hindi)

## Performance Tips

1. **For Best Results:**
   - Use high-quality PDF scans
   - Ensure text in images is clear and not too small
   - Select the correct language for your document

2. **Processing Time:**
   - Depends on PDF size and number of pages
   - Typical processing: 5-15 seconds per page
   - Progress bar shows real-time status

3. **File Size:**
   - Works with PDFs of any size
   - Larger files may take longer to process
   - Browser memory may limit very large PDFs (100+ pages)

## How It Works

1. **PDF to Image Conversion:**
   - Each PDF page is rendered to a high-resolution canvas
   - Scale factor of 2.0 ensures better OCR accuracy

2. **OCR Processing:**
   - Tesseract.js analyzes each canvas image
   - Recognizes text patterns using trained language models
   - Returns text with confidence scores

3. **Results Display:**
   - Real-time updates as each page completes
   - Page numbers and confidence scores displayed
   - Text formatted for readability

## Troubleshooting

**Issue: No text detected**
- Solution: Ensure PDF contains actual images, not already-selectable text
- Try adjusting language selection

**Issue: Low confidence scores**
- Solution: Original PDF may have poor image quality
- Try rescanning the document at higher resolution

**Issue: Wrong characters**
- Solution: Select the correct language for your document
- For mixed languages, use combination options (e.g., "English + Hindi")

**Issue: Slow processing**
- Solution: This is normal for large PDFs
- Consider splitting very large documents

## Privacy & Security

- All processing happens in your browser
- No files are uploaded to any server
- Your data never leaves your computer
- Completely offline-capable (after initial CDN resource load)

## Credits

Built with:
- [PDF.js](https://mozilla.github.io/pdf.js/) by Mozilla
- [Tesseract.js](https://tesseract.projectnaptha.com/) - JavaScript OCR

## License

Free to use for personal and commercial projects.
