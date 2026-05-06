from sqlalchemy import Column, Integer, String, ForeignKey, Table, Boolean
from sqlalchemy.orm import relationship
from app.core.db import Base

# Association Table for Role-Menu (Many-to-Many)
sys_role_menu = Table(
    'sys_role_menu',
    Base.metadata,
    Column('role_id', Integer, ForeignKey('sys_role.id', ondelete='CASCADE'), primary_key=True),
    Column('menu_id', Integer, ForeignKey('sys_menu.id', ondelete='CASCADE'), primary_key=True)
)

class Role(Base):
    __tablename__ = "sys_role"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False)
    description = Column(String(255))
    
    # Relationships
    users = relationship("User", back_populates="role")
    menus = relationship("Menu", secondary=sys_role_menu, back_populates="roles")

class Menu(Base):
    __tablename__ = "sys_menu"

    id = Column(Integer, primary_key=True, index=True)
    parent_id = Column(Integer, nullable=True)
    name = Column(String(50), nullable=False)
    path = Column(String(100))
    component = Column(String(100))
    icon = Column(String(50))
    sort_order = Column(Integer, default=0)
    
    # Relationships
    roles = relationship("Role", secondary=sys_role_menu, back_populates="menus")
