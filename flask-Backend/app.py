from flask import Flask, request, jsonify, redirect, url_for,Response,session,Blueprint
from flask_mail import Mail, Message
from flask_bcrypt import Bcrypt
from flask_pymongo import PyMongo
from flask_cors import CORS
from flask_socketio import SocketIO,emit, send
import cv2
from threading import Thread
import base64
from bson.binary import Binary
import numpy as np
from facerecogniriontest.simple_facerec import SimpleFacerec
import cloudinary
import cloudinary.uploader
from cloudinary.uploader import upload
import cloudinary.api
import traceback  
from flask_bcrypt import generate_password_hash
import bcrypt
import binascii 
import requests
import logging
from models.app_user import AppUser
from bson.objectid import ObjectId
from models.teacher import Teacher
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import jwt_required, get_jwt_identity
import time 
from models.parent_user import ParentUser  
# Create a global instance of SimpleFacerec
sfr = SimpleFacerec()

parent_routes = Blueprint('parent_routes', __name__)

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "http://localhost:3000"}})
CORS(app)
app.config['MONGO_URI'] = 'mongodb://localhost:27017/facerecognition'
app.config['UPLOAD_FOLDER'] = 'uploads'
mongo = PyMongo(app)
bcrypt = Bcrypt(app)
socketio = SocketIO(app, cors_allowed_origins="*")
continue_loop = True


app.config['mongo'] = mongo 


cloudinary.config(
    cloud_name='dcjh6bjvm',
    api_key='928521548652187',
    api_secret='kkskU-mVTw_iUHR49rh1L95frDU'
)

def fetch_images_from_cloudinary():
    # Initialize Cloudinary configuration
    cloudinary.config(
        cloud_name='your_cloud_name',
        api_key='your_api_key',
        api_secret='your_api_secret'
    )

    # Fetch all images from Cloudinary (you might need to adjust this based on your setup)
    response = cloudinary.api.resources(type='upload', prefix='students/', max_results=100)  # Fetch images with 'students/' prefix

    images = []
    if 'resources' in response:
        for image in response['resources']:
            images.append(image['secure_url'])

    return images



bcrypt = Bcrypt(app)
socketio = SocketIO(app, cors_allowed_origins="*")
continue_loop = True
#email send 


mail = Mail(app)

def send_verification_email(guardian_email):
    msg = Message('Your Email is Verified', recipients=[guardian_email])
    msg.body = 'Thank you for providing your email. Your email address has been verified.'
    try:
        mail.send(msg)
        return True
    except Exception as e:
        print('Error sending email:', str(e))
        return False
    
#for email
app.config['MAIL_SERVER'] = 'smtp.gmail.com'  # or your email service provider's SMTP server
app.config['MAIL_PORT'] = 587  # or the appropriate port for your email service provider
app.config['MAIL_USE_TLS'] = True  # or False if not using TLS
app.config['MAIL_USERNAME'] = 'um290919@gmail.com'  # your email address
app.config['MAIL_PASSWORD'] = 'faxp lbjb huzv kdca'  # your email password or app password if using Gmail
app.config['MAIL_DEFAULT_SENDER'] = 'um290919@gmail.com'  # your email address

# Define the function to encode an image to base64 string
def encode_image(image):
    retval, buffer = cv2.imencode('.jpg', image)
    if not retval:
        raise ValueError("Failed to encode image")
    encoded_bytes = base64.b64encode(buffer)
    encoded_string = encoded_bytes.decode('utf-8')
    return encoded_string

# Define the function to decode a base64 string to an image
def decode_image(base64_str):
    try:
        # Split the base64 string into header and data parts
        parts = base64_str.split(',')
        if len(parts) != 2:
            raise ValueError("Invalid base64 string format: missing comma")
        # Extract the data part
        data = parts[1]
        # Decode base64 data
        img_data = base64.b64decode(data)
        # Convert binary data to numpy array
        nparr = np.frombuffer(img_data, np.uint8)
        # Decode numpy array to OpenCV image
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        return img
    except ValueError as ve:
        print(f"Error decoding image: {ve}")
        return None
    except Exception as e:
        print(f"Error decoding image: {e}")
        return None

    
    


face_recognition_running = False

# Define the function for face recognition loop


def create_default_user():
    existing_user = mongo.db.users.find_one({'email': 'admin@gmail.com'})
    if not existing_user:
        hashed_password = bcrypt.generate_password_hash('12345').decode('utf-8')
        mongo.db.users.insert_one({'email': 'admin@gmail.com', 'password': hashed_password})

create_default_user()  # Call the function manually before running the application

