from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .auth import authorize_role
from .auth import get_current_user

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/equipment", tags=["Equipment"])


def find_equipment(equipment_id: int, db: Session):
    item = db.get(models.Equipment, equipment_id)
    if not item:
        raise HTTPException(status_code=404, detail="Equipment not found")
    return item


def check_serial(serial: str, db: Session, equipment_id: int | None = None):
    existing = db.query(models.Equipment).filter(
        models.Equipment.serial_number == serial
    ).first()
    if existing and existing.id != equipment_id:
        raise HTTPException(status_code=400, detail="Serial number already exists")

@router.post("/", response_model=schemas.EquipmentResponse)
def create_equipment(
    data: schemas.EquipmentCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(authorize_role("admin"))):
    check_serial(data.serial_number, db)
    item = models.Equipment(**data.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.get("/", response_model=list[schemas.EquipmentResponse])
def get_equipment(
    search: str = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    query = db.query(models.Equipment)

    if search:
        query = query.filter(
            (models.Equipment.name.ilike(f"%{search}%")) |
            (models.Equipment.category.ilike(f"%{search}%")) |
            (models.Equipment.serial_number.ilike(f"%{search}%")) |
            (models.Equipment.status.ilike(f"%{search}%"))
        )

    return query.all()



@router.get("/{equipment_id}", response_model=schemas.EquipmentResponse)
def get_equipment(
    equipment_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(authorize_role("admin", "employee"))):
    return find_equipment(equipment_id, db)

@router.put("/{equipment_id}", response_model=schemas.EquipmentResponse)
def update_equipment(
    equipment_id: int,
    data: schemas.EquipmentCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(authorize_role("admin"))):
    check_serial(data.serial_number, db, equipment_id)
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return item

@router.delete("/{equipment_id}")
def delete_equipment(
    equipment_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(authorize_role("admin"))):
    item = find_equipment(equipment_id, db)
    db.delete(item)
    db.commit()
    return {"message": "Equipment deleted"}