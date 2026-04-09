import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import React, { useActionState } from "react"

type State = {
  message: string,
  success: boolean,
  errors?: [],
};

const initialState: State = { message: "", success: false, errors: [] }

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  // const [password, setPassword] = React.useState('');
  // const [email, setEmail] = React.useState('');
  
  // const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   setEmail(e.target.value)
  // }
  
  // const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   setPassword(e.target.value)
  // }
  
  const handleSubmit = (state: State, formData: FormData): Promise<State> | State => {
    // e.preventDefault()
    console.log(state)
    const email = formData.get('email')
    const password = formData.get('password')
    
    
    console.log({ email, password })
    
    if (!(email as string).includes('@')) {
      // @ts-ignore
      return { message: 'Failed to submit', success: false, errors: [{email: "Not a valid email"}] };
    }
    // onChange or onSubmit - validation should look like
    // post this to the login endpoint
    // clear form inputs
    // redirect to /dashboard
    // 
// 
    return {message: "Form Submitted Successfully", success: true}
  }
  
  const [state, loginAction, isPending] = useActionState<State, FormData>(handleSubmit, initialState)
  console.log({isPending, state})
  
  return (
    
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* useActionState */}
          <form action={loginAction}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="text"
                  // value={email}
                  // onChange={handleEmailChange}
                  placeholder="m@example.com"
                  required
                />
                {state.errors.includes &&<FieldError id="email" className="text-red-500" errors={state.errors} />}
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <a
                    href="#"
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                  >
                    Forgot your password?
                  </a>
                </div>
                <Input id="password" name="password" type="password"
                  // value={password} onChange={handlePasswordChange}
                  required />
                <FieldError errors={[]} />
              </Field>
              <Field>
                <Button disabled={isPending} type="submit">Login{ isPending && 'ing...'}</Button>
                <Button variant="outline" type="button">
                  Login with Google
                </Button>
                <FieldDescription className="text-center">
                  Don&apos;t have an account? <a href="#">Sign up</a>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
