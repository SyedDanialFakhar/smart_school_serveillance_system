class Teacher:
    def __init__(self, name, email, teacher_class, password):
        self.name = name
        self.email = email
        self.teacher_class = teacher_class
        self.password = password

    def to_dict(self):
        return {
            'name': self.name,
            'email': self.email,
            'class': self.teacher_class,
            'password': self.password
        }

    @staticmethod
    def add_teacher(name, email, teacher_class, password):
        from flask import current_app
        mongo = current_app.config['mongo']
        teacher = Teacher(name, email, teacher_class, password)
        try:
            mongo.db.teacher.insert_one(teacher.to_dict())
            return True, "Teacher added successfully"
        except Exception as e:
            return False, str(e)
