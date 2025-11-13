from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import Base, engine
from app.routers import user_router, employee_router, ml_router

# create tables if not exist
Base.metadata.create_all(bind=engine)

app = FastAPI(title="MiniBoo WebApp")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(user_router.router, prefix="/auth", tags=["Auth"])
app.include_router(employee_router.router, prefix="/api")
app.include_router(ml_router.router, prefix="/api")

@app.get("/")
def root():
    return {"message": "Backend connected successfully 🚀"}