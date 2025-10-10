"use client";

// Trang đăng nhập — Username + Mật khẩu (Credentials) & Google (OAuth) dùng NextAuth
// Không lưu/log mật khẩu. Password chỉ được gửi bằng POST tới NextAuth server route.
// Sau khi đăng nhập -> chuyển tới /stats (hoặc ?next=/duong-dan)

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { signIn } from "next-auth/react";

// shadcn/ui
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

import { Eye, EyeOff, LogIn, Mail } from "lucide-react";

export type LoginValues = {
  username: string;
  password: string;
  remember: boolean;
};

// ✅ Validator thuần cho username/password
// - username: 3-32 ký tự, chỉ a-z A-Z 0-9 . _ -
const USERNAME_RX = /^[a-zA-Z0-9._-]{3,32}$/;
export function validate(values: LoginValues) {
  const errors: Partial<Record<keyof LoginValues, string>> = {};
  if (!values.username) errors.username = "Vui lòng nhập tên đăng nhập";
  else if (!USERNAME_RX.test(values.username)) errors.username = "Tên đăng nhập 3-32 ký tự, chỉ a-z, 0-9, ., _, -";

  if (!values.password) errors.password = "Vui lòng nhập mật khẩu";
  else if (values.password.length < 6) errors.password = "Mật khẩu tối thiểu 6 ký tự";
  return errors;
}

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("next") || "/stats";

  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [topError, setTopError] = React.useState<string | null>(null);

  const form = useForm<LoginValues>({
    defaultValues: { username: "", password: "", remember: false },
    mode: "onChange",
  });

  async function onSubmit(values: LoginValues) {
    setTopError(null);

    // Kiểm tra hợp lệ trước khi gọi NextAuth
    const e = validate(values);
    if (e.username || e.password) {
      if (e.username) form.setError("username", { message: e.username });
      if (e.password) form.setError("password", { message: e.password });
      return;
    }

    try {
      setSubmitting(true);
      // Gọi NextAuth Credentials — redirect:false để tự điều hướng & KHÔNG để lộ pass trên URL
      const res = await signIn("credentials", {
        username: values.username,
        password: values.password,
        redirect: false,
        callbackUrl,
      });

      if (res?.error) {
        setTopError("Tên đăng nhập hoặc mật khẩu chưa đúng");
        return;
      }
      router.push(res?.url || callbackUrl);
    } catch (err) {
      console.error(err);
      setTopError("Có lỗi xảy ra. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  }

  // 🧪 Test validator (chỉ chạy khi dev)
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    try {
      const pass = (label: string, cond: boolean) => { if (!cond) throw new Error(label); };
      // Hợp lệ
      let errs = validate({ username: "tai_dev", password: "123456", remember: false });
      pass("valid ok", !errs.username && !errs.password);
      // Sai: rỗng
      errs = validate({ username: "", password: "", remember: false });
      pass("empty flagged", !!errs.username && !!errs.password);
      // Sai: ngắn
      errs = validate({ username: "ta", password: "123456", remember: false });
      pass("short username flagged", !!errs.username && !errs.password);
      // Sai: ký tự lạ
      errs = validate({ username: "tai!dev", password: "123456", remember: false });
      pass("invalid char flagged", !!errs.username && !errs.password);
      // Hợp lệ: ký tự đặc biệt cho phép
      errs = validate({ username: "tai.dev-01", password: "abcdef", remember: false });
      pass("valid charset ok", !errs.username && !errs.password);
      // eslint-disable-next-line no-console
      console.log("[LoginPage validator] ✅ tests passed");
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error("[LoginPage validator] ❌ test failed:", e);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-svh grid place-items-center bg-gradient-to-b from-background to-muted p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl">Đăng nhập</CardTitle>
          <CardDescription>Chào mừng trở lại 👋 — đăng nhập để tiếp tục.</CardDescription>
        </CardHeader>

        <CardContent>
          {topError && (
            <div className="mb-4 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              {topError}
            </div>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="username"
                rules={{
                  required: "Vui lòng nhập tên đăng nhập",
                  pattern: { value: USERNAME_RX, message: "Tên đăng nhập 3-32 ký tự, chỉ a-z, 0-9, ., _, -" },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tên đăng nhập</FormLabel>
                    <FormControl>
                      <Input type="text" placeholder="tai_dev" autoComplete="username" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                rules={{ required: "Vui lòng nhập mật khẩu", minLength: { value: 6, message: "Mật khẩu tối thiểu 6 ký tự" } }}
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Mật khẩu</FormLabel>
                      <Link href="/forgot-password" className="text-xs text-muted-foreground hover:underline">
                        Quên mật khẩu?
                      </Link>
                    </div>
                    <div className="relative">
                      <FormControl>
                        <Input type={showPassword ? "text" : "password"} placeholder="••••••••" autoComplete="current-password" {...field} />
                      </FormControl>
                      <button type="button" aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"} onClick={() => setShowPassword((v) => !v)} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-muted">
                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="remember"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2">
                    <FormControl>
                      <Checkbox checked={!!field.value} onCheckedChange={(checked) => field.onChange(Boolean(checked))} id="remember" />
                    </FormControl>
                    <Label htmlFor="remember" className="text-sm text-muted-foreground">Ghi nhớ đăng nhập</Label>
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <span className="flex items-center gap-2">
                    <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
                      <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="4" />
                    </svg>
                    Đang đăng nhập...
                  </span>
                ) : (
                  <span className="flex items-center gap-2"><LogIn className="size-4" /> Đăng nhập</span>
                )}
              </Button>

              <Separator />

              <div className="grid grid-cols-1 gap-2">
                <Button type="button" variant="outline" className="w-full" onClick={() => signIn("google", { callbackUrl })}>
                  <Mail className="mr-2 size-4" /> Đăng nhập với Google
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>

        <CardFooter className="flex items-center justify-center text-sm text-muted-foreground">
          Chưa có tài khoản? <Link className="ml-1 underline" href="/register">Đăng ký</Link>
        </CardFooter>
      </Card>
    </div>
  );
}
