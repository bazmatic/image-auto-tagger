import { readdir, mkdir, copyFile, writeFile, stat } from "fs/promises";
import { join, extname, basename } from "path";
import { OllamaClient } from "./ollamaClient.js";

const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".bmp",
  ".webp",
  ".tiff",
  ".tif",
  ".svg",
]);

export class FileProcessor {
  private ollamaClient: OllamaClient;

  constructor() {
    this.ollamaClient = new OllamaClient();
  }

  /**
   * Check if a file is an image based on its extension
   */
  private isImageFile(filename: string): boolean {
    const ext = extname(filename).toLowerCase();
    return IMAGE_EXTENSIONS.has(ext);
  }

  /**
   * Get all image files from a directory
   */
  async getImageFiles(inputDir: string): Promise<string[]> {
    const files = await readdir(inputDir);
    const imageFiles: string[] = [];

    for (const file of files) {
      const filePath = join(inputDir, file);
      const fileStat = await stat(filePath);

      if (fileStat.isFile() && this.isImageFile(file)) {
        imageFiles.push(filePath);
      }
    }

    return imageFiles.sort();
  }

  /**
   * Process a single image: copy with numeric name and generate description
   */
  async processImage(
    imagePath: string,
    outputDir: string,
    index: number,
    preferredLength: number,
    avoidTerms: string[]
  ): Promise<void> {
    const ext = extname(imagePath);
    const numericName = `${index}${ext}`;
    const outputImagePath = join(outputDir, numericName);
    const outputTextPath = join(outputDir, `${index}.txt`);

    // Copy image with numeric name
    await copyFile(imagePath, outputImagePath);

    // Generate description
    console.log(`Processing ${basename(imagePath)}...`);
    const description = await this.ollamaClient.generateImageDescription(
      imagePath,
      preferredLength,
      avoidTerms
    );

    // Write description to text file
    await writeFile(outputTextPath, description, "utf-8");
    console.log(`  → ${numericName} and ${index}.txt created`);
  }

  /**
   * Process all images in the input directory
   */
  async processImages(
    inputDir: string,
    outputDir: string,
    preferredLength: number,
    avoidTerms: string[]
  ): Promise<void> {
    // Ensure output directory exists
    await mkdir(outputDir, { recursive: true });

    // Get all image files
    const imageFiles = await this.getImageFiles(inputDir);

    if (imageFiles.length === 0) {
      console.log("No image files found in the input directory.");
      return;
    }

    console.log(`Found ${imageFiles.length} image(s) to process.\n`);

    // Process each image
    for (let i = 0; i < imageFiles.length; i++) {
      const index = i + 1; // Start numbering from 1
      await this.processImage(
        imageFiles[i],
        outputDir,
        index,
        preferredLength,
        avoidTerms
      );
    }

    console.log(`\nCompleted processing ${imageFiles.length} image(s).`);
  }
}
