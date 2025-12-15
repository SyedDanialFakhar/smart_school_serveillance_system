import cv2
import numpy as np
import face_recognition
import pymongo
from io import BytesIO
from PIL import Image
import requests


class SimpleFacerec:
    def __init__(self):
        self.known_face_encodings = []
        self.known_face_names = []
        self.known_classes = []  # Added for storing classes
        self.known_roll_nos = []  # Added for storing roll numbers
        self.known_images = []  # Added to store downloaded images
        self.client = pymongo.MongoClient("mongodb://localhost:27017/")
        self.db = self.client["facerecognition"]
        self.collection = self.db["students"]
        self.frame_resizing = 0.25

    def load_dataset(self):
        try:
            students = self.collection.find()

            for student in students:
                name = student['name']
                guardian_name = student['guardian_name']
                roll_no = student['roll_number']
                class_name = student['student_class']
                image_url = student['image_url']

                self.known_face_names.append(name)
                self.known_classes.append(class_name)
                self.known_roll_nos.append(roll_no)
                
                # Download image from Cloudinary and add it to known images
                image = self.download_image(image_url)
                self.known_images.append(image)

            print("Dataset loaded successfully")
        except Exception as e:
            print(f"Error loading dataset: {str(e)}")

    def download_image(self, image_url):
     try:
        response = requests.get(image_url)
        if response.status_code == 200:
            image = Image.open(BytesIO(response.content))
            image_np = np.array(image)
            print("Image downloaded successfully.")
            
            # Get face encoding from the downloaded image
            face_encoding = self.get_face_encoding(image_np)
            if face_encoding is not None:
                self.known_face_encodings.append(face_encoding)
            else:
                print("No face found in the downloaded image.")

            return image_np
        else:
            print("Failed to download the image.")
            return None
     except Exception as e:
        print(f"Error downloading image: {str(e)}")
        return None


    def get_face_encoding(self, image):
        rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        face_encodings = face_recognition.face_encodings(rgb_image)
        if face_encodings:
            return face_encodings[0]
        else:
            return None

    def detect_known_faces(self, frame,visualize_matched_images=False):
        if frame.size == 0:
            print("Empty frame. Skipping.")
            return None, None

        small_frame = cv2.resize(frame, (0, 0), fx=self.frame_resizing, fy=self.frame_resizing)
        rgb_small_frame = cv2.cvtColor(small_frame, cv2.COLOR_BGR2RGB)
        face_locations = face_recognition.face_locations(rgb_small_frame)
        face_encodings = face_recognition.face_encodings(rgb_small_frame, face_locations)

        print("Number of faces detected:", len(face_encodings))

        face_names = []
        classes = []
        roll_nos = []
        for face_encoding in face_encodings:
            match_found = False
            for i, known_encoding in enumerate(self.known_face_encodings):
                match = face_recognition.compare_faces([known_encoding], face_encoding)
                if match[0]:
                    match_found = True
                    name = self.known_face_names[i]
                    class_name = self.known_classes[i]
                    roll_no = self.known_roll_nos[i]
                    break
            if match_found:
                face_names.append(name)
                classes.append(class_name)
                roll_nos.append(roll_no)
            else:
                face_names.append("Unknown")
                classes.append("Unknown")
                roll_nos.append("Unknown")

        face_locations = np.array(face_locations)
        face_locations = face_locations / self.frame_resizing

        print("Face names:", face_names)
        print("Classes:", classes)
        print("Roll numbers:", roll_nos)

        return face_locations.astype(int), face_names, classes, roll_nos
