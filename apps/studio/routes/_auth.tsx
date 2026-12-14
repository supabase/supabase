import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth')({
  component: AuthShell,
})

// No shared layout here. Only the sign-in route wraps itself in
// AuthenticationLayout at the leaf; every other auth route renders just its
// own inner layout (SignInLayout / ForgotPasswordLayout / InterstitialLayout)
// without AuthenticationLayout.
function AuthShell() {
  return <Outlet />
}
