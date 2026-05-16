from flask import Flask, request, jsonify #Flask creates the backend app, request gets the data sent from the frontend, jsonfy is to send the respose in the json format 
from flask_cors import CORS    #allows frontend (React) to connect
import mysql.connector
import bcrypt
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from PyPDF2 import PdfReader

app = Flask(__name__)     #creates teh backend server
CORS(app)                 # allows the request from the different ports 

# Dummy storage (we'll replace with DB later)
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="root",  # ← replace this
    database="job_portal"
)

cursor = db.cursor(dictionary=True)

@app.route('/register', methods=['POST'])
def register():
    data = request.json

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    # Hash password
    hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
    try:
        query = "INSERT INTO users (name, email, password) VALUES (%s, %s, %s)"
        values = (name, email, hashed_password)

        cursor.execute(query, values)
        db.commit()

        return jsonify({"message": "User registered successfully"})

    except Exception as e:
        print(e)
        return jsonify({"message": "Error occurred"})

@app.route('/login', methods=['POST'])
def login():
    data = request.json

    email = data.get("email")
    password = data.get("password")

    # Step 1: Get user by email only
    query = "SELECT * FROM users WHERE email = %s"
    values = (email,)

    cursor.execute(query, values)
    user = cursor.fetchone()

    # Step 2: Check user exists
    if user:
        stored_password = user["password"]

        # Step 3: Compare hashed password
        if bcrypt.checkpw(password.encode('utf-8'), stored_password.encode('utf-8')):
            return jsonify({"message": "Login successful"})

    # Step 4: If failed
    return jsonify({"message": "Invalid credentials"}), 401


@app.route('/analyze', methods=['POST'])
def analyze():
    data = request.json

    resume = data.get("resume", "")
    job_desc = data.get("job", "")

    # Validate input
    if not resume or not job_desc:
        return jsonify({"error": "Missing resume or job description"}), 400

    resume = resume.lower()
    job_desc = job_desc.lower()

    # Step 1: TF-IDF similarity
    documents = [resume, job_desc]
    tfidf = TfidfVectorizer(stop_words='english')
    matrix = tfidf.fit_transform(documents)

    similarity = cosine_similarity(matrix)[0][1]

    # Step 2: Skill extraction
    skills_list = [
        "python", "java", "javascript", "react", "node", "sql",
        "mysql", "django", "flask", "html", "css", "machine learning",
        "ai", "data analysis"
    ]

    resume_skills = [skill for skill in skills_list if skill in resume]
    job_skills = [skill for skill in skills_list if skill in job_desc]

    matched_skills = list(set(resume_skills) & set(job_skills))
    missing_skills = list(set(job_skills) - set(resume_skills))

    return jsonify({
        "similarity": round(similarity * 100, 2),
        "matched_skills": matched_skills,
        "missing_skills": missing_skills
    })

@app.route('/upload-resume', methods=['POST'])
def upload_resume():
    file = request.files['file']

    text = ""

    pdf = PdfReader(file)

    for page in pdf.pages:
        text += page.extract_text()

    return jsonify({
        "resume_text": text
    })


if __name__ == '__main__':
    app.run(debug=True)
