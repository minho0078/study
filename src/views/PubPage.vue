<script setup lang="ts">
import { ref } from 'vue'
import { BellIcon, HomeIcon, InboxIcon, SettingsIcon } from '@lucide/vue'
import { VisAxis, VisGroupedBar, VisXYContainer } from '@unovis/vue'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import type { ChartConfig } from '@/components/ui/chart'
import { ChartContainer } from '@/components/ui/chart'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarProvider,
} from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

const buttonVariants = ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'] as const
const buttonSizes = ['xs', 'sm', 'default', 'lg'] as const

const inputValue = ref('')

const invoices = [
  { id: 'INV001', status: '결제 완료', method: '카드', amount: 250000 },
  { id: 'INV002', status: '대기 중', method: '계좌이체', amount: 150000 },
  { id: 'INV003', status: '결제 완료', method: '카드', amount: 350000 },
]
const total = invoices.reduce((sum, i) => sum + i.amount, 0)

const chartConfig = {
  value: { label: '방문자', color: 'var(--primary)' },
} satisfies ChartConfig
const chartData = [
  { x: 0, value: 12 },
  { x: 1, value: 30 },
  { x: 2, value: 22 },
  { x: 3, value: 41 },
  { x: 4, value: 35 },
  { x: 5, value: 52 },
]
type Datum = (typeof chartData)[number]
const chartX = (d: Datum) => d.x
const chartY = (d: Datum) => d.value
</script>

