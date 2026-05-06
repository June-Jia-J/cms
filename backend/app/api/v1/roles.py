from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

from app.api import deps
from app.core.db import get_db
from app.models import Role, Menu
from app.schemas.system import RoleSchema, RoleBase, RoleCreate, RoleUpdate

router = APIRouter()

@router.get("/", response_model=List[RoleSchema])
async def read_roles(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve roles.
    """
    result = await db.execute(
        select(Role).options(selectinload(Role.menus)).offset(skip).limit(limit)
    )
    roles = result.scalars().all()
    return roles

@router.post("/", response_model=RoleSchema)
async def create_role(
    *,
    db: AsyncSession = Depends(get_db),
    role_in: RoleCreate,
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """
    Create new role.
    """
    stmt = select(Role).where(Role.name == role_in.name)
    result = await db.execute(stmt)
    if result.scalars().first():
        raise HTTPException(
            status_code=400,
            detail="The role with this name already exists.",
        )
    
    role = Role(name=role_in.name, description=role_in.description)
    if role_in.menu_ids:
        stmt_menus = select(Menu).where(Menu.id.in_(role_in.menu_ids))
        result_menus = await db.execute(stmt_menus)
        menus = result_menus.scalars().all()
        role.menus = list(menus)

    db.add(role)
    await db.commit()
    await db.refresh(role)
    
    # Reload with menus
    result = await db.execute(
        select(Role).options(selectinload(Role.menus)).where(Role.id == role.id)
    )
    return result.scalars().first()

@router.put("/{role_id}", response_model=RoleSchema)
async def update_role(
    *,
    db: AsyncSession = Depends(get_db),
    role_id: int,
    role_in: RoleUpdate,
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """
    Update a role.
    """
    result = await db.execute(
         select(Role).options(selectinload(Role.menus)).where(Role.id == role_id)
    )
    role = result.scalars().first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    
    role.name = role_in.name
    role.description = role_in.description
    
    if role_in.menu_ids is not None:
        role.menus = []
        if role_in.menu_ids:
             stmt_menus = select(Menu).where(Menu.id.in_(role_in.menu_ids))
             result_menus = await db.execute(stmt_menus)
             menus = result_menus.scalars().all()
             role.menus = list(menus)

    db.add(role)
    await db.commit()
    await db.refresh(role)
    
    result = await db.execute(
        select(Role).options(selectinload(Role.menus)).where(Role.id == role_id)
    )
    return result.scalars().first()

@router.delete("/{role_id}", response_model=RoleSchema)
async def delete_role(
    *,
    db: AsyncSession = Depends(get_db),
    role_id: int,
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """
    Delete a role.
    """
    result = await db.execute(select(Role).where(Role.id == role_id))
    role = result.scalars().first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    
    await db.delete(role)
    await db.commit()
    return role
