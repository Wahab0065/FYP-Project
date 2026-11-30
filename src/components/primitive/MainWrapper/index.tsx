import React from 'react';
import { StyleSheet, ViewStyle} from 'react-native';
import {AppStatusBar, AppColors} from '../../../shared/exporter';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppTheme from '../AppTheme';


interface MainWrapperProps {
  children: React.ReactNode;
  style?: ViewStyle;
}
const MainWrapper: React.FC<MainWrapperProps> = ({children, style}) => {
      

 const { colors } = AppTheme();
  return (
    <SafeAreaView style={[styles.container, style]}>
      <AppStatusBar
        barStyle="dark-content"
        backgroundColor={AppColors.Neutrals.White}
      />
      {children}
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    
    
  },
});
export {MainWrapper};
