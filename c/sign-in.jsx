import React, { useState } from "react";
import { Link, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, ScrollView, Dimensions, Alert, Image } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { images } from "../../constants";
import { CustomButton, FormField } from "../../components";
import { API_BASE_URL } from '@env';

const SignIn = () => {
  const [isSubmitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const router = useRouter();

  const submit = async () => {
    if (form.email === "" || form.password === "") {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setSubmitting(true);
    console.log("Fetching URL:", `${API_BASE_URL}/api/parent/signin`); // Updated URL
    try {
      const response = await fetch(`${API_BASE_URL}/api/parent/signin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (response.ok) {
        // Save email to AsyncStorage
        await AsyncStorage.setItem('loggedInParentEmail', form.email); // Updated key
        console.log('Email stored in AsyncStorage:', form.email); // Debug log

        Alert.alert('Success', data.message);
        router.replace("/home");
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#4A90E2' }}> {/* Updated background color */}
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            paddingHorizontal: 16,
            paddingVertical: 24,
          }}
        >
          <Image
            source={images.logo}
            resizeMode="contain"
            style={{ width: 115, height: 34 }}
          />

          <Text style={{ fontSize: 24, fontWeight: '600', color: '#FFFFFF', marginTop: 20 }}>
            Log in to Aora
          </Text>

          <FormField
            title="Email"
            value={form.email}
            handleChangeText={(e) => setForm({ ...form, email: e })}
            style={{ marginTop: 20 }}
            keyboardType="email-address"
          />

          <FormField
            title="Password"
            value={form.password}
            handleChangeText={(e) => setForm({ ...form, password: e })}
            style={{ marginTop: 20 }}
            secureTextEntry
          />

          <CustomButton
            title="Sign In"
            handlePress={submit}
            style={{ marginTop: 20 }}
            isLoading={isSubmitting}
          />

          <View style={{ flexDirection: 'row', justifyContent: 'center', paddingTop: 20 }}>
            <Text style={{ fontSize: 18, color: '#FFFFFF' }}>
              Don't have an account?
            </Text>
            <Link
              href="/sign-up"
              style={{ fontSize: 18, fontWeight: '600', color: '#FFC107' }}
            >
              Signup
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SignIn;
