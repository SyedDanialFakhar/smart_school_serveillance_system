# main_video.py

import cv2
from simple_facerec import SimpleFacerec

# Initialize SimpleFacerec
sfr = SimpleFacerec()

# Load dataset
sfr.load_dataset("facerecogniriontest/dataset.csv")  # Replace with the actual path

# Open the video camera (you might need to replace 0 with another index depending on your setup)
cap = cv2.VideoCapture(0)

while True:
    # Capture frame-by-frame
    ret, frame = cap.read()

    # Detect known faces in the frame
    face_locations, face_names = sfr.detect_known_faces(frame)

    # Check if face detection was successful
    if face_locations is not None and face_names is not None:
        # Display the results
        for (top, right, bottom, left), name in zip(face_locations, face_names):
            # Draw a rectangle around the face
            cv2.rectangle(frame, (left, top), (right, bottom), (0, 255, 0), 2)

            # Display the name below the face
            font = cv2.FONT_HERSHEY_DUPLEX
            cv2.putText(frame, name, (left - 10, bottom - 10), font, 1, (0, 0, 200), 2)

        # Display the resulting frame
        cv2.imshow('Video', frame)

    # Break the loop if 'q' is pressed
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

# Release the camera and close all windows
cap.release()
cv2.destroyAllWindows()
