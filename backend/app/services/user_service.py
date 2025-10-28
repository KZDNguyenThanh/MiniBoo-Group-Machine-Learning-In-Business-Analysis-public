from fastapi import HTTPException, status
from app.repositories.user_repository import UserRepository
from app.core.security import hash_password, verify_password, create_access_token
import re
class UserService:
    def __init__(self, repo: UserRepository):
        self.repo = repo

    def validate_password(self, password: str):
        """
        Kiểm tra độ mạnh của mật khẩu.
        """
        # Ít nhất 8 ký tự, 1 chữ hoa, 1 chữ thường, 1 số, 1 ký tự đặc biệt
        pattern = r"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$"
        if not re.match(pattern, password):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Mật khẩu phải có ít nhất 8 ký tự và có"
                    " ít nhất 1 ký tự in hoa , một số và một ký tự đặc biệt."
                ),
            )

    def signup(self, username, email, fullname, password):
        # 🔒 Kiểm tra email trùng
        if self.repo.get_by_email(email):
            raise HTTPException(status_code=400, detail="Tài khoản đã tồn tại.")

        # Dùng validate check pass đã đúng với cấu trúc định hình chưa ? 
        self.validate_password(password)

        hashed = hash_password(password)
        user = self.repo.create(username, email, fullname, hashed)
        return {"message": "Đăng nhập thành công!!!", "email": user.email}

    def login(self, email, password):
        user = self.repo.get_by_email(email)
        if not user or not verify_password(password, user.hashed_password):
            raise HTTPException(status_code=401, detail="Sai Email hoặc mật khẩu.")
        token = create_access_token({"sub": user.email})
        return {
            "access_token": token, 
            "token_type": "bearer",
            "user": {
                "email": user.email,
                "fullname": user.fullname,
                "username": user.username
            }
        }

    def get_profile(self, email):
        user = self.repo.get_by_email(email)
        if not user:
            raise HTTPException(status_code=404, detail="User not found.")
        return user