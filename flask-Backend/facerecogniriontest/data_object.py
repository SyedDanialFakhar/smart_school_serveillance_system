# data_object.py

class DataObject:
    def __init__(self, name, class_name, roll_no, img_path=None, face_encoding=None):
        self.name = name
        self.class_name = class_name  # Change 'age' to 'class_name'
        self.roll_no = roll_no  # Change 'gender' to 'roll_no'
        self.img_path = img_path
        self.face_encoding = face_encoding

    def set_face_encoding(self, face_encoding):
        self.face_encoding = face_encoding

    def __str__(self):
        return f"Name: {self.name}, Class: {self.class_name}, Roll No: {self.roll_no}, Image Path: {self.img_path}"
