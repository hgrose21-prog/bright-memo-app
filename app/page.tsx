import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { MemoApp } from "@/components/memo-app"

export default async function Page() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return <MemoApp />
}
