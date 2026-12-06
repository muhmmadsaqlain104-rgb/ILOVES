// Configure PDF.js Worker
if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

const { PDFDocument, rgb, degrees, StandardFonts } = PDFLib;

// Tool Metadata
const TOOLS = {
  merge: {
    title: 'Merge PDF',
    desc: 'Combine multiple PDF files into one single document.',
    accept: '.pdf',
    multiple: true,
    hint: 'Select 2 or more .PDF files',
    btnText: 'Merge PDFs'
  },
  split: {
    title: 'Split PDF',
    desc: 'Extract specific pages (e.g., 1-3, 5) into a new PDF.',
    accept: '.pdf',
    multiple: false,
    hint: 'Accepts a single .PDF file',
    btnText: 'Split PDF'
  },
  img2pdf: {
    title: 'JPG / PNG to PDF',
    desc: 'Convert one or multiple images into a clean PDF document.',
    accept: 'image/jpeg,image/png',
    multiple: true,
    hint: 'Accepts .JPG and .PNG images',
    btnText: 'Convert to PDF'
  },
  pdf2jpg: {
    title: 'PDF to JPG',
    desc: 'Export all pages of your PDF as high-resolution JPGs in a ZIP.',
    accept: '.pdf',
    multiple: false,
    hint: 'Accepts a single .PDF file',
    btnText: 'Convert to JPG (ZIP)'
  },
  rotate: {
    title: 'Rotate PDF',
    desc: 'Rotate all pages of your PDF clockwise and save permanently.',
    accept: '.pdf',
    multiple: false,
    hint: 'Accepts a single .PDF file',
    btnText: 'Rotate & Download'
  },
  remove: {
    title: 'Remove Pages',
    desc: 'Delete specific page numbers from your PDF document.',
    accept: '.pdf',
    multiple: false,
    hint: 'Accepts a single .PDF file',
    btnText: 'Remove Pages'
  },
  watermark: {
    title: 'Add Watermark',
    desc: 'Stamp custom text across every page of your PDF.',
    accept: '.pdf',
    multiple: false,
    hint: 'Accepts a single .PDF file',
    btnText: 'Add Watermark'
  },
  pagenumbers: {
    title: 'Add Page Numbers',
    desc: 'Insert clean page numbering at the bottom of every page.',
    accept: '.pdf',
    multiple: false,
    hint: 'Accepts a single .PDF file',
    btnText: 'Add Page Numbers'
  }
};

// State
let currentTool = null;
let selectedFiles = [];

// DOM Elements
const heroSection = document.getElementById('heroSection');
const toolsGridSection = document.getElementById('toolsGridSection');
const workspaceSection = document.getElementById('workspaceSection');
const activeToolTitle = document.getElementById('activeToolTitle');
const activeToolDesc = document.getElementById('activeToolDesc');
const fileTypeHint = document.getElementById('fileTypeHint');
const fileInput = document.getElementById('fileInput');
const dropZone = document.getElementById('dropZone');
const selectFileBtn = document.getElementById('selectFileBtn');
const fileListContainer = document.getElementById('fileListContainer');
const fileList = document.getElementById('fileList');
const fileCount = document.getElementById('fileCount');
const clearFilesBtn = document.getElementById('clearFilesBtn');
const optionsPanel = document.getElementById('optionsPanel');
const actionArea = document.getElementById('actionArea');
const processBtn = document.getElementById('processBtn');
const processBtnText = document.getElementById('processBtnText');
const statusMsg = document.getElementById('statusMsg');

// Navigation & Tool Opening
document.querySelectorAll('.tool-card').forEach(card => {
  card.addEventListener('click', () => openTool(card.dataset.tool));
});

document.querySelectorAll('[data-quick-tool]').forEach(btn => {
  btn.addEventListener('click', () => openTool(btn.dataset.quickTool));
});

document.getElementById('backToTools').addEventListener('click', closeWorkspace);
document.getElementById('homeLogo').addEventListener('click', e => {
  e.preventDefault();
  closeWorkspace();
});

// Search & Category Filtering
document.getElementById('toolSearch').addEventListener('input', e => {
  const query = e.target.value.toLowerCase().trim();
  document.querySelectorAll('.tool-card').forEach(card => {
    const text = (card.innerText + ' ' + card.dataset.keywords).toLowerCase();
    card.style.display = text.includes(query) ? 'block' : 'none';
  });
});

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const cat = btn.dataset.category;
    document.querySelectorAll('.tool-card').forEach(card => {
      card.style.display = cat === 'all' || card.dataset.category === cat ? 'block' : 'none';
    });
  });
});

