from datetime import timedelta
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.db import Base, get_db
from app.main import app
from app.schemas import today_ist


@pytest.fixture()
def test_db(tmp_path):
    db_file = tmp_path / "test_hospital.db"
    db_url = f"sqlite:///{db_file.as_posix()}"
    engine = create_engine(db_url, connect_args={"check_same_thread": False})
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    yield db_url, engine, TestingSessionLocal
    app.dependency_overrides.clear()
    engine.dispose()


@pytest.fixture()
def client(test_db):
    with TestClient(app) as test_client:
        yield test_client


def valid_payload(**overrides):
    data = {
        "name": "Aarav Sharma",
        "age": 35,
        "gender": "Male",
        "ward": "General Ward",
        "department": "General Medicine",
        "doctor": "Dr. Anita Sharma",
        "admission_date": today_ist().isoformat(),
    }
    data.update(overrides)
    return data


def test_health_and_options(client):
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json() == {"status": "ok"}

    options = client.get("/api/options")
    assert options.status_code == 200
    body = options.json()
    assert body["genders"] == ["Male", "Female", "Other"]
    assert "ICU" in body["wards"]
    assert "Cardiology" in body["departments"]
    assert "Dr. Anita Sharma" in body["doctors"]
    assert body["statuses"] == ["Admitted", "Discharged"]


def test_create_patient_valid_and_trims_name_and_defaults_admitted(client):
    today_str = today_ist().isoformat()
    res = client.post(
        "/api/patients",
        json=valid_payload(name="  Riya   ".strip() + " Kapoor  ", age=0, admission_date=today_str),
    )
    assert res.status_code == 201
    data = res.json()
    assert data["name"] == "Riya Kapoor"
    assert data["age"] == 0
    assert data["status"] == "Admitted"
    assert data["admission_date"] == today_str


def test_age_boundary_120_and_today_pass(client):
    res = client.post("/api/patients", json=valid_payload(age=120, admission_date=today_ist().isoformat()))
    assert res.status_code == 201
    assert res.json()["age"] == 120


@pytest.mark.parametrize(
    "field,bad_value,expected_error_key",
    [
        ("name", "John123", "name"),
        ("name", "", "name"),
        ("name", "   ", "name"),
        ("name", "Aarav  Sharma", "name"),
        ("name", "A" * 101, "name"),
        ("age", -1, "age"),
        ("age", 121, "age"),
        ("age", 3.5, "age"),
        ("age", 3.0, "age"),
        ("age", "abc", "age"),
        ("age", None, "age"),
        ("age", True, "age"),
        ("gender", "Unknown", "gender"),
        ("ward", "Private Suite", "ward"),
        ("department", "Dermatology", "department"),
        ("doctor", "Dr. Strange", "doctor"),
        ("admission_date", (today_ist() + timedelta(days=1)).isoformat(), "admission_date"),
        ("admission_date", "2026-02-30", "admission_date"),
        ("admission_date", "15-12-2026", "admission_date"),
        ("status", "Pending", "status"),
    ],
)
def test_validation_rejects_invalid_fields(client, field, bad_value, expected_error_key):
    res = client.post("/api/patients", json=valid_payload(**{field: bad_value}))
    assert res.status_code == 422
    body = res.json()
    assert body["message"] == "Validation failed"
    assert expected_error_key in body["errors"]
    assert isinstance(body["errors"][expected_error_key], str)
    assert len(body["errors"][expected_error_key]) > 0


def test_missing_fields_return_422_with_all_errors(client):
    res = client.post("/api/patients", json={})
    assert res.status_code == 422
    body = res.json()
    assert body["message"] == "Validation failed"
    for field in ["name", "age", "gender", "ward", "department", "doctor", "admission_date"]:
        assert field in body["errors"]


def test_not_found_returns_404(client):
    for method, url, kwargs in [
        ("get", "/api/patients/9999", {}),
        ("put", "/api/patients/9999", {"json": valid_payload()}),
        ("patch", "/api/patients/9999/discharge", {}),
        ("delete", "/api/patients/9999", {}),
    ]:
        res = getattr(client, method)(url, **kwargs)
        assert res.status_code == 404
        assert res.json() == {"message": "Patient not found"}


