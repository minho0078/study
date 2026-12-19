<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Trash2 } from '@lucide/vue'
import { http } from '@/api/http'
import { usePermission } from '@/composables/usePermission'
import { Button } from '@/components/ui/button'

interface Member {
  id: number
  name: string
  email: string
}

const { can } = usePermission()
const members = ref<Member[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    const { data } = await http.get<Member[]>('/members')
    members.value = data
  } catch (e) {
    // 401/403은 http.ts 인터셉터가 화면 이동까지 처리함
    console.error(e)
  } finally {
    loading.value = false
  }
})

async function remove(id: number) {
  // 버튼을 숨겨도 서버에서 다시 권한을 검사해야 함 (403이면 인터셉터가 처리)
  await http.delete(`/members/${id}`)
  members.value = members.value.filter((m) => m.id !== id)
}
</script>

<template>
  <section class="space-y-4">
    <h1 class="text-2xl font-semibold">회원 관리</h1>

    <p v-if="loading" class="text-sm text-muted-foreground">불러오는 중…</p>

    <table v-else class="w-full text-sm">
      <thead class="border-b text-left text-muted-foreground">
        <tr>
          <th class="py-2">이름</th>
          <th>이메일</th>
          <th class="w-20"></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="m in members" :key="m.id" class="border-b">
          <td class="py-2">{{ m.name }}</td>
          <td>{{ m.email }}</td>
          <td>
            <!-- MANAGER는 조회만, ADMIN만 삭제 버튼 보임 -->
            <Button v-if="can('ADMIN')" variant="ghost" size="icon" @click="remove(m.id)">
              <Trash2 class="size-4" />
            </Button>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
