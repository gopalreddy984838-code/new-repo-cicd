from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="EKS Demo API", version="1.0.0")

# The frontend and API share one browser origin through the Nginx /api proxy.
# CORS is enabled for convenient local development; restrict this in production
# if the API is later exposed on a separate domain.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class GreetRequest(BaseModel):
    name: str = Field(min_length=1, max_length=80)


@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "fastapi"}


@app.post("/api/greet")
async def greet(payload: GreetRequest):
    name = payload.name.strip()
    if not name:
        return {"message": "Please enter your name."}
    return {"message": f"Hello, {name}! React and FastAPI are connected successfully."}