def test_filters_search_and_ordering(client):
    today = today_ist()
    p1 = client.post(
        "/api/patients",
        json=valid_payload(
            name="Meera Nair",
            ward="ICU",
            department="Cardiology",
            doctor="Dr. Rajesh Menon",
            admission_date=(today - timedelta(days=2)).isoformat(),
        ),
    ).json()
    p2 = client.post(
        "/api/patients",
        json=valid_payload(
            name="Meera Sharma",
            ward="General Ward",
            department="Cardiology",
            doctor="Dr. Anita Sharma",
            admission_date=today.isoformat(),
        ),
    ).json()
    p3 = client.post(
        "/api/patients",
        json=valid_payload(
            name="Kabir Patel",
            ward="ICU",
            department="Neurology",
            doctor="Dr. Rajesh Menon",
            admission_date=(today - timedelta(days=1)).isoformat(),
        ),
    ).json()

    all_res = client.get("/api/patients").json()
    assert [p["id"] for p in all_res] == [p2["id"], p3["id"], p1["id"]]

    by_ward = client.get("/api/patients?ward=ICU").json()
    assert {p["id"] for p in by_ward} == {p1["id"], p3["id"]}

    by_dept = client.get("/api/patients?department=Cardiology").json()
    assert {p["id"] for p in by_dept} == {p1["id"], p2["id"]}

    by_doc = client.get("/api/patients?doctor=Dr.%20Rajesh%20Menon").json()
    assert {p["id"] for p in by_doc} == {p1["id"], p3["id"]}

    combined = client.get("/api/patients?ward=ICU&department=Cardiology&doctor=Dr.%20Rajesh%20Menon").json()
    assert [p["id"] for p in combined] == [p1["id"]]

    search_res = client.get("/api/patients?search=MEERA").json()
    assert {p["id"] for p in search_res} == {p1["id"], p2["id"]}

    empty_params = client.get("/api/patients?ward=&department=&doctor=&search=").json()
    assert len(empty_params) == 3


def test_edit_discharge_and_delete(client):
    created = client.post("/api/patients", json=valid_payload(name="Suresh Nair")).json()
    pid = created["id"]

    updated = client.put(
        f"/api/patients/{pid}",
        json=valid_payload(name="Suresh Kumar", age=45, ward="ICU"),
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Suresh Kumar"
    assert updated.json()["age"] == 45
    assert updated.json()["ward"] == "ICU"

    discharged = client.patch(f"/api/patients/{pid}/discharge")
    assert discharged.status_code == 200
    assert discharged.json()["status"] == "Discharged"

    deleted = client.delete(f"/api/patients/{pid}")
    assert deleted.status_code == 200
    assert deleted.json() == {"message": "Patient deleted"}

    assert client.get(f"/api/patients/{pid}").status_code == 404


def test_data_survives_fresh_database_session(test_db):
    db_url, _, _ = test_db

    with TestClient(app) as client1:
        res = client1.post("/api/patients", json=valid_payload(name="Priya Deshmukh"))
        assert res.status_code == 201
        created_id = res.json()["id"]

    fresh_engine = create_engine(db_url, connect_args={"check_same_thread": False})
    FreshSession = sessionmaker(autocommit=False, autoflush=False, bind=fresh_engine)

    def override_fresh_db():
        db = FreshSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_fresh_db
    with TestClient(app) as client2:
        fetched = client2.get(f"/api/patients/{created_id}")
        assert fetched.status_code == 200
        assert fetched.json()["name"] == "Priya Deshmukh"

    fresh_engine.dispose()


def test_postgres_url_normalizes_to_psycopg_driver(monkeypatch):
    from app.db import resolve_database_url

    monkeypatch.setenv("DATABASE_URL", "postgres://user:pass@localhost:5432/hospital")
    resolved_short = resolve_database_url()
    assert resolved_short == "postgresql+psycopg://user:pass@localhost:5432/hospital"
    eng = create_engine(resolved_short)
    assert eng.driver == "psycopg"
    eng.dispose()

    monkeypatch.setenv("DATABASE_URL", "postgresql://user:pass@localhost:5432/hospital")
    resolved_long = resolve_database_url()
    assert resolved_long == "postgresql+psycopg://user:pass@localhost:5432/hospital"


def test_parse_cors_origins_strips_whitespace_and_trailing_slashes():
    from app.main import parse_cors_origins

    origins = parse_cors_origins(" http://localhost:5173/ , https://ward-desk.vercel.app/ ")
    assert origins == ["http://localhost:5173", "https://ward-desk.vercel.app"]
