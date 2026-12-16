<script setup lang="ts">
import { ref } from "vue"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "vue-router"
import { Button } from "@/components/ui/button.vue"

const router = useRouter()
const isLoggingOut = ref(false)

const logout = async () => {
  isLoggingOut.value = true
  const supabase = createClient()
  await supabase.auth.signOut()
  router.push("/auth/login")
}
</script>

<template>
  <Button :disabled="isLoggingOut" @click="logout">Sign out</Button>
</template>
