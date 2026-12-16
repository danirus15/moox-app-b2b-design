#!/bin/bash
# Double-click to start the MOOX app preview dev server on http://localhost:3010
cd "$(dirname "$0")"
npm run dev -- -p 3010
