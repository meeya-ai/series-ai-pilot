#!/usr/bin/env node

/**
 * compress-images.js
 * ----------------------------------------------------------
 * 1) Renames `src/assets` -> `src/raw_assets`
 * 2) Minimizes images from `raw_assets` into `src/assets` (preserving subfolders)
 *    using parallel tasks (up to a concurrency limit).
 * 3) Copies non-image files (also preserving folders)
 * 4) If an error occurs, revert the rename if possible
 *
 * Usage: `npm run compress-images`
 */

const fs = require('fs');
const path = require('path');
const fse = require('fs-extra');
const globLib = require('glob');
const { promisify } = require('util');
const pLimit = require('p-limit');

const glob = promisify(globLib);

const ASSETS_FOLDER = path.join(__dirname, '../src/assets');
const RAW_ASSETS_FOLDER = path.join(__dirname, '../src/raw_assets');

// Adjust concurrency as needed:
const CONCURRENCY_LIMIT = 8;

async function main() {
  console.log('\n=== Starting Image Compression Script ===\n');
  let imagemin, imageminMozjpeg, imageminOptipng;

  try {
    console.log('[0] Importing imagemin and plugins...');
    imagemin = (await import('imagemin')).default;
    imageminMozjpeg = (await import('imagemin-mozjpeg')).default;
    imageminOptipng = (await import('imagemin-optipng')).default;
  
    //
    // 1) Rename assets -> raw_assets
    //
    console.log(`[1/6] Renaming "${ASSETS_FOLDER}" -> "${RAW_ASSETS_FOLDER}" ...`);
    fs.renameSync(ASSETS_FOLDER, RAW_ASSETS_FOLDER);

    //
    // 2) Create a fresh src/assets folder
    //
    console.log(`[2/6] Creating fresh "${ASSETS_FOLDER}" ...`);
    fs.mkdirSync(ASSETS_FOLDER, { recursive: true });

    //
    // 3) Find all image files in raw_assets
    //    We'll preserve subfolder structure by using the relative path.
    //
    console.log(`[3/6] Gathering image files from "${RAW_ASSETS_FOLDER}" ...`);
    const imagePatterns = '**/*.{jpg,jpeg,png,gif,svg}'; // expand if needed
    const imagePaths = await glob(imagePatterns, {
      cwd: RAW_ASSETS_FOLDER, // so results are relative to RAW_ASSETS_FOLDER
      nodir: true
    });
    console.log(`   Found ${imagePaths.length} image(s) to compress.`);

    //
    // 4) Compress each image in parallel (up to CONCURRENCY_LIMIT)
    //
    console.log(`[4/6] Compressing images in parallel (limit=${CONCURRENCY_LIMIT}) ...`);

    const limit = pLimit(CONCURRENCY_LIMIT);

    // Map each file to a promise
    const tasks = imagePaths.map((relativePath) =>
      limit(async () => {
        // Full path to the file in raw_assets
        const sourcePath = path.join(RAW_ASSETS_FOLDER, relativePath);
        // Corresponding path in assets
        const destinationPath = path.join(ASSETS_FOLDER, relativePath);

        // Ensure subfolders exist in the destination
        await fse.mkdirp(path.dirname(destinationPath));

        // Read file contents
        const originalBuffer = await fse.readFile(sourcePath);

        // Compress with imagemin
        const compressedBuffer = await imagemin.buffer(originalBuffer, {
          plugins: [
            imageminMozjpeg({ quality: 70 }),
            imageminOptipng({ optimizationLevel: 5 })
            // add GIF/SVG plugins if needed
          ]
        });

        await fse.writeFile(destinationPath, compressedBuffer);

        const savedKB = ((originalBuffer.length - compressedBuffer.length) / 1024).toFixed(1);
        console.log(`   [Compressed] ${relativePath} (Saved ${savedKB} KB)`);
      })
    );

    // Run all tasks
    await Promise.all(tasks);

    //
    // 5) Copy non-image files from raw_assets -> assets
    //
    console.log(`[5/6] Copying non-image files (also preserving subdirs) ...`);
    await fse.copy(RAW_ASSETS_FOLDER, ASSETS_FOLDER, {
      filter: (src) => {
        // If the file is an image (we already handled it), skip
        return !/\.(jpe?g|png|gif|svg)$/i.test(src);
      }
    });

    //
    // 6) Done
    //
    console.log(`[6/6] Done! Original files are now in "${RAW_ASSETS_FOLDER}".`);
    console.log(`Optimized files are now in "${ASSETS_FOLDER}".\n`);

  } catch (err) {
    //
    // If any step fails, revert if possible
    //
    console.error('❌ ERROR:', err.message);

    console.warn('\nAttempting to revert changes...');
    try {
      if (fs.existsSync(RAW_ASSETS_FOLDER)) {
        // Delete the (possibly partial) new assets folder
        await fse.remove(ASSETS_FOLDER);

        // Rename raw_assets back to assets
        fs.renameSync(RAW_ASSETS_FOLDER, ASSETS_FOLDER);

        console.warn(`Reverted: restored "${ASSETS_FOLDER}" from "${RAW_ASSETS_FOLDER}"`);
      } else {
        console.warn('Could not restore old version. "raw_assets" not found.');
      }
    } catch (revertErr) {
      console.error('❌ Failed to revert properly:', revertErr.message);
    }

    process.exit(1);
  }
}

main();
