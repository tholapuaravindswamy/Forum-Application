import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import PostsListScreen from '../screens/PostsListScreen';
import PostDetailScreen from '../screens/PostDetailScreen';
import UserDetailScreen from '../screens/UserDetailScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="PostsList"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#3b82f6',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="PostsList" 
        component={PostsListScreen}
        options={{ 
           headerShown: false,
         }}
      />
      <Stack.Screen 
        name="PostDetail" 
        component={PostDetailScreen}
        options={{ title: 'Post Details' }}
      />
      <Stack.Screen 
        name="UserDetail" 
        component={UserDetailScreen}
        options={{ headerShown: false, }}
        
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;