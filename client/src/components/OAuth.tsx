import { apiRequest, setStoredRefreshToken, setStoredToken, setStoredUser } from '#/lib/api'
import { app } from '#/utils/firebase'
 import { useNavigate } from '@tanstack/react-router'

import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { toast } from 'sonner'
// import { toast } from 'sonner'

const OAuth = () => {
  const navigate = useNavigate()
  const handleGoogleClick = async () => {
     
    try {
      const provider = new GoogleAuthProvider()
      const auth = getAuth(app)
      const result = await signInWithPopup(auth, provider)
      const res = await apiRequest('/auth/google', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: result.user.displayName,
          email: result.user.email,
          photo: result.user.photoURL,
        }),
      })
      const data = res.current_user

      console.log("dataaaaaaaaaaa" , data)
      console.log('Google sign-in successful:', result.user)
      if(res?.current_user?.accessToken && res?.current_user?.user){ 
        const { user, accessToken } = data
          if (accessToken) setStoredToken(accessToken)
          if (user.refreshToken) setStoredRefreshToken(user.refreshToken)
          if (user) setStoredUser(user)
          toast.success(`Welcome back, ${user.username || 'Admin'}`)
          navigate({ to: '/' })
      }
      
    } catch (error) {
      console.log(`Could't sign in with google ${error}`)
    }
  }
  return (
    <div>
      <button
        onClick={handleGoogleClick}
        type="button"
        className="bg-red-700 p-3 rounded-lg text-white  uppercase hover:opacity-95 cursor-pointer w-full"
      >
        Continue with Google
      </button>
    </div>
  )
}

export default OAuth
