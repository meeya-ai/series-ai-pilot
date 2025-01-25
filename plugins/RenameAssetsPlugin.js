// plugins/RenameAssetsPlugin.js
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class RenameAssetsPlugin {
    constructor(options = {}) {
        this.enabled = options.enabled || false;
    }

    apply(compiler) {
        if (!this.enabled) return; // Only run if "enabled" is true

        compiler.hooks.afterEmit.tapAsync(
            'RenameAssetsPlugin',
            (compilation, callback) => {
                const outputPath = compiler.options.output.path; // e.g. "dist"
                const packJsonPath = path.join(outputPath, 'assets', 'pack.json');

                // 1) Check if pack.json exists
                if (!fs.existsSync(packJsonPath)) {
                    console.warn(
                        `[RenameAssetsPlugin] Could not find: ${packJsonPath}; skipping rename.`
                    );
                    return callback();
                }

                // 2) Parse pack.json
                let packData;
                try {
                    const raw = fs.readFileSync(packJsonPath, 'utf-8');
                    packData = JSON.parse(raw);
                } catch (err) {
                    console.error('[RenameAssetsPlugin] Error reading pack.json:', err);
                    return callback(err);
                }

                // Helper: rename a single file & update its url in pack.json
                const renameAsset = (fileEntry) => {
                    if (!fileEntry?.url) return;

                    // e.g. "assets/michelle_assets/UI/Shot06-BedsideLamp.png"
                    const originalUrl = fileEntry.url;
                    if (!originalUrl.startsWith('assets/')) {
                        // skip if it doesn't match the pattern
                        return;
                    }

                    // e.g. "dist/assets/michelle_assets/UI/Shot06-BedsideLamp.png"
                    const absoluteOldPath = path.join(outputPath, originalUrl);
                    if (!fs.existsSync(absoluteOldPath)) {
                        console.warn(
                            `[RenameAssetsPlugin] File not found: ${absoluteOldPath}`
                        );
                        return;
                    }

                    const ext = path.extname(absoluteOldPath); // ".png"
                    const newFilename = uuidv4() + ext;        // e.g. "6b61c579-...3.png"
                    // Flattened path: "dist/assets/6b61c579-...3.png"
                    const absoluteNewPath = path.join(
                        outputPath,
                        'assets',
                        newFilename
                    );

                    // Move (rename) the file
                    fs.renameSync(absoluteOldPath, absoluteNewPath);

                    // Update the JSON url (flatten to "assets/<uuid>.<ext>")
                    fileEntry.url = `assets/${newFilename}`;
                };

                try {
                    // 3) Rename all referenced files
                    const sections = ['preload', 'game']; // add more if needed
                    sections.forEach((section) => {
                        if (packData[section]?.files?.length) {
                            packData[section].files.forEach(renameAsset);
                        }
                    });

                    // 4) Write updated pack.json
                    fs.writeFileSync(
                        packJsonPath,
                        JSON.stringify(packData, null, 2),
                        'utf-8'
                    );
                    console.log(
                        `[RenameAssetsPlugin] Successfully updated & renamed assets in pack.json.`
                    );

                    // 5) Remove empty subdirectories in "dist/assets" now that we've flattened everything
                    removeEmptyDirs(path.join(outputPath, 'assets'));

                    return callback();
                } catch (err) {
                    console.error('[RenameAssetsPlugin] Error renaming assets:', err);
                    return callback(err);
                }
            }
        );
    }
}

// Recursively remove empty directories (bottom-up)
function removeEmptyDirs(dirPath) {
    if (!fs.existsSync(dirPath)) return;

    const stat = fs.statSync(dirPath);
    if (!stat.isDirectory()) return;

    let items = fs.readdirSync(dirPath);

    // Optionally ignore certain hidden files:
    items = items.filter((item) => item !== '.DS_Store' && item !== '.gitkeep');

    // Recurse into subfolders first
    for (const item of items) {
        const fullPath = path.join(dirPath, item);
        if (fs.statSync(fullPath).isDirectory()) {
            removeEmptyDirs(fullPath);
        }
    }

    // Re-check what's left after deeper removals
    items = fs.readdirSync(dirPath).filter((item) => item !== '.DS_Store');
    if (items.length === 0) {
        fs.rmdirSync(dirPath);
    }
}

module.exports = RenameAssetsPlugin;
