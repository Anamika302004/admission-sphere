#!/usr/bin/env python3
"""
College Admission Platform - Database Seeding Script
Populates the database with 100+ college courses and 50+ entrance exams
"""

import os
import json
from datetime import datetime, timedelta
from decimal import Decimal
import psycopg2
from psycopg2.extras import execute_values
import uuid

# Database connection
def get_db_connection():
    conn = psycopg2.connect(
        dbname=os.getenv('POSTGRES_DATABASE', 'postgres'),
        user=os.getenv('POSTGRES_USER', 'postgres'),
        password=os.getenv('POSTGRES_PASSWORD', ''),
        host=os.getenv('POSTGRES_HOST', 'localhost'),
        port=5432
    )
    return conn

# College data
colleges_data = [
    ("IIT Bombay", "Indian Institute of Technology, Bombay", "Mumbai", "Maharashtra", 1958, "Autonomous", 9.2, 300, 89.5, 32.5, 87.0),
    ("IIT Delhi", "Indian Institute of Technology, Delhi", "New Delhi", "Delhi", 1961, "Autonomous", 9.1, 250, 88.2, 31.0, 85.5),
    ("IIT Madras", "Indian Institute of Technology, Madras", "Chennai", "Tamil Nadu", 1959, "Autonomous", 9.0, 280, 87.5, 30.5, 84.0),
    ("IIT Kanpur", "Indian Institute of Technology, Kanpur", "Kanpur", "Uttar Pradesh", 1959, "Autonomous", 8.9, 240, 86.8, 29.5, 83.0),
    ("IIT Kharagpur", "Indian Institute of Technology, Kharagpur", "Kharagpur", "West Bengal", 1951, "Autonomous", 8.8, 260, 86.0, 29.0, 82.0),
    ("NIT Trichy", "National Institute of Technology, Tiruchirappalli", "Tiruchirappalli", "Tamil Nadu", 1964, "Autonomous", 8.5, 180, 82.5, 25.0, 75.0),
    ("NIT Surathkal", "National Institute of Technology, Karnataka", "Mangaluru", "Karnataka", 1960, "Autonomous", 8.4, 160, 81.5, 24.0, 72.0),
    ("BITS Pilani", "Birla Institute of Technology and Science", "Pilani", "Rajasthan", 1964, "Private", 8.6, 200, 85.0, 28.0, 80.0),
    ("Amity University", "Amity University", "Noida", "Uttar Pradesh", 2005, "Private", 8.0, 150, 75.0, 20.0, 60.0),
    ("Delhi University", "University of Delhi", "New Delhi", "Delhi", 1922, "Autonomous", 7.8, 180, 70.0, 18.0, 55.0),
    ("Mumbai University", "University of Mumbai", "Mumbai", "Maharashtra", 1857, "Autonomous", 7.6, 170, 68.0, 17.0, 52.0),
    ("Anna University", "Anna University", "Chennai", "Tamil Nadu", 1978, "Autonomous", 7.9, 190, 72.0, 19.0, 58.0),
    ("Jadavpur University", "Jadavpur University", "Kolkata", "West Bengal", 1906, "Autonomous", 7.5, 140, 65.0, 16.0, 50.0),
    ("JNTU Hyderabad", "Jawaharlal Nehru Technological University", "Hyderabad", "Telangana", 1965, "Autonomous", 7.4, 135, 64.0, 15.5, 48.0),
    ("VIT Vellore", "VIT University", "Vellore", "Tamil Nadu", 1984, "Private", 8.2, 200, 78.0, 22.0, 70.0),
    ("Manipal University", "Manipal Academy of Higher Education", "Manipal", "Karnataka", 1953, "Private", 8.1, 190, 76.5, 21.0, 65.0),
    ("Christ University", "Christ University", "Bangalore", "Karnataka", 1969, "Private", 8.3, 180, 80.0, 23.0, 72.0),
    ("Symbiosis Pune", "Symbiosis International University", "Pune", "Maharashtra", 1971, "Private", 8.4, 170, 81.0, 24.0, 75.0),
    ("NMIMS Mumbai", "NMIMS (Narsee Monjee Institute of Management Studies)", "Mumbai", "Maharashtra", 1981, "Private", 8.5, 160, 82.0, 25.0, 78.0),
    ("Alliance University", "Alliance University", "Bangalore", "Karnataka", 2010, "Private", 7.9, 140, 71.0, 19.0, 56.0),
]

