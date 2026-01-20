const fs = require('fs');
const path = require('path');

const sourceDir = 'C:\\Users\\naman\\Downloads\\processed_outputs';
const targetDir = path.join(__dirname, 'src', 'data');

// Create target directory if it doesn't exist
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

// Read all files from source
fs.readdirSync(sourceDir).forEach(file => {
  const sourceFile = path.join(sourceDir, file);
  const targetFile = path.join(targetDir, file);
  
  try {
    // Copy file
    fs.copyFileSync(sourceFile, targetFile);
    console.log(`✓ Copied ${file}`);
  } catch (err) {
    console.error(`✗ Failed to copy ${file}:`, err.message);
  }
});

console.log('\nData files successfully copied to src/data/');
