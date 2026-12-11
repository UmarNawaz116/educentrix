import { useState, type SyntheticEvent } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { CheckCircle2Icon } from "lucide-react"
import { useForm, useWatch } from "react-hook-form"
import { useNavigate } from "react-router-dom"

import { createAdminUser, adminUserKeys, type UserRole } from "@/features/administration/api/admin-users-api"
import { adminUserCreateSchema, type AdminUserCreateValues } from "@/features/administration/model/admin-user-schemas"
import { isAppError } from "@/shared/api/app-error"
import { Button } from "@/shared/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card"
import { Input } from "@/shared/ui/input"

const roleLabel = (role: UserRole) => role === "teacher" ? "Faculty" : role === "admin" ? "Administrator" : "Student"

function apiMessage(error: unknown) {
  if (isAppError(error)) {
    if (error.kind === "conflict") return error.message
    if (error.kind === "forbidden") return "Only an authorized administrator can create institutional records."
    if (error.kind === "offline") return error.message
    if (error.kind === "validation") return error.message
  }
  return "The institutional record could not be created. Please retry."
}

export function AdminUserCreateForm({ initialRole }: { initialRole: UserRole }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [created, setCreated] = useState(false)
  const form = useForm<AdminUserCreateValues>({ resolver: zodResolver(adminUserCreateSchema), defaultValues: { name: "", email: "", role: initialRole, regNo: "" }, mode: "onBlur" })
  const mutation = useMutation({
    mutationFn: (values: AdminUserCreateValues) => createAdminUser({ name: values.name.trim(), email: values.email.trim().toLowerCase(), role: values.role, ...(values.role === "student" ? { regNo: values.regNo.trim().toUpperCase() } : {}) }),
    onSuccess: async () => {
      setCreated(true)
      await queryClient.invalidateQueries({ queryKey: adminUserKeys.all })
      await queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] })
    },
  })
  const selectedRole = useWatch({ control: form.control, name: "role" })
  const onSubmit = (values: AdminUserCreateValues) => { setCreated(false); mutation.reset(); mutation.mutate(values) }
  const submit = (event: SyntheticEvent<HTMLFormElement>) => { void form.handleSubmit(onSubmit)(event) }
  const fieldError = (field: keyof AdminUserCreateValues) => form.formState.errors[field]?.message

  return <section className="flex max-w-4xl flex-col gap-6"><header className="border-b pb-5"><p className="type-eyebrow">Authorized account creation</p><h1 className="type-page-title">Add an institutional user</h1><p className="mt-2 max-w-2xl text-muted-foreground">Create a fictional demo directory record. Activation, credentials, and server authorization are separate backend responsibilities.</p></header><Card><CardHeader><CardTitle>Account identity</CardTitle><CardDescription>Choose the canonical institutional role, then provide only the fields supported by the current frontend contract.</CardDescription></CardHeader><CardContent><form className="grid gap-5 sm:grid-cols-2" onSubmit={submit} noValidate><label className="flex flex-col gap-2 text-sm font-medium sm:col-span-2" htmlFor="admin-user-name">Full name<Input id="admin-user-name" autoComplete="name" aria-invalid={Boolean(fieldError("name"))} {...form.register("name")} />{fieldError("name") ? <span className="text-xs font-normal text-destructive">{fieldError("name")}</span> : null}</label><label className="flex flex-col gap-2 text-sm font-medium" htmlFor="admin-user-email">Institutional email<Input id="admin-user-email" type="email" autoComplete="email" aria-invalid={Boolean(fieldError("email"))} {...form.register("email")} />{fieldError("email") ? <span className="text-xs font-normal text-destructive">{fieldError("email")}</span> : null}</label><label className="flex flex-col gap-2 text-sm font-medium" htmlFor="admin-user-role">Role<select id="admin-user-role" className="h-10 rounded-md border bg-background px-3 text-sm" {...form.register("role")}><option value="student">Student</option><option value="teacher">Teacher / Faculty</option><option value="admin">Administrator</option></select>{fieldError("role") ? <span className="text-xs font-normal text-destructive">{fieldError("role")}</span> : null}</label>{selectedRole === "student" ? <label className="flex flex-col gap-2 text-sm font-medium sm:col-span-2" htmlFor="admin-user-regno">Registration number<Input id="admin-user-regno" autoComplete="off" aria-invalid={Boolean(fieldError("regNo"))} {...form.register("regNo")} />{fieldError("regNo") ? <span className="text-xs font-normal text-destructive">{fieldError("regNo")}</span> : <span className="text-xs font-normal text-muted-foreground">This is the current student institutional identifier in the demo contract.</span>}</label> : null}{mutation.isError ? <p role="alert" className="text-sm text-destructive sm:col-span-2">{apiMessage(mutation.error)}</p> : null}{created ? <p role="status" className="flex items-center gap-2 text-sm text-success sm:col-span-2"><CheckCircle2Icon className="size-4" />{roleLabel(selectedRole)} record created and persisted in the shared demo directory.</p> : null}<div className="flex flex-wrap gap-3 sm:col-span-2"><Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Creating…" : `Create ${roleLabel(selectedRole).toLowerCase()}`}</Button><Button type="button" variant="outline" onClick={() => { void navigate("/admin/users") }}>Cancel</Button></div></form></CardContent></Card></section>
}
