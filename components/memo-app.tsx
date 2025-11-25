"use client"

import { useState, useEffect } from "react"
import { Plus, Search, MoreVertical, Trash2, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface Memo {
  id: string
  title: string
  content: string
  color: string
  created_at: string
}

const colors = [
  "bg-[oklch(0.95_0.05_110)]",
  "bg-[oklch(0.95_0.05_80)]",
  "bg-[oklch(0.95_0.05_40)]",
  "bg-[oklch(0.95_0.05_200)]",
  "bg-[oklch(0.95_0.05_275)]",
]

export function MemoApp() {
  const [memos, setMemos] = useState<Memo[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [newMemo, setNewMemo] = useState({ title: "", content: "", color: colors[0] })
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    loadMemos()
  }, [])

  const loadMemos = async () => {
    try {
      const { data, error } = await supabase.from("memos").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setMemos(data || [])
    } catch (error) {
      console.error("메모 로드 실패:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateMemo = async () => {
    if (newMemo.title.trim() || newMemo.content.trim()) {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          router.push("/auth/login")
          return
        }

        const { data, error } = await supabase
          .from("memos")
          .insert({
            title: newMemo.title,
            content: newMemo.content,
            color: newMemo.color,
            user_id: user.id,
          })
          .select()
          .single()

        if (error) throw error

        setMemos([data, ...memos])
        setNewMemo({ title: "", content: "", color: colors[0] })
        setIsCreating(false)
      } catch (error) {
        console.error("메모 생성 실패:", error)
      }
    }
  }

  const handleDeleteMemo = async (id: string) => {
    try {
      const { error } = await supabase.from("memos").delete().eq("id", id)

      if (error) throw error

      setMemos(memos.filter((memo) => memo.id !== id))
    } catch (error) {
      console.error("메모 삭제 실패:", error)
    }
  }

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      router.push("/auth/login")
      router.refresh()
    } catch (error) {
      console.error("로그아웃 실패:", error)
    }
  }

  const filteredMemos = memos.filter(
    (memo) =>
      memo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      memo.content.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-foreground">✨ 내 메모</h1>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setIsCreating(true)}
                className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
                size="sm"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">새 메모</span>
              </Button>
              <Button onClick={handleLogout} variant="ghost" size="sm" className="gap-2">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">로그아웃</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="메모 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-card border-border"
            />
          </div>
        </div>

        {/* Create New Memo Card */}
        {isCreating && (
          <Card className="mb-6 p-4 bg-card border-border shadow-sm">
            <Input
              type="text"
              placeholder="제목"
              value={newMemo.title}
              onChange={(e) => setNewMemo({ ...newMemo, title: e.target.value })}
              className="mb-3 font-semibold border-0 px-0 focus-visible:ring-0 bg-transparent"
            />
            <Textarea
              placeholder="메모 내용을 입력하세요..."
              value={newMemo.content}
              onChange={(e) => setNewMemo({ ...newMemo, content: e.target.value })}
              className="mb-3 min-h-[120px] resize-none border-0 px-0 focus-visible:ring-0 bg-transparent"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-2">
                {colors.map((color, index) => (
                  <button
                    key={index}
                    onClick={() => setNewMemo({ ...newMemo, color })}
                    className={`h-6 w-6 rounded-full ${color} ring-2 ${
                      newMemo.color === color ? "ring-primary" : "ring-transparent"
                    } hover:ring-primary/50 transition-all`}
                  />
                ))}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setIsCreating(false)
                    setNewMemo({ title: "", content: "", color: colors[0] })
                  }}
                >
                  취소
                </Button>
                <Button size="sm" onClick={handleCreateMemo}>
                  저장
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Memos Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMemos.map((memo) => (
            <Card
              key={memo.id}
              className={`${memo.color} border-border shadow-sm hover:shadow-md transition-shadow group`}
            >
              <div className="p-4">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-foreground leading-tight text-balance">
                    {memo.title || "제목 없음"}
                  </h3>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => handleDeleteMemo(memo.id)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        삭제
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <p className="whitespace-pre-wrap text-sm text-foreground/80 leading-relaxed">{memo.content}</p>
              </div>
            </Card>
          ))}
        </div>

        {filteredMemos.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">
              {searchTerm ? "검색 결과가 없습니다." : "메모가 없습니다. 새 메모를 만들어보세요!"}
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
