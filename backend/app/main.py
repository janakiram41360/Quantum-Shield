"""
QUANTUM-SHIELD — Main FastAPI Application Entrypoint.
Production-ready API for Qiskit-Based QKD Simulation and AI-Powered Threat Detection.
"""

import sys
import os

# Add root and backend directory to sys.path so modules resolve everywhere
APP_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.dirname(APP_DIR)
ROOT_DIR = os.path.dirname(BACKEND_DIR)
for p in [ROOT_DIR, BACKEND_DIR, APP_DIR]:
    if p not in sys.path:
        sys.path.insert(0, p)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.api.routes import router
from backend.app.database.db import init_db

app = FastAPI(
    title="QUANTUM-SHIELD API",
    description="Qiskit-Based Quantum Key Distribution and AI Threat Detection for Critical Infrastructure",
    version="2.0.0"
)

# Enable CORS for frontend Vite dev server and production builds
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(router)


@app.on_event("startup")
def on_startup():
    """Initializes SQLite database and ML pipelines on startup."""
    init_db()


@app.get("/")
def root():
    return {
        "project": "QUANTUM-SHIELD",
        "system": "Qiskit-Based Quantum Key Distribution & AI Threat Detection",
        "status": "operational",
        "docs_url": "/docs"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
