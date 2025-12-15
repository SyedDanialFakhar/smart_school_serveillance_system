from flask_bcrypt import Bcrypt
from flask import current_app

bcrypt = Bcrypt()

class ParentUser:
    def __init__(self, username, email, password):
        self.username = username
        self.email = email
        self.password = bcrypt.generate_password_hash(password).decode('utf-8')
        # Removed user_class from here

    def to_dict(self):
        return {
            'username': self.username,
            'email': self.email,
            'password': self.password,
            # Removed 'class': self.user_class
        }

    @staticmethod
    def email_exists(email):
        mongo = current_app.config['mongo']
        # Check in the new collection 'parent_users'
        user = mongo.db.parent_users.find_one({"email": email})
        return user is not None

    @staticmethod
    def get_student_by_guardian_email(email):
        mongo = current_app.config['mongo']
        student = mongo.db.students.find_one({"guardian_email": email})
        return student  # Example return format: {'guardian_email': 'guardian@example.com', 'class': '5A'}

    def save(self):
        mongo = current_app.config['mongo']
        try:
            # Save to the new collection 'parent_users'
            inserted_id = mongo.db.parent_users.insert_one(self.to_dict()).inserted_id
            return True, str(inserted_id)
        except Exception as e:
            return False, str(e)
