from pwdlib import PasswordHash
import getpass

password_hash = PasswordHash.recommended()

password = getpass.getpass("Enter administrator password: ")

hashed_password = password_hash.hash(password)

print("\nGenerated password hash:")
print(hashed_password)