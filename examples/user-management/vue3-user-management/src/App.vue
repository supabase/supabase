<script setup>
import { onMounted, ref } from 'vue'
import Account from './components/Account.vue'
import Auth from './components/Auth.vue'
import { supabase } from './supabase'

const claims = ref()
const claimsError = ref()

// Only the latest request wins. A failed one is reported, not treated as signed out
let latest = 0
const loadClaims = async () => {
  const request = ++latest
  const { data, error } = await supabase.auth.getClaims()
  if (request !== latest) return
  claimsError.value = error
  if (!error) claims.value = data?.claims
}

onMounted(() => {
  loadClaims()

  supabase.auth.onAuthStateChange((_event, session) => {
    // Drop claims that belong to an ended session or another user
    if (claims.value?.sub !== session?.user.id) claims.value = null
    loadClaims()
  })
})
</script>

<template>
  <div class="container" style="padding: 50px 0 100px 0">
    <Account v-if="claims" :claims="claims" />
    <p v-else-if="claimsError">Could not verify your session. Reload the page to try again.</p>
    <Auth v-else />
  </div>
</template>