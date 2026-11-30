import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import SplashScreen from '../../screens/Auth/SplashScreen';
import signUp from '../../screens/Auth/SignUP';
import OfferDetails from '../../screens/App/Home/CompnayownerScreen/Offer/OfferDetails';
import offersList from '../../screens/App/Home/CompnayownerScreen/Offer/OffersList';
import Login from '../../screens/Auth/login';
import driverForum from '../../screens/Auth/SignUpForum/DriverForum';
import companyownerForum from '../../screens/Auth/SignUpForum/CompanyOwnerForum';
import truckOwnerForum from '../../screens/Auth/SignUpForum/TruckOwnerForum';
import forgetPassword from '../../screens/Auth/ForgetPasword';
import driverDashboard from '../../screens/App/Home/driverscreen/dasboard';
import compnayownerdashboard from '../../screens/App/Home/CompnayownerScreen/dashboard';
import OwnerDashboard from '../../screens/App/Home/TruckOwnerScreen/dashboard';
import OwnerProfile from '../../screens/App/Home/TruckOwnerScreen/OwnerProfile/OwnerProfile';
import TruckOwnerBottomTab from '../BottomNavigator/TruckOwner bottom tab';
import EmailVerificationScreen from '../../screens/Auth/SignUpForum/emailverfication/EmailVerificationScreen';
import CompanyBottomTab from '../BottomNavigator/Company bottom tab';
import TruckOwnerProfile from '../../screens/App/Home/CompnayownerScreen/truck onwer deatail/truckownerprofile';
import LocationPicker from '../../screens/App/Home/CompnayownerScreen/Booking Screen/LocationPicker';
import PostBooking from '../../screens/App/Home/CompnayownerScreen/Booking Screen/Post Booking/PostBooking';
import BookingDetails from '../../screens/App/Home/CompnayownerScreen/Booking Screen/Booking Details/BookingDetails';
import RateTrip from '../../screens/App/Home/CompnayownerScreen/trip/RateTrip';
import TripDetails from '../../screens/App/Home/CompnayownerScreen/trip/TripDetails';
import MyTrucks from '../../screens/App/Home/TruckOwnerScreen/truck/MyTruck/MyTruck';
import AddTruck from '../../screens/App/Home/TruckOwnerScreen/truck/Addtruck/AddTruck';
import TruckDetails from '../../screens/App/Home/TruckOwnerScreen/truck/TruckDetails/TruckDetails';
import AddDriver from '../../screens/App/Home/TruckOwnerScreen/drivers/AddDriver/AddDriver';
import MyDrivers from '../../screens/App/Home/TruckOwnerScreen/drivers/MyDriver/MyDriver';
import DriverHistory from '../../screens/App/Home/TruckOwnerScreen/drivers/driverHistory/DriverHistory';
import ReturnLoads from '../../screens/App/Home/TruckOwnerScreen/ReturnLoad/ReturnLoad';
import DriverRequests from '../../screens/App/Home/TruckOwnerScreen/drivers/driverRequest/driverRequest';
import SendOfferToCompany from '../../screens/App/Home/TruckOwnerScreen/Offers/SendOffer/SendOffer';
import SendOfferToDriver from '../../screens/App/Home/TruckOwnerScreen/Offers/SendOffer/SendOfferToDriver';
import MyOffers from '../../screens/App/Home/TruckOwnerScreen/Offers/MyOffers/MyOffer';
import OfferDetail from '../../screens/App/Home/TruckOwnerScreen/Offers/OfferDetails/OfferDetail';

// ── Driver screens ──────────────────────────────────────────────────────────
import DriverBottomTab from '../BottomNavigator/Driver bottom tab';
import DriverTripDetails from '../../screens/App/Home/driverscreen/trip/tripdeatils';
import DriverAddExpense from '../../screens/App/Home/driverscreen/Expenses';
import FindOwners from '../../screens/App/Home/driverscreen/find owner';
import DriverTrips from '../../screens/App/Home/driverscreen/trip/My trip';
import DriverProfile from '../../screens/App/Home/driverscreen/profile';
import DriverActivate from '../../screens/App/Home/driverscreen/Driver Activate';
import DriverChatBot from '../../screens/App/Home/driverscreen/ChatBot';
import DriverOffers from '../../screens/App/Home/driverscreen/offer';

// ── Truck Owner extra screens ────────────────────────────────────────────────
import OwnerEarnings from '../../screens/App/Home/TruckOwnerScreen/EarningScreen/EarningsDetails';
import AvailableBookings from '../../screens/App/Home/TruckOwnerScreen/Booking/AvailableBookings';
import OwnerTripDetails from '../../screens/App/Home/TruckOwnerScreen/Trip/TripDetails/TripDteails';
import AddExpense from '../../screens/App/Home/TruckOwnerScreen/Expenses/AddExpense';

// ── Company Owner extra screens ──────────────────────────────────────────────
import MyBookings from '../../screens/App/Home/CompnayownerScreen/Booking Screen/My Booking/MyBookings';
import CompanyProfile from '../../screens/App/Home/CompnayownerScreen/CompanyProfile';

// ── Shared ───────────────────────────────────────────────────────────────────
import Notifications from '../../screens/App/Notifications';

