# models.py
from app import mongo

class LoginAdmin:
    def __init__(self, email, password):
        self.email = email
        self.password = password



class Student:
    def __init__(self, name, guardian_name, roll_number, student_class):
        self.name = name
        self.guardian_name = guardian_name
        self.roll_number = roll_number
        self.student_class = student_class
    
    def save(self):
        try:
            mongo.db.students.insert_one({
                'name': self.name,
                'guardian_name': self.guardian_name,
                'roll_number': self.roll_number,
                'student_class': self.student_class
            })
            return True
        except Exception as e:
            print("Error saving student:", e)
            return False