function openTool(toolKey) {
  currentTool = toolKey;
  const config = TOOLS[toolKey];
  selectedFiles = [];
  fileInput.value = '';
  fileInput.accept = config.accept;
  fileInput.multiple = config.multiple;

  activeToolTitle.textContent = config.title;
  activeToolDesc.textContent = config.desc;
  fileTypeHint.textContent = config.hint;
  processBtnText.textContent = config.btnText;
  statusMsg.textContent = '';

  heroSection.classList.add('hidden');
  toolsGridSection.classList.add('hidden');
  workspaceSection.classList.remove('hidden');

  renderOptions(toolKey);
  updateFileUI();
}

function closeWorkspace() {
  currentTool = null;
  selectedFiles = [];
  workspaceSection.classList.add('hidden');
  heroSection.classList.remove('hidden');
  toolsGridSection.classList.remove('hidden');
}

function renderOptions(toolKey) {
  optionsPanel.innerHTML = '';
  optionsPanel.classList.add('hidden');

  if (toolKey === 'split') {
    optionsPanel.innerHTML = `
      <div class="option-group">
        <label>Pages to Extract (e.g. 1-3, 5):</label>
        <input type="text" id="pageRangeInput" placeholder="1-2" value="1" />
      </div>`;
    optionsPanel.classList.remove('hidden');
  } else if (toolKey === 'remove') {
    optionsPanel.innerHTML = `
      <div class="option-group">
        <label>Pages to Remove (e.g. 2, 4-5):</label>
        <input type="text" id="removePagesInput" placeholder="1" />
      </div>`;
    optionsPanel.classList.remove('hidden');
  } else if (toolKey === 'rotate') {
    optionsPanel.innerHTML = `
      <div class="option-group">
        <label>Rotation Angle (Clockwise):</label>
        <select id="rotateAngle">
          <option value="90">90° Clockwise</option>
          <option value="180">180°</option>
          <option value="270">270° Clockwise</option>
        </select>
      </div>`;
    optionsPanel.classList.remove('hidden');
  } else if (toolKey === 'watermark') {
    optionsPanel.innerHTML = `
      <div class="option-group">
        <label>Watermark Text:</label>
        <input type="text" id="watermarkText" value="CONFIDENTIAL" />
      </div>
      <div class="option-group">
        <label>Opacity (0.1 to 1.0):</label>
        <input type="number" id="watermarkOpacity" value="0.3" min="0.1" max="1" step="0.1" />
      </div>`;
    optionsPanel.classList.remove('hidden');
  }
}

// File Upload Handling
selectFileBtn.addEventListener('click', e => {
  e.stopPropagation();
  fileInput.click();
});

dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', e => {
  e.preventDefault();
  dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));

dropZone.addEventListener('drop', e => {
  e.preventDefault();
  dropZone.classList.remove('dragover');
  handleFiles(e.dataTransfer.files);
});

fileInput.addEventListener('change', e => handleFiles(e.target.files));

function handleFiles(files) {
  const arr = Array.from(files);
  if (!arr.length) return;
  if (TOOLS[currentTool].multiple) {
    selectedFiles = [...selectedFiles, ...arr];
  } else {
    selectedFiles = [arr[0]];
  }
  updateFileUI();
}