<template>
  <div class="mx-auto flex max-w-4xl flex-col gap-10 p-6">
    <header class="flex flex-col gap-1">
      <h1 class="text-2xl font-semibold">UI 컴포넌트</h1>
      <p class="text-muted-foreground text-sm">
        <code>src/components/ui</code>의 컴포넌트 목록입니다.
      </p>
    </header>

    <!-- Button -->
    <section class="flex flex-col gap-4">
      <h2 class="text-lg font-semibold">Button</h2>
      <Separator />
      <div v-for="size in buttonSizes" :key="size" class="flex flex-wrap items-center gap-2">
        <span class="text-muted-foreground w-16 text-xs">{{ size }}</span>
        <Button v-for="variant in buttonVariants" :key="variant" :variant="variant" :size="size">
          {{ variant }}
        </Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-muted-foreground w-16 text-xs">icon</span>
        <Button size="icon-xs" variant="outline"><BellIcon /></Button>
        <Button size="icon-sm" variant="outline"><BellIcon /></Button>
        <Button size="icon" variant="outline"><BellIcon /></Button>
        <Button size="icon-lg" variant="outline"><BellIcon /></Button>
        <Button disabled>disabled</Button>
      </div>
    </section>

    <!-- Card -->
    <section class="flex flex-col gap-4">
      <h2 class="text-lg font-semibold">Card</h2>
      <Separator />
      <div class="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>카드 제목</CardTitle>
            <CardDescription>카드 설명 텍스트입니다.</CardDescription>
            <CardAction>
              <Button variant="ghost" size="icon-sm"><BellIcon /></Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <p class="text-sm">카드 본문 내용이 들어갑니다.</p>
          </CardContent>
          <CardFooter class="gap-2">
            <Button variant="outline">취소</Button>
            <Button>확인</Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>헤더만 있는 카드</CardTitle>
            <CardDescription>설명만 포함된 간단한 카드입니다.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </section>

    <!-- Input / Label -->
    <section class="flex flex-col gap-4">
      <h2 class="text-lg font-semibold">Input / Label</h2>
      <Separator />
      <div class="grid max-w-sm gap-3">
        <Label for="demo-input">이름</Label>
        <Input id="demo-input" v-model="inputValue" placeholder="이름을 입력하세요" />
        <p class="text-muted-foreground text-sm">입력값: {{ inputValue || '(없음)' }}</p>
        <Input disabled placeholder="disabled" />
        <Input aria-invalid="true" placeholder="aria-invalid" />
      </div>
    </section>

    <!-- Field -->
    <section class="flex flex-col gap-4">
      <h2 class="text-lg font-semibold">Field</h2>
      <Separator />
      <FieldSet class="max-w-sm">
        <FieldLegend>계정 정보</FieldLegend>
        <FieldDescription>로그인에 사용할 정보를 입력하세요.</FieldDescription>
        <FieldGroup>
          <Field>
            <FieldLabel for="field-email">이메일</FieldLabel>
            <Input id="field-email" type="email" placeholder="user@example.com" />
            <FieldDescription>공개되지 않습니다.</FieldDescription>
          </Field>
          <FieldSeparator>또는</FieldSeparator>
          <Field data-invalid="true">
            <FieldLabel for="field-pw">비밀번호</FieldLabel>
            <Input id="field-pw" type="password" aria-invalid="true" />
            <FieldError :errors="['8자 이상 입력해야 합니다.']" />
          </Field>
        </FieldGroup>
      </FieldSet>
    </section>

    <!-- Separator -->
    <section class="flex flex-col gap-4">
      <h2 class="text-lg font-semibold">Separator</h2>
      <Separator />
      <div class="flex h-5 items-center gap-4 text-sm">
        <span>홈</span>
        <Separator orientation="vertical" />
        <span>문서</span>
        <Separator orientation="vertical" />
        <span>블로그</span>
      </div>
    </section>

    <!-- Skeleton -->
    <section class="flex flex-col gap-4">
      <h2 class="text-lg font-semibold">Skeleton</h2>
      <Separator />
      <div class="flex items-center gap-4">
        <Skeleton class="size-12 rounded-full" />
        <div class="flex flex-col gap-2">
          <Skeleton class="h-4 w-60" />
          <Skeleton class="h-4 w-40" />
        </div>
      </div>
    </section>

    <!-- Tooltip -->
    <section class="flex flex-col gap-4">
      <h2 class="text-lg font-semibold">Tooltip</h2>
      <Separator />
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="outline" class="w-fit">마우스를 올려보세요</Button>
          </TooltipTrigger>
          <TooltipContent>툴팁 내용</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </section>

    <!-- Sheet -->
    <section class="flex flex-col gap-4">
      <h2 class="text-lg font-semibold">Sheet</h2>
      <Separator />
      <div class="flex flex-wrap gap-2">
        <Sheet v-for="side in ['left', 'right', 'top', 'bottom'] as const" :key="side">
          <SheetTrigger as-child>
            <Button variant="outline">{{ side }}</Button>
          </SheetTrigger>
          <SheetContent :side="side">
            <SheetHeader>
              <SheetTitle>Sheet ({{ side }})</SheetTitle>
              <SheetDescription>시트 설명 텍스트입니다.</SheetDescription>
            </SheetHeader>
            <SheetFooter>
              <Button>저장</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </section>

    <!-- Sonner -->
    <section class="flex flex-col gap-4">
      <h2 class="text-lg font-semibold">Sonner (Toast)</h2>
      <Separator />
      <div class="flex flex-wrap gap-2">
        <Button variant="outline" @click="toast('기본 토스트')">default</Button>
        <Button variant="outline" @click="toast.success('성공했습니다')">success</Button>
        <Button variant="outline" @click="toast.info('안내 메시지')">info</Button>
        <Button variant="outline" @click="toast.warning('주의하세요')">warning</Button>
        <Button variant="outline" @click="toast.error('오류가 발생했습니다')">error</Button>
      </div>
    </section>

    <!-- Table -->
    <section class="flex flex-col gap-4">
      <h2 class="text-lg font-semibold">Table</h2>
      <Separator />
      <Table>
        <TableCaption>최근 청구서 목록</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>번호</TableHead>
            <TableHead>상태</TableHead>
            <TableHead>결제수단</TableHead>
            <TableHead class="text-right">금액</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="invoice in invoices" :key="invoice.id">
            <TableCell class="font-medium">{{ invoice.id }}</TableCell>
            <TableCell>{{ invoice.status }}</TableCell>
            <TableCell>{{ invoice.method }}</TableCell>
            <TableCell class="text-right">{{ invoice.amount.toLocaleString() }}원</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell :colspan="3">합계</TableCell>
            <TableCell class="text-right">{{ total.toLocaleString() }}원</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
      <Table>
        <TableBody>
          <TableEmpty :colspan="4">데이터가 없습니다.</TableEmpty>
        </TableBody>
      </Table>
    </section>

    <!-- Chart -->
    <section class="flex flex-col gap-4">
      <h2 class="text-lg font-semibold">Chart</h2>
      <Separator />
      <ChartContainer :config="chartConfig" class="h-64 w-full">
        <VisXYContainer :data="chartData">
          <VisGroupedBar :x="chartX" :y="chartY" color="var(--color-value)" :rounded-corners="4" />
          <VisAxis type="x" :tick-format="(v: number) => `${v + 1}월`" />
          <VisAxis type="y" />
        </VisXYContainer>
      </ChartContainer>
    </section>

    <!-- Sidebar -->
    <section class="flex flex-col gap-4">
      <h2 class="text-lg font-semibold">Sidebar</h2>
      <Separator />
      <div class="overflow-hidden rounded-lg border">
        <SidebarProvider class="min-h-0">
          <Sidebar collapsible="none" class="h-80 border-r">
            <SidebarHeader class="px-4 pt-4 font-semibold">My App</SidebarHeader>
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>메뉴</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton is-active tooltip="홈">
                        <HomeIcon /><span>홈</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuButton tooltip="받은 편지함">
                        <InboxIcon /><span>받은 편지함</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuButton tooltip="설정">
                        <SettingsIcon /><span>설정</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuSkeleton show-icon />
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
          <SidebarInset class="items-center justify-center p-4">
            <p class="text-muted-foreground text-sm">SidebarInset 영역</p>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </section>
  </div>
</template>
