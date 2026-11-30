import { StyleSheet, Text, View, useColorScheme } from 'react-native'
import React from 'react'

const AppTheme = () => {

  const isDark = useColorScheme() === 'dark';

  return {
    isDark,
    colors: {
      background: isDark ? '#000' : '#fff',
      text: isDark ? '#fff' : '#000',
    },
  
  };
};

export default AppTheme;

