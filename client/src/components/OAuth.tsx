import { apiRequest } from '#/lib/api'
import { app } from '#/utils/firebase'

import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth'

const OAuth = () => {
  const handleGoogleClick = async () => {
    try {
      const provider = new GoogleAuthProvider()
      const auth = getAuth(app)
      const result = await signInWithPopup(auth, provider)
      const res = await apiRequest("/auth/google", {
        method: "POST",
        headers: {
            "Content-type": "application/json"
        },
        body: JSON.stringify({
            name: result.user.displayName,
            email: result.user.email,
            photo:  result.user.photoURL
        })
      })
      console.log("ressssssssssssssssss" + res.data.data);
      

    } catch (error) {
        throw new Error(`Could't sign in with google ${error}`)
    }
  }
  return (
    <div>
      <button
        onClick={handleGoogleClick}
        type="button"
        className="bg-red-700 p-3 rounded-lg text-white  uppercase hover:opacity-95 cursor-pointer w-full"
      >
        Continule with Google
      </button>
    </div>
  )
}

export default OAuth