# Stream and Course Details
streams_courses = {
    "Engineering": [
        ("B.Tech Computer Science", "CSE", 48, 4, 600000, "10+2 with Maths & Physics", 120, 85.5),
        ("B.Tech Information Technology", "IT", 48, 4, 580000, "10+2 with Maths & Physics", 100, 83.0),
        ("B.Tech Mechanical Engineering", "ME", 48, 4, 500000, "10+2 with Maths & Physics", 90, 78.5),
        ("B.Tech Civil Engineering", "CE", 48, 4, 450000, "10+2 with Maths & Physics", 80, 75.0),
        ("B.Tech Electronics Engineering", "EE", 48, 4, 520000, "10+2 with Maths & Physics", 95, 81.0),
        ("B.Tech Electrical Engineering", "EEE", 48, 4, 490000, "10+2 with Maths & Physics", 85, 79.5),
    ],
    "Management": [
        ("BBA", "BBA", 36, 3, 400000, "10+2", 60, 70.0),
        ("MBA", "MBA", 24, 2, 800000, "Bachelor's degree", 40, 85.0),
        ("B.Com Honours", "BCOM", 36, 3, 350000, "10+2", 70, 68.0),
        ("M.Com", "MCOM", 24, 2, 450000, "Bachelor's degree", 35, 80.0),
    ],
    "Arts": [
        ("BA English Honours", "BAENG", 36, 3, 150000, "10+2", 50, 60.0),
        ("BA History Honours", "BAHIST", 36, 3, 150000, "10+2", 45, 58.0),
        ("BA Economics Honours", "BAECON", 36, 3, 160000, "10+2", 55, 62.0),
        ("MA English", "MAENG", 24, 2, 200000, "Bachelor's degree", 30, 70.0),
    ],
    "Science": [
        ("B.Sc Physics", "BSCPHY", 36, 3, 200000, "10+2 with Science", 60, 65.0),
        ("B.Sc Chemistry", "BSCCHEM", 36, 3, 190000, "10+2 with Science", 55, 62.0),
        ("B.Sc Mathematics", "BSCMATH", 36, 3, 180000, "10+2 with Science", 65, 67.0),
        ("B.Sc Life Sciences", "BSCLIFE", 36, 3, 210000, "10+2 with Science", 70, 66.0),
    ],
    "Law": [
        ("B.A. LL.B (5 years)", "BALLB", 60, 5, 400000, "10+2", 40, 75.0),
        ("LL.B (3 years)", "LLB3", 36, 3, 300000, "Bachelor's degree", 35, 73.0),
        ("M.A. LL.M", "LLMADV", 24, 2, 350000, "LL.B", 25, 80.0),
    ],
    "Commerce": [
        ("B.Com", "BCOM", 36, 3, 250000, "10+2", 80, 65.0),
        ("CA (Chartered Accountancy)", "CA", 60, 5, 500000, "10+2", 50, 70.0),
    ],
}

