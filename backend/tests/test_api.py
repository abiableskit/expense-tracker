import pytest
from fastapi.testclient import TestClient
from sqlalchemy.pool import StaticPool
from sqlmodel import Session, SQLModel, create_engine

from app.database import get_session
from app.main import app


@pytest.fixture
def client():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    SQLModel.metadata.create_all(engine)

    def override():
        with Session(engine) as session:
            yield session

    app.dependency_overrides[get_session] = override
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def make(client, **kw):
    data = {"description": "Lunch", "amount": "12.50", "category": "food", "date": "2026-01-15"}
    data.update(kw)
    r = client.post("/expenses", json=data)
    assert r.status_code == 201, r.text
    return r.json()


def test_health(client):
    assert client.get("/health").json() == {"status": "ok"}


def test_create_and_get(client):
    created = make(client)
    assert created["id"] > 0
    fetched = client.get(f"/expenses/{created['id']}").json()
    assert fetched["description"] == "Lunch"
    assert fetched["amount"] == "12.50"


@pytest.mark.parametrize("bad", [{"amount": "0"}, {"amount": "-5"}, {"description": ""}, {"category": "nope"}])
def test_validation(client, bad):
    data = {"description": "x", "amount": "1", "category": "food", **bad}
    assert client.post("/expenses", json=data).status_code == 422


def test_update_and_delete(client):
    e = make(client)
    r = client.patch(f"/expenses/{e['id']}", json={"amount": "20.00"})
    assert r.json()["amount"] == "20.00"
    assert r.json()["description"] == "Lunch"
    assert client.delete(f"/expenses/{e['id']}").status_code == 204
    assert client.get(f"/expenses/{e['id']}").status_code == 404


def test_filters_and_pagination(client):
    make(client, category="food", date="2026-01-01")
    make(client, category="transport", date="2026-02-01")
    make(client, category="food", date="2026-03-01")

    food = client.get("/expenses", params={"category": "food"}).json()
    assert len(food) == 2
    feb_on = client.get("/expenses", params={"start": "2026-02-01"}).json()
    assert len(feb_on) == 2
    assert feb_on[0]["date"] == "2026-03-01"  # newest first
    page = client.get("/expenses", params={"limit": 1, "offset": 1}).json()
    assert page[0]["date"] == "2026-02-01"
    assert client.get("/expenses", params={"start": "2026-03-01", "end": "2026-01-01"}).status_code == 422


def test_summary(client):
    make(client, amount="10.00", category="food", date="2026-01-05")
    make(client, amount="30.00", category="food", date="2026-02-05")
    make(client, amount="20.00", category="transport", date="2026-02-10")

    s = client.get("/expenses/summary").json()
    assert s["total"] == "60.00"
    assert s["count"] == 3
    assert s["average"] == "20.00"
    assert s["by_category"][0] == {"category": "food", "total": "40.00", "count": 2}
    assert s["by_month"] == [{"month": "2026-01", "total": "10.00"}, {"month": "2026-02", "total": "50.00"}]


def test_summary_empty(client):
    s = client.get("/expenses/summary").json()
    assert s["count"] == 0 and s["by_category"] == []
