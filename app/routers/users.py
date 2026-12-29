
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pwdlib import PasswordHash
from .auth import create_access_token, get_current_user, authorize_role

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/users", tags=["Users"])

password_hash = PasswordHash.recommended()


def find_user(user_id: int, db: Session):
    user = db.get(models.User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


def check_email(email: str, db: Session, user_id: int | None = None):
    existing = db.query(models.User).filter(
        models.User.email == email
    ).first()

    if existing and existing.id != user_id:
        raise HTTPException(status_code=400, detail="Email already registered")


@router.post("/", response_model=schemas.UserResponse)
def create_user(
    data: schemas.UserCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(authorize_role("admin"))
):
    # Check whether email already exists
    check_email(data.email, db)

    # Create new employee account
    user = models.User(
        full_name=data.full_name,
        email=data.email,
        password=password_hash.hash(data.password),
        role="employee",
        department=None
        
    )

    try:
        db.add(user)
        db.commit()
        db.refresh(user)

        return user

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Registration failed. Please try again."
        )


@router.get("/", response_model=list[schemas.UserResponse])
def get_users(
    search: str = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(authorize_role("admin"))
):
    query = db.query(models.User)

    if search:
        query = query.filter(
            (models.User.full_name.ilike(f"%{search}%")) |
            (models.User.email.ilike(f"%{search}%")) |
            (models.User.role.ilike(f"%{search}%")) |
            (models.User.department.ilike(f"%{search}%"))
        )

    return query.all()


def profile_data(user: models.User):
    first, _, last = (user.full_name or "").partition(" ")
    return {
        "first_name": first,
        "surname": last,
        "email": user.email,
        "department": user.department
    }


@router.get("/me")
def get_my_profile(
    current_user: models.User = Depends(get_current_user)
):
    return profile_data(current_user)


@router.put("/me")
def update_my_profile(
    data: schemas.ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    check_email(data.email, db, current_user.id)

    full_name = f"{data.first_name.strip()} {data.surname.strip()}".strip()
    if not full_name:
        raise HTTPException(status_code=400, detail="Name is required")

    # Login uses full_name, so it must not match another user's
    duplicate = db.query(models.User).filter(
        models.User.full_name == full_name,
        models.User.id != current_user.id
    ).first()
    if duplicate:
        raise HTTPException(status_code=400, detail="Name already in use")

    current_user.full_name = full_name
    current_user.email = data.email
    current_user.department = data.department or None
    db.commit()
    db.refresh(current_user)

    return profile_data(current_user)

@router.get("/{user_id}", response_model=schemas.UserResponse)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(authorize_role("admin"))
):
    return find_user(user_id, db)

@router.put("/{user_id}", response_model=schemas.UserResponse)
def update_user(user_id: int, data: schemas.UserCreate, 
db: Session = Depends(get_db)):
    user = find_user(user_id, db)

    check_email(data.email, db, user_id)

    user.full_name = data.full_name
    user.email = data.email
    user.password = password_hash.hash(data.password)

    db.commit()
    db.refresh(user)
    return user


@router.delete("/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db)):
    user = find_user(user_id, db)

    db.query(models.Equipment).filter(
        models.Equipment.assigned_user_id == user_id
    ).update({"assigned_user_id": None})

    db.delete(user)
    db.commit()

    return {"message": "User deleted"}

@router.post("/login")
def login(data: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(
    models.User.full_name == data.full_name
).first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid name or password"
        )

    if not password_hash.verify(data.password, user.password):
        raise HTTPException(
            status_code=401,
            detail="Invalid name or password"
        )
    access_token = create_access_token(
    data={"sub": str(user.id)}
)
    return {
    "message": "Login successful",
    "access_token": access_token,
    "token_type": "bearer",
    "user_id": user.id,
    "full_name": user.full_name,
    "email": user.email,
    "role": user.role
}


@router.put("/me/password")
def change_password(
    data: schemas.PasswordChange,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Verify current password
    if not password_hash.verify(
        data.current_password,
        current_user.password
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect"
        )

    # Check new password confirmation
    if data.new_password != data.confirm_password:
        raise HTTPException(
            status_code=400,
            detail="New passwords do not match"
        )

    # Check password length
    if len(data.new_password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters"
        )

    # Prevent reusing the current password
    if password_hash.verify(
        data.new_password,
        current_user.password
    ):
        raise HTTPException(
            status_code=400,
            detail="New password must be different"
        )

    # Hash and update the password
    current_user.password = password_hash.hash(
        data.new_password
    )

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update password"
        )

    return {
        "message": "Password changed successfully"
    }


