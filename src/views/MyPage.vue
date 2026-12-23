<script setup lang="ts">
import { UserAvatar } from '@/components/common'
import { useCurrentUser } from '@/composables/useCurrentUser'

const user = useCurrentUser()
</script>

<template>
  <section class="mx-auto w-full max-w-3xl space-y-6">
    <h1 class="text-2xl font-semibold">마이페이지</h1>

    <div class="flex items-center gap-4 rounded-lg border p-6">
      <UserAvatar :name="user.name" />
      <div class="min-w-0">
        <p class="truncate font-medium">{{ user.name }}</p>
        <p class="text-muted-foreground truncate text-sm">{{ user.email }}</p>
        <p v-if="user.department" class="text-muted-foreground truncate text-sm">
          {{ user.department }}
        </p>
      </div>
    </div>
  </section>
</template>
