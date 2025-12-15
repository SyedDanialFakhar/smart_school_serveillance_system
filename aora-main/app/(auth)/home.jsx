import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, ScrollView, ActivityIndicator, Alert, TouchableOpacity, Modal, Button } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CustomButton } from "../../components";
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons'; // Import the icon library
import io from 'socket.io-client';
import { API_BASE_URL } from '@env'; // Import the environment variable

const socket = io(API_BASE_URL); // Use API_BASE_URL

const Home = () => {
  const [isLoading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [loggedInTeacherEmail, setLoggedInTeacherEmail] = useState('');
  const [teacherClass, setTeacherClass] = useState('');
  const [notifications, setNotifications] = useState([]); // State for notifications
  const [isModalVisible, setModalVisible] = useState(false); // State for modal visibility
  const [currentNotification, setCurrentNotification] = useState(''); // State for the current notification

  const navigation = useNavigation();

  useEffect(() => {
    const fetchEmailAndStudentData = async () => {
      try {
        const email = await AsyncStorage.getItem('loggedInTeacherEmail');
        if (!email) {
          Alert.alert("Error", "Email not found. Please log in again.");
          navigation.navigate('SignIn');
          return;
        }
        setLoggedInTeacherEmail(email);

        // Fetch teacher's class from backend
        const classResponse = await fetch(`${API_BASE_URL}/teacher/class`, { // Use API_BASE_URL
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email }),
        });

        const classData = await classResponse.json();
        if (classResponse.ok) {
          setTeacherClass(classData.teacherClass || '');
        } else {
          throw new Error(classData.message);
        }

        // Fetch students based on teacher's class
        const studentResponse = await fetch(`${API_BASE_URL}/students/by-class`, { // Use API_BASE_URL
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ class: classData.teacherClass }),
        });

        const studentData = await studentResponse.json();
        if (studentResponse.ok) {
          setStudents(studentData.students || []);
        } else {
          throw new Error(studentData.message);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        Alert.alert("Error", "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    fetchEmailAndStudentData();

    // Setup socket.io-client to listen for notifications
    socket.on('face_recognized', (data) => {
      setNotifications((prevNotifications) => [...prevNotifications, data.message]); // Append new notification
      console.log('Notification received:', data.message); // Log message for debugging
    });

    return () => {
      socket.off('face_recognized');
    };
  }, [navigation]);

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('loggedInTeacherEmail');
      navigation.navigate('sign-in');
    } catch (error) {
      Alert.alert("Error", "Failed to logout.");
    }
  };

  const handleNotificationPress = () => {
    if (notifications.length > 0) {
      setCurrentNotification(notifications[0]);
      setModalVisible(true); // Show the modal
    } else {
      Alert.alert("Notifications", "No new notifications.");
    }
  };

  const handleResponse = (response) => {
    setNotifications((prevNotifications) => prevNotifications.slice(1)); // Remove the first notification
    if (notifications.length > 1) {
      setCurrentNotification(notifications[1]); // Set next notification
    } else {
      setModalVisible(false); // Close the modal if no more notifications
    }
  };

  return (
    <SafeAreaView className="bg-primary h-full">
      <ScrollView>
        <View className="w-full flex justify-center h-full px-4 my-6">
          <View className="flex flex-row justify-between items-center w-full">
            <View className="flex flex-col">
              <Text className="text-2xl font-semibold text-white mt-10 font-psemibold">
                Welcome to Aora
              </Text>
              <Text className="text-lg text-gray-200 mt-2">
                {loggedInTeacherEmail}
              </Text>
              <Text className="text-lg text-gray-200 mt-2">
                Class: {teacherClass}
              </Text>
            </View>

            {/* Notification Icon */}
            <TouchableOpacity onPress={handleNotificationPress}>
              <View style={{ position: 'relative' }}>
                <Icon name="notifications" size={30} color={notifications.length > 0 ? "red" : "#ffffff"} />
                {notifications.length > 0 && (
                  <View style={{
                    position: 'absolute',
                    right: -10,
                    top: -10,
                    backgroundColor: 'red',
                    borderRadius: 10,
                    width: 20,
                    height: 20,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                    <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 12 }}>
                      {notifications.length}
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <ActivityIndicator size="large" color="#ffffff" style={{ marginTop: 20 }} />
          ) : (
            <View className="mt-5">
              <Text className="text-lg font-semibold text-white">Students:</Text>
              {students.length === 0 ? (
                <Text className="text-lg text-gray-300">No students found.</Text>
              ) : (
                <View>
                  {students.map((student) => (
                    <View key={student.id} className="bg-white rounded-lg p-4 mt-3">
                      <Text className="text-lg font-semibold">{student.name}</Text>
                      <Text className="text-md text-gray-600">Class: {student.student_class}</Text>
                      <Text className="text-md text-gray-600">Guardian: {student.guardian_name}</Text>
                      <Text className="text-md text-gray-600">Email: {student.guardian_email}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          <CustomButton
            title="Logout"
            handlePress={handleLogout}
            containerStyles="mt-7"
          />
        </View>

        {/* Modal for notifications */}
        <Modal
          visible={isModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0,0,0,0.5)',
          }}>
            <View style={{
              backgroundColor: 'white',
              borderRadius: 10,
              width: '80%',
              padding: 20,
              alignItems: 'center',
            }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
                {currentNotification || "No notifications"}
              </Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%' }}>
                <TouchableOpacity
                  onPress={() => handleResponse('yes')}
                  style={{
                    backgroundColor: '#F79F0B',
                    paddingVertical: 10,
                    paddingHorizontal: 20,
                    borderRadius: 5,
                    marginHorizontal: 15,
                  }}>
                  <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>Yes</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleResponse('no')}
                  style={{
                    backgroundColor: 'black',
                    paddingVertical: 10,
                    paddingHorizontal: 20,
                    borderRadius: 5,
                    marginHorizontal: 25,
                  }}>
                  <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>No</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Home;