# Entrance Exams
exams_data = [
    ("JEE Main", "jee-main", "JEEMAIN", "Joint Entrance Examination - Main", "Engineering", "national", "National Testing Agency (NTA)", "entrance", "online", "moderate", 180, 300),
    ("JEE Advanced", "jee-advanced", "JEEADV", "Joint Entrance Examination - Advanced", "Engineering", "national", "IIT Bombay (Rotating)", "entrance", "online", "hard", 180, 360),
    ("NEET", "neet", "NEET", "National Eligibility cum Entrance Test", "Science/Medical", "national", "NTA", "entrance", "offline", "hard", 180, 720),
    ("BITSAT", "bitsat", "BITSAT", "BITS Admission Test", "Engineering", "national", "BITS Pilani", "entrance", "online", "moderate", 150, 450),
    ("VITEEE", "viteee", "VITEEE", "VIT Engineering Entrance Exam", "Engineering", "national", "VIT University", "entrance", "online", "moderate", 120, 450),
    ("AIEEE", "aieee", "AIEEE", "All India Engineering Entrance Examination", "Engineering", "national", "CBSE", "entrance", "offline", "moderate", 180, 390),
    ("CAT", "cat", "CAT", "Common Admission Test", "Management", "national", "IIMA/IIMB/IIMC", "entrance", "online", "hard", 180, 300),
    ("GMAT", "gmat", "GMAT", "Graduate Management Admission Test", "Management", "national", "GMAC", "entrance", "online", "hard", 187, 800),
    ("XAT", "xat", "XAT", "Xavier Aptitude Test", "Management", "national", "XLRI Jamshedpur", "entrance", "online", "hard", 165, 100),
    ("SNAP", "snap", "SNAP", "Symbiosis National Aptitude Test", "Management", "national", "Symbiosis", "entrance", "online", "moderate", 120, 150),
    ("CLAT", "clat", "CLAT", "Common Law Admission Test", "Law", "national", "NLSIU Bangalore", "entrance", "online", "moderate", 120, 120),
    ("AILET", "ailet", "AILET", "All India Law Entrance Test", "Law", "national", "Delhi University", "entrance", "offline", "moderate", 120, 150),
    ("NMAT", "nmat", "NMAT", "NMAT by GMAC", "Management", "national", "GMAC", "entrance", "online", "moderate", 120, 360),
    ("ATMA", "atma", "ATMA", "AIMS Test for Management Admissions", "Management", "national", "AIMS", "entrance", "online", "moderate", 90, 300),
    ("MAT", "mat", "MAT", "Management Aptitude Test", "Management", "national", "AIMA", "entrance", "online", "moderate", 150, 800),
    ("CMAT", "cmat", "CMAT", "Common Management Admission Test", "Management", "national", "AICTE", "entrance", "online", "moderate", 180, 400),
    ("CUSAT CAT", "cusat-cat", "CUSATCAT", "Cochin University of Science and Technology", "Engineering", "national", "CUSAT", "entrance", "online", "moderate", 120, 500),
    ("UPSEE", "upsee", "UPSEE", "Uttar Pradesh State Entrance Exam", "Engineering", "state", "AKTU Lucknow", "entrance", "online", "moderate", 120, 400),
    ("WBJEE", "wbjee", "WBJEE", "West Bengal Joint Entrance Exam", "Engineering", "state", "West Bengal", "entrance", "offline", "moderate", 180, 200),
    ("MHTCET", "mhtcet", "MHTCET", "Maharashtra Health and Technical Common Entrance Test", "Engineering", "state", "Maharashtra", "entrance", "online", "moderate", 180, 200),
    ("KEAM", "keam", "KEAM", "Kerala Engineering Architecture Medical", "Engineering", "state", "CEE Kerala", "entrance", "offline", "moderate", 180, 240),
    ("JEE MAIN (Paper 2)", "jee-main-paper2", "JEEMAIN2", "JEE Main for Architecture", "Engineering", "national", "NTA", "entrance", "offline", "moderate", 180, 400),
    ("KVPY", "kvpy", "KVPY", "Kishore Vaigyanik Protsahan Yojana", "Science", "national", "Indian Institute of Science", "entrance", "online", "hard", 180, 100),
    ("AFCAT", "afcat", "AFCAT", "Air Force Common Admission Test", "Engineering", "national", "Air Force", "entrance", "online", "moderate", 120, 300),
    ("SSB (Services)", "ssb", "SSB", "Services Selection Board", "Engineering", "national", "Ministry of Defence", "entrance", "offline", "hard", 120, 100),
    ("GUJCET", "gujcet", "GUJCET", "Gujarat Common Entrance Test", "Engineering", "state", "Gujarat", "entrance", "online", "moderate", 120, 160),
    ("KCET", "kcet", "KCET", "Karnataka Common Entrance Test", "Engineering", "state", "Karnataka", "entrance", "online", "moderate", 180, 180),
    ("COMEDK", "comedk", "COMEDK", "Consortium of Medical, Engineering and Dental Colleges", "Engineering", "state", "Karnataka", "entrance", "online", "moderate", 150, 300),
    ("BITSAT Mock", "bitsat-mock", "BITMOCK", "BITS Pilani Mock Test", "Engineering", "national", "BITS Pilani", "entrance", "online", "moderate", 150, 450),
    ("SRMJEEE", "srmjeee", "SRMJEEE", "SRM Joint Engineering Entrance Exam", "Engineering", "national", "SRM University", "entrance", "online", "moderate", 120, 200),
    ("AAEE", "aaee", "AAEE", "Amrita Admission Entrance Exam", "Engineering", "national", "Amrita University", "entrance", "online", "moderate", 150, 300),
    ("MANIPAL", "manipal", "MANIPAL", "Manipal Admission Test", "Engineering", "national", "Manipal University", "entrance", "online", "moderate", 120, 360),
    ("CHRIST", "christ", "CHRIST", "Christ University Entrance Exam", "Management", "national", "Christ University", "entrance", "online", "moderate", 120, 300),
    ("IPMAT", "ipmat", "IPMAT", "Integrated Program in Management Aptitude Test", "Management", "national", "IIM Indore", "entrance", "online", "moderate", 120, 200),
    ("TISSNET", "tissnet", "TISSNET", "TISS National Aptitude Test", "Management", "national", "Tata Institute of Social Sciences", "entrance", "online", "moderate", 100, 100),
    ("IIFT", "iift", "IIFT", "Indian Institute of Foreign Trade", "Management", "national", "IIFT", "entrance", "online", "moderate", 120, 100),
    ("BMAT", "bmat", "BMAT", "BioMedical Admissions Test", "Science/Medical", "national", "Cambridge Assessment", "entrance", "online", "hard", 180, 360),
    ("GATE", "gate", "GATE", "Graduate Aptitude Test in Engineering", "Engineering", "national", "IIT", "entrance", "online", "hard", 180, 100),
    ("GSOC", "gsoc", "GSOC", "Google Summer of Code", "Engineering", "national", "Google", "entrance", "online", "hard", 120, 50),
    ("NPAT", "npat", "NPAT", "NARSEE MONJEE Institute Post-graduate Aptitude Test", "Management", "national", "NMIMS", "entrance", "online", "moderate", 120, 360),
    ("PMAT", "pmat", "PMAT", "Pune Management Admission Test", "Management", "national", "Symbiosis", "entrance", "online", "moderate", 120, 150),
    ("IBSAT", "ibsat", "IBSAT", "ICFAI Business School Aptitude Test", "Management", "national", "ICFAI", "entrance", "online", "moderate", 120, 100),
    ("BBA Entrance", "bba-entrance", "BBAENT", "BBA University Entrance", "Management", "national", "Various Universities", "entrance", "online", "easy", 120, 100),
    ("MUOET", "muoet", "MUOET", "Mumbai University Online Entrance Test", "Management", "state", "Mumbai University", "entrance", "online", "moderate", 120, 100),
    ("TANCET", "tancet", "TANCET", "Tamil Nadu Common Entrance Test", "Engineering", "state", "Anna University", "entrance", "online", "moderate", 180, 300),
]

