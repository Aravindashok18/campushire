"""Generates the placement-office reports that used to be assembled by hand
from spreadsheets: a per-department placement summary, a shortlist CSV per
active drive, and a weekly application-volume trend.

Usage:
    python3 generate_reports.py [--output-dir output]
"""
import argparse
import csv
import os
import re

from db import get_connection


def write_csv(path, rows, fieldnames):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)
    print(f"  wrote {path} ({len(rows)} rows)")


def generate_placement_summary(conn, output_dir):
    with conn.cursor() as cur:
        cur.execute(
            """
            SELECT d.name AS department,
                   COUNT(DISTINCT s.id) AS total_students,
                   COUNT(DISTINCT CASE WHEN p.status = 'accepted' THEN s.id END) AS placed_students,
                   ROUND(AVG(CASE WHEN p.status = 'accepted' THEN p.package_lpa END), 2) AS avg_package_lpa
            FROM departments d
            LEFT JOIN students s ON s.department_id = d.id
            LEFT JOIN applications a ON a.student_id = s.id
            LEFT JOIN placements p ON p.application_id = a.id
            GROUP BY d.id, d.name
            ORDER BY d.name
            """
        )
        rows = cur.fetchall()

    for row in rows:
        total = row["total_students"] or 0
        placed = row["placed_students"] or 0
        row["placement_rate_pct"] = round((placed / total) * 100, 1) if total else 0.0
        row["avg_package_lpa"] = row["avg_package_lpa"] or 0

    print("Placement summary by department:")
    write_csv(
        os.path.join(output_dir, "placement_summary.csv"),
        rows,
        ["department", "total_students", "placed_students", "placement_rate_pct", "avg_package_lpa"]
    )


def slugify(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def generate_drive_shortlists(conn, output_dir):
    with conn.cursor() as cur:
        cur.execute("SELECT dr.id, dr.title, c.name AS company_name FROM drives dr JOIN companies c ON c.id = dr.company_id")
        drives = cur.fetchall()

    print("Drive shortlists:")
    for drive in drives:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT u.name, u.email, s.roll_number, d.name AS department, s.cgpa, a.status
                FROM applications a
                JOIN students s ON s.id = a.student_id
                JOIN users u ON u.id = s.user_id
                JOIN departments d ON d.id = s.department_id
                WHERE a.drive_id = %s AND a.status IN ('shortlisted', 'interviewing', 'offered')
                ORDER BY s.cgpa DESC
                """,
                (drive["id"],)
            )
            rows = cur.fetchall()

        if not rows:
            continue
        filename = f"shortlist_{drive['id']}_{slugify(drive['company_name'])}_{slugify(drive['title'])}.csv"
        write_csv(
            os.path.join(output_dir, "drive_shortlists", filename),
            rows,
            ["name", "email", "roll_number", "department", "cgpa", "status"]
        )


def generate_weekly_activity(conn, output_dir):
    with conn.cursor() as cur:
        cur.execute(
            """
            SELECT YEARWEEK(applied_at, 3) AS year_week,
                   MIN(DATE(applied_at)) AS week_start,
                   COUNT(*) AS applications
            FROM applications
            GROUP BY year_week
            ORDER BY year_week
            """
        )
        rows = cur.fetchall()

    for row in rows:
        row.pop("year_week", None)

    print("Weekly application volume:")
    write_csv(
        os.path.join(output_dir, "weekly_application_volume.csv"),
        rows,
        ["week_start", "applications"]
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", default="output", help="Directory to write CSV reports into")
    args = parser.parse_args()

    conn = get_connection()
    try:
        generate_placement_summary(conn, args.output_dir)
        generate_drive_shortlists(conn, args.output_dir)
        generate_weekly_activity(conn, args.output_dir)
    finally:
        conn.close()

    print(f"\nDone. Reports written to ./{args.output_dir}/")


if __name__ == "__main__":
    main()
