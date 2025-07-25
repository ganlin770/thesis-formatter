# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a JXUFE (江西财经大学) Thesis Formatter application - a React-based web tool for formatting academic thesis documents according to Chinese university standards. The project includes document conversion features with AI-powered title extraction using DeepSeek API.

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **UI Framework**: Tailwind CSS + Radix UI components  
- **Document Processing**: docx.js, mammoth, markdown-it
- **Database**: Supabase (PostgreSQL)
- **AI Integration**: DeepSeek API for document analysis
- **MCP Servers**: Multiple MCP servers configured for various services (Supabase, GitHub, Netlify, etc.)

## Common Development Tasks

### Build and Run
```bash
pnpm dev        # Start development server with auto-install
pnpm build      # Build for production
pnpm preview    # Preview production build
pnpm lint       # Run ESLint
```

### Key Features
- Document upload and conversion (Word/Markdown to formatted DOCX)
- Automatic table of contents generation with AI-powered heading extraction
- Chinese academic paper formatting standards
- User configuration persistence via Supabase

## Architecture

### Main Application Structure
- `/thesis-formatter/` - Main React application
  - `src/pages/` - React Router pages (HomePage, UploadPage, ConfigPage, ProcessPage, ResultPage)
  - `src/services/documentFormatter.ts` - Core document processing logic
  - `src/contexts/DocumentContext.tsx` - Global state management
  - `src/lib/supabase.ts` - Supabase client configuration

### Document Processing Flow
1. User uploads document (Word/Markdown)
2. DeepSeek AI analyzes content to extract heading structure
3. Document is formatted according to JXUFE standards
4. Table of contents is generated based on extracted headings
5. Final DOCX is generated with proper Chinese font support

### MCP Server Integration
The project uses multiple MCP servers for:
- **Supabase**: Database operations and user data persistence
- **DeepSeek**: AI-powered document analysis (integrated directly, not via MCP)
- **Netlify/Vercel**: Deployment capabilities
- **GitHub**: Repository management
- Additional services for web scraping, memory, and more

## Important Implementation Details

### Chinese Font Configuration
The document formatter uses specific font configurations to prevent Chinese character encoding issues:
- SimSun (宋体) for body text
- SimHei (黑体) for titles
- Proper eastAsia font attributes in docx.js

### Title Extraction Strategy
1. Primary: DeepSeek AI analysis for intelligent heading recognition
2. Fallback: Rule-based pattern matching for various heading formats
3. Supports multiple formats: numeric (1.1), Chinese (第一章), special symbols ((一))

### Recent Fixes
- Fixed table of contents generation order issue where headings were extracted after TOC generation
- Enhanced heading recognition to support complex academic paper structures
- Improved TOC formatting with proper indentation and dot leaders

## Database Schema

### user_configurations table
Stores user thesis information with fields for title, author, student ID, major, supervisor, university details, and abstracts in both Chinese and English.

## Deployment
Currently deployed at: https://c206gsu8sk2c.space.minimax.io

Uses Vite for building with automatic dependency installation in build scripts.