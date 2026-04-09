import { LoginForm } from '@/components/login-form'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/login')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div className='flex flex-col justify-center-center w-xl mt-40 m-auto'><LoginForm /></div>
}
