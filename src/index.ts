#!/usr/bin/env node

import { Command } from "commander";
import { existsSync, statSync } from "fs";
import { FileProcessor } from "./fileProcessor.js";

const program = new Command();

program
  .name("image-auto-tagger")
  .description(
    "Rename images with numeric names and generate descriptions using Ollama"
  )
  .version("1.0.0")
  .requiredOption("-i, --input <path>", "Input folder containing images")
  .requiredOption(
    "-o, --output <path>",
    "Output folder for renamed images and description files"
  )
  .option(
    "-l, --length <number>",
    "Preferred length of description in characters",
    "200"
  )
  .option(
    "-a, --avoid <term...>",
    "Terms the description must not mention (space separated list)"
  )
  .action(async (options) => {
    const inputDir = options.input;
    const outputDir = options.output;
    const preferredLength = parseInt(options.length, 10);
    const avoidTerms: string[] = Array.isArray(options.avoid)
      ? options.avoid
      : [];

    // Validate input directory
    if (!existsSync(inputDir)) {
      console.error(`Error: Input directory does not exist: ${inputDir}`);
      process.exit(1);
    }

    const inputStat = statSync(inputDir);
    if (!inputStat.isDirectory()) {
      console.error(`Error: Input path is not a directory: ${inputDir}`);
      process.exit(1);
    }

    // Validate preferred length
    if (isNaN(preferredLength) || preferredLength <= 0) {
      console.error("Error: Preferred length must be a positive number");
      process.exit(1);
    }

    // Process images
    try {
      const processor = new FileProcessor();
      await processor.processImages(
        inputDir,
        outputDir,
        preferredLength,
        avoidTerms
      );
    } catch (error) {
      console.error(
        "Error processing images:",
        error instanceof Error ? error.message : error
      );
      process.exit(1);
    }
  });

program.parse();
