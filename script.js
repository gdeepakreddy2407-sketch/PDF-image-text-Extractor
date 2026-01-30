// Initialize PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';

// Global variables
let selectedFile = null;
let extractedResults = [];

// DOM Elements
const dropZone = document.getElementById('dropZone');
const browseBtn = document.getElementById('browseBtn');
const fileInput = document.getElementById('fileInput');
const selectedFileDiv = document.getElementById('selectedFile');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const removeFileBtn = document.getElementById('removeFile');
const extractBtn = document.getElementById('extractBtn');
const btnText = document.getElementById('btnText');
const spinner = document.getElementById('spinner');
const progressContainer = document.getElementById('progressContainer');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const resultsContent = document.getElementById('resultsContent');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const languageSelect = document.getElementById('languageSelect');

// Event Listeners
browseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
});
dropZone.addEventListener('dragover', handleDragOver);
dropZone.addEventListener('dragleave', handleDragLeave);
dropZone.addEventListener('drop', handleDrop);
fileInput.addEventListener('change', handleFileSelect);
removeFileBtn.addEventListener('click', removeFile);
extractBtn.addEventListener('click', extractText);
copyBtn.addEventListener('click', copyAllText);
downloadBtn.addEventListener('click', downloadText);

// Drag and Drop Handlers
function handleDragOver(e) {
    e.preventDefault();
    dropZone.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type === 'application/pdf') {
        handleFile(files[0]);
    } else {
        alert('Please drop a valid PDF file');
    }
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        handleFile(file);
    }
}

function handleFile(file) {
    selectedFile = file;
    
    // Update UI
    dropZone.style.display = 'none';
    selectedFileDiv.style.display = 'flex';
    fileName.textContent = file.name;
    fileSize.textContent = formatFileSize(file.size);
    extractBtn.disabled = false;
    
    // Reset results
    resetResults();
}