// ── Admin ─────────────────────────────────────────────────────────────────────
import AdminNavigator from '../AdminNavigator';
import AdminLogin from '../../screens/Admin/AdminLogin';

const Stack = createNativeStackNavigator();

const AppNavigation = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="SplashScreen"
        screenOptions={{headerShown: false}}>
        <Stack.Screen name="SplashScreen" component={SplashScreen} />
        <Stack.Screen name="driverDashboard" component={driverDashboard} />
        <Stack.Screen name="TruckOwnerBottomTab" component={TruckOwnerBottomTab} />
    
        <Stack.Screen name="truckOwnerDashboard" component={OwnerDashboard} />
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name='signUp' component={signUp} />
        <Stack.Screen name='driverForum' component={driverForum}/>
        <Stack.Screen name='companyownerForum' component={companyownerForum}/>
        <Stack.Screen name='truckOwnerForum' component={truckOwnerForum}/>
        <Stack.Screen name='forgetPassword' component={forgetPassword}/>
        <Stack.Screen name="EmailVerification" component={EmailVerificationScreen} options={{headerShown:false}}/>
         <Stack.Screen name='CompanyBottomTab' component={CompanyBottomTab}/>
          <Stack.Screen name='TruckOwnerProfile' component={TruckOwnerProfile}/>
          <Stack.Screen name='LocationPicker' component={LocationPicker}/>
           <Stack.Screen name='PostBooking' component={PostBooking}/>
           <Stack.Screen name='BookingDetails' component={BookingDetails}/>
           <Stack.Screen name='RateTrip' component={RateTrip}/>
            <Stack.Screen name='TripDetails' component={TripDetails}/>
           <Stack.Screen name='MyTrucks' component={MyTrucks}/>
            <Stack.Screen name='TruckDetails' component={TruckDetails}/>
            <Stack.Screen name='AddTruck' component={AddTruck}/>
            <Stack.Screen name='AddDriver' component={AddDriver}/>
            <Stack.Screen name='MyDrivers' component={MyDrivers}/>
             <Stack.Screen name='DriverHistory' component={DriverHistory}/>
             <Stack.Screen name='DriverRequests' component={DriverRequests}/>
              <Stack.Screen name='ReturnLoads' component={ReturnLoads}/>
              <Stack.Screen name='OfferDetails' component={OfferDetails}/>
              <Stack.Screen name='offersList' component={offersList}/>
             <Stack.Screen
  name="SendOfferCompany"
  component={SendOfferToCompany}
  options={{ headerShown: false }}
/>
<Stack.Screen name="SendOfferDriver" component={SendOfferToDriver} options={{ headerShown: false }} />
<Stack.Screen name="MyOffers" component={MyOffers} options={{ headerShown: false }} />
<Stack.Screen name="OfferDetail" component={OfferDetail} options={{ headerShown: false }} />

        {/* ── Driver Screens ───────────────────────────────────── */}
        <Stack.Screen name="DriverBottomTab" component={DriverBottomTab} options={{ headerShown: false }} />
        <Stack.Screen name="DriverTripDetails" component={DriverTripDetails} options={{ headerShown: false }} />
        <Stack.Screen name="DriverAddExpense" component={DriverAddExpense} options={{ headerShown: false }} />
        <Stack.Screen name="FindOwners" component={FindOwners} options={{ headerShown: false }} />
        <Stack.Screen name="DriverTrips" component={DriverTrips} options={{ headerShown: false }} />
        <Stack.Screen name="DriverProfile" component={DriverProfile} options={{ headerShown: false }} />
        <Stack.Screen name="DriverActivate" component={DriverActivate} options={{ headerShown: false }} />
        <Stack.Screen name="DriverChatBot" component={DriverChatBot} options={{ headerShown: false }} />
        <Stack.Screen name="DriverOffers" component={DriverOffers} options={{ headerShown: false }} />

        {/* ── Truck Owner Extra Screens ─────────────────────────── */}
        <Stack.Screen name="OwnerEarnings" component={OwnerEarnings} options={{ headerShown: false }} />
        <Stack.Screen name="AvailableBookings" component={AvailableBookings} options={{ headerShown: false }} />
        <Stack.Screen name="OwnerTripDetails" component={OwnerTripDetails} options={{ headerShown: false }} />
        <Stack.Screen name="AddExpense" component={AddExpense} options={{ headerShown: false }} />

        {/* ── Company Owner Extra Screens ───────────────────────── */}
        <Stack.Screen name="MyBookings" component={MyBookings} options={{ headerShown: false }} />
        <Stack.Screen name="CompanyProfile" component={CompanyProfile} options={{ headerShown: false }} />
        <Stack.Screen name="compnayownerdashboard" component={compnayownerdashboard} options={{ headerShown: false }} />

        {/* ── Shared Screens ────────────────────────────────────── */}
        <Stack.Screen name="Notifications" component={Notifications} options={{ headerShown: false }} />
        <Stack.Screen name="OwnerProfile" component={OwnerProfile} options={{ headerShown: false }} />

        {/* ── Admin Screens ─────────────────────────────────────── */}
        <Stack.Screen name="AdminLogin" component={AdminLogin} options={{ headerShown: false }} />
        <Stack.Screen name="AdminNavigator" component={AdminNavigator} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
export default AppNavigation;
