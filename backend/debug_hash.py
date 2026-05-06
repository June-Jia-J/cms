from app.core.security import get_password_hash, verify_password

password = "123456"
hashed = get_password_hash(password)
print(f"generated_hash={hashed}")
print(f"verification={verify_password(password, hashed)}")
