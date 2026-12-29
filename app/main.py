
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .models import User, Equipment
from .database import engine, Base, get_db
from . import models, schemas
from .routers import users, equipment
from fastapi.middleware.cors import CORSMiddleware
from app.calculation import router as calculation_router
from .models import ActivityLog
from datetime import timezone

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Equipment Management System")

# CORS middleware: allow frontend to access backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:5501",
        "http://localhost:5501"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to Equipment Management System "
    }

@app.get("/api/recent-activities")
def get_recent_activities(db: Session = Depends(get_db)):

    activities = (
        db.query(ActivityLog)
        .order_by(ActivityLog.created_at.desc())
        .limit(10)
        .all()
    )

    return [
        {
            "id": item.id,
            "activity": item.activity,
            "details": item.details,
            "created_at": item.created_at.isoformat()
        }
        for item in activities
    ]
 
app.include_router(users.router)
app.include_router(equipment.router)
app.include_router(calculation_router)


