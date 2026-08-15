# Placement Reporting Scripts

Generates the CSV reports the placement office used to assemble by hand from
spreadsheets each week.

## Setup

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # point at the same MySQL database as backend/.env
```

## Run

```bash
python3 generate_reports.py
```

Writes into `./output/`:

- `placement_summary.csv` — per-department total students, placed count, placement rate, average package
- `drive_shortlists/shortlist_<id>_<company>_<role>.csv` — one file per drive with any shortlisted/interviewing/offered candidates
- `weekly_application_volume.csv` — applications received per week, for trend reporting
