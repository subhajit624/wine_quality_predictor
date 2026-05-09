import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'
import WinePredictor from './WinePredictor'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <WinePredictor />
    </>
  )
}

export default App
