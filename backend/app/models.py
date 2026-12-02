"""Database and API schemas for expenses."""
from datetime import date as Date
from decimal import Decimal
from enum import Enum
from typing import Optional

from sqlmodel import Field, SQLModel


class Category(str, Enum):
    food = "food"
    transport = "transport"
    housing = "housing"
    utilities = "utilities"
    entertainment = "entertainment"
    health = "health"
    shopping = "shopping"
    other = "other"


class ExpenseBase(SQLModel):
    description: str = Field(min_length=1, max_length=200)
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    category: Category = Field(default=Category.other, index=True)
    date: Date = Field(default_factory=Date.today, index=True)


class Expense(ExpenseBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)


class ExpenseCreate(ExpenseBase):
    pass


class ExpenseRead(ExpenseBase):
    id: int


class ExpenseUpdate(SQLModel):
    description: Optional[str] = Field(default=None, min_length=1, max_length=200)
    amount: Optional[Decimal] = Field(default=None, gt=0, max_digits=12, decimal_places=2)
    category: Optional[Category] = None
    date: Optional[Date] = None


class CategoryTotal(SQLModel):
    category: Category
    total: Decimal
    count: int


class MonthlyTotal(SQLModel):
    month: str  # YYYY-MM
    total: Decimal


class Summary(SQLModel):
    total: Decimal
    count: int
    average: Decimal
    by_category: list[CategoryTotal]
    by_month: list[MonthlyTotal]