function updateFileUI() {
  fileList.innerHTML = '';
  fileCount.textContent = selectedFiles.length;

  if (selectedFiles.length === 0) {
    fileListContainer.classList.add('hidden');
    actionArea.classList.add('hidden');
    return;
  }

  fileListContainer.classList.remove('hidden');
  actionArea.classList.remove('hidden');

  selectedFiles.forEach((file, idx) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span><i class="fa-regular fa-file"></i> ${file.name} (${(file.size / 1024).toFixed(1)} KB)</span>
      <button class="remove-file-btn" data-idx="${idx}"><i class="fa-solid fa-trash"></i></button>
    `;
    fileList.appendChild(li);
  });

  document.querySelectorAll('.remove-file-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedFiles.splice(Number(btn.dataset.idx), 1);
      updateFileUI();
    });
  });
}

clearFilesBtn.addEventListener('click', () => {
  selectedFiles = [];
  fileInput.value = '';
  updateFileUI();
});

// Helper: Parse Page Ranges ("1-3, 5" -> [0, 1, 2, 4])
function parsePageIndices(rangeStr, totalPages) {
  const indices = new Set();
  rangeStr.split(',').forEach(part => {
    const trimmed = part.trim();
    if (trimmed.includes('-')) {
      const [start, end] = trimmed.split('-').map(Number);
      for (let i = start; i <= end; i++) {
        if (i >= 1 && i <= totalPages) indices.add(i - 1);
      }
    } else {
      const num = Number(trimmed);
      if (num >= 1 && num <= totalPages) indices.add(num - 1);
    }
  });
  return Array.from(indices).sort((a, b) => a - b);
}

// Helper: Trigger Download
function downloadBlob(bytes, filename, mimeType) {
  const blob = new Blob([bytes], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Main Processing Engine
processBtn.addEventListener('click', async () => {
  if (!selectedFiles.length) return;
  statusMsg.className = 'status-msg';
  statusMsg.textContent = 'Processing in your browser...';
  processBtn.disabled = true;

  try {
    if (currentTool === 'merge') {
      if (selectedFiles.length < 2) throw new Error('Please select at least 2 PDF files.');
      const mergedPdf = await PDFDocument.create();
      for (const file of selectedFiles) {
        const bytes = await file.arrayBuffer();
        const pdf = await PDFDocument.load(bytes);
        const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        pages.forEach(p => mergedPdf.addPage(p));
      }
      const out = await mergedPdf.save();
      downloadBlob(out, 'merged-PDFMaster.pdf', 'application/pdf');
    }

    else if (currentTool === 'split') {
      const bytes = await selectedFiles[0].arrayBuffer();
      const srcPdf = await PDFDocument.load(bytes);
      const indices = parsePageIndices(document.getElementById('pageRangeInput').value, srcPdf.getPageCount());
      if (!indices.length) throw new Error('Invalid page range.');
      const newPdf = await PDFDocument.create();
      const pages = await newPdf.copyPages(srcPdf, indices);
      pages.forEach(p => newPdf.addPage(p));
      downloadBlob(await newPdf.save(), 'split-PDFMaster.pdf', 'application/pdf');
    }

    else if (currentTool === 'remove') {
      const bytes = await selectedFiles[0].arrayBuffer();
      const pdf = await PDFDocument.load(bytes);
      const toRemove = parsePageIndices(document.getElementById('removePagesInput').value, pdf.getPageCount());
      if (!toRemove.length) throw new Error('Enter valid page numbers to remove.');
      toRemove.reverse().forEach(idx => pdf.removePage(idx));
      downloadBlob(await pdf.save(), 'cleaned-PDFMaster.pdf', 'application/pdf');
    }

    else if (currentTool === 'rotate') {
      const bytes = await selectedFiles[0].arrayBuffer();
      const pdf = await PDFDocument.load(bytes);
      const angle = Number(document.getElementById('rotateAngle').value);
      pdf.getPages().forEach(p => {
        const current = p.getRotation().angle;
        p.setRotation(degrees((current + angle) % 360));
      });
      downloadBlob(await pdf.save(), 'rotated-PDFMaster.pdf', 'application/pdf');
    }

    else if (currentTool === 'watermark') {
      const bytes = await selectedFiles[0].arrayBuffer();
      const pdf = await PDFDocument.load(bytes);
      const text = document.getElementById('watermarkText').value || 'WATERMARK';
      const opacity = Number(document.getElementById('watermarkOpacity').value) || 0.3;
      const font = await pdf.embedFont(StandardFonts.HelveticaBold);

      pdf.getPages().forEach(page => {
        const { width, height } = page.getSize();
        page.drawText(text, {
          x: width / 6,
          y: height / 2,
          size: 46,
          font,
          color: rgb(0.85, 0.1, 0.25),
          opacity,
          rotate: degrees(35)
        });
      });
      downloadBlob(await pdf.save(), 'watermarked-PDFMaster.pdf', 'application/pdf');
    }

    else if (currentTool === 'pagenumbers') {
      const bytes = await selectedFiles[0].arrayBuffer();
      const pdf = await PDFDocument.load(bytes);
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const pages = pdf.getPages();
      pages.forEach((page, i) => {
        const { width } = page.getSize();
        page.drawText(`Page ${i + 1} of ${pages.length}`, {
          x: width / 2 - 30,
          y: 20,
          size: 11,
          font,
          color: rgb(0.3, 0.3, 0.3)
        });
      });
      downloadBlob(await pdf.save(), 'numbered-PDFMaster.pdf', 'application/pdf');
    }

    else if (currentTool === 'img2pdf') {
      const pdf = await PDFDocument.create();
      for (const file of selectedFiles) {
        const bytes = await file.arrayBuffer();
        const img = file.type === 'image/png' ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
        const page = pdf.addPage([img.width, img.height]);
        page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
      }
      downloadBlob(await pdf.save(), 'images-PDFMaster.pdf', 'application/pdf');
    }

    else if (currentTool === 'pdf2jpg') {
      const bytes = await selectedFiles[0].arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
      const zip = new JSZip();

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
        zip.file(`page-${i}.jpg`, dataUrl.split(',')[1], { base64: true });
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(zipBlob, 'pages-PDFMaster.zip', 'application/zip');
    }

    statusMsg.textContent = 'Done! Your file has been downloaded.';
  } catch (err) {
    statusMsg.className = 'status-msg error';
    statusMsg.textContent = 'Error: ' + err.message;
  } finally {
    processBtn.disabled = false;
  }
});