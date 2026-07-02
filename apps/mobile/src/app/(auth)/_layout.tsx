import { Redirect, Stack } from 'expo-router'
import { useAuth } from '../../lib/auth-context'
import { ActivityIndicator, View } from 'react-native'

export default function AuthLayout() {
  const { session, isLoading } = useAuth()

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    )
  }

  if (session) return <Redirect href="/(tabs)" />

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
    </Stack>
  )
}
