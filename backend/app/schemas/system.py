from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime

# Menu Schema
class MenuBase(BaseModel):
    name: str
    path: Optional[str] = None
    component: Optional[str] = None
    icon: Optional[str] = None
    sort_order: int = 0
    parent_id: Optional[int] = None

class MenuSchema(MenuBase):
    id: int
    children: List['MenuSchema'] = []
    
    class Config:
        from_attributes = True

# Role Schema
class RoleBase(BaseModel):
    name: str
    description: Optional[str] = None

class RoleCreate(RoleBase):
    menu_ids: List[int] = []

class RoleUpdate(RoleBase):
    menu_ids: List[int] = []

class RoleSchema(RoleBase):
    id: int
    menus: List['MenuSchema'] = []
    
    class Config:
        from_attributes = True

# User Schema
class UserBase(BaseModel):
    username: str
    is_active: Optional[bool] = True

class UserCreate(UserBase):
    password: str
    role_id: Optional[int] = None

class UserUpdate(BaseModel):
    password: Optional[str] = None
    role_id: Optional[int] = None
    is_active: Optional[bool] = None

class UserLogin(BaseModel):
    username: str
    password: str

class UserSchema(UserBase):
    id: int
    role_id: Optional[int] = None
    created_at: Optional[datetime]
    role: Optional[RoleSchema] = None
    
    class Config:
        from_attributes = True
