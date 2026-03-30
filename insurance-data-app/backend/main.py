from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import life_table, death_cause, disease, major_disease # Import new routers
import uvicorn
from dotenv import load_dotenv
import os

# Load .env file
load_dotenv()

app = FastAPI(title="Insurance Data API")

# Configure CORS
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(life_table.router)
app.include_router(death_cause.router) # Include death cause router
app.include_router(disease.router) # Include disease router
app.include_router(major_disease.router) # Include major disease router

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "service": "insurance-data-app-backend"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
