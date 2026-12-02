"""Replace the database contents with 6 months of realistic demo expenses in pula: python seed.py"""
import random
from datetime import date, timedelta
from decimal import Decimal

from sqlmodel import Session, delete

from app.database import engine, init_db
from app.models import Category, Expense

# Typical prices in Gaborone, in pula (BWP): (description, category, min, max)
TEMPLATES = [
    ("Groceries", Category.food, 250, 1200), ("Coffee", Category.food, 25, 45),
    ("Restaurant dinner", Category.food, 150, 450), ("Combi fares", Category.transport, 50, 120),
    ("Taxi", Category.transport, 30, 120), ("Electricity (prepaid)", Category.utilities, 300, 700),
    ("Internet", Category.utilities, 599, 599), ("Cinema", Category.entertainment, 60, 120),
    ("Concert tickets", Category.entertainment, 200, 600), ("Pharmacy", Category.health, 50, 300),
    ("Gym membership", Category.health, 400, 400), ("Clothes", Category.shopping, 150, 1200),
    ("Books", Category.shopping, 100, 400), ("Gift", Category.other, 100, 500),
]
RENT = Decimal("5500.00")


def main(days: int = 180, seed: int = 1) -> None:
    random.seed(seed)
    init_db()
    today = date.today()
    with Session(engine) as session:
        session.exec(delete(Expense))  # start fresh, so running this twice never duplicates data
        for d in range(days):
            day = today - timedelta(days=d)
            if day.day == 1:
                session.add(Expense(description="Rent", amount=RENT,
                                    category=Category.housing, date=day))
            for _ in range(random.choice([0, 1, 1, 2, 3])):
                name, cat, lo, hi = random.choice(TEMPLATES)
                amount = Decimal(str(round(random.uniform(lo, hi), 2)))
                session.add(Expense(description=name, amount=amount, category=cat, date=day))
        session.commit()
    print("Seeded demo expenses (prices in pula).")


if __name__ == "__main__":
    main()
