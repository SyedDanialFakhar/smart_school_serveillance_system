# student.py

from app import mongo

class Student:
    def __init__(self, name, guardian_name, roll_number, student_class, image_url):
        self.name = name
        self.guardian_name = guardian_name
        self.roll_number = roll_number
        self.student_class = student_class
        self.image_url = image_url

    def save(self):
        try:
            mongo.db.students.insert_one({
                'name': self.name,
                'guardianName': self.guardian_name,
                'rollNumber': self.roll_number,
                'class': self.student_class,
                'imageUrl': self.image_url  # Store Cloudinary image URL
            })
            return True
        except Exception as e:
            print(f"Error saving student: {e}")
            return False
