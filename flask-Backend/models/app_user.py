from flask_bcrypt import generate_password_hash
from flask import current_app
from werkzeug.security import check_password_hash

class AppUser:
    def __init__(self, username, email, password, user_class):
        self.username = username
        self.email = email
        self.password = password
        self.user_class = user_class

    def to_dict(self):
        return {
            'username': self.username,
            'email': self.email,
            'password': self.password,
            'class': self.user_class
        }

    @staticmethod
    def email_exists(email):
        mongo = current_app.config['mongo']
        user = mongo.db.appuser_teacherapp.find_one({"email": email})
        return user is not None

    @staticmethod
    def email_in_teacher_database(email):
        mongo = current_app.config['mongo']
        user = mongo.db.teachers.find_one({"email": email})
        return user is not None

    @staticmethod
    def get_teacher_info(email):
        mongo = current_app.config['mongo']
        teacher = mongo.db.teachers.find_one({"email": email})
        return teacher
        # Example return format: {'email': 'teacher@example.com', 'class': '5A'}

    def save(self):
        mongo = current_app.config['mongo']
        try:
            inserted_id = mongo.db.appuser_teacherapp.insert_one(self.to_dict()).inserted_id
            return True, str(inserted_id)
        except Exception as e:
            return False, str(e)
