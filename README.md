# CSV Diff Checker

A powerful web application for comparing CSV files with advanced configuration options.

## Features

- **Multi-column sorting** for precise row matching
- **Composite key generation** for complex datasets
- **Advanced comparison options** (case sensitivity, whitespace handling)
- **Smart column suggestions** based on data analysis
- **Visual diff display** with color-coded changes
- **Flexible configuration** for various use cases

## Quick Start

1. Clone the repository
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`
4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. **Upload Files**: Select two CSV files to compare
2. **Configure Options**: Choose sort columns, key columns, and comparison settings
3. **Compare**: Click "Compare Files" to see the differences
4. **Review Results**: View added, removed, and modified rows in the results table

## Documentation

- [Diff Strategies Guide](./docs/CSV_DIFF_STRATEGIES.md) - Comprehensive guide to CSV comparison strategies
- [Original README](./docs/README.md) - Next.js project information

## Technology Stack

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **PapaParse** - CSV parsing
- **React Hot Toast** - Notifications

## Contributing

Contributions are welcome! Please read the documentation in the `docs/` directory for implementation details.

## License

This project is open source and available under the [MIT License](LICENSE).
