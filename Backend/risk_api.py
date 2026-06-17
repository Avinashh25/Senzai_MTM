import json
import psycopg2
from datetime import date
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import uvicorn

# ---------------------------------------------------------------------------
# Database connection
# ---------------------------------------------------------------------------

DB_CONFIG = {
    "host": "orch-postgres-senzai.postgres.database.azure.com",
    "dbname": "postgres",
    "user": "pgadmin",
    "password": "OrchPg@2026Secure#",
    "sslmode": "require",
}

_conn = None


def get_connection():
    global _conn
    if _conn is None or _conn.closed:
        _conn = psycopg2.connect(**DB_CONFIG)
        cur = _conn.cursor()
        cur.execute("SET search_path TO uc02_mtm")
        cur.close()
        _conn.commit()
    return _conn


def _rows_to_dicts(cursor) -> list:
    cols = [d[0] for d in cursor.description]
    rows = []
    for row in cursor.fetchall():
        record = {}
        for col, val in zip(cols, row):
            if isinstance(val, (dict, list)):
                record[col] = val
            else:
                record[col] = str(val) if val is not None else None
        rows.append(record)
    return rows


def _calc_age(dob_str: str) -> int:
    if not dob_str:
        return 0
    dob = date.fromisoformat(dob_str)
    today = date.today()
    return today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))


# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------

app = FastAPI(title="MTM Risk API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

class LoginRequest(BaseModel):
    employee_id: str
    password: str


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/login")
def login(body: LoginRequest):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT cm_id, cm_name, email, employee_id, department, role, phone
        FROM uc02_care_managers
        WHERE employee_id = %s AND password_hash = %s AND is_active = TRUE
        """,
        (body.employee_id, body.password),
    )
    row = cur.fetchone()
    cur.close()
    if not row:
        raise HTTPException(status_code=401, detail="Invalid Employee ID or password")
    cols = ["cm_id", "cm_name", "email", "employee_id", "department", "role", "phone"]
    return JSONResponse(content={"success": True, "user": dict(zip(cols, row))})


@app.get("/care-managers")
def get_care_managers():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT cm_id, cm_name, role, department, employee_id
        FROM uc02_care_managers
        WHERE is_active = TRUE
        ORDER BY cm_name
    """)
    rows = _rows_to_dicts(cur)
    cur.close()
    return JSONResponse(content=rows)


@app.get("/worklist")
def get_worklist():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT
            o.member_id,
            o.member_name,
            o.risk_score,
            o.risk_tier,
            o.risk_drivers,
            o.scored_at,
            o.worklist_status,
            o.claims_lag_days,
            o.data_freshness_flag,
            m.enrollment_date
        FROM uc02_output o
        LEFT JOIN uc02_members m ON m.member_id = o.member_id
        ORDER BY o.risk_score DESC
    """)
    rows = _rows_to_dicts(cur)
    cur.close()
    return JSONResponse(content=rows)


@app.get("/member/{member_id}/detail")
def get_member_detail(member_id: int):
    conn = get_connection()
    cur = conn.cursor()

    # 1. Output/risk data
    cur.execute("""
        SELECT member_id, member_name, risk_score, risk_tier, risk_drivers,
               scored_at, worklist_status, claims_lag_days
        FROM uc02_output WHERE member_id = %s
    """, (member_id,))
    output = _rows_to_dicts(cur)
    if not output:
        raise HTTPException(status_code=404, detail=f"Member {member_id} not found")
    member = output[0]

    # 2. Demographics
    cur.execute("""
        SELECT first_name, last_name, date_of_birth, gender, plan_type,
               state, cm_assigned, enrollment_date
        FROM uc02_members WHERE member_id = %s
    """, (member_id,))
    demo = _rows_to_dicts(cur)
    if demo:
        d = demo[0]
        member["first_name"] = d["first_name"]
        member["last_name"] = d["last_name"]
        member["age"] = _calc_age(d["date_of_birth"])
        member["gender"] = d["gender"]
        member["plan_type"] = d["plan_type"]
        member["state"] = d["state"]
        member["cm_assigned"] = d["cm_assigned"]
        member["enrollment_date"] = d["enrollment_date"]

    # 3. Diagnoses
    cur.execute("""
        SELECT icd10_description, icd10_code, condition_status
        FROM uc02_diagnoses WHERE member_id = %s
        ORDER BY is_primary DESC, diagnosis_date DESC
    """, (member_id,))
    member["diagnoses"] = [
        {
            "label": f"{r['icd10_description']} ({r['icd10_code']})",
            "status": r["condition_status"] or "Active"
        }
        for r in _rows_to_dicts(cur)
    ]

    # 4. Medications
    cur.execute("""
        SELECT drug_name, is_active
        FROM uc02_medication_lists WHERE member_id = %s
        ORDER BY is_active DESC, start_date DESC
    """, (member_id,))
    member["medications"] = [
        {"label": r["drug_name"], "active": r["is_active"]}
        for r in _rows_to_dicts(cur)
    ]

    # 5. Refill adherence
    cur.execute("""
        SELECT drug_name, gap_days, gap_flag, refill_status
        FROM uc02_refill_history WHERE member_id = %s
        ORDER BY expected_refill_date DESC
    """, (member_id,))
    member["refill_adherence"] = [
        {
            "drug": r["drug_name"],
            "gap_days": int(r["gap_days"]) if r["gap_days"] else 0,
            "status": "gap" if r["gap_flag"] == "True" else "ok"
        }
        for r in _rows_to_dicts(cur)
    ]

    # 6. ER visits
    cur.execute("""
        SELECT service_date, service_type, primary_diagnosis
        FROM uc02_claims_medical
        WHERE member_id = %s AND is_er_visit = TRUE
        ORDER BY service_date DESC
    """, (member_id,))
    member["er_visits"] = [
        f"{r['service_date']} — {r['service_type'] or r['primary_diagnosis'] or 'ER Visit'}"
        for r in _rows_to_dicts(cur)
    ]

    cur.close()
    return JSONResponse(content=member)


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    uvicorn.run("risk_api:app", host="0.0.0.0", port=8000, reload=True)
