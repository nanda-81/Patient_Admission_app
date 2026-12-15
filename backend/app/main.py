import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.db import Base, engine
from app.routes import router

FIELD_LABELS = {
    "name": "Name",
    "age": "Age",
    "gender": "Gender",
    "ward": "Ward",
    "department": "Department",
    "doctor": "Doctor",
    "admission_date": "Admission date",
    "status": "Status",
}


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


def parse_cors_origins(raw_origins: str) -> list[str]:
    return [origin.strip().rstrip("/") for origin in raw_origins.split(",") if origin.strip()]


app = FastAPI(title="Patient Admission Management API", lifespan=lifespan)

raw_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173")
allowed_origins = parse_cors_origins(raw_origins)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = {}
    for err in exc.errors():
        loc = err.get("loc", ())
        field = str(loc[-1]) if loc else "body"
        if field == "body":
            errors["body"] = "Invalid request body"
            continue

        err_type = err.get("type", "")
        if err_type == "missing":
            label = FIELD_LABELS.get(field, field.replace("_", " ").capitalize())
            errors[field] = f"{label} is required"
            continue

        message = err.get("msg", "Invalid value")
        if message.startswith("Value error, "):
            message = message.removeprefix("Value error, ")
        errors[field] = message

    return JSONResponse(
        status_code=422,
        content={"message": "Validation failed", "errors": errors},
    )


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"message": exc.detail},
    )


app.include_router(router)
