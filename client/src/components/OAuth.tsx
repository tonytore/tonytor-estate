import { apiRequest } from '#/lib/api'
import { app } from '#/utils/firebase'
import { useNavigate } from '@tanstack/react-router'

import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
// import { toast } from 'sonner'

const OAuth = () => {
  const handleGoogleClick = async () => {
    const navigate = useNavigate()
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
      const data = await res.json()
      console.log(data)
      navigate({ to: '/' })
    } catch (error) {
      throw new Error(`Could't sign in with google`)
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
