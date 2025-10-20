from fastapi import HTTPException, status
from app.repositories.user_repository import UserRepository
from app.core.security import hash_password, verify_password, create_access_token

class UserService:
    def __init__(self, repo: UserRepository):
        self.repo = repo

    def signup(self, username, email, fullname, password):
        if self.repo.get_by_email(email):
            raise HTTPException(status_code=400, detail="Email already registered.")
        hashed = hash_password(password)
        user = self.repo.create(username, email, fullname, hashed)
        return {"message": "Signup successful", "email": user.email}

    def login(self, email, password):
        user = self.repo.get_by_email(email)
        if not user or not verify_password(password, user.hashed_password):
            raise HTTPException(status_code=401, detail="Invalid email or password.")
        token = create_access_token({"sub": user.email})
        return {"access_token": token, "token_type": "bearer"}

    def get_profile(self, email):
        user = self.repo.get_by_email(email)
        if not user:
            raise HTTPException(status_code=404, detail="User not found.")
        return user