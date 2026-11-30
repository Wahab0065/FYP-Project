// screens/auth/SignUp.tsx
import { Text, TouchableOpacity, View, Animated } from 'react-native'
import React, { useState, useRef } from 'react'
import styles from './style'
import { HP } from '../../../shared/exporter'

const SignUp = ({navigation}: any) => {
  const [selectedRole, setSelectedRole] = useState(null)
  
  // Animation values for each card
  const cardAnimations = [
    useRef(new Animated.Value(1)).current,
    useRef(new Animated.Value(1)).current,
    useRef(new Animated.Value(1)).current,
  ]
  
  const buttonScaleAnim = useRef(new Animated.Value(1)).current
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current

  React.useEffect(() => {
    // Page entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  const handleSelectRole = (role: any, index: any) => {
    if (selectedRole === role) {
      // Deselect if same role is clicked
      Animated.spring(cardAnimations[index], {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }).start()
      setSelectedRole(null)
    } else {
      // Animate previous selected card back to normal
      if (selectedRole !== null) {
        const prevIndex = selectedRole === 'Driver' ? 0 : selectedRole === 'Truck Owner' ? 1 : 2
        Animated.spring(cardAnimations[prevIndex], {
          toValue: 1,
          friction: 5,
          tension: 40,
          useNativeDriver: true,
        }).start()
      }
      
      // Animate new selected card
      Animated.sequence([
        Animated.spring(cardAnimations[index], {
          toValue: 1.02,
          friction: 3,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.spring(cardAnimations[index], {
          toValue: 1,
          friction: 5,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start()
      
      setSelectedRole(role)
    }
  }

  const handlePressIn = () => {
    Animated.spring(buttonScaleAnim, {
      toValue: 0.95,
      friction: 5,
      tension: 60,
      useNativeDriver: true,
    }).start()
  }

  const handlePressOut = () => {
    Animated.spring(buttonScaleAnim, {
      toValue: 1,
      friction: 5,
      tension: 60,
      useNativeDriver: true,
    }).start()
  }

  const handleContinue = () => {
    if (selectedRole === 'Driver') {
      navigation.navigate('driverForum');
    } else if (selectedRole === 'Truck Owner') {
      navigation.navigate('truckOwnerForum');
    } else if (selectedRole === 'Company Owner') {
      navigation.navigate('companyownerForum');
    }
  };

  const roles = [
    { id: 1, title: 'Join AS Driver', value: 'Driver', icon: '🚚' },
    { id: 2, title: 'Join AS Truck Owner', value: 'Truck Owner', icon: '🚛' },
    { id: 3, title: 'Join AS Company Owner', value: 'Company Owner', icon: '👤' },
  ]

  return (
    <Animated.View 
      style={[
        styles.bg,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }
      ]}
    >
      <View style={styles.tagPill}>
        <View style={styles.tagDot} />
        <Text style={styles.tagText}>CHOOSE YOUR ROLE</Text>
      </View>
      
      <Text style={styles.h1}>
        Create Account
      </Text>
      <Text style={styles.sub}>
        Select your role to get started
      </Text>
      
      <View style={{ marginTop: HP('5'), gap: 16 }}>
        {roles.map((role, index) => (
          <Animated.View
            key={role.id}
            style={[
              styles.inputBox,
              selectedRole === role.value && styles.selectedCard,
              {
                transform: [{ scale: cardAnimations[index] }],
              }
            ]}
          >
            <TouchableOpacity
              style={styles.cardTouchable}
              onPress={() => handleSelectRole(role.value, index)}
              activeOpacity={0.9}
            >
              <Text style={styles.iconStyle}>{role.icon}</Text>
              <Text style={[
                styles.inputIconTxt,
                selectedRole === role.value && styles.selectedText
              ]}>
                {role.title}
              </Text>
              {selectedRole === role.value && (
                <View style={styles.checkMark}>
                  <Text style={styles.checkMarkText}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>

      <View style={styles.btnWrap}>
        <Animated.View style={{ transform: [{ scale: buttonScaleAnim }], width: '100%' }}>
          <TouchableOpacity
            style={[
              styles.btn, 
              !selectedRole && styles.buttonDisabled,
              selectedRole && styles.btnActive
            ]}
            onPress={handleContinue}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={!selectedRole}
            activeOpacity={0.8}
          >
            <Text style={styles.btnTxt}>Continue</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      <View style={styles.signupRow}>
        <Text style={styles.signupTxt}>
          Already have an account?{' '}
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.signupLink}>Sign In</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  )
}

export default SignUp