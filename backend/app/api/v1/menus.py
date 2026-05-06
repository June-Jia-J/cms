from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.api import deps
from app.core.db import get_db
from app.models import Menu
from app.schemas.system import MenuSchema, MenuBase

router = APIRouter()

@router.get("/", response_model=List[MenuSchema])
async def read_menus(
    db: AsyncSession = Depends(get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve all menus (flat list for now, frontend constructs tree or we do it here).
    For simplicity, returning flat list, frontend can build tree.
    """
    result = await db.execute(select(Menu).order_by(Menu.sort_order))
    menus = result.scalars().all()
    return menus

@router.post("/", response_model=MenuSchema)
async def create_menu(
    *,
    db: AsyncSession = Depends(get_db),
    menu_in: MenuBase,
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """
    Create new menu.
    """
    menu = Menu(**menu_in.dict())
    db.add(menu)
    await db.commit()
    await db.refresh(menu)
    return menu
@router.put("/{menu_id}", response_model=MenuSchema)
async def update_menu(
    *,
    db: AsyncSession = Depends(get_db),
    menu_id: int,
    menu_in: MenuBase,
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """
    Update a menu.
    """
    result = await db.execute(select(Menu).where(Menu.id == menu_id))
    menu = result.scalars().first()
    if not menu:
        raise HTTPException(status_code=404, detail="Menu not found")
    
    update_data = menu_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(menu, field, value)
    
    db.add(menu)
    await db.commit()
    await db.refresh(menu)
    return menu

@router.delete("/{menu_id}", response_model=MenuSchema)
async def delete_menu(
    *,
    db: AsyncSession = Depends(get_db),
    menu_id: int,
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """
    Delete a menu.
    """
    result = await db.execute(select(Menu).where(Menu.id == menu_id))
    menu = result.scalars().first()
    if not menu:
        raise HTTPException(status_code=404, detail="Menu not found")
    
    await db.delete(menu)
    await db.commit()
    return menu
