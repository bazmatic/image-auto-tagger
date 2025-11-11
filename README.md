# Image Auto Tagger

A TypeScript CLI tool that processes images by renaming them with numeric names and generating short descriptions using the Ollama API.

## Features

- Renames images with sequential numeric names (1.jpg, 2.png, etc.)
- Generates text descriptions for each image using Ollama vision models
- Configurable description length
- Supports both local and cloud Ollama instances

## Prerequisites

- Node.js (v18 or higher)
- Ollama installed locally or access to Ollama Cloud
- A vision-capable Ollama model (e.g., `llama3.2-vision`)

## Installation

1. Clone or download this repository
2. Install dependencies:

```bash
npm install
```

3. Build the project:

```bash
npm run build
```

## Configuration

Create a `.env` file in the project root with the following variables:

```env
# Optional: Ollama host (defaults to http://localhost:11434)
OLLAMA_HOST=http://localhost:11434

# Optional: API key for Ollama Cloud (required if using cloud)
OLLAMA_API_KEY=your_api_key_here

# Optional: Model name (defaults to llama3.2-vision)
OLLAMA_MODEL=llama3.2-vision
```

### Using Ollama Cloud

To use Ollama Cloud instead of a local instance:

1. Sign up at [ollama.com](https://ollama.com)
2. Create an API key
3. Set `OLLAMA_HOST=https://ollama.com` in your `.env` file
4. Set `OLLAMA_API_KEY` to your API key

See the [Ollama Cloud documentation](https://docs.ollama.com/cloud#javascript) for more details.

## Usage

### Basic Usage

```bash
npm start -- -i /path/to/input/folder -o /path/to/output/folder
```

### With Custom Description Length

```bash
npm start -- -i ./images -o ./output -l 150
```

### Exclude Specific Terms

```bash
npm start -- -i ./images -o ./output -a "facial mole" hair scar
```

### Options

- `-i, --input <path>`: Input folder containing images (required)
- `-o, --output <path>`: Output folder for renamed images and description files (required)
- `-l, --length <number>`: Preferred length of description in characters (default: 200)
- `-a, --avoid <term...>`: Space-separated list of terms the description must not mention

### Supported Image Formats

- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)
- BMP (.bmp)
- WebP (.webp)
- TIFF (.tiff, .tif)
- SVG (.svg)

## Output

For each image in the input folder, the tool will:

1. Copy the image to the output folder with a numeric name (1.jpg, 2.png, etc.)
2. Generate a description using Ollama
3. Create a matching `.txt` file with the same number (1.txt, 2.txt, etc.) containing the description

Example output structure:
```
output/
├── 1.jpg
├── 1.txt
├── 2.png
├── 2.txt
└── 3.gif
└── 3.txt
```

## Development

Run in development mode with hot reload:

```bash
npm run dev -- -i ./images -o ./output
```

## License

ISC