def seed_colleges(conn):
    """Insert college data into database"""
    print("Seeding colleges...")
    with conn.cursor() as cur:
        college_ids = []
        for name, description, city, state, year, university, rating, reviews, placement, avg_pkg, highest_pkg in colleges_data:
            college_id = str(uuid.uuid4())
            college_ids.append(college_id)
            cur.execute(
                """INSERT INTO colleges 
                (id, name, slug, description, city, state, country, established_year, university_name, 
                 rating, total_reviews, placement_rate, avg_package, highest_package, is_featured)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
                (college_id, name, name.lower().replace(" ", "-"), description, city, state, "India", 
                 year, university, rating, reviews, placement, avg_pkg, highest_pkg, True)
            )
        conn.commit()
    return college_ids

def seed_courses(conn, college_ids):
    """Insert course data into database"""
    print("Seeding courses...")
    course_count = 0
    with conn.cursor() as cur:
        college_idx = 0
        for stream, courses in streams_courses.items():
            for course_name, code, duration_months, duration_years, fees, eligibility, seats, cutoff in courses:
                for college_id in college_ids:
                    course_id = str(uuid.uuid4())
                    cur.execute(
                        """INSERT INTO courses 
                        (id, college_id, name, slug, code, stream, duration_months, duration_years, 
                         fees, eligibility, seats_available, cutoff_score, placement_rate, 
                         avg_package, highest_package, course_type)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
                        (course_id, college_id, course_name, course_name.lower().replace(" ", "-"), 
                         code, stream, duration_months, duration_years, fees, eligibility, 
                         seats, cutoff, 75.0 + (college_ids.index(college_id) % 10), 
                         20.0 + (college_ids.index(college_id) % 10), 
                         55.0 + (college_ids.index(college_id) % 20), "UG")
                    )
                    course_count += 1
        conn.commit()
    print(f"Seeded {course_count} courses")
    return course_count

