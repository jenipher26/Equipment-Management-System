from getpass import getpass
from pwdlib import PasswordHash

from app.database import SessionLocal
from app.models import User

password_hash = PasswordHash.recommended()

db = SessionLocal()

try:
    full_name = input("Admin full name: ")
    email = input("Admin email: ").strip().lower()
    password = getpass("Admin password: ")

    existing = db.query(User).filter(User.email == email).first()

    if existing:
        print("This email already exists.")
    else:
        admin = User(
            full_name=full_name,
            email=email,
            password=password_hash.hash(password),
            role="admin",
            department="Administration"
        )

        db.add(admin)
        db.commit()

        print("Administrator created successfully!")

except Exception as e:
    db.rollback()
    print("Error:", e)

finally:
    db.close()