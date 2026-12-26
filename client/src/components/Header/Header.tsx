import { Link } from '@tanstack/react-router'
import { Search } from 'lucide-react'

const Header = () => {
  return (
    <header className="bg-slate-200 p-4">
      <div className=" flex justify-between items-center max-w-6xl mx-auto">
        <Link to="/">
          <h1 className="font-bold text-lg sm:text-xl">
            <span className="text-slate-400">Tonytor</span>
            <span className="text-slate-600">Estate</span>
          </h1>
        </Link>

        <form
          action=""
          className="bg-slate-100 rounded-xl flex items-center p-3 "
        >
          <input
            type="text"
            placeholder="Search..."
            className="focus:outline-none bg-transparent w-36 sm:w-64"
          />
          <Search />
        </form>

        <ul className="flex gap-4 font-mono">
          <Link to="/">
            <li className="hidden sm:inline hover:underline cursor-pointer text-slate-600 text-xl">
              Home
            </li>
          </Link>
          <Link to="/about">
            <li className="hidden sm:inline hover:underline cursor-pointer text-slate-600 text-xl">
              About
            </li>
          </Link>
          <Link to="/sign-in">
            <li className="hidden sm:inline hover:underline cursor-pointer text-slate-600 text-xl">
              Sign in
            </li>
          </Link>
        </ul>
      </div>
    </header>
  )
}

export default Header
