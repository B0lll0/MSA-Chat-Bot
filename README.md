# MSA Jarvis Online — Campus Web App (PWA) for New Students & Parents

**Live App URL:** `https://b0lll0.github.io/msa-campus-app/`

An installable, mobile-first bilingual (Arabic & English) **Progressive Web App (PWA)** for **MSA University (October University for Modern Sciences and Arts)** new students and parents—running on **iPhone / iPad (Apple iOS)**, **Android**, **tablets**, and **laptops**.

## Online Best-Performance AI Model Selection (vs. Offline Edge Kiosk)

Because this app runs **online** without edge RAM (Random Access Memory) / VRAM (Video Random Access Memory) limits, every pipeline stage is upgraded to best-in-class cloud/hybrid models while keeping the exact same verified 2026/27 MSA Official Knowledge Base:

| Stage | Offline Edge Kiosk (`Quantized-Edge-AI-Campus`) | Online App (`MSA-Online-Campus-App`) |
|---|---|---|
| **LLM (Large Language Model)** | `Qwen 2.5 1.5B Q4_K_M` (4-bit local GPU) | **Google Gemini 2.5 Flash** (recommended) / **Gemini 2.5 Pro** / **OpenAI GPT-4o mini** + Zero-Key Verified Instant Engine fallback |
| **STT (Speech-to-Text)** | `whisper.cpp` Small `Q5_1` (local CPU) | **Cloud Neural ASR (Automatic Speech Recognition)** via Web Speech API (`ar-EG` Egyptian Arabic & `en-US`) |
| **TTS (Text-to-Speech)** | Piper `INT8` ONNX + 16 kHz WAV cache | **Device Neural Voices** (Apple Siri / Google Neural Arabic & English) |
| **RAG (Retrieval-Augmented Generation)** | ChromaDB (247 vectors) + Fast-Path | Same **247 verified 2026/27 MSA records** (11 faculties, 27 majors, tuition A–D EGP/USD, bus routes, rooms, GPS pins) + strict anti-hallucination guardrail |
| **Device Support** | Dedicated Kiosk + ESP32 | **iPhone / iPad (Apple Safari PWA)**, **Android (Chrome 1-Tap Install)**, **Tablet & Laptop** |

## Features for New Students & Parents
- **Audience Switcher:** Dedicated quick-questions for **New Students** (rooms, study plans, attendance, food court) and **Parents / Guardians** (2026/27 tuition Categories A–D in EGP & USD, scholarships, British dual degrees, admission documents, hotline `16672`).
- **Interactive Tuition & Scholarships Explorer:** Compare Categories A–D (Semester 1, Semester 2, Annual Total) + British validation fees across all 11 faculties.
- **11 Faculties & 27 Majors Explorer:** Full 4-year / 5-year study plans in Arabic and English + minimum admission scores.
- **Room Finder & Interactive Campus Map:** Type any room (`C111`, `D116`, `B205`, `K108`, `SSB`) and launch turn-by-turn walking directions in **Google Maps** or **Apple Maps**.
- **Installable PWA:** Works offline after first visit on both Apple iOS (`?platform=ios`) and Android (`?platform=android`).
