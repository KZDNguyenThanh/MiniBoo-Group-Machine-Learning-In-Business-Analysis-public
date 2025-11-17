from pydantic import BaseModel, EmailStr
from datetime import datetime

class UserBase(BaseModel):
    username: str
    email: EmailStr
    fullname: str | None = None

class UserSignup(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserInfo(BaseModel):
    email: str
    fullname: str
    username: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserInfo

class UserResponse(UserBase):
    id: int
    created_at: datetime
    class Config:
        orm_mode = True