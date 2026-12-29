from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app import models
from app.routers.auth import get_current_user

router = APIRouter(
    prefix="/statistics",
    tags=["Statistics"]
)


@router.get("/")
def get_statistics(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # User calculations
    total_users = db.query(models.User).count()

    total_employees = db.query(models.User).filter(
        models.User.role == "employee"
    ).count()

    total_admins = db.query(models.User).filter(
        models.User.role == "admin"
    ).count()

    # Equipment calculations
    total_equipment = db.query(models.Equipment).count()

    available_equipment = db.query(models.Equipment).filter(
        func.lower(models.Equipment.status) == "available"
    ).count()

    assigned_equipment = db.query(models.Equipment).filter(
        models.Equipment.assigned_user_id.isnot(None)
    ).count()

    maintenance_equipment = db.query(models.Equipment).filter(
        func.lower(models.Equipment.status) == "maintenance"
    ).count()

    # Calculate assignment percentage
    if total_equipment > 0:
        assignment_rate = (
            assigned_equipment / total_equipment
        ) * 100
    else:
        assignment_rate = 0

    return {
        "users": {
            "total_users": total_users,
            "total_employees": total_employees,
            "total_admins": total_admins
        },

        "equipment": {
            "total_equipment": total_equipment,
            "available_equipment": available_equipment,
            "assigned_equipment": assigned_equipment,
            "maintenance_equipment": maintenance_equipment,
            "assignment_rate": round(assignment_rate, 2)
        }
    }