function removeFile() {
    selectedFile = null;
    fileInput.value = '';
    dropZone.style.display = 'block';
    selectedFileDiv.style.display = 'none';
    extractBtn.disabled = true;
    resetResults();
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function cleanText(text) {
    if (!text) return '';
    
    // Split into lines
    let lines = text.split('\n');
    
    // First, clean each line individually
    lines = lines.map(line => {
        line = line.trim();
        
        // Remove trailing garbage characters
        line = line.replace(/[\|\[\]\{\}\(\)\$\&\%\#\@\*\+\=\<\>\?\^\~\`\_\-\:\;\\\/\.]+$/g, '').trim();
        
        // Remove leading garbage brackets and symbols
        line = line.replace(/^[\[\{\(\|\$\&\%\#\@]+/g, '').trim();
        
        // Remove standalone single characters at line end preceded by space
        line = line.replace(/\s+[A-Z§£€¢¥]\s*$/g, '').trim();
        
        // Remove codes/patterns in brackets
        line = line.replace(/\[[A-Z0-9\s]+$/g, '').trim();
        
        return line;
    });
    
    // Filter out noise lines
    lines = lines.filter(line => {
        line = line.trim();
        
        // Remove empty lines
        if (line.length === 0) return false;
        
        // Remove very short fragments (likely noise) - increased threshold
        if (line.length <= 3) return false;
        
        // Count actual letters (Hindi and English)
        const letterCount = (line.match(/[a-zA-Z\u0900-\u097F]/g) || []).length;
        const letterRatio = letterCount / line.length;
        
        // Keep only lines with substantial letter content
        if (letterRatio < 0.5) return false;
        
        // Remove lines with too many spaces between characters (OCR artifacts)
        if (/[a-zA-Z]\s[a-zA-Z]\s[a-zA-Z]/.test(line) && line.length < 10) return false;
        
        // Remove lines that are mostly special characters
        const specialCharRatio = (line.match(/[^a-zA-Z0-9\s\u0900-\u097F]/g) || []).length / line.length;
        if (specialCharRatio > 0.4) return false;
        
        // Remove lines that are just numbers, symbols, or codes
        if (/^[0-9\.\-\:\'\\_\(\)\[\]\|\>\<\&\$\%\@\#\*\+\=\{\}\"\;\,\!\/\\\\\?\^]+$/.test(line)) return false;
        
        // Remove single or double character lines with special chars
        if (line.length <= 4 && /[^a-zA-Z\u0900-\u097F]/.test(line)) return false;
        
        // Remove common OCR garbage patterns
        if (/^[A-Z]{1,2}\s*[^a-zA-Z]/.test(line)) return false; // "E -" or "S J"
        if (/^[\-\.\:]\s*[A-Z]{1,2}/.test(line)) return false; // "- E" or ": LA"
        if (/^[A-Z]\s[a-z]\s[a-z]/.test(line)) return false; // "Y e :"
        
        // Remove watermark-like patterns
        if (/^[A-Z][a-z]*[0-9]{3,}/.test(line)) return false;
        if (/^\([A-Z0-9]+\)/.test(line)) return false;
        if (/^\(.*\)$/.test(line) && line.length < 15) return false;
        
        // Remove lines with mixed case single letters and symbols
        if (/^[A-Za-z]\s*[\|\>\<\:\.\,]/.test(line)) return false;
        
        // Must have at least one sequence of 3+ connected letters
        if (!/[a-zA-Z\u0900-\u097F]{3,}/.test(line)) return false;
        
        return true;
    });
    
    // Join lines into sentences (break only at ., !, or ?)
    let sentences = [];
    let currentSentence = [];
    
    for (let line of lines) {
        currentSentence.push(line);
        
        // Check if line ends with sentence-ending punctuation
        if (/[\.\!\?]$/.test(line)) {
            sentences.push(currentSentence.join(' '));
            currentSentence = [];
        }
    }
    
    // Add any remaining text as a sentence
    if (currentSentence.length > 0) {
        sentences.push(currentSentence.join(' '));
    }
    
    // Join sentences with line breaks
    let cleaned = sentences.join('\n\n').trim();
    
    // Clean up extra whitespace within sentences
    cleaned = cleaned.replace(/\s+/g, ' ');
    
    // Restore line breaks between sentences
    cleaned = cleaned.replace(/\n\n/g, '\n\n');
    
    return cleaned;
}

function resetResults() {
    extractedResults = [];
    resultsContent.innerHTML = `
        <div class="empty-state">
            <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
            <p>Upload a PDF and click "Extract Text" to see the results here</p>
        </div>
    `;
    copyBtn.disabled = true;
    downloadBtn.disabled = true;
}

async function extractText() {
    if (!selectedFile) return;
    
    // Update UI
    extractBtn.disabled = true;
    btnText.textContent = 'Processing...';
    spinner.style.display = 'block';
    progressContainer.style.display = 'block';
    extractedResults = [];
    
    try {
        const arrayBuffer = await selectedFile.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
        const totalPages = pdf.numPages;
        
        resultsContent.innerHTML = '<p style="text-align: center; color: #666;">Processing pages...</p>';
        
        const selectedLanguage = languageSelect.value;
        
        // Process pages in parallel batches for speed
        const BATCH_SIZE = 4; // Process 4 pages simultaneously
        const results = new Array(totalPages); // Pre-allocate array to maintain order
        let completedPages = 0;
        
        // Create batches of page numbers
        const batches = [];
        for (let i = 1; i <= totalPages; i += BATCH_SIZE) {
            const batch = [];
            for (let j = i; j < i + BATCH_SIZE && j <= totalPages; j++) {
                batch.push(j);
            }
            batches.push(batch);
        }
        
        // Process each batch in parallel
        for (const batch of batches) {
            const batchPromises = batch.map(async (pageNum) => {
                try {
                    const page = await pdf.getPage(pageNum);
                    const viewport = page.getViewport({ scale: 2.0 });
                    
                    // Create canvas
                    const canvas = document.createElement('canvas');
                    const context = canvas.getContext('2d');
                    canvas.width = viewport.width;
                    canvas.height = viewport.height;
                    
                    // Render PDF page to canvas
                    await page.render({
                        canvasContext: context,
                        viewport: viewport,
                        intent: 'print'
                    }).promise;
                    
                    // Perform OCR on the canvas
                    const result = await Tesseract.recognize(
                        canvas,
                        selectedLanguage,
                        {
                            logger: info => {
                                if (info.status === 'recognizing text') {
                                    const baseProgress = (completedPages / totalPages) * 100;
                                    const currentProgress = (info.progress / BATCH_SIZE / batches.length) * 100;
                                    progressFill.style.width = (baseProgress + currentProgress) + '%';
                                }
                            }
                        }
                    );
                    
                    // Clean the extracted text
                    const cleanedText = cleanText(result.data.text);
                    
                    return {
                        pageNumber: pageNum,
                        text: cleanedText,
                        confidence: result.data.confidence
                    };
                    
                } catch (error) {
                    console.error(`Error processing page ${pageNum}:`, error);
                    return {
                        pageNumber: pageNum,
                        text: `Error processing this page: ${error.message}`,
                        confidence: 0
                    };
                }
            });
            
            // Wait for all pages in this batch to complete
            const batchResults = await Promise.all(batchPromises);
            
            // Store results in correct position
            batchResults.forEach(result => {
                results[result.pageNumber - 1] = result;
                completedPages++;
            });
            
            // Update progress and display
            const progress = (completedPages / totalPages) * 100;
            progressFill.style.width = progress + '%';
            progressText.textContent = `Processing pages ${batch[0]}-${batch[batch.length - 1]} of ${totalPages}... (${completedPages}/${totalPages} completed)`;
            
            // Update results display with completed pages
            extractedResults = results.filter(r => r !== undefined);
            displayResults();
        }
        
        // Final update
        progressFill.style.width = '100%';
        progressText.textContent = 'Extraction complete!';
        
        // Enable action buttons
        copyBtn.disabled = false;
        downloadBtn.disabled = false;
        
        // Hide progress after a delay
        setTimeout(() => {
            progressContainer.style.display = 'none';
        }, 2000);
        
    } catch (error) {
        console.error('Error processing PDF:', error);
        resultsContent.innerHTML = `
            <div class="empty-state">
                <p style="color: #d63031;">Error: ${error.message}</p>
            </div>
        `;
    } finally {
        // Reset button
        extractBtn.disabled = false;
        btnText.textContent = 'Extract Text';
        spinner.style.display = 'none';
    }
}

function displayResults() {
    if (extractedResults.length === 0) {
        resetResults();
        return;
    }
    
    resultsContent.innerHTML = extractedResults.map(result => {
        const confidenceClass = 
            result.confidence >= 80 ? 'confidence-high' : 
            result.confidence >= 50 ? 'confidence-medium' : 
            'confidence-low';
        
        const confidenceText = result.confidence > 0 
            ? `Confidence: ${result.confidence.toFixed(1)}%` 
            : '';
        
        return `
            <div class="page-result">
                <div class="page-header">
                    <span class="page-number">Page ${result.pageNumber}</span>
                    ${confidenceText ? `<span class="page-confidence ${confidenceClass}">${confidenceText}</span>` : ''}
                </div>
                <div class="page-text">${result.text || '<em style="color: #999;">No text detected on this page</em>'}</div>
            </div>
        `;
    }).join('');
}

function copyAllText() {
    const allText = extractedResults.map(result => 
        `=== Page ${result.pageNumber} ===\n${result.text}\n`
    ).join('\n');
    
    navigator.clipboard.writeText(allText).then(() => {
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            Copied!
        `;
        setTimeout(() => {
            copyBtn.innerHTML = originalText;
        }, 2000);
    }).catch(err => {
        alert('Failed to copy text: ' + err);
    });
}

function downloadText() {
    const allText = extractedResults.map(result => 
        `=== Page ${result.pageNumber} ===\nConfidence: ${result.confidence.toFixed(1)}%\n\n${result.text}\n\n`
    ).join('\n' + '='.repeat(50) + '\n\n');
    
    const blob = new Blob([allText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedFile.name.replace('.pdf', '_extracted.txt');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