@app.route('/login', methods=['POST'])
def login_user():
    email = request.json.get('email')
    password = request.json.get('password')

    user = mongo.db.users.find_one({'email': email})

    if user and bcrypt.check_password_hash(user['password'], password):
        return redirect(url_for('admin_dashboard'))  # Redirect to admin dashboard route
    else:
        return jsonify({'success': False, 'message': 'Invalid email or password'}), 401

@app.route('/admin/dashboard')
def admin_dashboard():
    return jsonify({'success': True, 'message': 'Welcome to the admin dashboard!'})


def allowed_file(filename):
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg'}
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# Update the Flask route to handle form data
@app.route('/students/add', methods=['POST'])
def add_student():
    # Extracting form data
    name = request.form.get('name')
    guardian_name = request.form.get('guardianName')
    guardian_email = request.form.get('guardianEmail')  # Extract guardian email
    roll_number = request.form.get('rollNumber')
    student_class = request.form.get('class')

    file = request.files.get('file')
    if not file or file.filename == '':
        return jsonify({'success': False, 'message': 'No file uploaded'}), 400

    # Attempt to upload the file to Cloudinary
    try:
        upload_result = upload(file, folder='students')  # Ensure the folder parameter is correctly formatted
        image_url = upload_result['secure_url']  # Extract the secure URL of the uploaded image
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

    # Proceed with saving the student details along with the Cloudinary image URL to MongoDB
    try:
        student = {
            'name': name,
            'guardian_name': guardian_name,
            'guardian_email': guardian_email,  # Include guardian email in the student document
            'roll_number': roll_number,
            'student_class': student_class,
            'image_url': image_url  # Save the Cloudinary image URL
        }
        mongo.db.students.insert_one(student)
        
        # Send verification email
        send_verification_email(guardian_email)
        
        return jsonify({'success': True, 'message': 'Student added successfully'}), 201
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    



# Route to fetch all students
@app.route('/students/all', methods=['GET'])
def get_all_students():
    try:
        students = list(mongo.db.students.find({}, {'_id': 0}))  # Exclude _id field
        return jsonify({'success': True, 'students': students}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

# Route to delete a student by ID
@app.route('/students/<id>', methods=['DELETE'])
def delete_student(id):
    try:
        # Convert the string ID to ObjectId
        object_id = ObjectId(id)
        result = mongo.db.students.delete_one({'_id': object_id})
        if result.deleted_count > 0:
            return jsonify({'success': True, 'message': f'Student with ID {id} deleted successfully'}), 200
        else:
            return jsonify({'success': False, 'message': f'Student with ID {id} not found'}), 404
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500



# Route to fetch all teachers
# Route to fetch all teachers
@app.route('/teachers/all', methods=['GET'])
def get_all_teachers():
    try:
        # Exclude password field explicitly
        teachers = list(mongo.db.teachers.find({}, {'_id': 0, 'password': 0}))

        # Convert Binary fields to base64 for JSON serialization (if necessary)
        # Adjust this part based on your actual MongoDB schema

        return jsonify({'success': True, 'teachers': teachers}), 200
    except Exception as e:
        logging.error(f"Error fetching teachers: {str(e)}")
        return jsonify({'success': False, 'message': str(e)}), 500

# Route to delete a teacher by ID
@app.route('/teachers/<id>', methods=['DELETE'])
def delete_teacher(id):
    try:
        # Convert the string ID to ObjectId
        object_id = ObjectId(id)
        result = mongo.db.teachers.delete_one({'_id': object_id})
        if result.deleted_count > 0:
            return jsonify({'success': True, 'message': f'Teacher with ID {id} deleted successfully'}), 200
        else:
            return jsonify({'success': False, 'message': f'Teacher with ID {id} not found'}), 404
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
# Route for adding a teacher
@app.route('/teachers/add', methods=['POST'])
def add_teacher():
    from models.teacher import Teacher

    # Get teacher data from the request
    teacher_data = request.json
    
    # Extract teacher details including the password
    name = teacher_data.get('name')
    email = teacher_data.get('email')
    teacher_class = teacher_data.get('class')
    password = teacher_data.get('password')  # Extract password field
    
    # Check if all required fields are provided
    if not name or not email or not teacher_class or not password:
        return jsonify({'success': False, 'message': 'Missing required fields'}), 400
    
    # Hash the password before storing it in the database
    hashed_password = generate_password_hash(password)
    
    # Create a new teacher object
    teacher = Teacher(name, email, teacher_class, hashed_password)
    
    # Save the teacher object to the database
    try:
        mongo.db.teachers.insert_one(teacher.to_dict())
        return jsonify({'success': True, 'message': 'Teacher added successfully'}), 201
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500





# Define route for starting face recognition
# Route for face recognition


sfr = SimpleFacerec()
sfr.load_dataset()  # Load dataset from MongoDB

def match_faces_with_images(frame):
    # Retrieve image URLs from the database
    image_urls = []  # Fetch image URLs from the database and store them in this list

    matched_faces = []

    # Loop through each image URL
    for image_url in image_urls:
        # Download the image from the URL
        response = requests.get(image_url)
        image_bytes = response.content

        # Decode the downloaded image
        image_array = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)

        # Detect faces in the downloaded image
        face_locations, face_encodings = sfr.detect_faces(image)

        if len(face_encodings) > 0:
            # Loop through each detected face encoding
            for face_encoding in face_encodings:
                # Compare the face encoding with known faces
                match_index = np.argmax([np.linalg.norm(face_encoding - known_encoding) for known_encoding in sfr.known_face_encodings])

                # Get the name of the matched face
                if match_index is not None:
                    matched_name = sfr.known_face_names[match_index]
                    matched_faces.append(matched_name)
                else:
                    matched_faces.append("No matching face found.")
        else:
            matched_faces.append("No face detected in the downloaded image.")

    return matched_faces



