"""Pydantic schemas — define the JSON shapes the API accepts and returns."""
from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr


# ---- Users ----------------------------------------------------------------
class UserBase(BaseModel):
    name: str
    email: str
    role: str = "student"


class UserCreate(UserBase):
    password: str  # plain on input; backend hashes before storing


class UserOut(UserBase):
    id: int
    created_at: datetime | None = None
    model_config = ConfigDict(from_attributes=True)


class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---- Projects -------------------------------------------------------------
class ProjectBase(BaseModel):
    name: str
    status: str = "processing"


class ProjectCreate(ProjectBase):
    user_id: int


class ProjectUpdate(BaseModel):
    name: str | None = None
    status: str | None = None


class ProjectOut(ProjectBase):
    id: int
    user_id: int
    created_at: datetime | None = None
    paper_count: int = 0
    model_config = ConfigDict(from_attributes=True)


# ---- Papers ---------------------------------------------------------------
class PaperBase(BaseModel):
    filename: str
    file_size: int | None = None
    status: str = "uploading"


class PaperCreate(PaperBase):
    project_id: int


class PaperOut(PaperBase):
    id: int
    project_id: int
    uploaded_at: datetime | None = None
    model_config = ConfigDict(from_attributes=True)


# ---- Research gaps --------------------------------------------------------
class GapOut(BaseModel):
    id: int
    project_id: int
    title: str | None = None
    description: str | None = None
    confidence: str | None = None
    model_config = ConfigDict(from_attributes=True)
