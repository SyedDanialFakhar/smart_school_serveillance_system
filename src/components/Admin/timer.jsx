import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

const Timer = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formattedTime = time.toLocaleTimeString();

  return (
    <View style={styles.timerContainer}>
      <Text style={styles.timerText}>{formattedTime}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  timerContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'transparent',
    zIndex: 1000, // Ensure it stays on top of other components
  },
  timerText: {
    fontSize: 20,
    color: '#fff', // Adjust the color as needed
    fontWeight: 'bold',
  },
});

export default Timer;
