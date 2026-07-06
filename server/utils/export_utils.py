import io
import pandas as pd


def to_csv_bytes(records):
    df = pd.DataFrame(records)
    buf = io.StringIO()
    df.to_csv(buf, index=False)
    return io.BytesIO(buf.getvalue().encode("utf-8"))


def to_excel_bytes(records):
    df = pd.DataFrame(records)
    buf = io.BytesIO()
    with pd.ExcelWriter(buf, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Attendance")
    buf.seek(0)
    return buf
