from datetime import timedelta
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

from app.api import deps
from app.core import security
from app.core.config import settings
from app.schemas.token import Token
from app.schemas.system import UserLogin, UserSchema, MenuSchema
from app.models import User, Role
from app.core.db import get_db

router = APIRouter()

@router.post("/login", response_model=Token)
async def login_access_token(
    login_data: UserLogin,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    OAuth2 compatible token login, get an access token for future requests.
    """
    # Find user
    stmt = select(User).where(User.username == login_data.username)
    result = await db.execute(stmt)
    user = result.scalars().first()
    
    if not user or not security.verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户名或密码错误",
        )
    
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="用户已被禁用")

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return {
        "access_token": security.create_access_token(
            user.id, expires_delta=access_token_expires
        ),
        "token_type": "bearer",
    }

@router.get("/me", response_model=UserSchema)
async def read_users_me(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get current user.
    """
    # Reload user with role and menus
    stmt = select(User).options(
        selectinload(User.role).selectinload(Role.menus)
    ).where(User.id == current_user.id)
    
    result = await db.execute(stmt)
    user = result.scalars().first()
    
    # Convert to Pydantic model to manipulate the menu structure
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user_data = UserSchema.from_orm(user)
    
    if user_data.role and user_data.role.menus:
        # Build menu tree
        # Convert menus to dict for easier manipulation
        menus_dict = [m.dict() for m in user_data.role.menus]
        menu_map = {m['id']: m for m in menus_dict}
        roots = []
        
        # Initialize children list for all menus
        for m in menus_dict:
            m['children'] = []
            
        # Build tree structure
        for m in menus_dict:
            if m['parent_id'] and m['parent_id'] in menu_map:
                parent = menu_map[m['parent_id']]
                parent['children'].append(m)
            else:
                # Root menu (parent_id is None or parent not in map)
                roots.append(m)
                
        # Sort roots by sort_order
        roots.sort(key=lambda x: x.get('sort_order', 0))
        
        # Recursively sort children
        def sort_children(menu):
            if menu.get('children'):
                menu['children'].sort(key=lambda x: x.get('sort_order', 0))
                for child in menu['children']:
                    sort_children(child)
        
        for root in roots:
            sort_children(root)
        
        # Convert back to Pydantic models
        user_data.role.menus = [MenuSchema(**m) for m in roots]
        
    return user_data