def get_teacher_class(email):
    # URL of the endpoint to get the teacher's class
    url = 'http://127.0.0.1:5000/teacher/class'
    response = requests.post(url, json={'email': email})

    if response.status_code == 200:
        data = response.json()
        return data.get('teacherClass', '')
    else:
        print(f"Failed to fetch class for {email}. Status code: {response.status_code}")
        return ''
    













# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Dictionary to track last notification time for each face
last_notification_time = {}

# Define the interval in seconds (e.g., 30 seconds)
NOTIFICATION_INTERVAL = 30

# Assuming `sfr` and `socketio` are already initialized
# from your existing setup
# from your_module import sfr, socketio, mongo
"""
@socketio.on('connect')
def handle_connect():
    logger.info('Client connected')


@socketio.on('disconnect')
def handle_disconnect():
    logger.info('Client disconnected')
    
@socketio.on('face_recognized')
def handle_face_recognized(data):
    send(data, broadcast=True)

@app.route('/start-face-recognition', methods=['GET'])
def start_face_recognition():
    logger.info('Starting face recognition in a separate thread')

    def run_face_recognition():
        cap = cv2.VideoCapture(0)

        if not cap.isOpened():
            logger.error('Failed to open video capture.')
            return

        try:
            while True:
                ret, frame = cap.read()

                if not ret:
                    logger.error('Failed to capture image from camera.')
                    break

                # Assuming sfr.detect_known_faces(frame) is defined elsewhere
                face_locations, face_names, classes, roll_nos = sfr.detect_known_faces(frame)

                if face_locations is not None and face_names is not None:
                    for (top, right, bottom, left), name, class_name, roll_no in zip(face_locations, face_names, classes, roll_nos):
                        face_id = f"{name}_{class_name}"

                        cv2.rectangle(frame, (left, top), (right, bottom), (0, 255, 0), 2)

                        font = cv2.FONT_HERSHEY_DUPLEX
                        text = f"Name: {name}, Class: {class_name}, Roll No: {roll_no}"
                        cv2.putText(frame, text, (left - 10, bottom + 20), font, 0.6, (255, 255, 255), 1, cv2.LINE_AA)

                        teacher = mongo.db.appuser_teacherapp.find_one({"class": class_name})
                        if teacher:
                            teacher_email = teacher.get("email")
                            notification_message = f'Student {name} is outside the class with your permission!'

                            current_time = time.time()

                            if face_id not in last_notification_time or (current_time - last_notification_time[face_id]) >= NOTIFICATION_INTERVAL:
                                socketio.emit('face_recognized', {
                                    'message': notification_message,
                                    'class': class_name,
                                    'teacher_email': teacher_email
                                })

                                last_notification_time[face_id] = current_time
                                logger.info(f'Notification sent: {notification_message}')
                            else:
                                logger.info(f'Notification for face {face_id} skipped. Interval not elapsed.')
                        else:
                            logger.info(f'No teacher found for class {class_name}. No notification sent.')

                    cv2.imshow('Video', frame)

                if cv2.waitKey(1) & 0xFF == ord('q'):
                    break
        finally:
            cap.release()
            cv2.destroyAllWindows()
            logger.info('Face recognition completed successfully.')

    # Start the face recognition in a separate thread
    thread = Thread(target=run_face_recognition)
    thread.start()
    return jsonify({'success': True, 'message': 'Face recognition started'}), 200



"""
@app.route('/start-face-recognition')
def start_face_recognition():
    # Initialize the video capture object
    cap = cv2.VideoCapture(0)

    # Check if the video capture is open
    if not cap.isOpened():
        logger.error('Failed to open video capture.')
        return jsonify({'success': False, 'message': 'Failed to open video capture.'}), 500

    try:
        while True:
            # Capture frame-by-frame
            ret, frame = cap.read()

            # Check if frame was successfully captured
            if not ret:
                logger.error('Failed to capture image from camera.')
                break

            # Detect known faces in the frame
            face_locations, face_names, classes, roll_nos = sfr.detect_known_faces(frame)

            # Check if face detection was successful
            if face_locations is not None and face_names is not None:
                # Display the results
                for (top, right, bottom, left), name, class_name, roll_no in zip(face_locations, face_names, classes, roll_nos):
                    # Create a unique identifier for the face
                    face_id = f"{name}_{class_name}"

                    # Draw a rectangle around the face
                    cv2.rectangle(frame, (left, top), (right, bottom), (0, 255, 0), 2)

                    # Display the name, class, and roll number below the face
                    font = cv2.FONT_HERSHEY_DUPLEX
                    text = f"Name: {name}, Class: {class_name}, Roll No: {roll_no}"
                    cv2.putText(frame, text, (left - 10, bottom + 20), font, 0.6, (255, 255, 255), 1, cv2.LINE_AA)

                    # Match the face with images from the database
                    matched_faces = match_faces_with_images(frame)

                    # Display matched faces
                    for matched_face in matched_faces:
                        cv2.putText(frame, matched_face, (left - 10, bottom + 40), font, 0.6, (255, 255, 255), 1, cv2.LINE_AA)

                    # Check if the class of the detected student matches any class in the teacher's collection
                    teacher = mongo.db.appuser_teacherapp.find_one({"class": class_name})
                    if teacher:
                        teacher_email = teacher.get("email")
                        notification_message = f'Student {name} is outside the class {class_name}!'

                        # Get the current time
                        current_time = time.time()

                        # Check if a notification was sent for this face within the last interval
                        if face_id not in last_notification_time or (current_time - last_notification_time[face_id]) >= NOTIFICATION_INTERVAL:
                            # Emit a message to the client when a face is detected
                            socketio.emit('face_recognized', {
                                'message': notification_message,
                                'class': class_name,
                                'teacher_email': teacher_email
                            })

                            # Update the last notification time for this face
                            last_notification_time[face_id] = current_time
                            logger.info(f'Notification sent to teacher: {notification_message}')
                        else:
                            logger.info(f'Notification for face {face_id} to teacher skipped. Interval not elapsed.')

                    # Check if the class is in the database for students
                    student = mongo.db.students.find_one({"student_class": class_name})
                    if student:
                        guardian_email = student.get("guardian_email")
                        notification_message = f'Student {name} is outside the class!'

                        # Get the current time
                        current_time = time.time()

                        # Check if a notification was sent for this face within the last interval
                        if face_id not in last_notification_time or (current_time - last_notification_time[face_id]) >= NOTIFICATION_INTERVAL:
                            # Emit a message to the client when a face is detected
                            socketio.emit('face_recognized', {
                                'message': notification_message,
                                'class': class_name,
                                'guardian_email': guardian_email
                            })

                            # Update the last notification time for this face
                            last_notification_time[face_id] = current_time
                            logger.info(f'Notification sent to guardian: {notification_message}')
                        else:
                            logger.info(f'Notification for face {face_id} to guardian skipped. Interval not elapsed.')

                # Display the resulting frame
                cv2.imshow('Video', frame)

            # Break the loop if 'q' is pressed
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
    finally:
        # Release the camera and close all windows
        cap.release()
        cv2.destroyAllWindows()
        logger.info('Face recognition completed successfully.')

    return jsonify({'success': True, 'message': 'Face recognition completed successfully.'}), 200






















