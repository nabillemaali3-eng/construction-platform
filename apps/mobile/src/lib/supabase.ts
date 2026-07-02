import { createClient, type SupportedStorage } from '@supabase/supabase-js'
import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!

function createStorageAdapter(): SupportedStorage {
  if (Platform.OS === 'web') {
    const g = globalThis as any
    const ls = g?.localStorage ?? null
    return {
      getItem: (key: string) => Promise.resolve(ls?.getItem(key) ?? null),
      setItem: (key: string, value: string) => {
        ls?.setItem(key, value)
        return Promise.resolve()
      },
      removeItem: (key: string) => {
        ls?.removeItem(key)
        return Promise.resolve()
      },
    }
  }

  return {
    getItem: (key: string) => SecureStore.getItemAsync(key),
    setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
    removeItem: (key: string) => SecureStore.deleteItemAsync(key),
  }
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: createStorageAdapter(),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})
