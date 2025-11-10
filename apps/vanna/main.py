import os
import psycopg2
from fastapi import FastAPI
from pydantic import BaseModel
from dotenv import load_dotenv

# Load .env file
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

app = FastAPI(title="Vanna-like NL to SQL Service")

# ---------- Request / Response Models ----------
class QueryRequest(BaseModel):
    query: str

class QueryResponse(BaseModel):
    generatedSQL: str
    result: list

# ---------- Simple DB helper ----------
def run_sql(sql: str):
    conn = psycopg2.connect(DATABASE_URL)
    try:
        with conn.cursor() as cur:
            cur.execute(sql)
            rows = cur.fetchall()
            colnames = [desc[0] for desc in cur.description]
        # convert rows to list of dicts
        result = [dict(zip(colnames, row)) for row in rows]
        return result
    finally:
        conn.close()

# ---------- Super simple NL -> SQL stub ----------
def simple_nl_to_sql(question: str) -> str:
    """
    TEMPORARY STUB:
    This is NOT real Vanna logic.
    It just maps some known phrases to SQL.
    Later you will replace this with actual Vanna integration.
    """
    q = question.lower()

    if "total spend" in q and "90 days" in q:
        return """
        SELECT SUM(amount) AS total_spend_last_90_days
        FROM "Invoice"
        WHERE "date" >= NOW() - INTERVAL '90 days';
        """

    if "top" in q and "vendors" in q:
        return """
        SELECT v.name AS vendor, SUM(i.amount) AS total_spend
        FROM "Invoice" i
        JOIN "Vendor" v ON i."vendorId" = v.id
        GROUP BY v.name
        ORDER BY total_spend DESC
        LIMIT 5;
        """

    if "overdue" in q or "pending" in q:
        return """
        SELECT *
        FROM "Invoice"
        WHERE status = 'PENDING'
        ORDER BY "date" ASC;
        """

    # default query
    return """
    SELECT *
    FROM "Invoice"
    ORDER BY "date" DESC
    LIMIT 20;
    """

# ---------- API Endpoint ----------
@app.post("/query", response_model=QueryResponse)
def query_data(payload: QueryRequest):
    question = payload.query
    sql = simple_nl_to_sql(question)
    data = run_sql(sql)
    return QueryResponse(generatedSQL=sql.strip(), result=data)