@app.route('/download-images-from-cloudinary')
def download_images_from_cloudinary():
    try:
        sfr = SimpleFacerec()
        sfr.load_dataset()  # Load dataset from MongoDB

        for i, image_url in enumerate(sfr.known_images):
            image = sfr.download_image(image_url)
            if image is not None:
                sfr.known_face_encodings.append(sfr.get_face_encoding(image))
            else:
                print(f"Failed to download image for index {i}")

        return jsonify({'success': True, 'message': 'Images downloaded successfully.'}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500













#app backend all
#
#
#
#
#
#
#
#
# for teacher sign up
@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    user_class = data.get('class')

    print(f"Received signup request for email: {email}")

    # Check if email is in the school's teacher database and class matches
    if not AppUser.email_in_teacher_database(email):
        return jsonify({'success': False, 'message': 'You are not in the school\'s database'}), 403
    
    teacher_info = AppUser.get_teacher_info(email)
    if teacher_info['class'] != user_class:
        return jsonify({'success': False, 'message': 'Class does not match the teacher\'s class'}), 403

    # Check if the email is already registered
    if AppUser.email_exists(email):
        return jsonify({'success': False, 'message': 'Email already signed up'}), 409

    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')

    app_user = AppUser(username, email, hashed_password, user_class)
    success, result = app_user.save()

    if success:
        return jsonify({'success': True, 'userId': result}), 201
    else:
        print(f"Error: {result}")  # Log the error
        return jsonify({'success': False, 'message': 'Failed to register user', 'error': result}), 500




#for sign in 
@app.route('/api/signin', methods=['POST'])
def signin():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    user = mongo.db.appuser_teacherapp.find_one({"email": email})

    if user and bcrypt.check_password_hash(user['password'], password):
        return jsonify({'success': True, 'message': 'User signed in successfully'}), 200
    else:
        return jsonify({'success': False, 'message': 'Invalid email or password'}), 401




#teacher student list 
# Route to fetch students by class



@app.route('/teacher/class', methods=['POST'])
def get_teacher_class():
    data = request.get_json()
    email = data.get('email')
    
    if not email:
        return jsonify({'success': False, 'message': 'Email is required'}), 400

    teacher = mongo.db.appuser_teacherapp.find_one({'email': email})
    
    if teacher:
        return jsonify({'success': True, 'teacherClass': teacher.get('class', '')}), 200
    else:
        return jsonify({'success': False, 'message': 'Teacher not found'}), 404
    
@app.route('/students/by-class', methods=['POST'])
def get_students_by_class():
    data = request.get_json()
    student_class = data.get('class')

    if not student_class:
        return jsonify({'success': False, 'message': 'Class is required'}), 400

    students = list(mongo.db.students.find({'student_class': student_class}, {'_id': 0}))

    return jsonify({'success': True, 'students': students}), 200




























#backend for parent app



@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')

    print(f"Received registration request for email: {email}")

    # Check if email is a guardian email in the students' database
    student_info = ParentUser.get_student_by_guardian_email(email)
    if not student_info:
        return jsonify({'success': False, 'message': 'You are not a guardian of any student in the database'}), 403
    
    

    # Check if the email is already registered
    if ParentUser.email_exists(email):
        return jsonify({'success': False, 'message': 'Email already registered'}), 409

    parent_user = ParentUser(username, email, password)
    success, result = parent_user.save()

    if success:
        return jsonify({'success': True, 'userId': result}), 201
    else:
        print(f"Error: {result}")  # Log the error
        return jsonify({'success': False, 'message': 'Failed to register user', 'error': result}), 500




#sign in code 
@app.route('/api/parent/signin', methods=['POST'])
def parent_signin():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    # Check for the email in the parent_users collection
    user = mongo.db.parent_users.find_one({"email": email})

    if user and bcrypt.check_password_hash(user['password'], password):
        return jsonify({'success': True, 'message': 'Parent signed in successfully'}), 200
    else:
        return jsonify({'success': False, 'message': 'Invalid email or password'}), 401



@app.route('/students/by-guardian-email', methods=['POST'])
def get_students_by_guardian_email():
    data = request.get_json()
    email = data.get('email')

    if not email:
        return jsonify({'success': False, 'message': 'Email is required'}), 400

    # Find students where the guardian's email matches the provided email
    students = list(mongo.db.students.find({'guardian_email': email}, {'_id': 0}))

    if students:
        return jsonify({'success': True, 'students': students}), 200
    else:
        return jsonify({'success': False, 'message': 'No students found for the given guardian email'}), 404







image_url = "https://res.cloudinary.com/dcjh6bjvm/image/upload/v1711457656/students/k2fdex7eishmdhzwmprv.jpg"

# Send a GET request to retrieve the image
response = requests.get(image_url)

# Check if the request was successful (status code 200)
if response.status_code == 200:
    # Extract the image content
    image_content = response.content

    # Optionally, save the image to a file or process it further
    with open("downloaded_image.jpg", "wb") as f:
        f.write(image_content)
        
    print("Image downloaded successfully.")
else:
    print("Failed to download the image.")


if __name__ == '__main__':
    socketio.run(app, host='0.0.0.0', port=5000, debug=True)