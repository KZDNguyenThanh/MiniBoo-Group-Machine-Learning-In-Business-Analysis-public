from fastapi import APIRouter, Depends
from app.schemas.user_schema import UserSignup, UserLogin, TokenResponse, UserResponse
from app.repositories.user_repository import UserRepository
from app.services.user_service import UserService
from app.core.database import get_db
from app.core.security import decode_access_token

router = APIRouter()

@router.post("/signup", response_model=dict)
def signup(data: UserSignup, db=Depends(get_db)):
    service = UserService(UserRepository(db))
    return service.signup(data.username, data.email, data.fullname, data.password)

@router.post("/login", response_model=TokenResponse)
def login(data: UserLogin, db=Depends(get_db)):
    service = UserService(UserRepository(db))
    return service.login(data.email, data.password)

@router.get("/me", response_model=UserResponse)
def get_me(email: str = Depends(decode_access_token), db=Depends(get_db)):
    service = UserService(UserRepository(db))
    return service.get_profile(email)