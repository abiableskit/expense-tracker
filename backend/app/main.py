"""Expense Tracker REST API built with FastAPI and SQLModel.

I chose FastAPI because it checks every request against my models automatically and writes the API docs
(at /docs) for me."""
from collections import defaultdict
from contextlib import asynccontextmanager
from datetime import date as Date
from decimal import Decimal
from typing import Annotated, Optional

from fastapi import Depends, FastAPI, HTTPException, Query, status
from sqlmodel import Session, select

from .database import get_session, init_db
from .models import (
    Category,
    CategoryTotal,
    Expense,
    ExpenseCreate,
    ExpenseRead,
    ExpenseUpdate,
    MonthlyTotal,
    Summary,
)


@asynccontextmanager
# Create the tables when the server starts, so a fresh install works with no setup step.
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="Expense Tracker API",
    description="Track personal expenses, filter them, and get spending insights.",
    version="1.0.0",
    lifespan=lifespan,
)

# Every endpoint gets its own database session this way, and tests can swap in a separate test database.
SessionDep = Annotated[Session, Depends(get_session)]


# One helper so every endpoint answers a missing expense the same way: 404 with a clear message.
def _get_or_404(session: Session, expense_id: int) -> Expense:
    expense = session.get(Expense, expense_id)
    if expense is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Expense {expense_id} not found")
    return expense


# The list and the summary share this, so the totals always match the rows you're looking at.
def _filtered(category: Optional[Category], start: Optional[Date], end: Optional[Date]):
    if start and end and start > end:
        raise HTTPException(422, "start must be on or before end")
    stmt = select(Expense)
    if category:
        stmt = stmt.where(Expense.category == category)
    if start:
        stmt = stmt.where(Expense.date >= start)
    if end:
        stmt = stmt.where(Expense.date <= end)
    return stmt


@app.get("/health", tags=["meta"])
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/expenses", response_model=ExpenseRead, status_code=status.HTTP_201_CREATED, tags=["expenses"])
def create_expense(payload: ExpenseCreate, session: SessionDep):
    expense = Expense.model_validate(payload)
    session.add(expense)
    session.commit()
    session.refresh(expense)
    return expense


@app.get("/expenses", response_model=list[ExpenseRead], tags=["expenses"])
def list_expenses(
    session: SessionDep,
    category: Optional[Category] = None,
    start: Optional[Date] = None,
    end: Optional[Date] = None,
    offset: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
):
    stmt = _filtered(category, start, end).order_by(Expense.date.desc(), Expense.id.desc())
    return session.exec(stmt.offset(offset).limit(limit)).all()


@app.get("/expenses/summary", response_model=Summary, tags=["insights"])
def summary(
    session: SessionDep,
    category: Optional[Category] = None,
    start: Optional[Date] = None,
    end: Optional[Date] = None,
):
    expenses = session.exec(_filtered(category, start, end)).all()
    # Decimal, never float: money must add up to the exact thebe.
    total = sum((e.amount for e in expenses), Decimal("0"))
    count = len(expenses)

    cat_totals: dict[Category, list] = defaultdict(lambda: [Decimal("0"), 0])
    month_totals: dict[str, Decimal] = defaultdict(lambda: Decimal("0"))
    for e in expenses:
        cat_totals[e.category][0] += e.amount
        cat_totals[e.category][1] += 1
        month_totals[e.date.strftime("%Y-%m")] += e.amount

    return Summary(
        total=total,
        count=count,
        average=(total / count).quantize(Decimal("0.01")) if count else Decimal("0"),
        by_category=sorted(
            (CategoryTotal(category=c, total=t, count=n) for c, (t, n) in cat_totals.items()),
            key=lambda ct: ct.total,
            reverse=True,
        ),
        by_month=[MonthlyTotal(month=m, total=t) for m, t in sorted(month_totals.items())],
    )


@app.get("/expenses/{expense_id}", response_model=ExpenseRead, tags=["expenses"])
def get_expense(expense_id: int, session: SessionDep):
    return _get_or_404(session, expense_id)


@app.patch("/expenses/{expense_id}", response_model=ExpenseRead, tags=["expenses"])
def update_expense(expense_id: int, payload: ExpenseUpdate, session: SessionDep):
    expense = _get_or_404(session, expense_id)
    # exclude_unset: only the fields the user actually sent are changed (that's what PATCH means).
    expense.sqlmodel_update(payload.model_dump(exclude_unset=True))
    session.add(expense)
    session.commit()
    session.refresh(expense)
    return expense


@app.delete("/expenses/{expense_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["expenses"])
def delete_expense(expense_id: int, session: SessionDep):
    session.delete(_get_or_404(session, expense_id))
    session.commit()
