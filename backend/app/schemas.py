import re
from datetime import date, datetime
from zoneinfo import ZoneInfo
from pydantic import BaseModel, ConfigDict, field_validator
from app.options import DEPARTMENTS, DOCTORS, GENDERS, STATUSES, WARDS

NAME_PATTERN = re.compile(r"^[A-Za-z]+(?: [A-Za-z]+)*$")
DATE_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")
INT_PATTERN = re.compile(r"^-?\d+$")
IST = ZoneInfo("Asia/Kolkata")


def today_ist() -> date:
    return datetime.now(IST).date()


def validate_name_value(value) -> str:
    if value is None:
        raise ValueError("Name is required")
    if not isinstance(value, str):
        raise ValueError("Name can only contain letters and spaces")
    cleaned = value.strip()
    if not cleaned:
        raise ValueError("Name is required")
    if len(cleaned) > 100:
        raise ValueError("Name must be 100 characters or fewer")
    if not NAME_PATTERN.fullmatch(cleaned):
        raise ValueError("Name can only contain letters and spaces")
    return cleaned


def validate_age_value(value) -> int:
    if value is None or value == "":
        raise ValueError("Age is required")
    if isinstance(value, bool) or isinstance(value, float):
        raise ValueError("Age must be a whole number")
    if isinstance(value, str):
        stripped = value.strip()
        if not stripped:
            raise ValueError("Age is required")
        if not INT_PATTERN.fullmatch(stripped):
            raise ValueError("Age must be a whole number")
        parsed = int(stripped)
    elif isinstance(value, int):
        parsed = value
    else:
        raise ValueError("Age must be a whole number")

    if parsed < 0 or parsed > 120:
        raise ValueError("Age must be between 0 and 120")
    return parsed


def validate_option_value(value, valid_options: list[str], label: str) -> str:
    if value is None:
        raise ValueError(f"{label} is required")
    if not isinstance(value, str):
        raise ValueError(f"Select a valid {label.lower()}")
    cleaned = value.strip()
    if not cleaned:
        raise ValueError(f"{label} is required")
    if cleaned not in valid_options:
        raise ValueError(f"Select a valid {label.lower()}")
    return cleaned


def validate_admission_date_value(value) -> date:
    if value is None or value == "":
        raise ValueError("Admission date is required")
    if isinstance(value, date) and not isinstance(value, datetime):
        parsed = value
    elif isinstance(value, str):
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Admission date is required")
        if not DATE_PATTERN.fullmatch(cleaned):
            raise ValueError("Enter a valid date in YYYY-MM-DD format")
        try:
            parsed = date.fromisoformat(cleaned)
        except ValueError:
            raise ValueError("Enter a valid date in YYYY-MM-DD format")
    else:
        raise ValueError("Enter a valid date in YYYY-MM-DD format")

    if parsed > today_ist():
        raise ValueError("Admission date cannot be in the future")
    return parsed


class PatientPayload(BaseModel):
    name: str
    age: int
    gender: str
    ward: str
    department: str
    doctor: str
    admission_date: date
    status: str = "Admitted"

    @field_validator("name", mode="before")
    @classmethod
    def check_name(cls, value):
        return validate_name_value(value)

    @field_validator("age", mode="before")
    @classmethod
    def check_age(cls, value):
        return validate_age_value(value)

    @field_validator("gender", mode="before")
    @classmethod
    def check_gender(cls, value):
        return validate_option_value(value, GENDERS, "Gender")

    @field_validator("ward", mode="before")
    @classmethod
    def check_ward(cls, value):
        return validate_option_value(value, WARDS, "Ward")

    @field_validator("department", mode="before")
    @classmethod
    def check_department(cls, value):
        return validate_option_value(value, DEPARTMENTS, "Department")

    @field_validator("doctor", mode="before")
    @classmethod
    def check_doctor(cls, value):
        return validate_option_value(value, DOCTORS, "Doctor")

    @field_validator("admission_date", mode="before")
    @classmethod
    def check_admission_date(cls, value):
        return validate_admission_date_value(value)

    @field_validator("status", mode="before")
    @classmethod
    def check_status(cls, value):
        if value is None or (isinstance(value, str) and not value.strip()):
            return "Admitted"
        if not isinstance(value, str) or value.strip() not in STATUSES:
            raise ValueError("Status must be Admitted or Discharged")
        return value.strip()


class PatientCreate(PatientPayload):
    pass


class PatientUpdate(PatientPayload):
    pass


class PatientOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    age: int
    gender: str
    ward: str
    department: str
    doctor: str
    admission_date: date
    status: str
