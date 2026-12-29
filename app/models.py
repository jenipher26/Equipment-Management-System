from sqlalchemy import Column, Integer, String, ForeignKey,func
from sqlalchemy.orm import relationship
from .database import Base
from sqlalchemy import DateTime

class Equipment(Base):
    __tablename__ = "equipment"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    category = Column(String, nullable=False)
    serial_number = Column(String, unique=True, nullable=False)
    description = Column(String, nullable=True)
    status = Column(String, default="Available")
    assigned_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    assigned_user = relationship("User", back_populates="equipment")

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password = Column(String, nullable=False)
    role = Column(String, default="employee")
    department = Column(String, nullable=True)

    equipment = relationship("Equipment", back_populates="assigned_user")

    from sqlalchemy import DateTime, func

class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    activity = Column(String, nullable=False)
    details = Column(String, nullable=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
    
   
   