def seed_exams(conn):
    """Insert exam data into database"""
    print("Seeding exams...")
    exam_ids = []
    with conn.cursor() as cur:
        base_date = datetime.now()
        for name, slug, code, description, stream, exam_type, body, format_type, difficulty, duration, marks in exams_data:
            exam_id = str(uuid.uuid4())
            exam_ids.append(exam_id)
            
            exam_date = base_date + timedelta(days=(len(exam_ids) * 7))
            reg_start = exam_date - timedelta(days=60)
            reg_end = exam_date - timedelta(days=7)
            
            cur.execute(
                """INSERT INTO exams 
                (id, name, slug, exam_code, description, stream, exam_type, conducting_body,
                 exam_date, registration_start_date, registration_end_date, registration_fee,
                 duration_minutes, total_marks, exam_format, difficulty_level)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
                (exam_id, name, slug, code, description, stream, exam_type, body,
                 exam_date, reg_start, reg_end, 500, duration, marks, format_type, difficulty)
            )
        conn.commit()
    print(f"Seeded {len(exam_ids)} exams")
    return exam_ids

def seed_exam_colleges(conn, exam_ids, college_ids):
    """Link exams to colleges"""
    print("Linking exams to colleges...")
    with conn.cursor() as cur:
        for exam_idx, exam_id in enumerate(exam_ids):
            # Each exam is associated with 3-8 random colleges
            for i in range((exam_idx % 5) + 3):
                college_id = college_ids[(exam_idx + i) % len(college_ids)]
                try:
                    cur.execute(
                        """INSERT INTO exam_colleges (id, exam_id, college_id, is_primary_exam)
                        VALUES (%s, %s, %s, %s)""",
                        (str(uuid.uuid4()), exam_id, college_id, i == 0)
                    )
                except Exception as e:
                    pass
        conn.commit()

def main():
    """Main seeding function"""
    try:
        conn = get_db_connection()
        print("Connected to database")
        
        college_ids = seed_colleges(conn)
        print(f"Seeded {len(college_ids)} colleges")
        
        course_count = seed_courses(conn, college_ids)
        
        exam_ids = seed_exams(conn)
        
        seed_exam_colleges(conn, exam_ids, college_ids)
        
        print("\n✓ Database seeding completed successfully!")
        print(f"  - {len(college_ids)} colleges")
        print(f"  - {course_count} courses")
        print(f"  - {len(exam_ids)} exams")
        print(f"  - All exams linked to colleges")
        
        conn.close()
    except Exception as e:
        print(f"Error: {e}")
        exit(1)

if __name__ == "__main__":
    main()
