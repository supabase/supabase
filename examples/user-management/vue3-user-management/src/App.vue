<script setup>
import { onMounted, ref } from 'vue'
import Account from './components/Account.vue'
import Auth from './components/Auth.vue'
import { supabase } from './supabase'

const claims = ref()

// Only the latest request wins, and a failed one keeps the current claims
let latest = 0
const loadClaims = async () => {
  const request = ++latest
  const { data, error } = await supabase.auth.getClaims()
  if (request === latest && !error) claims.value = data?.claims
}

onMounted(() => {
  loadClaims()

  supabase.auth.onAuthStateChange(() => {
    loadClaims()
  })
})
</script>

<template>
  <div class="container" style="padding: 50px 0 100px 0">
    <Account v-if="claims" :claims="claims" />
    <Auth v-else />
  </div>
</template>